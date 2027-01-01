"""Independent spatial plans for numeric L1 experiments. All distances in metres."""
import math
import json
from hashlib import blake2b

import numpy as np
from shapely import LineString, Point, STRtree, total_bounds, get_parts

from shapely.ops import polygonize, unary_union
from frontages import arrange
from access import line_points
from survey import ROOT, Terrain, geometry, read_grid

WIDTH = dict(primary=7.3, secondary=6.7, tertiary=5.9, residential=5.25, service=3.4,
             track=2.8, footway=1.55, cycleway=2, path=1.1, steps=1.7, pedestrian=6)
MOTOR = {'primary','secondary','tertiary','residential','service'}
OUTBUILDINGS = {'garage','carport','shed','farm_auxiliary','roof'}


def seed(key):
    return int.from_bytes(blake2b(key.encode(), digest_size=4).digest(), 'little')


def xy(p):
    return [round(p.x, 2), round(p.y, 2)]


def network(ways):
    water = [dict(id=k, points=list(line.coords), width=min(5, 1.3+line.length/700))
             for k,kind,line,*_ in ways if kind=='stream']
    lines = [line for _,kind,line,*_ in ways if kind=='stream']
    roads = []
    for k,kind,line,tag,name,surface in ways:
        if kind=='stream' or line.length<.1:
            continue
        bridges = []
        if tag:
            bridges.append([0,round(line.length,2)])
        else:
            for stream, row in zip(lines,water):
                for cross in get_parts(line.intersection(stream)):
                    if cross.geom_type=='Point':
                        s = line.project(cross)
                        r = row['width']*.7+1.5
                        bridges.append([max(0,s-r), min(s+r,line.length)])
        roads.append(dict(id=k, kind=kind, width=WIDTH[kind], points=list(line.coords),
                          bridges=bridges))
        if surface:
            roads[-1]['surface']=surface
    return roads,water


def paved_squares(ways):
    # A closed ring of streets sharing a square name and stone surface gives
    # evidence of a plaza. Do not fill ordinary residential blocks or parks.
    by_name={}
    for _,kind,line,_,name,surface in ways:
        if name and 'námestie' in name.casefold() and surface in ('sett','paving_stones','cobblestone'):
            by_name.setdefault(name,[]).append(line)
    return [p for group in by_name.values() for p in polygonize(unary_union(group))
            if 220<p.area<40000]


def shared_fronts(buildings,polys):
    """Separate probable attached rear wings from independent street doors."""
    by_id={b['id']:i for i,b in enumerate(buildings)}
    for b,p in zip(buildings,polys):
        if 'front' in b or b['type']!='main' or b['tag']!='yes' or b['address']:
            continue
        links=[]
        for key in b.get('joins',[]):
            i=by_id[key]
            host=buildings[i]
            if host['type']!='main' or 'front' not in host:
                continue
            length=p.boundary.intersection(polys[i].boundary).length
            if length>2.4 and p.area<polys[i].area*1.6:
                links.append((-length,key))
        if links:
            b['sharedFront']=min(links)[1]


def envelope(lot):
    key, poly, tag, address, floors, h, scope = lot
    edges = np.diff(np.array(poly.minimum_rotated_rectangle.exterior.coords[:3]),axis=0)
    long = max(edges,key=np.linalg.norm)
    width = min(map(np.linalg.norm,edges))
    service = tag in OUTBUILDINGS or (tag=='yes' and not address and poly.area<45)
    peak = float(h['height_p95'] or 0)
    fitted = bool(h['ridge_deg'])
    trusted = not h['flags']
    if not trusted:
        peak = 3.3 if service else (floors or (2 if poly.area>160 else 1))*2.95+2.5
    angle = math.degrees(math.atan2(long[1],long[0]))
    if fitted:
        # Rotate the survey bearing into local axes, retaining measured walls.
        angle += ((float(h['ridge_deg'])-90-angle+90)%180-90)
    pitch = float(h['pitch_deg'] or (17 if service else 32))
    rise = max(.1,min(width*.5*math.tan(math.radians(pitch)),peak-(2.4 if service else 2.85),4.6))
    if trusted and not service and peak>8 and not fitted:
        # Multi-storey townhouses often have a steep roof and high ceilings.
        # Bound the estimated eave by the lower measured roof returns.
        rise=max(rise,min(peak-float(h['height_p10']),peak*.46,8.5))
    if (width>18 and rise<5) or (trusted and peak-float(h['height_median'])<.38):
        rise = .1
    return dict(id=key, scope=scope, tag=tag, address=address, ring=list(poly.exterior.coords[:-1]),
                type='service' if service else 'main', center=xy(poly.centroid),
                angle=round(angle,3), peak=round(peak,2), rise=round(rise,2),
                floors=floors or max(1,round((peak-rise)/3)), seed=seed(key),
                estimate='fallback' if not trusted else ('profile' if fitted else 'surface'))


def nearby(index, shape, radius):
    return sorted(index.query(shape,predicate='dwithin',distance=radius))


def frontage(poly, index, lines, roads):
    # Compare actual wall normals with several street candidates at a corner.
    options = []
    for j in nearby(index,poly,45):
        road, line = roads[j], lines[j]
        if road['kind'] not in MOTOR | {'pedestrian','track','footway','path'}:
            continue
        for i,(a,b) in enumerate(zip(poly.exterior.coords, list(poly.exterior.coords)[1:])):
            w = math.dist(a,b)
            if w<2.15:
                continue
            x,z = (a[0]+b[0])/2,(a[1]+b[1])/2
            target = line.interpolate(line.project(Point(x,z)))
            dx,dz = target.x-x,target.y-z
            d = math.hypot(dx,dz)
            facing = ((a[1]-b[1])*dx+(b[0]-a[0])*dz)/(w*max(.01,d))
            if facing<.48:
                continue
            score = d+8*(1-facing)-.25*min(10,w)+(4 if road['kind'] in ('track','service') else 0)
            # Use a public path when the building has no clear street approach.
            if road['kind'] in ('footway','path'):
                score+=12
            options.append((score,i,j,Point(x,z),target))
    return sorted(options,key=lambda opt:opt[:3])


def plan(place, folder, *, profiles=True):
    profile_path = ROOT/'places/sk/localities'/place/'worlds/2026/frontage.json'
    profile = json.loads(profile_path.read_text()) if profiles and profile_path.exists() else {}

    # Address observations are applied only in the existing worlds. Keep
    # them out of the statistical comparison, including the plan metadata.
    profile.pop('accessObservations',None)
    profile.pop('reviewedOpenings',None)
    if profile:
        for key in ('sharedEntry','trackShare','courtShare'):
            if not 0<=profile[key]<=1:
                raise ValueError(f'{key} must be a fraction')
    lots,ways = geometry(place)
    polys = [l[1] for l in lots]
    terrain = Terrain(place, read_grid(folder,place),total_bounds(polys))
    buildings = [envelope(lot) for lot in lots]
    roads,water = network(ways)
    lines = [LineString(r['points']) for r in roads]
    index, walls = STRtree(lines), STRtree(polys)
    # A class width is a default. Keep the mapped walls and trim inferred
    # paving locally wherever that width would put the carriageway indoors.
    for road,line in zip(roads,lines):
        shape=line.buffer(road['width']/2)
        conflicts=[buildings[j]['id'] for j in sorted(walls.query(shape,predicate='intersects'))]
        if conflicts:
            road['cutouts']=conflicts
    streams = STRtree([LineString(w['points']).buffer(w['width']/2+.1) for w in water])
    plazas=paved_squares(ways)
    for b,poly in zip(buildings,polys):
        if any(poly.distance(p)<15 for p in plazas):
            b['square']=True
    paths = []
    for n,(b,poly) in enumerate(zip(buildings,polys)):
        adjacent = nearby(walls,poly,8)
        if b['type']=='service':
            options = [(poly.distance(polys[i]),buildings[i]['id']) for i in adjacent
                       if buildings[i]['type']=='main']
            if options:
                b['parent'] = min(options)[1]
        shared = [buildings[i]['id'] for i in adjacent if i!=n and
                  poly.boundary.intersection(polys[i].boundary).length>.8]
        if shared:
            b['joins'] = shared
        fits = frontage(poly,index,lines,roads)
        if not fits:
            continue
        garage = b['tag']=='garage'
        if b['type']=='service' and not garage:
            continue
        # Fronts facing a blocked projection can still reach an offset
        # gate. Try the direct options first and avoid lengthy detours.
        def routes():
            for _,i,j,door,target in fits:
                yield i,j,door,target,False
            if garage or (b.get('joins') and not b['address'] and b['tag']=='yes'):
                return
            for _,i,j,door,target in fits[:6]:
                line=lines[j]
                s=line.project(target)
                for offset in (4,-4,8,-8,12,-12):
                    if 0<s+offset<line.length and abs(offset)<door.distance(target):
                        yield i,j,door,line.interpolate(s+offset),True
        flush=None
        for i,j,door,target,offset in routes():
            if garage and roads[j]['kind'] not in MOTOR:
                continue
            reach = door.distance(target)-roads[j]['width']/2
            if reach<.15:
                if reach>=-.5 and flush is None:
                    flush=(roads[j]['id'],i)
                if flush and roads[j]['kind'] in ('pedestrian','footway'):
                    break
                continue
            if reach>40 or (reach>24 and (garage or b.get("joins") and not b["address"])):
                continue
            a=b['ring'][i]
            c=b['ring'][(i+1)%len(b['ring'])]
            length=min(.9,reach*.65)/math.dist(a,c)
            landing=(door.x+(a[1]-c[1])*length,door.y+(c[0]-a[0])*length)
            gate=LineString([door,target]).interpolate(reach+.07)
            if offset:
                # End at the real kerb even with an oblique approach.
                cut=LineString([landing,target]).difference(lines[j].buffer(roads[j]['width']/2-.04))
                if cut.geom_type!='LineString' or cut.is_empty or cut.length<1.2:
                    continue
                gate=Point(cut.coords[-1])
            path=LineString([door,landing,gate])
            width=2.65 if garage else 1.15
            strip=path.buffer(width/2,cap_style=2)
            if strip.intersection(poly).area>.01 or len(streams.query(strip,predicate='intersects')):
                continue
            if any(k!=n for k in nearby(walls,strip,.025)):
                continue
            if abs(terrain.at(*landing)-terrain.at(gate.x,gate.y))>reach*(.2 if garage else .35)+.25:
                continue
            if (offset or reach>24) and terrain.clearance(landing,gate.coords[0],width)>.165:
                continue
            b.update(street=roads[j]['id'],front=i)
            paths.append(dict(id=b['id'],points=line_points(path),width=width))
            break
        if flush and 'front' not in b:
            b.update(street=flush[0],front=flush[1],flush=True)
    shared_fronts(buildings,polys)
    sidewalks,fences,zones = arrange(buildings,polys,roads,lines,water,paths,terrain,profile)
    avoid = STRtree(zones)
    # A peak can lie over a stream, driveway or hedge even when the
    # trunk stands beside it. Search the measured crown for free ground.
    trees=terrain.plant(avoid,walls)
    return dict(place=place,**({"profile":profile} if profile else {}),squares=[line_points(p.exterior) for p in plazas],terrain=terrain.record(),roads=roads,water=water,buildings=buildings,
                paths=paths,trees=trees,fences=fences,sidewalks=sidewalks,
                shrubs=list(terrain.undergrowth(avoid,trees)))


def summary(data):
    houses = data['buildings']
    return dict(place=data['place'],survey=sum(b['scope']=='survey' for b in houses),
                buildings=len(houses),linked=sum('parent' in b for b in houses),
                roads=len(data['roads']),water=len(data['water']),
                bridges=sum(len(r['bridges']) for r in data['roads']),
                walks=sum(p['width']<=2 for p in data['paths']),drives=sum(p['width']>2 for p in data['paths']),
                sidewalks=len(data["sidewalks"]),fences=len(data['fences']),trees=len(data['trees']))
