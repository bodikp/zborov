"""Recheck the terrain grid and roof controls from local MP-182/183 GeoTIFFs."""
import argparse
import json
import math
import subprocess
from pathlib import Path

import numpy as np
from pyproj import Transformer
import rasterio
from rasterio.windows import Window

parser = argparse.ArgumentParser()
parser.add_argument('dmr')
parser.add_argument('dmp')
parser.add_argument('--fronts', action='store_true', help='compare the two Hlavná roof profiles')
args = parser.parse_args()
project = Transformer.from_crs(4326, 8353, always_xy=True)


def xy(x, z):
    return project.transform(21.239916 + x / 73173, 48.998020 - z / 111210)


def read(path):
    with rasterio.open(path) as src:
        if src.crs.to_epsg() not in (8353, None) or src.res != (1, 1):
            raise ValueError('Expected the JTSK03 1 m Bpv product')
        # The national grids have different origins. Read the same cells.
        j, i = src.index(-262789.5, -1208540.5)
        if not np.allclose(src.xy(j, i), (-262789.5, -1208540.5), atol=.001, rtol=0):
            raise ValueError('Check raster alignment')
        data = src.read(1, window=Window(i, j, 260, 300), masked=True)
        if data.shape != (300, 260) or data.mask.any() or not np.isfinite(data).all():
            raise ValueError('Missing coverage')
        return data.data.astype(float)


ground, surface = read(args.dmr), read(args.dmp)


def sample(u, v):
    c, s = math.cos(math.radians(24)), math.sin(math.radians(24))
    e, n = xy(c*u+s*v, -s*u+c*v)
    i, j = e+262789.5, -1208540.5-n
    h = sum(ground[int(j)+b, int(i)+a] * abs(i%1+a-1) * abs(j%1+b-1)
            for a in [0, 1] for b in [0, 1])
    return round((h-254)*100)


samples = [[sample(u, v) for u in range(-56, 65, 5)] for v in range(-80, 121, 5)]
record = Path(__file__).resolve().parents[4]/'places/sk/localities/presov/worlds/2026/ground.json'
delta = np.abs(np.array(samples) - json.loads(record.read_text()))
print('Maximum difference to stored samples in cm', delta.max())
if delta.max() > 1:
    raise ValueError('Check the source, vertical datum and coordinate transform')
rows, cols = np.indices(ground.shape)
for x, z, radius in [(-25, 0, 8), (0, -50, 14), (49, -11, 8), (49, 86, 6), (20, -22, 2)]:
    e, n = xy(x, z)
    mask = np.hypot(cols-262789.5-e, -1208540.5-rows-n) < radius
    print((x, z, radius), np.percentile((surface-ground)[mask], [0, 50, 95, 100]).round(2))


def compare_profiles():
    # Use resolved templates, including the exact level adopted by the walk.
    script = """
        import {fronts,walkingFronts} from './assets/scenes/presov.js';
        import {resolveFront} from './assets/architecture/townhouse.js';
        import {grade} from './packages/world/presov-terrain.js';
        const old=new Map(fronts.map(h=>[h.id,resolveFront(h)]));
        console.log(JSON.stringify(walkingFronts.map(h=>{
          const {id,line,eave,rise}=resolveFront(h),[[x,z],[u,v]]=line;
          const prior=old.get(id);
          return [id,line,254+grade((x+u)/2,(z+v)/2),prior?prior.eave+prior.rise:null,eave+rise];
        })));
    """
    houses = json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', script], cwd=record.parents[4]))
    errors = []
    print('Front / 1, 3, 7, 11 m behind wall / peak / old / visit (m above local base)')
    for name, ((x, z), (u, v)), base, old, new in houses:
        dx, dz = u-x, v-z
        width = math.hypot(dx, dz)
        profile = []
        for depth in range(1, 15):
            cells = set()
            for t in np.linspace(.17, .83, 21):
                e, n = xy(x+t*dx+depth*dz/width, z+t*dz-depth*dx/width)
                i, j = math.floor(e+262790), math.floor(-1208540-n)
                if not (0 <= j < surface.shape[0] and 0 <= i < surface.shape[1]):
                    raise ValueError('Roof outside raster '+name)
                cells.add((j, i))
            profile.append(np.median([surface[cell] for cell in cells])-base)
        peak = max(profile)
        print(name, *(round(float(profile[k]), 2) for k in (0, 2, 6, 10)),
              round(float(peak), 2), round(old, 2) if old else '-', round(new, 2))
        # Compare only unchanged chords. The divided frontage and new infill
        # have no one-to-one counterpart in the original study.
        if old is not None and name != 'po-75':
            errors.append([abs(old-peak), abs(new-peak)])
    print(len(errors), 'paired mean absolute crest differences (m)',
          np.mean(errors, axis=0).round(2))


if args.fronts:
    compare_profiles()
