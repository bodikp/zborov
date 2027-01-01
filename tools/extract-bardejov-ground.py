"""Print the Bardejov walk and gate section in metres Bpv from MP-182.

python3 tools/extract-bardejov-ground.py CACHE > ground.csv
python3 tools/extract-bardejov-ground.py CACHE --ditch > ditch.json
Requires NumPy, Pillow with libtiff and pyproj. Three byte ranges (~44 MB).
"""
import json
from pathlib import Path
import sys

import numpy as np
from pyproj import Transformer
from dmr5 import mosaic

BANDS = [
    (15550000000, 7600000, 90634, 0, 16670160132),
    (15957000000, 6000000, 60839, 0, 17089696059),
]
ROWS, COLUMNS = range(340, 347), range(2622, 2626)
DIGEST = 'e5783f50335d041ca89a0684bfe66e1f178a479c4eb2991d2ed8a8af0d491518'


def sample(data, points):
    x, z = np.asarray(points).T
    u, v = Transformer.from_crs(32634, 8353, always_xy=True).transform(520000+x, 5460000-z)
    # Pixel centres from dmr5_jtsk03.tfw.
    px = u + 594412.4998999861 - COLUMNS.start*128
    py = -v - 1132310.4999001247 - ROWS.start*128
    i, j = np.floor(px).astype(int), np.floor(py).astype(int)
    if min(i.min(), j.min()) < 0 or i.max()+1 >= data.shape[1] or j.max()+1 >= data.shape[0]:
        raise ValueError('Sampling outside mosaic')
    s, t = px-i, py-j
    alt = ((1-t)*((1-s)*data[j,i] + s*data[j,i+1]) +
           t*((1-s)*data[j+1,i] + s*data[j+1,i+1]))
    if not np.all((alt > 200) & (alt < 400)):
        raise ValueError('Invalid elevation')
    return alt


if __name__ == '__main__':
    cache = Path(sys.argv[1])
    cache.mkdir(parents=True, exist_ok=True)
    data = mosaic(cache, BANDS, ROWS, COLUMNS, DIGEST)
    if '--ditch' in sys.argv[2:]:
        # Match the 2 m grid used for terrain under the eastern wall.
        xs, zs = range(22, 91, 2), range(188, 271, 2)
        heights = sample(data, [(x, z) for z in zs for x in xs]).reshape(len(zs), len(xs))
        print('{"x":22,"z":188,"step":2,"heights":[')
        print(',\n'.join(json.dumps(row, allow_nan=False) for row in heights.round(2).tolist()))
        print(']}')
        sys.exit()
    scene = Path(__file__).resolve().parents[1] / 'places/sk/localities/bardejov/worlds/2026/parts/radnicne/part.json'
    route = json.loads(scene.read_text())['views'][0]['path']
    print('section,index,x_m,z_m,terrain_bpv_m')
    for section, points in [('walk', route), ('gate', [(x, 245) for x in range(-40, 51, 5)])]:
        for k, ((x, z), height) in enumerate(zip(points, sample(data, points))):
            print(f'{section},{k},{x},{z},{height:.2f}')
