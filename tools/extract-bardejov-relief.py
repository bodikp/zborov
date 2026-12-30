"""Sample the MP-100 N49 E021 surface for distant terrain, never street grades.

python3 tools/extract-bardejov-relief.py dem.tif > places/sk/localities/bardejov/relief.json
Requires rasterio and pyproj. See the locality README for source and credit.
"""
from hashlib import sha256
from pathlib import Path
import sys

from pyproj import Transformer
import rasterio

source = Path(sys.argv[1])
if sha256(source.read_bytes()).hexdigest() != '5a687404bf0bbbc0d3d9c5fc99eafb520a441d42605d856b25da7a1c86e6c185':
    raise ValueError('Expected MP-100 N49 E021')
with rasterio.open(source) as tile:
    project = Transformer.from_crs(32634, tile.crs, always_xy=True)
    rows = []
    for z in range(-1200, 1601, 100):
        sites = (project.transform(520000+x, 5460000-z) for x in range(-1300, 1301, 100))
        heights = [round(float(v[0])) for v in tile.sample(sites)]
        if not all(200 < h < 650 for h in heights):
            raise ValueError('Invalid surface sample')
        rows.append('  [' + ','.join(map(str, heights)) + ']')
    print('{"x":-1300,"z":-1200,"step":100,"heights":[')
    print(',\n'.join(rows))
    print(']}')
