"""Compile BJ-OSM-01 XML + MP-167 BARDEJOV_3-{7,8}.tif. Run from repo root
with the input directory as argv[1], containing osm.xml and the two TIFFs.
Requires shapely, pyproj, numpy, rasterio. See the locality README for rights.
"""
import csv, json, math, sys, itertools, xml.etree.ElementTree as ET
from pathlib import Path
from shapely.geometry import Point, Polygon, LineString, shape, box
from shapely.ops import transform, nearest_points, unary_union
from pyproj import Transformer
import numpy as np
import rasterio
from rasterio.windows import Window

base = Path('places/sk/localities/bardejov')
src = Path(sys.argv[1])
project = Transformer.from_crs(4326,32634,always_xy=True).transform
ortho = Transformer.from_crs(32634,5514,always_xy=True).transform

def local(x,y):
    return x-520000,5460000-y

def plan(g):
    return transform(local,transform(project,g))

def coords(line):
    return [[round(x,2),round(z,2)] for x,z in line.coords]

features = json.loads((base/'route.geojson').read_text())['features']
boundary,*legs = [plan(shape(a['geometry'])) for a in features[:4]]
path = LineString([p for leg in legs for p in leg.coords])
extent = boundary.buffer(46)
nodes, ways, streets, walls = {}, {}, [], []
for e in ET.parse(src/'osm.xml').getroot():
    key = e.get('id')
    if e.tag=='node':
        nodes[key]=local(*project(float(e.get('lon')),float(e.get('lat'))))
    if e.tag!='way':continue
    line=LineString([nodes[n.get('ref')] for n in e.findall('nd')])
    tags={t.get('k'):t.get('v') for t in e.findall('tag')}
    ways[key]=(line,tags)
    if not extent.intersects(line):continue
    kind=tags.get('highway')
    if kind in ['tertiary','primary','secondary','residential','living_street','pedestrian','service','unclassified','footway'] and tags.get('area')!='yes':
        if tags.get('tunnel') or tags.get('access')=='private' or tags.get('bridge'):continue
        clip=line.intersection(extent)
        for l in getattr(clip,'geoms',[clip]):
            if l.length<1:continue
            streets.append(dict(id=key,kind=kind,name=tags.get('name',''),surface=tags.get('surface',''),points=coords(l)))
    if tags.get('barrier') in ['wall','city_wall'] and line.distance(path)<65 and line.centroid.y>140 and line.centroid.y<285:
        walls.append(dict(id=key,points=coords(line.simplify(.25))))

# Fit the street-facing side, then limit rear depth at the first major return.
road=[(s,LineString(s['points'])) for s in streets if s['kind']!='footway']
rasters=[]
for sheet in (7,8):
    f=rasterio.open(src/f'BARDEJOV_3-{sheet}.tif')
    r,c=f.index(*ortho(520000,5459820))
    window=Window(c-2200,r-2900,4400,5800)
    rasters.append((f,r,c,f.read(window=window,boundless=True,out_shape=(3,580,440)).transpose(1,2,0)))

def rgb(x,z):
    u,v=ortho(520000+x,5460000-z)
    for f,r,c,data in rasters:
        i,j=f.index(u,v)
        a,b=(i-r+2900)//10,(j-c+2200)//10
        if 0<=a<580 and 0<=b<440 and data[a,b].any():return data[a,b].astype(float)
    return np.zeros(3)

def fit(ring,street):
    centre=ring.centroid
    choices=[l for s,l in road if street and s['name']==street]
    near=min(choices or [l for s,l in road],key=centre.distance)
    dest=nearest_points(centre,near)[1]
    if street=='Radničné námestie':
        dest=Point(50,min(75,centre.y)) if centre.y<100 else Point(centre.x,80)
    rect=ring.minimum_rotated_rectangle
    sides=list(itertools.pairwise(rect.exterior.coords))
    a,b=min(sides,key=lambda ab:Point(np.mean(ab,axis=0)).distance(dest))
    # Orient the right-hand street normal outwards in the east/south frame.
    mid=np.mean([a,b],axis=0)
    u=np.subtract(b,a)/math.dist(a,b)
    v=np.array([-u[1],u[0]])
    if v@(mid-np.array(rect.centroid.coords[0]))<0:u,v=-u,-v
    width=math.dist(a,b)
    depth=rect.area/width
    at=mid-v*depth/2
    return mid,u,v,width,depth,at

lots, fronts, blocked=[],[],[]
for row in csv.DictReader((base/'footprints.csv').open()):
    i=row['osm_way']
    line,t=ways[i]
    ring=Polygon(line.coords).buffer(0)
    blocked.append(ring)
    street=row['street']
    no=row['address'].split('/')[-1]
    mid,u,v,w,d,at=fit(ring,street)
    levels=int(row['levels']) if row['levels'].isdigit() else 0
    common=dict(id=i,street=street,no=no,level=row['proposed'],ring=coords(ring.exterior)[:-1])
    # Long square houses face the square even when their rear wings bend.
    urban=street in ['Radničné námestie','Františkánov','Rhodyho','Kláštorská','Hviezdoslavova','Veterná','Na Hradbách']
    if urban and i not in ['188074579','42146740','113553360'] and w>4:
        if i=='113553119':
            mid=np.array([41.18,102.86]);u=np.array([-.998,-.063]);w=10.88;d=22
        if street=='Radničné námestie':
            # Use the real wall line rather than the long building's bounding box.
            edges=list(itertools.pairwise(ring.simplify(.45).exterior.coords))
            targets=[(a,b) for a,b in edges if math.dist(a,b)>4 and abs(np.subtract(b,a)@u)>.75*math.dist(a,b)]
            if targets and i!='113553119':
                a,b=max(targets,key=lambda ab:np.mean(ab,axis=0)@v)
                if np.subtract(b,a)@u<0:a,b=b,a
                mid=np.mean([a,b],axis=0);w=math.dist(a,b);u=np.subtract(b,a)/w
        fronts.append(dict(**common,line=np.round([mid-u*w/2,mid+u*w/2],2).tolist(),depth=round(min(d,23),2),levels=max(2,levels)))
    else:
        R,G,B=rgb(*at)
        lots.append(dict(**common,at=np.round(at,2).tolist(),width=round(w,2),depth=round(d,2),yaw=round(math.atan2(v[0],v[1]),5),kind=row['building'],levels=levels,tone=0xa35840 if R>G*1.2 else 0x797875))

# Complete the view beyond the working polygon. Endpoint indices in
# the original BJ-OSM-01 ways preserve the party lines. Indented rear
# wings are simplified into a first range, not added to the route.
context=[]
for key,front,rear in [
        ('113552963',(0,14),(3,13)), ('113553323',(0,9),(1,8)),
        ('113553356',(3,1),(4,0)), ('113553089',(6,5),(7,4)),
        ('113553031',(4,3),(5,2)), ('113552961',(4,3),(0,2)),
        ('113552873',(12,1),(13,0))]:
    line,t=ways[key]
    ring=coords(line)[:-1]
    a,b=(ring[j] for j in front)
    c,d=(ring[j] for j in rear)
    context.append(dict(id=key,street=t['addr:street'],no=t['addr:streetnumber'],
        level='L1',ring=ring,line=[a,b],rearLine=[c,d],
        depth=round((math.dist(a,c)+math.dist(b,d))/2,2),levels=int(t['building:levels'])))
    blocked.append(Polygon(ring))
for key in ['276173933','276186339','276186342']:
    walls.append(dict(id=key,points=coords(ways[key][0])))

# Vegetation sample is a canopy candidate, never a claim about species.
exclusion=unary_union(blocked+[path.buffer(3.2)]+[l.buffer(4.3) for s,l in road])
trees=[]
for x in range(-238,161,7):
    for z in range(-166,551,7):
        a,b=x+2*math.sin(z),z+2*math.cos(x)
        if exclusion.intersects(Point(a,b)) or not extent.contains(Point(a,b)):continue
        R,G,B=rgb(a,b)
        if G>R*1.09 and G>B*1.08 and 30<G<135:
            trees.append([round(a,1),round(b,1),round(5+4*(135-G)/105,1)])
out=dict(lots=lots,fronts=fronts,ways=streets,walls=walls,trees=trees,context=context)
(base/'survey.json').write_text('{\n'+',\n'.join('"'+k+'":[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]' for k,rows in out.items())+'\n}\n')
print({k:len(v) for k,v in out.items()})
