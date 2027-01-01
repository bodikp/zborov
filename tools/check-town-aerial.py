"""Score generated layouts against MP-167, without sending pixels to the solver.

Use the BARDEJOV sheets with their world files and the registered 15 cm Zborov
tile directory. A green sample is a review flag, not proof of a wrong route.
"""
import argparse
import gzip
import json
from pathlib import Path
import sys

import numpy as np
from PIL import Image
from pyproj import Transformer

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'packages/generator'))
from survey import lidar, read_grid
from scipy.spatial import cKDTree
from shapely import Polygon, STRtree, points as point_array, LineString, contains_xy


def pixels(town, sheets, village):
    if town=='zborov':
        for i in range(13):
            for j in range(15):
                with Image.open(village/f'{i}-{j}.webp') as tile:
                    yield np.asarray(tile.convert('RGB')), lambda x,z: (
                        (x+988)/.15-1024*i,(z+868)/.15-1024*j)
        return
    urban=town=='bardejov'
    tr=Transformer.from_crs(32634 if urban else 4326,5514,always_xy=True)
    for key in (['3-8'] if urban else ['2-5','2-6']):
        file=sheets/f'BARDEJOV_{key}.tif'
        x0,y0=map(float,file.with_suffix('.tfw').read_text().split()[-2:])
        def project(x,z):
            u,v=tr.transform(520000+x,5460000-z) if urban else tr.transform(21.293+x/72700,49.3312-z/111230)
            return ((u-x0)/.15+.5,(y0-v)/.15+.5)
        # Trusted public sheets are larger than Pillow's default pixel limit.
        cache=[]
        original_limit=Image.MAX_IMAGE_PIXELS
        try:
            Image.MAX_IMAGE_PIXELS=230_000_000
            with Image.open(file) as image:
                for j in range(0,image.height,1024):
                    rgb=np.asarray(image.crop((0,j,image.width,min(j+1024,image.height))).convert('RGB'))
                    def local(x,z):
                        if not cache:
                            cache.append(project(x,z))
                        u,v=cache[0]
                        return u,v-j
                    yield rgb, local
        finally:
            Image.MAX_IMAGE_PIXELS=original_limit


def sample(town,points,sheets,village):
    x,z=np.asarray(points).T
    values=np.zeros((len(points),3),np.int16)
    for tile,project in pixels(town,sheets,village):
        u,v=project(x,z)
        hit=(u>=0)&(u<tile.shape[1])&(v>=0)&(v<tile.shape[0])
        values[hit]=tile[v[hit].astype(int),u[hit].astype(int)]
    r,g,b=values.T
    green=(g>48)&(g>r+4)&(g>b+13)&(2*g-r-b>34)
    return green,g>48


def paving(data):
    """Union of inferred hard strips at 25 cm spacing. Exclude unpaved trails."""
    cells=set()
    for path in data['paths']+data['sidewalks']:
        if path.get('surface')=='trail':
            continue
        line=LineString(path['points'])
        bands=[line.buffer(path['width']/2,cap_style=2)]
        if path.get('surface')=='tracks':
            bands=[line.offset_curve(s*.79).buffer(.255,cap_style=2) for s in (-1,1)]
        for band in bands:
            x,z,u,v=band.bounds
            rows,cols=np.mgrid[int(z*4)-1:int(v*4)+2,int(x*4)-1:int(u*4)+2]
            hit=contains_xy(band,(cols+.5)/4,(rows+.5)/4)
            cells.update(zip(cols[hit],rows[hit]))
    return (np.asarray(sorted(cells))+.5)/4


def samples(data):
    groups={}
    for kind in ['walk','drive','sidewalk']:
        strips=[]
        for path in data['sidewalks'] if kind=='sidewalk' else data['paths']:
            if kind!='sidewalk' and (path['width']>2)!=(kind=='drive'):
                continue
            for a,b in zip(path['points'],path['points'][1:]):
                vec=np.subtract(b,a)
                length=np.linalg.norm(vec)
                if length<.12:
                    continue
                across=vec[::-1]*[-1,1]*path['width']*.32/length
                for t in np.arange(.125,length,.25):
                    for side in (-1,0,1):
                        strips.append(a+vec*t/length+across*side)
        groups[kind]=strips
    groups['hard']=paving(data)
    groups['tree']=[(x+u,z+v) for x,z,_ in data['trees']
                    for u in (-.6,0,.6) for v in (-.6,0,.6)]
    return groups


def crown_probe(town,data,grids):
    """Fixed 4 m lattice of high returns outside roof buffers, before any plan filtering."""
    g=read_grid(grids,town)
    terrain=data['terrain']
    z,x=np.mgrid[0:terrain['h']:2,0:terrain['w']:2]*terrain['step']
    x+=terrain['x']
    z+=terrain['z']
    u,v=lidar['project'](town)(x,z)
    r,c=np.rint(g['y0']-v).astype(int),np.rint(u-g['x0']).astype(int)
    h,w=g['dmr'].shape
    ok=(r>=0)&(r<h)&(c>=0)&(c<w)
    dz=(g['dmp']-g['dmr'])[r[ok],c[ok]]
    high=(dz>4)&(dz<32)
    probes=np.column_stack((x[ok][high],z[ok][high]))
    walls=STRtree([Polygon(b['ring']) for b in data['buildings']])
    near=walls.query(point_array(probes),predicate='dwithin',distance=3)[0]
    return np.delete(probes,np.unique(near),axis=0)


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('sheets',type=Path)
    ap.add_argument('village',type=Path)
    ap.add_argument('--grids',type=Path)
    ap.add_argument('plans',type=Path,nargs='+')
    args=ap.parse_args()
    for town in lidar['CUTS']:
        groups={}
        trees=[]
        for i,folder in enumerate(args.plans):
            data=json.loads(gzip.decompress((folder/(town+'.json.gz')).read_bytes()))
            trees.append(np.asarray(data["trees"])[:,:2])
            for name,pts in samples(data).items():
                groups[i,name]=pts
        if args.grids:
            probes=crown_probe(town,data,args.grids)
            groups[0,'probe']=probes
        pts=np.concatenate([np.asarray(s) for s in groups.values() if len(s)])
        green,lit=sample(town,pts,args.sheets,args.village)
        start=0
        for (i,name),pts in groups.items():
            end=start+len(pts)
            hits,valid=green[start:end],lit[start:end]
            start=end
            if name=='probe':
                for roots,folder in zip(trees,args.plans):
                    misses=(cKDTree(roots).query(probes[hits])[0]>5).sum()
                    print(town,folder.name,'uncovered',misses,'/',hits.sum(),flush=True)
                continue
            if name=='tree':
                hits=hits.reshape(-1,9).sum(1)>=3
                valid=valid.reshape(-1,9).sum(1)>=3
            ratio=f'{hits.sum()/valid.sum():.1%}' if valid.any() else 'n/a'
            print(town,args.plans[i].name,name,int(hits.sum()),'/',int(valid.sum()),ratio,flush=True)


if __name__=='__main__':
    main()
