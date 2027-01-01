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
        if 'sharedFront' in b:
            assert b['sharedFront'] in b['joins'] and 'front' in records[b['sharedFront']]
            assert 'front' not in b
    ids=list(records)
    walls=STRtree([inventory[k][1] for k in ids])
    water=STRtree([LineString(w['points']).buffer(w['width']/2) for w in data['water']])
    strips=[]
    paths={}
    road={r['id']:LineString(r['points']).buffer(r['width']/2+.55) for r in data['roads']}
    for row in data['paths']:
        base=row['id'].split('/')[0]
        strip=LineString(row['points']).buffer(row['width']/2,cap_style=2)
        assert not len(water.query(strip,predicate='intersects')), row
        for j in walls.query(strip,predicate='intersects'):
            # A rounded threshold can overlap its own wall by a fraction of a cell.
            assert base==ids[j] and strip.intersection(inventory[base][1]).area<.02, row
        assert row['id'] not in paths
        b=records[base]
        if '/' not in row['id']:
            line=LineString(row['points'])
            assert line.is_simple, row
            if 'via' in b:
                assert b['via'] in paths and strip.intersects(paths[b['via']]), row
            elif row.get('surface')=='trail':
                assert strip.intersects(road[b['street']]), row
        paths[row['id']]=strip
        strips.append(strip)
    for row in data['paths']:
        if 'viaDrive' in row:
            assert row['viaDrive']==row['id']+'/parking'
            assert paths[row['viaDrive']].covers(LineString(row['points']).interpolate(0.99,normalized=True)), row
    routes=STRtree(strips)
    contacts=0
    for j,strip in enumerate(strips):
        row=data['paths'][j]
        owner=row['id'].split('/')[0]
        for i in routes.query(strip,predicate='intersects'):
            if i>=j:
                continue
            other=data['paths'][i]['id']
            if other.split('/')[0]!=owner and records[owner].get('via')!=other:
                contacts+=1
    segments=[LineString(f['points']) for f in data['fences']]
    fences=STRtree(segments)
    for f in segments:
        assert not len(walls.query(f,predicate='intersects')), f
        assert not len(routes.query(f,predicate='intersects')), f
        assert len(fences.query(f,predicate='intersects'))==1, f
    shared=sum('sharedFront' in b for b in records.values())
    trails=sum(p.get('surface')=='trail' for p in data['paths'])
    missing=sum(b['type']=='main' and 'front' not in b for b in records.values())
    print(f'{town} · {len(records)} rings, {len(strips)} approaches, {len(segments)} fence runs, '
          f'{missing} main buildings without front (including {shared} attached candidates), '
          f'{trails} inferred rear walks, {contacts} other cross-property contacts')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder',type=Path)
    parser.add_argument('--town',choices=lidar['CUTS'])
    args=parser.parse_args()
    for town in ([args.town] if args.town else lidar['CUTS']):
        check(args.folder/(town+'.json.gz'),town)
