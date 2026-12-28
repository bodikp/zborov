"""Sample the local 2025 survey for textured vegetation near buildings.

Run from repository root with the private survey directory as the argument.
Print only candidate centres and matching run lengths in the survey frame.
No photographic pixels or property classifications enter the public model.
"""
import json
import sys
from pathlib import Path
from collections import defaultdict
from math import hypot, floor

import numpy as np
from PIL import Image

geo = Path('places/sk/localities/zborov/geo')
tiles = Path(sys.argv[1])
# 15 cm pixels, 8 by 8 pixels per ground cell. Select green, internally
# textured patches over smooth lawn, asphalt, dark shadow and bare soil.
cover = np.zeros((15 * 128, 13 * 128), dtype=bool)
for j in range(15):
    for i in range(13):
        with Image.open(tiles / f'{i}-{j}.webp') as image:
            assert image.size == (1024, 1024)
            r, g, b = np.asarray(image.convert('RGB'), dtype=np.int16).T.swapaxes(1, 2)
        green = (g > 48) & (g > r + 4) & (g > b + 13) & (2*g - r - b > 34)
        def cells(channel):
            return channel.reshape(128, 8, 128, 8).transpose(0, 2, 1, 3)
        # Texture within the patch, downweight a single straight shadow edge.
        v = cells(g)
        rough = (np.abs(np.diff(v, axis=2)).mean((2, 3)) +
                 np.abs(np.diff(v, axis=3)).mean((2, 3))) / 2
        cover[j*128:(j+1)*128, i*128:(i+1)*128] = (
            (cells(green).mean((2, 3)) >= .70) & (rough > 7.5))

# Isolated pixels are unreliable. Keep contiguous groups in the vicinity
# of mapped structures. Existing canopy observations take priority.
radius = np.zeros_like(cover)
def disk(x, z, metres, state):
    u, v = (x+988)/1.2-.5, (z+868)/1.2-.5
    r = metres/1.2
    x0, y0 = max(0, int(u-r)), max(0, int(v-r))
    x1, y1 = min(radius.shape[1], int(u+r+2)), min(radius.shape[0], int(v+r+2))
    if x1 <= x0 or y1 <= y0:
        return
    y, x = np.ogrid[y0:y1, x0:x1]
    radius[y0:y1, x0:x1][(x-u)**2+(y-v)**2 <= r*r] = state

for ring, *_ in json.loads((geo/'buildings.json').read_text()).values():
    for x, z in ring:
        disk(x, z, 15, True)
for x, z, h in json.loads((geo/'tree25.json').read_text()):
    disk(x, z, max(2.4, h*.32), False)

# Prefer the centre of an uninterrupted three-cell run. Retain a shorter
# pair when that is all the image supports. Axes are approximate.
groups = []
for n in [3, 2]:
    for dx, dz in [(1,0), (0,1), (1,1), (1,-1)]:
        runs = cover.copy()
        runs[-2:, :] = runs[:2, :] = runs[:, -2:] = False
        for k in range(1, n):
            runs &= np.roll(cover, (-k*dz, -k*dx), axis=(0,1))
        for j, i in zip(*np.where(runs & radius)):
            if not all(radius[j+k*dz, i+k*dx] for k in range(n)):
                continue
            u = round(float((i+.5+(n-1)*dx/2)*1.2-988), 2)
            v = round(float((j+.5+(n-1)*dz/2)*1.2-868), 2)
            groups.append([u, v, dx, dz, n])
            disk(u, v, 3, False)
# Link runs to nearby mapped buildings for efficient lookup. The nearest
# wall does not establish which parcel owns the vegetation.
buckets = defaultdict(list)
lots = json.loads((geo/'source.json').read_text())['lots']
for key, (ring, *_) in json.loads((geo/'buildings.json').read_text()).items():
    xs, zs = zip(*ring)
    for i in range(floor((min(xs)-12)/20), floor((max(xs)+12)/20)+1):
        for j in range(floor((min(zs)-12)/20), floor((max(zs)+12)/20)+1):
            buckets[i,j].append((key,ring))

def distance(x,z,ring):
    inside = False
    best = 12
    for i,(a,b) in enumerate(ring):
        c,d = ring[i-1]
        u,v = c-a,d-b
        if (b>z)!=(d>z) and x<a+(z-b)*u/v:
            inside = not inside
        t = min(1,max(0,((x-a)*u+(z-b)*v)/(u*u+v*v or 1)))
        best = min(best,hypot(x-a-u*t,z-b-v*t))
    return 0 if inside else best

beds = defaultdict(list)
for x,z,dx,dz,n in groups:
    near = buckets[floor(x/20), floor(z/20)]
    dist, key = min(((distance(x,z,ring), key) for key,ring in near), default=(12, None))
    if 1.8 <= dist < 12 and lots[key][2]:
        beds[key].append([x,z,dx,dz,n])
print(json.dumps(beds, sort_keys=True, separators=(',', ':')))
