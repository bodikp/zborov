"""Reduce the MP-180 XML snapshot to the pilot's local plan. No user metadata."""
import json
import sys
import xml.etree.ElementTree as ET

# Selected way vertices in the 2026-12-26 extract, oriented with the street on
# the left in our east/south frame. Recheck indices before adopting new data.
edges = {
    '26': (48286971, 6, 0), '28': (48286973, 20, 13), '30': (48286965, 9, 6),
    '32': (48358336, 0, 3), '34': (48358414, 0, 1), '36': (48358416, 6, 8),
    '38': (48358415, 0, 1), '40': (48358417, 10, 12), '42': (48358419, 0, 3),
    '44': (48358421, 8, 1), '46': (48358436, 0, 4),
    '23': (48941772, 0, 1), '25': (48941770, 4, 11), '29': (48941761, 1, 0),
    '31': (48941762, 1, 0), '33': (48941799, 12, 10), '35': (54917630, 2, 0),
    '37': (48941806, 3, 0), '39': (48941800, 2, 0), '41': (48911073, 8, 0),
    '43': (48911074, 3, 2), '45': (1254662205, 5, 3), '47': (48911076, 1, 0),
    'M2': (1247696411, 0, 1), 'M3': (48941801, 1, 0), 'M4': (48911106, 1, 0),
    'M5': (48941802, 2, 0)
}
root = ET.parse(sys.argv[1])
def tags(e):
    return {tag.get('k'): tag.get('v') for tag in e.findall('tag')}

nodes, trees = {}, []
for node in root.iter('node'):
    x = round((float(node.get('lon')) - 21.2576) * 73583, 2)
    z = round((48.7202 - float(node.get('lat'))) * 111204, 2)
    nodes[node.get('id')] = [x, z]
    if -55 <= x <= 143 and -108 <= z <= 90 and tags(node).get('natural') == 'tree':
        trees.append([x,z])

ways = {int(w.get('id')): [nodes[n.get('ref')] for n in w.findall('nd')] for w in root.iter('way')}
def clip(points, axis, sign, edge):
    result = []
    for a,b in zip(points[-1:] + points[:-1],points):
        outside = sign * (a[axis] - edge) > 0
        if outside != (sign * (b[axis] - edge) > 0):
            t = (edge-a[axis]) / (b[axis]-a[axis])
            result.append([round(u+t*(v-u),2) for u,v in zip(a,b)])
        if sign * (b[axis] - edge) <= 0:
            result.append(b)
    return result

lawns = {}
for i in [*range(955814822,955814831), *range(955814842,955814856)]:
    points = ways[i][:-1]
    for axis,sign,edge in [(1,1,91),(1,-1,-109)]:
        points = clip(points,axis,sign,edge)
    if len(points) >= 3:
        lawns[i] = points
lines = {key: dict(way=i,line=[ways[i][a],ways[i][b]]) for key,(i,a,b) in edges.items()}
print('// MP-180 · © OpenStreetMap contributors, ODbL 1.0 · https://www.openstreetmap.org/copyright')
print('// Generated with places/sk/localities/kosice/measure-block.py. East and south in metres from 21.2576, 48.7202.')
for name,obj in [('lines',lines),('lawns',lawns)]:
    print('export const '+name+'={')
    for key,val in obj.items():
        print('  '+json.dumps(str(key))+':'+json.dumps(val,separators=(',',':'))+',')
    print('};')
# Sides of Alžbetina out to the Bočná junction, from east to west.
# Use the road area to preserve shared vertices and the return at no. 30.
edge = ways[919283019]
alzb = dict(way=919283019, north=edge[:8], south=edge[31:20:-1])
# The last house straddles Bočná. Its west wall extends beyond the pedestrian area.
alzb['south'].append(ways[48286983][6])
alzb['bocna'] = {str(i):ways[i] for i in [48286985,946007239,946007242]}
alzb['north'].append(ways[48358338][1])
alzb['south'].append(ways[48286962][2])
alzb['masiarska'] = {str(i):ways[i] for i in [48358410,949151735,949151737]}
alzb['crossing'] = ways[48358411][:-1] + ways[5073915]
print('export const alzbetina='+json.dumps(alzb,separators=(',',':'))+';')
print('export const trees='+json.dumps(trees,separators=(',',':'))+';')
# Two west posts and the row across the north approach.
portals = [nodes[str(i)] for i in [5642509173,5642509174,6553377016,6553377017,6553377018,6553377019]]
print('export const portalLamps='+json.dumps(portals,separators=(',',':'))+';')
choir = [nodes[str(i)] for i in [6553391355,6553377052,6551804556,6551804536,
                                      6551804362,6551804363,6551804364]]
tram = [nodes[str(i)] for i in [6551804516,6551804495]]
print('export const tramLamps='+json.dumps(tram,separators=(',',':'))+';')
print('export const choirLamps='+json.dumps(choir,separators=(',',':'))+';')
chains = [ways[i] for i in [591076419,591076420,591076421]]
print('export const churchChains='+json.dumps(chains,separators=(',',':'))+';')
print('export const rakocziPlaque='+json.dumps(nodes['11553587057'],separators=(',',':'))+';')

# Disused track, way 28210333. Clip its open centreline at the square.
rail = ways[28210333]
def station(a, b, z):
    return [round(a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]),2),z]
track = [station(rail[21],rail[22],91), *rail[22:41], station(rail[40],rail[41],-109)]
print('export const tramLine='+json.dumps(track,separators=(',',':'))+';')
