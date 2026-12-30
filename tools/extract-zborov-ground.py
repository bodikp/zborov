"""Resample a registered Zborov cutout of MP-182, DMR 5.0, 26 June 2024.

Usage: python3 tools/extract-zborov-ground.py CACHE OUT
CACHE contains seven HTTP ranges (about 68 MB). OUT receives 4 m grid
rows of centimetres relative to 475 m. Only Python, NumPy and Pillow
with libtiff are needed. See the locality survey for attribution.
"""
from pathlib import Path
import sys

import numpy as np
from dmr5 import mosaic

BANDS = [
    (8594200000, 7600000, 8134, 0, 9486575962),
    (8946200000, 7500000, 23029, 1, 9851353125),
    (9304500000, 7600000, 97798, 0, 10222584818),
    (9667900000, 6950000, 20438, 0, 10598655566),
    (10035000000, 4100000, 31392, 0, 10978589358),
    (10038400000, 4200000, 74100, 1, 10982092732),
]
# SHA-256 of the selected LZW tiles in row-major order.
DIGEST = 'eb3402e878740361a49b8e6e7770f707dc50354bb0035f2f8036660c6dad4ea6'


def resample(data):
    z, x = np.mgrid[-2464:-319:4, -288:1601:4]
    u = 1.02802445*x - .01115528*z - 717.96649
    v = .01115528*x + 1.02802445*z + 1635.44136
    # EPSG:8353 to zero-based pixel centres via dmr5_jtsk03.tfw.
    px = u - 255840 + 594412.4998999861 - 2635*128
    py = v + 1167770 - 1132310.4999001247 - 268*128
    i, j = np.floor(px).astype(int), np.floor(py).astype(int)
    if min(i.min(), j.min()) < 0 or max(i.max(), j.max()) >= 2559:
        raise ValueError('Sampling outside mosaic')
    s, t = px-i, py-j
    alt = ((1-t)*((1-s)*data[j,i] + s*data[j,i+1]) +
           t*((1-s)*data[j+1,i] + s*data[j+1,i+1]))
    if not np.all((alt > 200) & (alt < 800)):
        raise ValueError('Invalid elevation')
    return np.rint(100*(alt-475)).astype(int)


if __name__ == '__main__':
    cache, out = map(Path, sys.argv[1:])
    cache.mkdir(parents=True, exist_ok=True)
    result = resample(mosaic(cache, BANDS, range(268, 288), range(2635, 2655), DIGEST))
    out.mkdir(parents=True, exist_ok=True)
    for first in range(0, len(result), 40):
        np.savetxt(out / f'dmr-{first:03}.csv', result[first:first+40], fmt='%d', delimiter=',')
    print(result.shape, result.min(), result.max())
