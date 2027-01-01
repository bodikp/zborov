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
from shapely import LineString, Polygon
from shapely.geometry.polygon import orient

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT/'tools'))
lidar = runpy.run_path(str(ROOT/'tools/extract-property-lidar.py'))


def geometry(place):
    root = lidar['PLACES']/place
    if place == 'zborov':
        src = json.loads((root/'geo/source.json').read_text())
        tags = {k: (v[3], bool(v[2]), 0) for k, v in src['lots'].items()}
        ways = [(k, kind, pts, bridge) for k, kind, _, bridge, pts in src['roads']]
        ways.extend((k, 'stream', pts, False) for k, _, pts in src['streams'])
    else:
        src = json.loads((root/'survey.json').read_text())
        ways = [(w['id'], w['kind'], w['points'], False) for w in src['ways']]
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
    return sorted(lots), [(str(k), kind, LineString(p), bool(b)) for k, kind, p, b in ways if len(p)>1]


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
        self.height = resample(gaussian_filter(grid['dmp']-grid['dmr'], .85))
        self.origin = int(np.median(self.ground))
        self.cm = np.rint((self.ground-self.origin)*100).astype('<i2')

    def peaks(self):
        a = self.height
        for r,c in zip(*np.where(self.valid & (a>3.4) & (a<33) & (a==maximum_filter(a, 5)))):
            yield (self.x+int(c)*self.step, self.z+int(r)*self.step, round(float(a[r,c]),1))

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
