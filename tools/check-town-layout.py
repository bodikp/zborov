"""Check detached experimental plans in an output directory, never visitor worlds."""
import argparse
import gzip
import json
import sys
from pathlib import Path

from shapely import LineString, Polygon, STRtree

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'packages/generator'))
from survey import lidar


def check(path, town):
    data=json.loads(gzip.decompress(path.read_bytes()))
    assert data['place']==town
    inventory={key: (scope, Polygon(ring)) for key,scope,ring in lidar['buildings'](town)}
    records={b['id']:b for b in data['buildings']}
    assert len(records)==len(data['buildings']) and inventory.keys()==records.keys()
    for key,b in records.items():
        scope,outline=inventory[key]
        assert b['scope']==scope and outline.equals(Polygon(b['ring'])), key
        assert b['peak']>b['rise']>0, key
        if 'parent' in b:
            assert records[b['parent']]['type']=='main'
    ids=list(records)
    walls=STRtree([inventory[k][1] for k in ids])
    water=STRtree([LineString(w['points']).buffer(w['width']/2) for w in data['water']])
    strips=[]
    for row in data['paths']:
        base=row['id'].split('/')[0]
        strip=LineString(row['points']).buffer(row['width']/2,cap_style=2)
        assert not len(water.query(strip,predicate='intersects')), row
        for j in walls.query(strip,predicate='intersects'):
            # A rounded threshold can overlap its own wall by a fraction of a cell.
            assert base==ids[j] and strip.intersection(inventory[base][1]).area<.02, row
        strips.append(strip)
    routes=STRtree(strips)
    overlaps=sum(len(routes.query(s,predicate='intersects'))>1 for s in strips)
    segments=[LineString(f['points']) for f in data['fences']]
    fences=STRtree(segments)
    for f in segments:
        assert not len(walls.query(f,predicate='intersects')), f
        assert not len(routes.query(f,predicate='intersects')), f
        assert len(fences.query(f,predicate='intersects'))==1, f
    missing=sum(b['type']=='main' and 'front' not in b for b in records.values())
    print(f'{town} · {len(records)} rings, {len(strips)} approaches, {len(segments)} fence runs, '
          f'{missing} main buildings without front, {overlaps} approaches touching another')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder',type=Path)
    parser.add_argument('--town',choices=lidar['CUTS'])
    args=parser.parse_args()
    for town in ([args.town] if args.town else lidar['CUTS']):
        check(args.folder/(town+'.json.gz'),town)
