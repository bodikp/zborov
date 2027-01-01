"""One-to-one access checks against manually read MP-167 verge cross-sections.

The 800 by 640 windows are north up and 96 m across in local coordinates.
Only unambiguous intervals were marked. Unknown ground is never a negative.
"""
import argparse
import gzip
import json
from pathlib import Path

from scipy.optimize import linear_sum_assignment
import numpy as np
from shapely import LineString, STRtree, box

ROOT=Path(__file__).resolve().parents[1]


def plot(window,data,marks,status,target):
    """Standalone vector layer in the reference frame. No aerial pixels."""
    x,z=window['center']
    region=box(x-48,z-38.4,x+48,z+38.4)
    svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 640" width="800" height="640">',
         '<rect width="800" height="640" fill="#f5f4ed"/>']

    def draw(coords,color,width,closed=False):
        if not region.intersects(LineString(coords)):
            return
        points=' '.join(f'{400+(u-x)/.12:.2f},{320+(v-z)/.12:.2f}' for u,v in coords)
        tag='polygon' if closed else 'polyline'
        fill=color if closed else 'none'
        svg.append(f'<{tag} points="{points}" stroke="{color}" stroke-width="{width:.1f}" '
                   f'stroke-linecap="round" stroke-linejoin="round" fill="{fill}"/>')

    for road in data['roads']:
        draw(road['points'],'#bec5c5',road['width']/.12)
    for b in data['buildings']:
        draw(b['ring'],'#778586',1,True)
    for path in data['paths']:
        draw(path['points'],'#304a52',4 if path['width']<2 else 9)
    for kind,segments in marks.items():
        for line,positive in zip(segments,status[kind]):
            if not region.contains(line):
                continue
            color=('#058660' if positive else '#db8012') if kind=='open' else (
                '#d23743' if positive else '#6795ca')
            draw(line.coords,'#ffffff',16)
            draw(line.coords,color,10)
    target.write_text('\n'.join(svg+['</svg>']))


def evaluate(folder,windows,maps):
    for place in sorted({w['place'] for w in windows}):
        data=json.loads(gzip.decompress((folder/(place+'.json.gz')).read_bytes()))
        paths=[LineString(p['points']) for p in data['paths']]
        tree=STRtree(paths)
        marks={'open':[], 'closed':[]}
        for window in windows:
            if window['place']!=place:
                continue
            for kind,segments in marks.items():
                for x,y,u,v in window[kind]:
                    pixel=np.array([[x,y],[u,v]])
                    segments.append(LineString((pixel-[400,320])*.12+window['center']))
        # One path can explain at most one mark. Allow the previous 75 cm
        # registration margin on positives. For negative controls require
        # an actual centreline crossing the visible patch.
        distances=np.ones((len(marks['open']),len(paths)))
        for i,line in enumerate(marks['open']):
            distances[i,tree.query(line,predicate='dwithin',distance=.75)]=0
        matched=np.zeros(len(marks['open']),dtype=bool)
        rows,cols=linear_sum_assignment(distances)
        matched[rows]=distances[rows,cols]==0
        crossed=[bool(len(tree.query(line,predicate='intersects'))) for line in marks['closed']]
        hits,wrong=matched.sum(),sum(crossed)
        if maps:
            maps.mkdir(exist_ok=True,parents=True)
            for window in windows:
                if window['place']==place:
                    name=f"{place}-{window['way']}.svg"
                    plot(window,data,marks,{'open':matched,'closed':crossed},maps/name)
        print(folder.name,place,'access',f"{hits}/{len(marks['open'])}",
              'grass crossings',f"{wrong}/{len(marks['closed'])}")


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('plans',nargs='+',type=Path)
    parser.add_argument('--maps',type=Path,help='Draw the final layout with access hits (green), '
                         'misses (orange), clear grass (blue) and grass crossings (red).')
    args=parser.parse_args()
    windows=json.loads((ROOT/'tests/fixtures/town-verges.json').read_text())
    for folder in args.plans:
        evaluate(folder,windows,args.maps if folder==args.plans[-1] else None)
