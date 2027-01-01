"""Build Hlavná placements from the archived OSM XML, DMR, DMP and 2025 ortho.
Run from the repository root. See hlavna.md for ordering, limits and licences.
"""

import sys, json, re
from pathlib import Path
import numpy as np
import pyproj
import rasterio
from shapely.geometry import Point, Polygon, box
import xml.etree.ElementTree as ET
import math

root = ET.parse(sys.argv[1])


def tags(e):
    return {t.get("k"): t.get("v") for t in e.findall("tag")}


nodes = {
    n.get("id"): (
        round((float(n.get("lon")) - 21.2576) * 73583, 2),
        round((48.7202 - float(n.get("lat"))) * 111204, 2),
    )
    for n in root.findall("node")
}
ways = {
    int(w.get("id")): (tags(w), [nodes[n.get("ref")] for n in w.findall("nd")])
    for w in root.findall("way")
}
addresses = [
    (tags(n).get("addr:housenumber"), nodes[n.get("id")])
    for n in root.findall("node")
    if tags(n).get("addr:street") == "Hlavná"
]


def lane(ids):
    points = sorted(
        {
            (z, x)
            for i in ids
            for x, z in ways[i][1]
            if z > -592 or i != 4999576 or x < -154
        }
    )
    return lambda z: float(np.interp(z, *zip(*points)))


west = lane([342626919, 559907095, 4999576, 917207766, 1486058098, 1485805440])
east = lane([342626919, 559907095, 4999576, 917207765, 1486058097, 1485805428])
for r in root.iter("relation"):
    if tags(r).get("building"):
        for member in r.findall("member"):
            if member.get("role") == "outer" and int(member.get("ref")) in ways:
                ways[int(member.get("ref"))][0].update(tags(r))


def addr(i):
    t, p = ways[i]
    a = t.get("addr:housenumber", "") if t.get("addr:street") == "Hlavná" else ""
    if not a:
        a = next((n for n, xy in addresses if Polygon(p).distance(Point(xy)) < 0.5), "")
    return a.split("/")[-1]


t = pyproj.Transformer.from_crs(4326, 8353, always_xy=True)
g = rasterio.open(sys.argv[2])
d = rasterio.open(sys.argv[3])
o = rasterio.open(sys.argv[4])


def sample(ds, points):
    xy = [t.transform(21.2576 + x / 73583, 48.7202 - z / 111204) for x, z in points]
    return np.array(list(ds.sample(xy)))


# Named buildings and the adjacent pink frontage in the Beggar’s House view.
photos = {"71": ["KE-WM-54461113"], "73": ["KE-WM-54461113"],
          "72": ["KE-WM-18686089"], "81": ["KE-WM-11238847"]}
for r in json.load(open("places/sk/localities/kosice/evidence/kosice/images/commons.json")):
    m = re.search(r"Hlavn[áa]\s*(?:ul\.\s*)?(\d{1,3}(?:,\s*\d{1,3})*)(?!\d)", r["title"], re.I)
    if m and (r.get("date") or "") >= "2000":
        for number in m[1].split(","):
            photos.setdefault(str(int(number)), []).append(r["id"])
churches = {
    48358523: ["KE-WM-106479437", "KE-WM-60445959", "KE-WM-43646343"],
    48379555: ["KE-WM-180760620", "KE-WM-180895364", "KE-WM-180760621"],
}
out = []

# First and last vertex of each street wall, left to right as seen from the street.
edges = [
    (47702262, 13, 10),
    (47702264, 1, 5),
    (47702265, 9, 2),
    (47702242, 6, 0),
    (47702248, 9, 22),
    (48358548, 0, 2),
    (48358533, 0, 3),
    (48358543, 13, 11),
    (48358542, 0, 1),
    (48358545, 0, 2),
    (48358541, 0, 1),
    (48358540, 0, 1),
    (1254646054, 1, 2),
    (48358320, 0, 1),
    (48358460, 0, 3),
    (48358455, 15, 11),
    (48358454, 2, 0),
    (48358457, 1, 0),
    (48358458, 5, 3),
    (48358453, 0, 2),
    (48358452, 0, 1),
    (48358451, 0, 4),
    (48358449, 0, 12),
    (1254662211, 2, 4),
    (48358446, 0, 4),
    (48358443, 1, 2),
    (48358518, 0, 1),
    (54917618, 6, 0),
    (1254662216, 4, 1),
    (48358329, 5, 1),
    (48358328, 3, 4),
    (48358433, 1, 0),
    (48358438, 6, 0),
    (48358439, 2, 0),
    (48358437, 5, 2),
    (48286986, 2, 0),
    (48286987, 2, 0),
    (48286818, 7, 3),
    (54917607, 2, 0),
    (48286821, 0, 2),
    (48286814, 0, 3),
    (48286815, 5, 12),
    (48286797, 1, 7),
    (48286796, 0, 3),
    (48287009, 1, 10),
    (47702226, 3, 7),
    (47702277, 0, 4),
    (47702279, 13, 11),
    (48358530, 0, 10),
    (48358531, 0, 4),
    (25720725, 0, 5),
    (1254646052, 2, 3),
    (48358551, 0, 1),
    (48358552, 0, 2),
    (48358558, 0, 3),
    (48358559, 0, 1),
    (48358560, 0, 1),
    (48358554, 0, 2),
    (48358561, 0, 2),
    (48358322, 0, 1),
    (48358324, 0, 2),
    (48358523, 0, 22),
    (48379560, 0, 2),
    (48379566, 8, 7),
    (48379565, 13, 15),
    (48379564, 10, 5),
    (48379567, 2, 0),
    (48379551, 0, 2),
    (48379552, 0, 1),
    (48379553, 0, 1),
    (48379554, 0, 3),
    (48379556, 0, 2),
    (48379557, 0, 1),
    (48379559, 0, 4),
    (48379555, 0, 3),
    (48911088, 3, 0),
    (48911087, 2, 1),
    (1254662203, 4, 3),
    (48911086, 6, 1),
    (48911080, 1, 0),
    (1254662207, 3, 2),
    (1254662202, 4, 3),
    (48911078, 1, 0),
    (48911077, 1, 0),
    (48941771, 5, 2),
    (48941775, 6, 4),
    (1254662197, 3, 2),
    (1254662196, 3, 2),
    (48941766, 7, 6),
    (48941708, 8, 5),
    (48941727, 6, 0),
    (48941723, 22, 0),
    (48941722, 10, 0),
    (48941720, 2, 1),
]
for i, a, b in edges:
    tags1, p = ways[i]
    no = addr(i)
    A, B = p[a], p[b]

    w = math.dist(A, B)
    dx, dz = (B[0] - A[0]) / w, (B[1] - A[1]) / w

    def point(u, v):
        return A[0] + dx * u + dz * v, A[1] + dz * u - dx * v

    pts = [point(u, v) for v in np.arange(2, 13, 1.5) for u in np.arange(1, w - 1, 1.5)]
    h = (sample(d, pts) - sample(g, pts)).ravel()
    h = h[(h > 4) & (h < 60)]
    rgb = sample(o, pts).astype(float)
    e, r = np.percentile(h, [12, 88])
    e = min(max(e, 7.7), 22)
    l = max(2, round(e / 3.9))
    number = int(no or 0)
    typ = (
        "palace"
        if w > 26
        else "merchant" if l == 2 else "tenement" if i % 3 else "plain"
    )
    out.append(
        dict(
            way=i,
            address=no,
            line=[A, B],
            type=typ,
            levels=l,
            bays=max(2, round(w / 3.15)),
            eave=round(float(e), 2),
            ridge=round(float(r), 2),
            tile=bool(np.median(rgb[:, 0] - rgb[:, 2]) > 19),
            refs=churches.get(i, photos.get(no, [])),
        )
    )
profile = []
for z in range(-780, 291, 10):
    x = (west(z) + east(z)) / 2
    profile.append(
        [
            z,
            round(
                float(
                    np.median(
                        sample(
                            g, [(x + j, z + k) for j in (-3, 0, 3) for k in (-2, 0, 2)]
                        )
                    )
                ),
                2,
            ),
        ]
    )
trees = [
    nodes[n.get("id")] for n in root.findall("node") if tags(n).get("natural") == "tree"
]
trees = [
    [x, z]
    for x, z in trees
    if (z < -109 or z > 91) and -760 < z < 262 and west(z) - 9 < x < east(z) + 9
]

beds = []
for i, (tag, p) in ways.items():
    if tag.get("landuse") not in ("grass", "flowerbed"):
        continue
    if not west(p[0][1]) - 8 < p[0][0] < east(p[0][1]) + 8:
        continue
    for clip in (box(-300, -757, 170, -109), box(-300, 91, 170, 265)):
        patch = Polygon(p).intersection(clip)
        if patch.area > 1:
            beds.append(
                dict(
                    way=i,
                    flowers=tag["landuse"] == "flowerbed",
                    outline=[
                        [round(x, 2), round(z, 2)]
                        for x, z in list(patch.exterior.coords)[:-1]
                    ],
                )
            )
# Houses facing the end squares remain outside the visit but close the sightlines.
context = [
    dict(way=i, line=[ways[i][1][a], ways[i][1][b]], levels=levels)
    for i, a, b, levels in [
        # North square, including the two wings behind the end returns.
        (51706853, 22, 9, 4),
        (27035660, 40, 75, 3),
        (51706846, 33, 15, 4),
        (695651580, 0, 15, 6),
        (47702226, 0, 2, 3),
        (47702262, 5, 0, 2),
        (47702254, 0, 18, 3),  # Return behind the corner at 108.
        # South square. The hotel row is the low podium.
        (1254668136, 11, 16, 9),
        (27037739, 0, 6, 3),
        (48286789, 29, 13, 5),
        (48286788, 0, 2, 2),
        (50178796, 6, 4, 4),
        (50178677, 9, 8, 3),
        (50178673, 11, 10, 4),
        (50178678, 0, 17, 3),
        (50178674, 16, 9, 4),
    ]
]
lamps = [
    nodes[n.get("id")]
    for n in root.findall("node")
    if tags(n).get("highway") == "street_lamp"
]
lamps = [
    [x, z]
    for x, z in lamps
    if -770 < z < 270 and not -109 <= z <= 91 and west(z) - 11 < x < east(z) + 11
]
rails = []
from shapely.geometry import LineString

for i in (28210333, 28290202):
    for bounds in (box(-300, -755, 200, -109), box(-300, 91, 200, 263)):
        segment = LineString(ways[i][1]).intersection(bounds)
        rails.append([[round(x, 3), round(z, 3)] for x, z in segment.coords])

# Append the outer planting so the variant indices inside the walk stay stable.
trees.extend(
    [x, z]
    for n in root.findall("node")
    if tags(n).get("natural") == "tree"
    for x, z in [nodes[n.get("id")]]
    if (-311 < x < -130 and -853 < z < -761)
    or (86 < x < 245 and 272 < z < 430)
)
for i in (977881005, 978188872, 978188902, 978188903, 1322326459,
          942701459, 942701460, 942701464, 942701465, 942701466, 942701467):
    beds.append(dict(way=i, flowers=False, outline=ways[i][1][:-1]))
for i in (4452968, 372882658, 978188909):
    line = LineString(ways[i][1]).intersection(box(-333, -854, -144, -735))
    for segment in getattr(line, "geoms", [line]):
        rails.append([[round(x, 3), round(z, 3)] for x, z in segment.coords])

# The square already includes 28210333. Complete the opposite track
# in the full walk without changing the standalone square study.
west_track = LineString(ways[28290202][1]).intersection(box(-300, -109, 200, 91))
rails.append([[round(x, 3), round(z, 3)] for x, z in west_track.coords])

# Keep the two cycle routes continuous at the old square boundary.
def connected(ids):
    line = list(ways[ids[0]][1])
    for i in ids[1:]:
        segment = ways[i][1]
        assert line[-1] == segment[0]
        line.extend(segment[1:])
    return line


cycleways = [connected(ids) for ids in (
    (22895876, 754971097, 1485805441),
    (1485805429, 352217276),
)]
channels = [ways[i][1] for i in (26780695, 26780696)]
bridges = [ways[i][1][:-1] for i in (917207741, 917207740, 917207748, 917207749, 917207753)]

data = dict(
    context=context,
    lamps=lamps,
    rails=rails,
    cycleways=cycleways,
    channels=channels,
    bridges=bridges,
    profile=profile,
    trees=trees,
    beds=beds,
    water=[ways[i][1][:-1] for i in (47059196, 946017185)],
    theatre=ways[22895888][1][:-1],
    fronts=out,
)
print(
    json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("},{", "},\n{")
)
