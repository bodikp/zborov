"""Private triage against the 2025 orthophoto. No image pixels in the report.
Run after geo/project.mjs --village with the export path and survey directory.
"""
import csv, json, sys
from pathlib import Path
from collections import Counter
from PIL import Image, ImageDraw
import numpy as np
from scipy.ndimage import binary_erosion, maximum_filter
from scipy.spatial import cKDTree

out, tiles = map(Path, sys.argv[1:])
geo = Path('places/sk/localities/zborov/geo')
read = lambda file: json.loads(file.read_text())
lots = read(geo/'buildings.json')
poses = read(out/'emitted.json')['poses']
plants = read(out/'planting.json')
observed = np.array(read(geo/'tree25.json'))[:, :2]
roots = np.array(plants['roots'])[:, :2]
# One luminance and one vegetation plane in the registered 15 cm grid.
light = np.empty((15*1024,13*1024),dtype=np.uint8)
green = np.empty_like(light,dtype=bool)
for j in range(15):
    for i in range(13):
        with Image.open(tiles/f'{i}-{j}.webp') as tile:
            region = np.s_[j*1024:(j+1)*1024,i*1024:(i+1)*1024]
            light[region] = np.asarray(tile.convert('L'))
            r,g,b = np.asarray(tile.convert('RGB'),dtype=np.int16).transpose(2,0,1)
            green[region] = (g>48)&(g>r+4)&(g>b+13)&(2*g-r-b>34)

def pixel(xz):
    return np.rint((np.asarray(xz)+[988,868])/.15).astype(int)

def green_near(p):
    x,y = pixel(p)
    if not (7<=y<len(green)-7 and 7<=x<green.shape[1]-7):
        return False
    return green[y-7:y+7,x-7:x+7].mean() >= .35

def roof(p):
    # Render the union of the projected roof faces, excluding interior seams.
    rings=[pixel(v) for m,_,_,v in p.get('faces',[]) if m in ('metal','ceramic','slate','tile','standing','clay','ribbed')]
    if not rings:
        return 'no mask',''
    coords=np.concatenate(rings)
    a,b=coords.min(0)-10
    c,d=coords.max(0)+11
    if a<0 or b<0 or c>light.shape[1] or d>light.shape[0]:
        return 'outside',''
    canvas=Image.new('1',(c-a,d-b))
    draw=ImageDraw.Draw(canvas)
    for ring in rings:
        draw.polygon([tuple(v) for v in ring-[a,b]],fill=1)
    mask=np.asarray(canvas)
    edge=mask & ~binary_erosion(mask)
    # Screen for nearby contrast only. Shadows and other edges can also pass.
    lum=light[b:d,a:c].astype(float)
    dy,dx=np.gradient(lum)
    contrast=maximum_filter(np.hypot(dx,dy),size=7)
    if not edge.any():
        return 'no mask',''
    rate=(contrast[edge]>=24).mean()
    return ('inspect' if rate<.65 else 'contrast found'),round(rate,3)

registered=cKDTree(observed)
model=cKDTree(roots)
visible=np.array([green_near(p) for p in observed])
supported=np.array([green_near(p) for p in roots])
near=model.query(observed)[0]<=4
rows=[]
for key,lot in lots.items():
    centre=np.mean(lot[0],axis=0)
    ids=[i for i in registered.query_ball_point(centre,20) if visible[i]]
    trees=model.query_ball_point(centre,20)
    p=poses[key]
    owner=p.get('coveredBy',key)
    status,score=roof(poses[owner])
    rows.append([key,owner,len(ids),sum(not near[i] for i in ids),len(trees),
                 sum(not supported[i] for i in trees),status,score])
height_file=out/'heights.json'
heights={r['id']:r for r in read(height_file)} if height_file.exists() else {}
fields=['template','material','shared','observed','height','delta'] if heights else []
with (out/'aerial.csv').open('w',newline='') as f:
    w=csv.writer(f)
    w.writerow(['building','roof_owner','green_canopy_candidates_20m','without_root_4m',
                'model_roots_20m','weak_green_at_root','roof_screen','edge_contrast_fraction']+fields)
    for row in rows:
        data=heights.get(row[0],{})
        w.writerow(row+[data.get(k) for k in fields])
print('records',len(rows),'with candidates',sum(r[2]>0 for r in rows),
      'any missing',sum(r[3]>0 for r in rows),'none matched',sum(r[2]==r[3]>0 for r in rows),
      'weak green',sum(r[5]>0 for r in rows),'roof',Counter(r[6] for r in rows))

# A deliberately difficult starting point for each template, not a prevalence sample.
scores={r[0]:r[-1] if r[-1]!='' else -1 for r in rows}
chosen={}
for row in sorted(read(out/'centre.json'),key=lambda r:scores[r['id']]):
    if row.get('template') and row.get('num'):
        chosen.setdefault(row['template'],row['id'])
(out/'template-review.json').write_text(json.dumps(list(chosen.values())))

# A party gable is often invisible from above. Keep the per-property
# screen, and separately test each block's exterior silhouette.
party_file=out/'parties.json'
if party_file.exists():
    from collections import defaultdict
    walls=defaultdict(list)
    neighbours=defaultdict(set)
    for key,indices in read(party_file).items():
        ring=lots[key][0]
        for i in indices:
            wall=tuple(sorted((tuple(ring[i]),tuple(ring[(i+1)%len(ring)]))))
            walls[wall].append(key)
    for left,right in walls.values():
        neighbours[left].add(right)
        neighbours[right].add(left)
    with (out/'terraces.csv').open('w',newline='') as f:
        w=csv.writer(f)
        w.writerow(['buildings','roof_screen','edge_contrast_fraction'])
        while neighbours:
            todo=[min(neighbours)]
            row=set()
            while todo:
                key=todo.pop()
                if key not in row:
                    row.add(key)
                    todo.extend(neighbours.pop(key))
            ids=sorted(row)
            faces=[face for key in ids for face in poses[key]['faces']]
            w.writerow([' '.join(ids),*roof({'faces':faces})])
