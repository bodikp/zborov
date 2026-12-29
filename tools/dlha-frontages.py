"""Fit inferred frontages to the survey without treating plot limits as measured."""
import json
import math
from pathlib import Path

from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union

place = Path('places/sk/localities/dlha-luka')
survey = json.loads((place / 'survey.json').read_text())
fixed = json.loads((place / 'frontage.json').read_text())
widths = {'primary': 3.6, 'tertiary': 2.65, 'residential': 2.65, 'service': 1.65}
segments, lanes = [], []
for way in survey['ways']:
    points = way['points']
    radius = widths.get(way['kind'], 4.8 if way['kind'] == 'stream' else 1.2)
    lanes.append(LineString(points).buffer(radius))
    if way['kind'] in widths:
        for a, b in zip(points, points[1:]):
            segments.append((a, b, radius))
keep = [LineString([(x,z),(u,v)]).buffer(4) for _,x,z,u,v,*_ in fixed['plots']]
sites = [Polygon(l['ring']).buffer(.4) for l in survey['lots']]
obstacles = unary_union(sites + lanes + keep)
occupied = []
patterns = ['wire', 'steel', 'iron', 'timber', 'slat', 'masonry']
forms = ['hedge', 'loose', 'bank', 'round', 'screen', 'spread']
rows = []
for lot in survey['lots']:
    x, z = lot['at']
    if lot['kind'] not in ('house','yes','detached','bungalow') or lot['width'] < 6 or lot['depth'] < 5:
        continue
    if lot['id'] in [p[0] for p in fixed['plots']] or lot['id'] == fixed['spring']['way']:
        continue
    best = 1e6
    for (u,v),(X,Z),r in segments:
        length = math.hypot(X-u,Z-v)
        if length < 1:
            continue
        a,b = (X-u)/length,(Z-v)/length
        p = min(length,max(0,(x-u)*a+(z-v)*b))
        d = math.hypot(x-u-a*p,z-v-b*p)
        if d < best:
            best = d
            fit = (u+a*p,v+b*p,a,b,r)
    u,v,a,b,r = fit
    side = 1 if (u-x)*(-b)+(v-z)*a > 0 else -1
    if side*(math.cos(lot['yaw'])*a-math.sin(lot['yaw'])*b) < .92:
        continue
    gap = best-r-lot['depth']/2
    if not 7.2 <= gap <= 16:
        continue
    width = min(17,lot['width']+3)
    def point(i, offset):
        return (round(u+a*i+side*b*offset,2),round(v+b*i-side*a*offset,2))
    yard = Polygon([point(i*width/2,r+j) for i,j in [(-1,.2),(1,.2),(1,6.7),(-1,6.7)]])
    if obstacles.intersects(yard) or any(yard.intersects(other) for other in occupied):
        continue
    occupied.append(yard)
    key = int(lot['id'])
    rows.append([lot['id'],*point(-width/2,r+2.12),*point(width/2,r+2.12),
                 side,patterns[key%6],forms[key//7%6]])
(place/'inferred-frontages.json').write_text('[\n  '+',\n  '.join(map(json.dumps,rows))+'\n]\n')
print(len(rows),'clear inferred frontages')
