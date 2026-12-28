"""Infer street-side hard surfaces from the local 2025 orthophoto tiles.

From the repository root, pass the survey directory. Output metric runs for
the existing terrain map. No imagery or per-pixel colour samples are stored.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

geo = Path('places/sk/localities/zborov/geo')
tiles = Path(sys.argv[1])
size = (2000, 2304)
# Survey origin -988,-868. Pool 4 x 4 pixels, then sample the same
# metre-cell centres as the terrain renderer, with north at the top.
score = np.zeros((15 * 256, 13 * 256), dtype=np.uint8)
for j in range(15):
    for i in range(13):
        with Image.open(tiles / f'{i}-{j}.webp') as image:
            assert image.size == (1024, 1024)
            r, g, b = np.asarray(image.convert('RGB'), dtype=np.int16).transpose(2, 0, 1)
        neutral = ((g >= 119) & (g < 249) & (abs(g-r) < 16) &
                   (abs(g-b) < 21) & (2*g-r-b < 18))
        score[j*256:(j+1)*256, i*256:(i+1)*256] = neutral.reshape(
            256, 4, 256, 4).sum((1, 3))

x = (np.arange(size[0]) + .5 - 12) / .6 - .5
z = (np.arange(size[1]) + .5 - 32) / .6 - .5
candidate = nd.map_coordinates(score, np.meshgrid(z, x, indexing='ij'), order=1) >= 11

def project(points):
    return [(round(x+999.5), round(z+899.5)) for x, z in points]

def read(name):
    return json.loads((geo / name).read_text())

# Separate roof glare and water from hard ground. Require nearby buildings
# and direct adjacency to a mapped lane, so a bare field is not a plaza.
roof = Image.new('1', size)
draw = ImageDraw.Draw(roof)
for _, eaves, *_ in read('buildings.json').values():
    draw.polygon(project(eaves), fill=1)
buildings = np.asarray(roof)
water = Image.new('1', size)
ImageDraw.Draw(water).line(project(read('water.json')), fill=1, width=10)
lane = Image.new('1', size)
draw = ImageDraw.Draw(lane)
for width, points, widths, *_ in read('roads.json'):
    path = project(points)
    for i in range(len(path)-1):
        draw.line(path[i:i+2], fill=1, width=max(1, round(widths[i] if widths else width)))
roads = np.asarray(lane)
clear = ~buildings & ~np.asarray(water)
candidate &= clear & ~roads
candidate = nd.binary_closing(candidate) & clear & ~roads
candidate &= nd.maximum_filter(buildings, size=45)
candidate &= nd.maximum_filter(roads, size=41)
# Require broad patches with a road-facing edge. Do not infer individual
# kerbs or new drivable routes from a continuous pale band.
labels, count = nd.label(candidate)
area = np.bincount(labels.ravel())
contact = np.bincount(labels[nd.binary_dilation(roads, iterations=2)], minlength=count+1)
core = np.bincount(labels[nd.binary_erosion(candidate)], minlength=count+1)
depth = np.bincount(labels[~nd.binary_dilation(roads, iterations=3)], minlength=count+1)
keep = (area >= 18) & (contact >= 3) & (core >= 3) & (depth >= 7)
keep[0] = False
paved = nd.binary_opening(keep[labels])
paved = nd.binary_closing(paved, iterations=2) & clear & ~roads
# Bridge raster rounding at lane edges. Road paint has rendering priority.
paved |= roads & nd.binary_dilation(paved)
# The market square continues under cars and shadows. Perimeters read
# directly in the survey frame avoid holes where the colour test fails.
square = Image.new('1', size)
draw = ImageDraw.Draw(square)
for ring in [
    [(159,117),(175,117),(178,126),(181,133),(189,134),(206,133),(171,152),(160,146)],
    [(174,147),(210,134),(238,118),(255,110),(257,119),(278,122),(278,128),
     (270,131),(248,136),(219,144),(203,150),(181,155),(178,163),(171,161)],
    [(159,78),(171,78),(171,91),(165,93),(166,120),(158,120)],
    [(155,34),(165,34),(168,48),(160,51),(162,66),(154,67)],
]:
    draw.polygon(project(ring), fill=1)
manual = np.asarray(square)
print('direct trace', manual.sum(), 'additional candidates', (paved & ~manual).sum(),
      'outside mapped lane', ((paved | manual) & ~roads).sum(), file=sys.stderr)
paved |= manual

runs = []
for j, row in enumerate(paved):
    edges = np.flatnonzero(np.diff(np.r_[False, row, False]))
    if len(edges):
        runs.append([j-900, *(edges-1000).tolist()])
print(json.dumps(runs, separators=(',', ':')))
