"""Allowlisted public geometry and LiDAR inputs. No imports from visitor worlds."""
import csv
import io
import json
import runpy
import sys
from pathlib import Path
from zipfile import ZipFile

import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter, maximum_filter
from shapely import LineString, Polygon, Point, STRtree
from shapely.geometry.polygon import orient

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT/'tools'))
lidar = runpy.run_path(str(ROOT/'tools/extract-property-lidar.py'))


def geometry(place):
    root = lidar['PLACES']/place
    if place == 'zborov':
        src = json.loads((root/'geo/source.json').read_text())
        tags = {k: (v[3], bool(v[2]), 0) for k, v in src['lots'].items()}
        ways = [(k, kind, pts, bridge, name, '') for k, kind, name, bridge, pts in src['roads']]
        ways.extend((k, 'stream', pts, False, '', '') for k, _, pts in src['streams'])
    else:
        src = json.loads((root/'survey.json').read_text())
        ways = [(w['id'], w['kind'], w['points'], False, w.get('name',''), w.get('surface','')) for w in src['ways']]
        if place == 'bardejov':
            # The compiled street fronts impose a two-storey minimum. Use source tags.
            with (root/'footprints.csv').open() as f:
                tags = {b['osm_way']: (b['building'], bool(b['address']),
                        int(b['levels']) if b['levels'].isdigit() else 0) for b in csv.DictReader(f)}
        else:
            tags = {b['id']: (b['kind'], False, b['levels']) for b in src['lots']}
    with (root/'lidar.csv').open() as f:
        heights = {b['osm_way']: b for b in csv.DictReader(f)}
    lots = []
    for key, scope, ring in lidar['buildings'](place):
        kind, address, floors = tags.get(key, ('yes', False, 0))
        lots.append((key, orient(Polygon(ring), sign=-1), kind, address, floors, heights[key], scope))
    return sorted(lots), [(str(k), kind, LineString(p), bool(b), name, surface) for k, kind, p, b, name, surface in ways if len(p)>1]


def read_grid(folder, place):
    if folder.is_dir():
        return dict(np.load(folder/f'{place}.npz'))
    with ZipFile(folder) as archive:
        return dict(np.load(io.BytesIO(archive.read(f'{place}.npz'))))


class Terrain:
    step = 2

    def __init__(self, place, grid, bounds):
        x, z, right, back = map(int, bounds)
        self.x, self.z = x-80, z-80
        zz, xx = np.mgrid[self.z:back+82:self.step, self.x:right+82:self.step]
        transform = lidar['project'](place)
        # The DMR and DMP are on the same one-metre grid.
        u, v = transform(xx, zz)
        ix = [grid['y0']-v, u-grid['x0']]
        rows, cols = grid['dmr'].shape
        self.valid = (ix[0]>=0)&(ix[0]<rows-1)&(ix[1]>=0)&(ix[1]<cols-1)
        def resample(a):
            return map_coordinates(a, ix, order=1, mode='nearest')
        self.ground = gaussian_filter(resample(grid['dmr']), .55)
        self.objects = grid['dmp']-grid['dmr']
        self.height = resample(gaussian_filter(self.objects, .85))
        # Crowns scatter returns. Smooth high patches can be roofs in gaps
        # between mapped buildings, especially near the edge of a survey.
        self.scatter = resample(np.abs(self.objects-gaussian_filter(self.objects,1.35)))
        # Use the native 1 m cells along narrow drives. Interpolate grid indices
        # in the already projected frame to avoid constructing a CRS per path.
        self.ix = np.array(ix)

        self.origin = int(np.median(self.ground))
        self.cm = np.rint((self.ground-self.origin)*100).astype('<i2')

    def clearance(self, start, end, width):
        """Estimate clutter in a lane. A raised surface could also be a parked car."""
        dx,dz=np.subtract(end,start)
        length=max(.1,np.hypot(dx,dz))
        along=np.linspace(.08,.92,max(3,round(length)))
        across=np.array([-.32,0,.32])[:,None]*width/length
        grid=[(start[1]-self.z+along*dz+across*dx)/self.step,
              (start[0]-self.x+along*dx-across*dz)/self.step]
        source=[map_coordinates(a,grid,order=1,mode='nearest') for a in self.ix]
        h=map_coordinates(self.objects,source,order=1,mode='nearest')
        # Use a band, rather than rewarding the lowest possible returns:
        # very low spread also occurs on lawns. A short obstruction (e.g.
        # parked vehicle or gate) should not rule out a clear run.
        rough=np.clip(np.abs(h-.06)*2,0,.26)
        return float(np.mean(rough)+.26*np.mean(h>.65))

    def drive_cost(self,start,end,width):
        # A short, vehicle-sized cluster along a clear run can support a
        # parking hypothesis. Tall continuous cover remains a poor candidate.
        v=self.clearance(start,end,width)
        dx,dz=np.subtract(end,start)
        length=max(.1,np.hypot(dx,dz))
        t=np.linspace(.12,.88,max(4,round(length)))
        grid=[(start[1]-self.z+t*dz)/self.step,(start[0]-self.x+t*dx)/self.step]
        ix=[map_coordinates(a,grid,order=1,mode='nearest') for a in self.ix]
        h=map_coordinates(self.objects,ix,order=1,mode='nearest')
        low=np.mean(h<.16)
        parked=np.sum((h>.8)&(h<2.25))
        if 2<=parked<=5 and low>.24 and np.max(h)<3:
            v-=.045
        return v

    def plant(self,avoid,walls):
        # Preserve modest garden trees as well as high canopy. A smoothed
        # shoulder of a roof alone should not create a second crown.
        a=self.height
        peaks=self.valid & (a>2.55) & (a<33) & (a==maximum_filter(a,3))
        # In continuous woodland, peaks alone leave large holes. Include
        # spaced high returns fully surrounded by canopy as secondary seeds.
        from scipy.ndimage import minimum_filter, uniform_filter
        infill=(~peaks) & self.valid & (a>5) & (a<31) & (minimum_filter(a,3)>3)
        texture=uniform_filter(self.scatter,3)
        infill &= texture>.91
        peaks &= (texture>.38) | (a<5)
        infill[1::2,:]=False
        infill[:,1::2]=False
        trees=[]
        bins={}
        for r,c in (sorted(zip(*np.where(peaks)),key=lambda rc:-a[rc])+
                    list(zip(*np.where(infill)))):
            h=round(float(a[r,c]),1)
            x,z=self.x+int(c)*self.step,self.z+int(r)*self.step
            if len(walls.query(Point(x,z),predicate='dwithin',distance=1.5)):
                continue
            tips=[(0,0)]
            if h>=4.5:
                tips.extend([(0,1),(0,-1),(1,0),(-1,0),(1,1),(-1,1),(-1,-1),(1,-1)])
            for i,j in tips:
                u,v=x+i*self.step,z+j*self.step
                if (i or j) and not (0<=r+j<a.shape[0] and 0<=c+i<a.shape[1] and a[r+j,c+i]>.48*h):
                    continue
                k,l=u//10,v//10
                if any((u-tx)**2+(v-tz)**2<max(3.4,min(8,.21*(h+th)))**2
                       for m in range(k-2,k+3) for n in range(l-2,l+3)
                       for tx,tz,th in bins.get((m,n),())):
                    break
                p=Point(u,v)
                if len(avoid.query(p,predicate='dwithin',distance=.32)) or len(walls.query(p,predicate='dwithin',distance=1.7)):
                    continue
                trees.append([u,v,h])
                bins.setdefault((k,l),[]).append(trees[-1])
                break
        return trees

    def undergrowth(self,avoid,trees):
        # Small unclassified returns are tentative shrubs, never assigned
        # to a species or treated as evidence of the plot boundary.
        a=self.height
        points=np.where(self.valid & (a>.82) & (a<2.55) & (a==maximum_filter(a,3)))
        crowns=STRtree([Point(x,z) for x,z,h in trees])
        for r,c in zip(*points):
            p=Point(self.x+int(c)*self.step,self.z+int(r)*self.step)
            if len(avoid.query(p,predicate='dwithin',distance=1.05)):
                continue
            if len(crowns.query(p,predicate='dwithin',distance=2.25)):
                continue
            yield [p.x,p.y,round(float(a[r,c]),1)]

    def record(self):
        from base64 import b64encode
        h, w = self.cm.shape
        return dict(x=self.x,z=self.z,step=self.step,w=w,h=h,datum=self.origin,
                    cm=b64encode(self.cm.tobytes()).decode(),
                    edgeCells=int((~self.valid).sum()))

    def at(self,x,z):
        c = max(0,min(self.cm.shape[1]-1,round((x-self.x)/self.step)))
        r = max(0,min(self.cm.shape[0]-1,round((z-self.z)/self.step)))
        return int(self.cm[r,c])*.01
