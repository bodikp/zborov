"""Allocate public margins first, then vehicle access and enclosure in the remaining space."""
from collections import defaultdict
import math

from shapely import LineString, Point, STRtree, get_parts, union_all


def parts(line, index, zones, minimum):
    hits = index.query(line, predicate='intersects')
    if len(hits):
        line = line.difference(union_all([zones[j] for j in sorted(hits)]))
    for piece in get_parts(line):
        if piece.geom_type=='LineString' and piece.length>minimum:
            yield piece


def line_points(line):
    return [[round(x,3),round(y,3)] for x,y in line.coords]


def unit(a,b):
    l = max(math.dist(a,b),1e-6)
    return ((b[0]-a[0])/l,(b[1]-a[1])/l)


def shift(p,d,amount):
    return (p[0]+d[0]*amount,p[1]+d[1]*amount)


def arrange(buildings, polys, roads, lines, water, paths, terrain):
    from shapely.geometry import CAP_STYLE
    reserved = [line.buffer(r['width']/2+.12) for line,r in zip(lines,roads)]
    streams = [LineString(w['points']).buffer(w['width']/2+.55) for w in water]
    public = reserved+streams+[p.buffer(.18) for p in polys]
    public_index = STRtree(public)
    road_by_id = {r['id']:j for j,r in enumerate(roads)}
    groups = defaultdict(list)
    walks = {p['id']:p for p in paths}
    lane = []
    for b,poly in zip(buildings,polys):
        if 'street' not in b or b['type']!='main':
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
        # A dense frontage on a through street is a candidate for an unrecorded walk.
        if len(group)>=4 and roads[j]['kind'] in ('primary','secondary','tertiary','residential'):
            line=lines[j]
            parallels = line.offset_curve(side*(roads[j]['width']/2+1))
            for segment in get_parts(parallels):
                for piece in parts(segment,curb_index,buffers,6):
                    if piece.distance(line)<roads[j]['width']/2+.85:
                        continue
                    ribbon = piece.buffer(.7,cap_style=CAP_STYLE.flat)
                    if len(public_index.query(ribbon,predicate='intersects')):
                        continue
                    sidewalks.append(dict(street=roads[j]['id'],points=line_points(piece),width=1.35))
        for i,(s,key,b,poly,axis,n,q) in enumerate(group):
            along = [(x-q[0])*axis[0]+(z-q[1])*axis[1] for x,z in b['ring']]
            left = max(min(along)-4, (group[i-1][0]-s)/2 if i else -14)
            right = min(max(along)+4, (group[i+1][0]-s)/2 if i+1<len(group) else 14)
            road = roads[j]
            edge = road['width']/2
            if road['kind'] in ('track','pedestrian','footway') or poly.distance(lines[j])<edge+1:
                continue
            # Candidate open side parking. Neither an invented garage nor a parcel claim.
            for off in (min(along)-1.8,max(along)+1.8):
                if not left+1.35<off<right-1.35 or b['tag'] not in ('yes','house','detached','bungalow'):
                    continue
                at=shift(q,axis,off)
                end=shift(at,n,min(17,poly.distance(lines[j])+3.1))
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
                if any(pad.intersects(other) for other in lane):
                    continue
                if abs(terrain.at(*start)-terrain.at(*end))>.15*length:
                    continue
                paths.append(dict(id=key+'/parking',points=line_points(link),width=2.65))
                lane.append(pad)
                break
            if key in walks and right-left>2:
                # Follow the road station interval, so two plots split the same gap.
                offset=edge+2.3
                # Span the space between the kerb and the wall on deeper sites.
                start, end = [shift(shift(q,axis,off),n,offset) for off in (left+.12,right-.12)]
                depth = min(9,poly.distance(lines[j])-offset+1)
                b['margin']=[start,end]
                if depth>2 and 'joins' not in b:
                    b['return']=[end,shift(end,n,depth)]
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
