"""Local top-down check. Input comes from PLANTING_SURVEY in checks/centre.mjs.

Run with the exported JSON, the licensed MP-167 survey directory and a PNG
destination. Never package the resulting imagery with the public Lab.
"""
import json
import sys
from pathlib import Path
from math import hypot
from PIL import Image, ImageDraw

data = json.loads(Path(sys.argv[1]).read_text())
tiles = Path(sys.argv[2])
width = 480
sheet = Image.new('RGB', (width * 2, width * 3 + 26), 'white')
draw = ImageDraw.Draw(sheet)

# Pick three non-overlapping, densely planted blocks, including kitchen beds.
rows = data['yard']
blocks = []
for _ in range(3):
    choices = [(b['x'], b['z']) for b in rows
               if b['form'] == 'kitchen' and all(hypot(b['x']-x, b['z']-z) > 120 for x, z in blocks)]
    if not choices:
        break
    def score(p):
        return sum(max(abs(b['x']-p[0]), abs(b['z']-p[1])) < 34 for b in rows)
    blocks.append(max(choices, key=score))

for index, (x, z) in enumerate(blocks):
    left = round((x+988)/.15-width/2)
    top = round((z+868)/.15-width/2)
    y = index*width
    crop = Image.new('RGB', (width, width))
    for j in range(top//1024, (top+width-1)//1024+1):
        for i in range(left//1024, (left+width-1)//1024+1):
            with Image.open(tiles/f'{i}-{j}.webp') as image:
                crop.paste(image, (i*1024-left, j*1024-top))
    sheet.paste(crop, (0,y))
    overlay = ImageDraw.Draw(crop)
    def mark(u, v, color):
        a, b = (u+988)/.15-left, (v+868)/.15-top
        overlay.ellipse((a-5,b-5,a+5,b+5), outline=color, width=2)
    for u,v,*_ in data['trees']:
        mark(u,v,'cyan')
    for bed in rows:
        mark(bed['x'],bed['z'],'magenta' if bed['form']=='kitchen' else 'yellow')
    sheet.paste(crop, (width,y))
    print(x,z,score((x,z)))
draw.text((5,3*width+5),'MP-167 Ortofotomozaika SR 2025 © GKÚ Bratislava, NLC (CC BY 4.0) | cyan: canopy, yellow: shrub, magenta: inferred crop',fill='black')
sheet.save(sys.argv[3])
