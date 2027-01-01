"""Pair 1 m MP-182/183 grids with public building rings. See research/maps/property-lidar.md."""
import argparse
import csv
import json
from pathlib import Path

import numpy as np
from pyproj import Transformer
from shapely import Polygon, contains_xy

from dmr5 import mosaic

HERE = Path(__file__).resolve().parent
PLACES = HERE.parent / 'places/sk/localities'
CUTS = json.loads((HERE / 'property-lidar-ranges.json').read_text())
DMP = dict(directory=(118321400766, 30000000, 27465, 0, 121580169537),
           url='https://opendata.skgeodesy.sk/static/LLS/DMP1/DMP1_0_sjtsk03_bpv.zip',
           prefix='dmp', total=155103705912, stride=3336,
           offsets=121611696944, sizes=121590546704)


def paired(cache, town):
    """Intersect the integer grids. Pixel centres differ by less than 0.2 mm."""
    grids = {}
    for layer, cut in CUTS[town].items():
        a = mosaic(cache, cut['bands'], range(*cut['rows']), range(*cut['cols']),
                   cut['sha256'], **(DMP if layer == 'dmp' else {}))
        left = 128*cut['cols'][0] - (594412.5 if layer == 'dmr' else 591661.5)
        top = -1132310.5 - 128*cut['rows'][0]
        grids[layer] = (left, top, a)
    x0 = max(x for x, _, _ in grids.values())
    x1 = min(x+a.shape[1] for x, _, a in grids.values())
    y0 = grids['dmr'][1]
    result = dict(x0=x0, y0=y0)
    for layer, (x, y, a) in grids.items():
        if y != y0 or a.shape[0] != grids['dmr'][2].shape[0] or x1 <= x0:
            raise ValueError('Incompatible grids')
        data = a[:, int(x0-x):int(x1-x)]
        if not np.all((data > 150) & (data < 800)):
            raise ValueError(f'Check {town} {layer} elevation or nodata')
        result[layer] = data
    return result


def project(town):
    """Go from each survey's metres to EPSG:8353, independently of visitor grading."""
    if town == 'zborov':
        return lambda x, z: (x-255840, -1167770-z)
    if town == 'bardejov':
        tr = Transformer.from_crs(32634, 8353, always_xy=True)
        return lambda x, z: tr.transform(x+520000, 5460000-z)
    if town == 'dlha-luka':
        tr = Transformer.from_crs(4326, 8353, always_xy=True)
        return lambda x, z: tr.transform(21.293+x/72700, 49.3312-z/111230)
    raise KeyError(town)


def buildings(town):
    root = PLACES / town
    if town == 'zborov':
        lots = json.loads((root / 'geo/source.json').read_text())['lots']
        for key, (ring, *_) in lots.items():
            yield key, 'survey', ring
    else:
        survey = json.loads((root / 'survey.json').read_text())
        for kind in ('lots', 'fronts', 'context'):
            for b in survey.get(kind, []):
                yield b['id'], 'context' if kind == 'context' else 'survey', b['ring']


def profile(poly, x, y, surface):
    """Screen for a simple two-sided roof. Use absolute elevations on sloping sites."""
    if len(surface) < 32:
        return None
    corners = np.array(poly.minimum_rotated_rectangle.exterior.coords[:3])
    if poly.area < .78*poly.minimum_rotated_rectangle.area:
        return None
    candidates = []
    for direction in np.diff(corners, axis=0):
        dx, dy = direction / np.linalg.norm(direction)
        cross = (y-poly.centroid.y)*dx - (x-poly.centroid.x)*dy
        if min(sum(cross < -1), sum(cross > 1)) < 8:
            continue
        for shift in (-.5, 0, .5):
            width = np.abs(cross-shift)
            slope, peak = np.polyfit(width, surface, 1)
            error = np.abs(surface - peak - slope*width)
            pitch = np.degrees(np.arctan(-slope))
            if 12 <= pitch <= 60 and np.percentile(error, 90) <= .65:
                candidates.append((np.median(error), np.degrees(np.arctan2(dx, dy)) % 180, pitch))
    if candidates:
        return min(candidates)


def measure(poly, grid):
    x0, y0 = grid['x0'], grid['y0']
    left, bottom, right, top = poly.bounds
    rows, cols = grid['dmr'].shape
    if not (x0-.5 <= left <= right <= x0+cols-.5 and y0-rows+.5 <= bottom <= top <= y0+.5):
        raise ValueError(f'Outside survey at {poly.bounds}')
    i = np.arange(np.ceil(left-x0), np.floor(right-x0)+1, dtype=int)
    j = np.arange(np.ceil(y0-top), np.floor(y0-bottom)+1, dtype=int)
    c, r = np.meshgrid(i, j)
    inside = contains_xy(poly, x0+c, y0-r)
    r, c = r[inside], c[inside]
    if not len(r):
        return [0, *([None]*9), 'empty']
    ground = grid['dmr'][r, c].astype(float)
    surface = grid['dmp'][r, c].astype(float)
    heights = surface-ground
    g10, g50, g90 = np.percentile(ground, [10, 50, 90])
    h10, h50, h95 = np.percentile(heights, [10, 50, 95])
    flags = []
    if len(r) < 12:
        flags.append('small')
    if h50 < 2:
        flags.append('low')
    if h95-h50 > 5 or h10 < 0 or h95 > 20:
        flags.append('mixed')
    fit = None if flags else profile(poly, x0+c, y0-r, surface)
    err, axis, pitch = fit or (None, None, None)
    values = [g10, g50, g90, h10, h50, h95, axis, pitch, err]
    return [len(r), *(None if v is None else round(float(v), 2) for v in values), '|'.join(flags)]


def export(town, grid, path):
    transform = project(town)
    seen = set()
    with path.open('w', newline='') as f:
        writer = csv.writer(f, lineterminator='\n')
        writer.writerow('osm_way scope cells ground_p10 ground_median ground_p90 height_p10 '
                        'height_median height_p95 ridge_deg pitch_deg fit_median_abs_m flags'.split())
        for key, scope, ring in buildings(town):
            poly = Polygon(np.column_stack(transform(*np.asarray(ring).T)))
            if key in seen or not poly.is_valid:
                raise ValueError(f'Check source polygon {key}')
            seen.add(key)
            writer.writerow([key, scope, *measure(poly, grid)])
    print(town, len(seen), grid['dmr'].shape)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache', type=Path, help='National ZIP ranges, outside the repo')
    parser.add_argument('out', type=Path, help='Destination for 1 m NPZ grids and footprint CSVs')
    parser.add_argument('--town', choices=CUTS)
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    args.out.mkdir(parents=True, exist_ok=True)
    for town in ([args.town] if args.town else CUTS):
        grids = paired(args.cache, town)
        export(town, grids, args.out / (town+'.csv'))
        np.savez_compressed(args.out / (town+'.npz'), **grids)
