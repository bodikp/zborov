"""Compare 1 m MP-183 surface and MP-182 terrain in Bardejov, metres Bpv.

python3 tools/extract-bardejov-surface.py CACHE > surface.csv
python3 tools/extract-bardejov-surface.py CACHE --roofs | node tools/check-bardejov-roofs.mjs
Requires NumPy, Pillow with libtiff, pyproj and Shapely 2.
"""
import runpy
import sys
from pathlib import Path

import numpy as np
from pyproj import Transformer
from dmr5 import mosaic

DIRECTORY = (118321400766, 30000000, 27465, 0, 121580169537)
BANDS = [
    (13644000000, 5300000, 11945, 0, 14590368931),
    (14010000000, 2500000, 9193, 0, 14966119852),
]
ROWS, COLUMNS = range(340, 347), range(2600, 2604)
DIGEST = '0f928f7a093737429c6d40083ba67988e4361f4e14766929df47ca7efd46e6f2'


def cut(cache):
    ground = runpy.run_path(str(Path(__file__).with_name('extract-bardejov-ground.py')))
    terrain = mosaic(cache, ground['BANDS'], ground['ROWS'], ground['COLUMNS'], ground['DIGEST'])
    surface = mosaic(cache, BANDS, ROWS, COLUMNS, DIGEST, directory=DIRECTORY,
                     url='https://opendata.skgeodesy.sk/static/LLS/DMP1/DMP1_0_sjtsk03_bpv.zip',
                     prefix='dmp', total=155103705912, stride=3336,
                     offsets=121611696944, sizes=121590546704)
    j, i = np.indices(surface.shape)
    u = i + 128*COLUMNS.start - 591661.5
    v = -j - 128*ROWS.start - 1132310.5
    # DMR cells coincide to within 0.1 mm. Exclude the west overhang.
    a = np.rint(u + 594412.4998999861).astype(int) - 128*ground['COLUMNS'].start
    b = np.rint(-v - 1132310.4999001247).astype(int) - 128*ground['ROWS'].start
    valid = (a >= 0) & (a < terrain.shape[1]) & (b >= 0) & (b < terrain.shape[0])
    e, n = Transformer.from_crs(8353, 32634, always_xy=True).transform(u[valid], v[valid])
    return e-520000, 5460000-n, surface[valid], terrain[b[valid], a[valid]]


def north_grade(cache):
    import json

    x, z, _, terrain = cut(cache)
    # Suppress individual road and wall cells in the off-route backdrop.
    keep = (z < -96) & (z > -224) & (x > -64) & (x < 144)
    x, z, terrain = x[keep], z[keep], terrain[keep]
    def height(i, j):
        window = (np.abs(x-i) < 3) & (np.abs(z-j) < 3)
        return round(float(np.median(terrain[window])), 2)
    rows = [[height(i, j) for i in range(-60, 141, 10)] for j in range(-220, -99, 10)]
    print('{"x":-60,"z":-220,"step":10,"heights":[')
    print(',\n'.join(json.dumps(row, allow_nan=False) for row in rows))
    print(']}')


def canopy(cache, avenue=False):
    import json

    x, z, s, t = cut(cache)
    root = Path(__file__).resolve().parents[1] / 'places/sk/localities/bardejov'
    if avenue:
        # MP-167 crown centres adjusted clear of gates, parking and walks.
        # Exclude the older surface peak over the now open bay at z=356.
        sites = [(4.95, 336), (20.6, 335.2), (5.25, 349), (20.5, 349),
                 (18.5, 369), (3.5, 389.25), (18.5, 392), (3.2, 396.8),
                 (17, 405), (18, 415), (0.78, 427), (15.4, 428),
                 (0, 444), (-2.5, 454), (13.1, 456), (12.35, 465),
                 (-5.85, 483), (11.05, 484)]
    else:
        sites = [(i, j) for i, j, _ in json.loads((root/'survey.json').read_text())['trees']
                 if -180 < i < -80 and 113 < j < 159]
    # Keep low values in the record so the assembly can exclude turf.
    h = s-t
    rows = []
    for i, j in sites:
        cells = h[(x-i)**2 + (z-j)**2 < 9]
        rows.append([i, j, round(float(np.percentile(cells, 85)), 1)])
    print('[\n' + ',\n'.join(json.dumps(row, allow_nan=False) for row in rows) + '\n]')


def report(cache, roofs=False):
    import json
    from shapely import Polygon, contains_xy

    x, z, s, t = cut(cache)
    h = s-t
    root = Path(__file__).resolve().parents[1] / 'places/sk/localities/bardejov'
    survey = json.loads((root / 'survey.json').read_text())
    lots = survey['lots'] + survey['fronts'] + survey['context']
    if roofs:
        samples = {}
        for lot in lots:
            if lot['street'] == 'Kpt. Nálepku' and lot['level'] == 'L2':
                k = contains_xy(Polygon(lot['ring']).buffer(-.75), x, z)
                samples[lot['id']] = np.column_stack((x[k], z[k], s[k])).tolist()
        print(json.dumps(samples))
        return
    print('sample,cells,ground_median_bpv,surface_max_bpv,height_p10,height_median,height_p95,peak_x,peak_z')
    regions = [(lot['id'], Polygon(lot['ring']).buffer(-.75)) for lot in lots]
    for name, west, east, north, south in [
            ('west',33,42,-36,-18), ('east',65,75,-38,-18), ('hall',44,59,-40,-13),
            ('tower',5,16,-115,-104), ('nave',17,31,-128,-116),
            ('spire',31,42,-126,-118), ('choir',42,57,-127,-117), ('bridge',-27,4,244,247)]:
        regions.append((name, Polygon([(west,north),(east,north),(east,south),(west,south)])))
    # Two-metre bands along the basilica axis, excluding tower and turret.
    c, r = np.cos(.107), np.sin(.107)
    for name, lo, hi in [('nave-axis', -7, 7), ('choir-axis', 18, 26)]:
        regions.append((name, Polygon([(24+c*u+r*v, -119-r*u+c*v)
                                       for u, v in [(lo,-1),(hi,-1),(hi,1),(lo,1)]])))
    for name, region in regions:
        a, b, c, d = region.bounds
        k = np.flatnonzero((x >= a) & (x <= c) & (z >= b) & (z <= d))
        k = k[contains_xy(region, x[k], z[k])]
        if not len(k):
            print(f'{name},0,,,,,,,')
            continue
        i = k[np.argmax(s[k])]
        values = [np.median(t[k]), s[i], *np.percentile(h[k].astype(float), [10, 50, 95]), x[i], z[i]]
        print(name, len(k), *(f'{v:.2f}' for v in values), sep=',')


if __name__ == '__main__':
    cache = Path(sys.argv[1])
    cache.mkdir(parents=True, exist_ok=True)
    if '--park' in sys.argv[2:] or '--avenue' in sys.argv[2:]:
        canopy(cache, avenue='--avenue' in sys.argv[2:])
    elif '--north' in sys.argv[2:]:
        north_grade(cache)
    else:
        report(cache, roofs='--roofs' in sys.argv[2:])
