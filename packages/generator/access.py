"""Search for a walkable corridor to a rear building when straight access fails."""
import math

import numpy as np
from scipy.ndimage import map_coordinates
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from shapely import LineString, Point, STRtree, box, contains_xy
from shapely.ops import substring, nearest_points


def line_points(line):
    return [[round(x,3),round(y,3)] for x,y in line.coords]


def unit(a,b):
    l = max(math.dist(a,b),1e-6)
    return ((b[0]-a[0])/l,(b[1]-a[1])/l)


def shift(p,d,amount):
    return (p[0]+d[0]*amount,p[1]+d[1]*amount)


def rear_paths(buildings,polys,paths,public,roads,terrain):
    """Find tentative gates. The 1 m grid guides the search, exact polygons decide."""
    # A road record is not proof of public rights. Never derive a route across
    # water, even under a line marked as a bridge.
    road_index=STRtree(public[:len(roads)])
    obstacles=STRtree(public[len(roads):])
    hosts={b['id']:b for b in buildings}
    initial=len(paths)
    corridors=STRtree([LineString(r['points']).buffer(r['width']/2,cap_style=2) for r in paths])
    for b,poly in zip(buildings,polys):
        if b['type']!='main' or 'front' in b or 'sharedFront' in b:
            continue
        near=road_index.nearest(poly)
        if near is None or poly.distance(road_index.geometries[near])>48:
            continue
        x,z=map(round,b['center'])
        rows,cols=np.mgrid[-58:59,-58:59]
        xs,zs=x+cols,z+rows
        tile=box(xs.min(),zs.min(),xs.max(),zs.max())
        free=np.ones(xs.shape,bool)
        for k in obstacles.query(tile):
            free &= ~contains_xy(obstacles.geometries[k].buffer(.37),xs,zs)
        target=np.full(xs.shape,-1,int)
        for k in sorted(road_index.query(tile)):
            target[contains_xy(road_index.geometries[k].buffer(.32),xs,zs)]=k
        coords=[(zs-terrain.z)/terrain.step,(xs-terrain.x)/terrain.step]
        y=map_coordinates(terrain.ground,coords,order=1,mode='nearest')
        clutter=map_coordinates(terrain.objects,
            [map_coordinates(a,coords,order=1,mode='nearest') for a in terrain.ix],order=1,mode='nearest')
        cost=1+np.clip(clutter-.1,0,1.8)*3
        ids=np.arange(xs.size).reshape(xs.shape)
        free[[0,-1],:]=False
        free[:,[0,-1]]=False
        edges=[]
        for dz,dx in [(0,1),(1,-1),(1,0),(1,1)]:
            end=np.roll(ids,(dz,dx),axis=(0,1))
            length=math.hypot(dx,dz)
            dy=abs(y-y.flat[end])
            ok=free & free.flat[end] & (dy<.32*length)
            edges.append((ids[ok],end[ok],(cost[ok]+cost.flat[end[ok]])*length*.5+dy[ok]*3))
        u,v,w=(np.concatenate(items) for items in zip(*edges))
        graph=csr_matrix((w,(u,v)),shape=(xs.size,xs.size))
        starts={}
        for i,(a,c) in enumerate(zip(b['ring'],b['ring'][1:]+b['ring'][:1])):
            if math.dist(a,c)<2.4:
                continue
            door=LineString([a,c]).centroid.coords[0]
            outward=unit((0,0),(a[1]-c[1],c[0]-a[0]))
            landing=shift(door,outward,1.4)
            col,row=round(landing[0]-x)+58,round(landing[1]-z)+58
            if 0<col<116 and 0<row<116 and free[row,col]:
                starts[ids[row,col]]=(i,door,landing)
        if not starts:
            continue
        dist,prev,source=dijkstra(graph,directed=False,indices=list(starts),limit=67,
                                  min_only=True,return_predecessors=True)
        goals=np.flatnonzero(np.isfinite(dist)&(target.ravel()>=0))
        for end in goals[np.argsort(dist[goals],kind='stable')[:8]]:
            i,door,landing=starts[source[end]]
            chain=[]
            cell=end
            while cell!=source[end]:
                chain.append((xs.flat[cell],zs.flat[cell]))
                cell=prev[cell]
            if not chain:
                continue
            # Keep the threshold normal even after removing grid stair steps.
            outside=LineString([landing,*reversed(chain)]).simplify(.73)
            route=LineString([door,*outside.coords])
            if route.length>52:
                continue
            strip=outside.buffer(.46,cap_style=2)
            if len(obstacles.query(strip,predicate='intersects')):
                continue
            if len(obstacles.query(LineString([shift(door,unit(door,landing),.25),landing])
                                   .buffer(.46,cap_style=2),predicate='intersects')):
                continue
            # If the proposed walk enters an existing access, keep the
            # branch only. Re-use the same opening out to the street.
            junction=None
            nearby=sorted(corridors.query(route,predicate='intersects'))
            for k in [*nearby,*range(initial,len(paths))]:
                path=paths[k]
                if math.dist(door,path['points'][0])>route.length+55:
                    continue
                band=(corridors.geometries[k] if k<initial else
                      LineString(path['points']).buffer(path['width']/2,cap_style=2))
                hit=route.intersection(band)
                if hit.is_empty:
                    continue
                cut=route.project(nearest_points(Point(door),hit)[1])
                if junction is None or cut<junction[0]:
                    junction=(cut,path['id'])
            street=roads[target.flat[end]]['id']
            if junction:
                cut,via=junction
                if cut<1.5:
                    continue
                b['via']=via
                street=hosts[via.split('/')[0]]['street']
                route=substring(route,0,min(route.length,cut+.12))
            b.update(front=i,street=street)
            paths.append(dict(id=b['id'],width=.88,points=line_points(route),surface='trail'))
            break
