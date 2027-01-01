"""Allocate public margins first, then vehicle access and enclosure in the remaining space."""
from collections import defaultdict
import math

from shapely import LineString, Point, STRtree, get_parts, union_all
from shapely.geometry import CAP_STYLE

from access import line_points, shift, unit, rear_paths


def parts(line, index, zones, minimum):
    hits = index.query(line, predicate='intersects')
    if len(hits):
        line = line.difference(union_all([zones[j] for j in sorted(hits)]))
    for piece in get_parts(line):
        if piece.geom_type=='LineString' and piece.length>minimum:
            yield piece


def cells(shape):
    """Local buckets for incremental placement of parking strips."""
    x0,z0,x1,z1=shape.bounds
    for u in range(math.floor(x0/20),math.floor(x1/20)+1):
        for v in range(math.floor(z0/20),math.floor(z1/20)+1):
            yield u,v


def walk_verge(profile, road, side, counts):
    """Return a setback in metres, or None. Positive side is left in XY plan coordinates."""
    default = profile.get('residentialWalks','both') if road['kind']=='residential' else 'both'
    rule = profile.get('walksByWay',{}).get(road['id'],default)
    if isinstance(rule,dict):
        verge = rule.get('verge',0)
        if rule.get('side') not in (-1,1) or not math.isfinite(verge) or verge<0:
            raise ValueError(f'Invalid sidewalk section {rule}')
        return verge if side==rule['side'] else None
    if rule not in ('none','one','both'):
        raise ValueError(f'Unknown sidewalk treatment {rule}')
    if rule=='both' or (rule=='one' and side==(1 if counts[1]>=counts[-1] else -1)):
        return 0
    return None


def fit_parking(buildings, paths, public_index, terrain, profile, roads):
    """Choose the usable width within each setback after accepting all routes.

    A clear side yard can reach a nearby service wing. A shallow or obstructed
    yard keeps the original narrow drive. Never widen into a neighbour's route.
    """
    kinds = {r['id']:r['kind'] for r in roads}
    owners = {b['id']:b for b in buildings}
    wings = defaultdict(list)
    for b in buildings:
        if 'parent' in b:
            wings[b['parent']].append(Point(b['center']))
    occupied = STRtree([LineString(p['points']).buffer(p['width']/2,cap_style=2) for p in paths])
    placed = defaultdict(list)
    for p in paths:
        if '/' not in p['id']:
            continue
        key = p['id'].split('/')[0]
        b = owners[key]
        line = LineString(p['points'])
        a,c = line.coords
        # Independent repeatable draws for finish, layout and gate choice.
        if (b['seed'] & 1023)/1024 >= profile['trackShare']:
            p['surface']='paved'
        def free(test,width):
            # Ignore the centimetres laid into the kerb for the seam.
            strip=LineString([test.interpolate(.35),test.coords[-1]]).buffer(width/2+.04,cap_style=2)
            if any(k>=len(roads) or roads[k]['kind']!='footway'
                   for k in public_index.query(strip,predicate='intersects')):
                return False
            if any(paths[i]['id'].split('/')[0]!=key for i in occupied.query(strip,predicate='intersects')):
                return False
            return not any(strip.intersects(q) for cell in cells(strip) for q in placed[cell])
        # Extend only toward a measured outbuilding, never for variation alone.
        axis=unit(a,c)
        for extra in (8,5,3):
            end=shift(c,axis,extra)
            test=LineString([a,end])
            if not any(w.distance(Point(end))<6 and w.distance(Point(c))>extra for w in wings[key]):
                continue
            if (free(test,2.65) and abs(terrain.at(*end)-terrain.at(*c))<.15*extra
                    and terrain.clearance(c,end,2.65)<.18):
                p.update(points=line_points(test),extended=True)
                line=test
                break
        # Wide aprons are more plausible on a through road. On quieter
        # lanes prefer a single bay and reserve more of the garden.
        quiet = kinds[b['street']] in ('residential','service')
        chance = profile['courtShare'] * (.45 if quiet else 1)
        if (p['surface']=='paved' and (b['seed']>>10 & 1023)/1024 < chance
                and 6<line.length<16):
            for width in ((3.6,) if quiet else (4.8,3.6)):
                if free(line,width) and terrain.clearance(*line.coords,width)<.23:
                    p.update(width=width)
                    break
        if p.get('extended') or p['width']>3:
            strip=line.buffer(p['width']/2+.03,cap_style=2)
            for cell in cells(strip):
                placed[cell].append(strip)


def join_driveways(buildings, paths, public_index, terrain, share):
    """Compare two gates with a single access into a side yard.

    Reconsider only accepted pads. A rejected pad must never leave a walk
    stranded in the garden. Keep the full approach to the original door.
    """
    owners = {b['id']:b for b in buildings}
    parking = {p['id'].split('/')[0]:p for p in paths if '/' in p['id']}
    areas = [LineString(p['points']).buffer(p['width']/2,cap_style=2) for p in paths]
    occupied = STRtree(areas)
    changed = defaultdict(list)
    for walk in paths:
        key = walk['id']
        if key not in parking or 'via' in owners[key]:
            continue
        pad = parking[key]
        drive = LineString(pad['points'])
        door, landing = walk['points'][:2]
        old = LineString(walk['points'][1:])
        # Use solid paving directly. On wheel tracks widen the nearer
        # ribbon for walking, leaving a green centre between the wheels.
        if drive.length<5.35:
            continue
        separation = math.dist(old.coords[-1],drive.coords[0])
        preference = share + .2*(separation<3.5) + .12*(drive.distance(Point(landing))<old.length)
        if (owners[key]['seed']>>20)/4096 >= preference:
            continue
        wheel = pad['surface']=='tracks'
        if wheel:
            drive = min((drive.offset_curve(d) for d in (-.79,.79)),key=lambda l:l.distance(Point(landing)))
        limit = min(drive.length-.65,drive.project(Point(landing)))
        sight = terrain.clearance(landing,old.coords[-1],walk['width'])
        fits = []
        # Join at a right angle where clear, or step away from the
        # foundation first. Protect a continuous 3 m private landing.
        for station in (limit,limit-1.6,limit-3.2):
            if station<3:
                continue
            end = drive.interpolate(station).coords[0]
            run = math.dist(landing,end)
            if run<1.4 or run>min(10,old.length*1.35+1.5):
                continue
            if abs(terrain.at(*landing)-terrain.at(*end))>.18*run:
                continue
            cost = terrain.clearance(landing,end,walk['width'])
            if cost>min(.245,sight+.095):
                continue
            points = [door,landing,end]
            if wheel:
                points.append(drive.coords[0])
            line = LineString(points)
            strip = LineString([landing,end]).buffer(.61,cap_style=2)
            if not line.is_simple or len(public_index.query(strip,predicate='intersects')):
                continue
            if any(paths[k]['id'] not in (key,pad['id']) for k in occupied.query(strip,predicate='intersects')):
                continue
            if any(strip.intersects(q) for cell in cells(strip) for q in changed[cell]):
                continue
            fits.append((cost+.014*run,line))
        if fits:
            walk.update(points=line_points(min(fits,key=lambda f:f[0])[1]),viaDrive=pad['id'])
            strip=LineString(walk['points']).buffer(walk['width']/2,cap_style=2)
            for cell in cells(strip):
                changed[cell].append(strip)


def arrange(buildings, polys, roads, lines, water, paths, terrain, profile):
    reserved = [line.buffer(r['width']/2+.12) for line,r in zip(lines,roads)]
    streams = [LineString(w['points']).buffer(w['width']/2+.55) for w in water]
    public = reserved+streams+[p.buffer(.18) for p in polys]
    public_index = STRtree(public)
    road_by_id = {r['id']:j for j,r in enumerate(roads)}
    groups = defaultdict(list)
    walks = {p['id']:p for p in paths}
    lanes = defaultdict(list)
    for b,poly in zip(buildings,polys):
        if 'street' not in b or b['type']!='main' or b.get('square'):
            continue
        j = road_by_id[b['street']]
        line = lines[j]
        station = line.project(poly.centroid)
        a,c = [line.interpolate(s).coords[0] for s in (max(0,station-3),station+3)]
        axis = unit(a,c)
        normal = (-axis[1],axis[0])
        q = line.interpolate(station).coords[0]
        if math.dist(shift(q,normal,1),b['center'])>math.dist(shift(q,normal,-1),b['center']):
            normal = (-normal[0],-normal[1])
        side = 1 if normal[1]*axis[0]-normal[0]*axis[1]>0 else -1
        groups[j,side].append((station,b['id'],b,poly,axis,normal,q))
    sidewalks = []
    # Cut footway segments around junctions and mapped paths instead of
    # discarding a whole street for a single obstruction.
    buffers = [p.buffer(2.7 if j<len(roads) and roads[j]['kind']=='footway' else .72)
               for j,p in enumerate(public)]
    curb_index = STRtree(buffers)
    for (j,side),group in sorted(groups.items()):
        group.sort()
        stations=[s for s,*_ in group]
        # A dense frontage on a through street is a candidate for an unrecorded walk.
        counts={s:len(groups.get((j,s),())) for s in (-1,1)}
        verge = walk_verge(profile,roads[j],side,counts)
        if (len(group)>=4 and roads[j]['kind'] in ('primary','secondary','tertiary','residential')
                and verge is not None):
            line=lines[j]
            parallels = line.offset_curve(side*(roads[j]['width']/2+1+verge))
            for segment in get_parts(parallels):
                for piece in parts(segment,curb_index,buffers,6):
                    if piece.distance(line)<roads[j]['width']/2+.85:
                        continue
                    ribbon = piece.buffer(.7,cap_style=CAP_STYLE.flat)
                    if len(public_index.query(ribbon,predicate='intersects')):
                        continue
                    # Demand a passable corridor and actual frontage. One
                    # cluster on a long road must not pave its entire length.
                    if not any(piece.distance(line.interpolate(s))<13 for s in stations):
                        continue
                    if terrain.clearance(piece.coords[0],piece.coords[-1],1.35)>.23:
                        continue
                    walk = dict(street=roads[j]['id'],points=line_points(piece),width=1.35)
                    if verge:
                        walk['verge'] = verge
                    sidewalks.append(walk)
        for i,(s,key,b,poly,axis,n,q) in enumerate(group):
            along = [(x-q[0])*axis[0]+(z-q[1])*axis[1] for x,z in b['ring']]
            left = max(min(along)-4, (group[i-1][0]-s)/2 if i else -14)
            right = min(max(along)+4, (group[i+1][0]-s)/2 if i+1<len(group) else 14)
            road = roads[j]
            edge = road['width']/2
            if road['kind'] in ('track','pedestrian','footway') or poly.distance(lines[j])<edge+1:
                continue
            # Candidate open side parking. Neither an invented garage nor a parcel claim.
            candidates=[]
            # Compare both sides in the measured height field. A neighbour can
            # have an asymmetric yard, so the midpoint is a soft preference.
            # A deep setback can fit a short hardstand in front, including
            # narrow plots where neither side gap is wide enough.
            setback=poly.distance(lines[j])-edge
            # Sample the 2.65 m lane at roughly half-metre intervals,
            # from 32 cm wall clearance to just under 2 m. A forecourt
            # occupies open garden and should lose a close tie to a side lane.
            # Its 7 is a cost weight, not a physical offset.
            trials=[(base+sign*gap,gap,setback+3.1)
                    for sign,base in [(-1,min(along)),(1,max(along))]
                    for gap in (1.65,2.1,2.65,3.3)]
            if setback>6 and not b.get('joins'):
                trials.extend((off,7,setback-.65) for off in (min(along)+.85,max(along)-.85)
                              if abs(off)>2.1)
            # A compact closed road loop is a traffic island, not a kerb
            # to back a car onto. Leave mapped garage approaches intact.
            if profile and lines[j].is_ring and lines[j].length<120:
                trials=[]
            for off,gap,run in trials:
                if not left-.45<off<right+.45 or b['tag'] not in ('yes','house','detached','bungalow'):
                    continue
                at=shift(q,axis,off)
                end=shift(at,n,min(17,edge+run))
                foot=lines[j].interpolate(lines[j].project(Point(end)))
                length=Point(end).distance(foot)-edge
                if not 5<length<18:
                    continue
                start=LineString([foot,end]).interpolate(edge-.04).coords[0]
                link=LineString([start,end])
                pad=link.buffer(1.36,cap_style=CAP_STYLE.flat)
                if any(k!=j and not (k<len(roads) and roads[k]['kind']=='footway')
                       for k in public_index.query(pad,predicate='intersects')):
                    continue
                if any(pad.intersects(other) for cell in cells(pad) for other in lanes[cell]):
                    continue
                if abs(terrain.at(*start)-terrain.at(*end))>.15*length:
                    continue
                clutter=terrain.drive_cost(start,end,2.65)
                if clutter>.36:
                    continue
                encroach=max(0,left+1.35-off,off+1.35-right)
                candidates.append((clutter+.011*encroach+.012*gap,off,link,pad))
            if candidates:
                _,_,link,pad=min(candidates,key=lambda row:row[:2])
                paths.append(dict(id=key+'/parking',points=line_points(link),width=2.65,
                                  surface='tracks' if terrain.clearance(*link.coords,2.65)>.105 else 'paved'))
                for cell in cells(pad):
                    lanes[cell].append(pad)
            # Follow the clearest verge opening. Turning onto a side drive
            # avoids routinely putting two separate gates through the fence.
            if key in walks and b['tag'] in ('yes','house','detached','bungalow') and not b.get('joins'):
                walk=walks[key]
                door,landing,gate=walk['points']
                best=terrain.clearance(landing,gate,walk['width'])
                best_points=walk['points']
                choices=[]
                if candidates:
                    # Prefer a separate direct walk unless a shared opening
                    # substantially reduces measured clutter.
                    junction=link.interpolate(link.project(Point(landing)))
                    if junction.distance(Point(link.coords[0]))>1.4:
                        choices.append((link.coords[0],.045))
                length=math.dist(landing,gate)
                if length>2:
                    for factor in (-1,1):
                        tip=shift(gate,axis,factor*min(5.4,1.1*length))
                        foot=lines[j].interpolate(lines[j].project(Point(tip)))
                        tip=LineString([foot,tip]).interpolate(edge-.05)
                        choices.append((tip.coords[0],.012))
                for tip,bias in choices:
                    if math.dist(tip,landing)>length*1.48+1 or math.dist(gate,tip)>14:
                        continue
                    # Keep an offset walk orthogonal at the entry and
                    # verge. The intermediate bend follows the clear side.
                    bend=shift(tip,n,min(.56*length,3.5))
                    test=LineString([landing,bend,tip])
                    # Score the direct sightline to the gate to penalise a
                    # bend that would only hide an obstructed entrance.
                    cost=terrain.clearance(landing,tip,walk['width'])+bias
                    if cost+.013>=best:
                        continue
                    strip=test.buffer(.62,cap_style=2)
                    if any(k!=j and not (k<len(roads) and roads[k]['kind']=='footway')
                           for k in public_index.query(strip,predicate='intersects')):
                        continue
                    if abs(terrain.at(*tip)-terrain.at(*landing))>.3*math.dist(landing,tip):
                        continue
                    best=cost
                    best_points=line_points(LineString([door,landing,bend,tip]))
                walk['points']=best_points
            if key in walks and right-left>2:
                # Follow the road station interval, so two plots split the same gap.
                offset=edge+2.3
                # Span the space between the kerb and the wall on deeper sites.
                start, end = [shift(shift(q,axis,off),n,offset) for off in (left+.12,right-.12)]
                depth = min(9,poly.distance(lines[j])-offset+1)
                b['margin']=[start,end]
                if depth>2 and 'joins' not in b:
                    b['return']=[end,shift(end,n,depth)]
    yard_access(buildings,polys,paths,public_index,terrain)
    # Preserve existing through access. An inferred parking pad cannot
    # cross a different dwelling's walk. Drop the pad before cutting fences.
    path_index=STRtree([LineString(p['points']).buffer(p['width']/2,cap_style=2) for p in paths])
    shared={b['via'] for b in buildings if 'via' in b}
    blocked=set()
    for i,path in enumerate(paths):
        if '/' not in path['id'] or path['id'] in shared:
            continue
        for j in path_index.query(path_index.geometries[i],predicate='intersects'):
            if paths[j]['id'].split('/')[0]!=path['id'].split('/')[0]:
                blocked.add(i)
    paths[:]=[p for i,p in enumerate(paths) if i not in blocked]
    if profile:
        fit_parking(buildings,paths,public_index,terrain,profile,roads)
        join_driveways(buildings,paths,public_index,terrain,profile['sharedEntry'])
    rear_paths(buildings,polys,paths,public,roads,terrain)
    # Cut all the openings at once, including approaches belonging to other houses.
    excluded = public+[LineString(r['points']).buffer(r['width']/2+.2) for r in sidewalks+paths]
    index=STRtree(excluded)
    candidates=[]
    for b in buildings:
        if 'margin' not in b:
            continue
        for name in ['margin','return']:
            if name not in b:
                continue
            segment=LineString(b.pop(name))
            for piece in parts(segment,index,excluded,1.4):
                candidates.append((name,b['id'],b['seed'],piece))
    # Street faces take priority over side returns. Clip against earlier runs
    # in stable key order including corners where different ways meet.
    candidates.sort(key=lambda c:c[:2])
    fence_index=STRtree([p for _,_,_,p in candidates])
    placed={}
    fences=[]
    for i,(name,key,seed,line) in enumerate(candidates):
        near=[placed[j] for j in sorted(fence_index.query(line,predicate='dwithin',distance=.35))
              if j in placed]
        if near:
            line=line.difference(union_all(near))
        pieces=[p for p in get_parts(line) if p.geom_type=='LineString' and p.length>1.4]
        if not pieces:
            continue
        placed[i]=union_all(pieces).buffer(.28)
        for piece in pieces:
            fences.append(dict(id=key,points=line_points(piece),style=seed%4,side=name=='return'))
    # A shrub must fit inside the garden and clear other paths and walls.
    centers = {b['id']:b['center'] for b in buildings}
    for f in fences:
        a,b=f['points']
        mid=LineString([a,b]).centroid.coords[0]
        dx,dz=unit(a,b)
        sign=1 if math.dist(shift(mid,(-dz,dx),1),centers[f['id']])<math.dist(mid,centers[f['id']]) else -1
        patch=Point(shift(mid,(-dz,dx),sign*.87))
        if not f['side'] and not len(index.query(patch,predicate='dwithin',distance=1.05)):
            f['inset']=sign*.87
    return sidewalks,fences,excluded+list(placed.values())


def yard_access(buildings,polys,paths,public_index,terrain):
    """Reach a rear dwelling by joining an existing drive inside the block.

    Only consider the inland end, never the street end. This is a tentative
    shared access, with no assertion about the boundary or right of way.
    """
    drives=[p for p in paths if p['width']>2]
    hosts={b['id']:b for b in buildings}
    tips=[Point(p['points'][-1 if '/' in p['id'] else 0]) for p in drives]
    index=STRtree(tips)
    for b,poly in zip(buildings,polys):
        if b['type']!='main' or 'front' in b or 'sharedFront' in b:
            continue
        fits=[]
        for j in sorted(index.query(poly,predicate='dwithin',distance=17)):
            target=tips[j]
            host=hosts[drives[j]['id'].split('/')[0]]
            for i,(a,c) in enumerate(zip(b['ring'],b['ring'][1:]+b['ring'][:1])):
                length=math.dist(a,c)
                if length<2.6:
                    continue
                door=LineString([a,c]).centroid.coords[0]
                d=target.distance(Point(door))
                if not 1.5<d<18:
                    continue
                outward=unit((0,0),(a[1]-c[1],c[0]-a[0]))
                landing=shift(door,outward,.94)
                if target.distance(Point(landing))>d-.38:
                    continue
                # Ignore just the first 25 cm at the threshold, inside
                # the buffer that protects the wall from other placements.
                path=LineString([shift(door,outward,.25),landing,target])
                if len(public_index.query(path.buffer(.54,cap_style=2),predicate='intersects')):
                    continue
                if abs(terrain.at(*landing)-terrain.at(target.x,target.y))>.18*d:
                    continue
                cost=terrain.clearance(landing,target.coords[0],1)
                if cost<.22:
                    fits.append((d+cost*30,i,host['street'],drives[j]['id'],door,landing,target))
        if fits:
            _,i,street,via,door,landing,target=min(fits,key=lambda f:f[:4])
            b.update(front=i,street=street,via=via)
            paths.append(dict(id=b['id'],points=line_points(LineString([door,landing,target])),width=1))
