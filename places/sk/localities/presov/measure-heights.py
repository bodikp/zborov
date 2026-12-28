"""Recheck the terrain grid and roof controls from local MP-182/183 GeoTIFFs."""
import argparse
import json
import math
from pathlib import Path

import numpy as np
from pyproj import Transformer
import rasterio
from rasterio.windows import Window

parser = argparse.ArgumentParser()
parser.add_argument('dmr')
parser.add_argument('dmp')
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
record = Path(__file__).resolve().parents[4]/'worlds/sk/presov/2026/ground.json'
delta = np.abs(np.array(samples) - json.loads(record.read_text()))
print('Maximum difference to stored samples in cm', delta.max())
if delta.max() > 1:
    raise ValueError('Check the source, vertical datum and coordinate transform')
rows, cols = np.indices(ground.shape)
for x, z, radius in [(-25, 0, 8), (0, -50, 14), (49, -11, 8), (49, 86, 6), (20, -22, 2)]:
    e, n = xy(x, z)
    mask = np.hypot(cols-262789.5-e, -1208540.5-rows-n) < radius
    print((x, z, radius), np.percentile((surface-ground)[mask], [0, 50, 95, 100]).round(2))
