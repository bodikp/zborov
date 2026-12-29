"""Derive the Dlhá Lúka survey from the files listed in the locality README.
Python 3, Shapely 2, NumPy, Pillow, SciPy, GDAL command line. Run from repo root.
"""
import sys, subprocess, json
from pathlib import Path
import xml.etree.ElementTree as ET
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image
from shapely import STRtree
from shapely.geometry import LineString, Polygon, Point, box
from shapely.ops import nearest_points, unary_union

folder = Path(sys.argv[1])
out = Path('places/sk/localities/dlha-luka')
# Carry the southern service access through its junction with I/77 at Z 1330.83.
frame = box(-625, -1210, 680, 1270).union(box(-80, 1270, 90, 1340))
origin = (21.293, 49.3312)
scale = (72700, -111230)


def xy(lon, lat):
    return tuple(round((float(p)-o)*k, 2) for p, o, k in zip((lon,lat), origin,scale))


def path(points):
    return [[round(x,2),round(z,2)] for x,z in points]


def warp(inputs, name, extent, size, crs, fmt):
    x,z,w,h = extent
    dest = folder / name
    subprocess.run(['gdalwarp','-overwrite','-q','-s_srs',crs,'-t_srs','EPSG:4326',
                    '-te', str(origin[0]+x/scale[0]),str(origin[1]+(z+h)/scale[1]),
                    str(origin[0]+(x+w)/scale[0]),str(origin[1]+z/scale[1]),
                    '-ts',str(w//size),str(h//size),'-r','bilinear','-of',fmt,
                    *[folder / f for f in inputs],dest],check=True)
    return dest


rgb = np.array(Image.open(warp(['2-5.tif','2-6.tif','3-6.tif'],'rgb.tif',
                              (-700,-1300,1400,2600),1,'EPSG:5514','GTiff'))).astype(float)
dem = warp(['dl.tif'],'relief.bin',(-4020,-4020,8040,8040),40,'EPSG:4326','ENVI')
relief = gaussian_filter(np.fromfile(dem,'<f4').reshape(201,201),.85).round().astype(int).tolist()
# First-cycle Bpv samples, one metre per cell. Filter the terrain to suppress
# isolated masks at kerbs, retaining the bank below the bridge separately.
def laser(key):
    f = warp([key+'.tif'],key+'.bin',(-200,-180,480,340),1,'EPSG:8353','ENVI')
    return np.fromfile(f,'<f4').reshape(340,480)
ground = laser('DMR')
height = laser('DMP')-ground
grade = np.rint((gaussian_filter(ground,2.5)[::2,::2]-286)*100).astype(int).tolist()
root = ET.parse(folder/'osm').getroot()
nodes = {v.get('id'):xy(v.get('lon'),v.get('lat')) for v in root.findall('node')}
settlement = box(-581.6, -1201.284, 654.3, 1245.776)
ways, buildings = [], []
for way in root.findall('way'):
    key = way.get('id')
    tags = {i.get('k'):i.get('v') for i in way.findall('tag')}
    vertices = [nodes[n.get('ref')] for n in way.findall('nd')]
    if 'building' in tags:
        # Retain whole outlines even when most of the roof lies outside.
        outline = Polygon(vertices)
        if settlement.intersects(outline):
            buildings.append((key,tags,outline))
        continue
    kind = 'stream' if tags.get('waterway')=='stream' else tags.get('highway')
    if kind not in ('primary','residential','service','living_street','unclassified','tertiary','footway','cycleway','stream','track'):
        continue
    line = LineString(vertices).intersection(frame)
    for part in getattr(line,'geoms',[line]):
        if part.length:
            ways.append(dict(id=key,kind=kind,points=path(part.coords)))

# A pair of L1 envelopes can overlap without a duplicate source footprint.
# Count each pair once and ignore shared edges and rounding slivers.
def report_overlaps(label, shapes):
    pairs = STRtree(shapes).query(shapes, predicate='intersects')
    overlaps = []
    for i,j in zip(*pairs):
        if i >= j:
            continue
        area = shapes[i].intersection(shapes[j]).area
        if area > .01:
            overlaps.append((round(area, 2), buildings[i][0], buildings[j][0]))
    print(label, len(overlaps), 'pairs over 0.01 m², largest first', sorted(overlaps, reverse=True)[:5])


rings = [poly for _,_,poly in buildings]
report_overlaps('Survey', rings)
report_overlaps('L1 rectangle candidates', [poly.minimum_rotated_rectangle for poly in rings])
roads = unary_union([LineString(w['points']) for w in ways if w['kind'] not in ('stream','footway','track','cycleway')])
lots = []
for key,tags,poly in buildings:
    p = np.array(poly.minimum_rotated_rectangle.exterior.coords[:4])
    centre = p.mean(axis=0)
    toward = np.array(nearest_points(Point(centre), roads)[1].coords[0])-centre
    sides = np.diff(p,axis=0)[:2]
    lengths = np.linalg.norm(sides,axis=1)
    j = np.argmax(abs(sides @ toward / lengths))
    front = sides[j]/lengths[j]
    if front @ toward < 0:
        front *= -1
    width, depth = lengths[1-j],lengths[j]
    x,z = centre
    r = max(1,int(min(lengths)*.29))
    u,v = int(x+700),int(z+1300)
    sample = rgb[v-r:v+r,u-r:u+r].reshape(-1,3)
    color = np.median(sample,axis=0)
    tone = None if max(color)<12 else int(np.clip(color*.85+20,42,204).astype(int) @ [65536,256,1])
    roof = None
    if -194 < x < 274 and -174 < z < 154:
        i,j = round(z)+180,round(x)+200
        peak = np.percentile(height[i-3:i+3,j-3:j+3],92)
        if 2.5 < peak < 22:
            roof = round(float(peak),2)
    lots.append(dict(id=key,peak=roof,kind=tags['building'],at=path([centre])[0],width=round(width,2),
                     depth=round(depth,2),yaw=round(float(np.arctan2(*front)),5),
                     levels=int(tags.get('building:levels','0') or 0),tone=tone,
                     ring=path(poly.exterior.coords[:-1])))
# Dark green patches are canopy candidates. Exclude structures, streets and the walk.
mask = unary_union([roads.buffer(4),*(p.buffer(2) for _,_,p in buildings),
                    *(LineString(w['points']).buffer(2) for w in ways if w['kind']=='footway')])
r,g,b = rgb.transpose(2,0,1)
green = gaussian_filter(((g>r*1.12)&(g>b*1.04)&(g<122)).astype(float),2)
trees = []
for v,u in zip(*np.where(green[::8,::8]>.54)):
    x,z = int(8*u-700),int(8*v-1300)
    if not mask.contains(Point(x,z)):
        trees.append([x,z,int(4+green[v*8,u*8]*7)])
# Dense near-field canopies from high returns corroborated by green pixels.
trees = [[x,z,h] for x,z,h in trees if not (-150<x<235 and -135<z<100)]
for z in range(-135,100,4):
    for x in range(-150,235,4):
        high = np.percentile(height[z+178:z+182,x+198:x+202],75)
        if high>3 and green[z+1300,x+700]>.16 and not mask.contains(Point(x,z)):
            trees.append([x,z,int(min(18,high))])
print(len(lots),len(ways),len(trees))
(out/'survey.json').write_text(json.dumps(dict(lots=lots,ways=ways,trees=trees,relief=relief,grade=grade),
                                separators=(',',':')).replace('},{','},\n{').replace('],[','],\n[')+'\n')
