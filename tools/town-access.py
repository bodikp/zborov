"""Compile survey properties, sidewalk proposals and reviewed entrance overrides."""
import argparse
import gzip
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def proposals(plan, profile):
    # A measured gate, street or site is owned by the world. Restrict the
    # cache to candidate sites and let the actual builder check the final fit.
    town = plan['place']
    root = ROOT/'places/sk/localities'/town
    mode = profile['adapter']
    if mode=='plots':
        eligible = {r[0] for r in json.loads((root/'inferred-frontages.json').read_text())}
    elif mode=='street':
        eligible = {b['id'] for b in json.loads((root/'survey.json').read_text())['lots']
                    if b.get('level')=='L1' and b.get('street') in profile['streets']}
    elif mode=='open':
        lots = json.loads((root/'geo/source.json').read_text())['lots']
        eligible = {key for key,(_,street,*_) in lots.items() if street not in profile['exclude']}
    else:
        raise ValueError(mode)
    paths = {p['id']:p for p in plan['paths']}
    if 'reviewedOpenings' in profile:
        # A town with existing surveyed paving can admit only proposals
        # screened against its aerials. The solver still runs on every lot.
        approved=set(profile['reviewedOpenings'])
        if approved-eligible:
            raise ValueError('Reviewed opening outside L1 scope')
        eligible=approved
    observations=profile.get('accessObservations',{})
    if set(observations)-eligible:
        raise ValueError('Opening outside L1 scope')
    for key in sorted(eligible):
        if key in observations:
            # A negative rejects the proposal, not all access to the house.
            if observations[key] is not None:
                yield key, dict(drive=observations[key],width=2.65,tracks=False,shared=False,observed=True)
            continue
        pad = paths.get(key+'/parking')
        walk = paths.get(key)
        if not pad or not walk or walk.get('surface')=='trail':
            continue
        if mode=='open' and pad['surface']=='tracks':
            continue  # The open plot adapter supports solid paving only.
        yield key, dict(drive=pad['points'],width=pad['width'],tracks=pad['surface']=='tracks',
                        shared='viaDrive' in walk)


def properties(plan):
    """Share the same solver as the aerial review, without duplicating survey rings."""
    paths = {p['id']: p for p in plan['paths']}
    boundaries = {}
    for f in plan['fences']:
        if not f['side']:
            boundaries.setdefault(f['id'],[]).append(f['points'])
    for b in plan['buildings']:
        key = b['id']
        row = {k:b[k] for k in ('type','tag','peak','rise','angle','estimate','floors','parent','sharedFront') if k in b}
        if key in boundaries:
            row['boundary'] = boundaries[key]
        if 'front' in b:
            # Some builders reverse the survey ring. Use the street-facing
            # point and the gate in local metres rather than an edge index.
            i = b['front']
            ring = b['ring']
            row['front'] = [round((a+c)/2,3) for a,c in zip(ring[i],ring[(i+1)%len(ring)])]
        if key in paths:
            walk = paths[key]
            row['gate'] = walk['points'][-1]
            if 'viaDrive' in walk:
                row['shared'] = True
            if walk.get('surface')=='trail' or 'via' in b:
                row['rear'] = True
        pad = paths.get(key+'/parking')
        if pad:
            row['parking'] = dict(drive=pad['points'],width=pad['width'],tracks=pad['surface']=='tracks')
        yield key,row


def write_or_check(output, rows, write):
    content='{\n'+',\n'.join(f'  "{k}": {json.dumps(v,allow_nan=False,separators=(",",":"))}' for k,v in rows.items())+'\n}\n'
    if write:
        output.write_text(content)
    elif content!=output.read_text():
        raise ValueError(f'Stale {output}')


def check_layout(path, sites):
    """Measure full-width strips against actual wall envelopes in local metres."""
    from shapely import LineString, Polygon, STRtree

    result = json.loads(path.read_text())
    rows = result['rows']
    if len(rows) != len(sites) or {r['id'] for r in rows} != sites.keys():
        raise ValueError(f'Assembly inventory mismatch in {path}')
    walls = [Polygon(r['ring']).buffer(0) for r in rows]
    tree = STRtree(walls)
    worst = {'own': 0., 'other': 0.}
    conflicts = []
    for route in result['lines']:
        owner = route['id']
        strip = LineString(route['points']).buffer(route['width']/2, cap_style=2)
        for i in tree.query(strip):
            neighbour = rows[i]['id']
            kind = 'own' if owner == neighbour else 'other'
            area = strip.intersection(walls[i]).area
            worst[kind] = max(worst[kind], area)
            # Allow sill contact at a doorway, only rounding at another building.
            if area > (0.5 if kind == 'own' else 0.01):
                conflicts.append((owner, neighbour, round(area, 3)))
    print(path.name, len(result['lines']), 'strips, max overlap in m²',
          {k: round(v, 3) for k, v in worst.items()})
    if conflicts:
        raise ValueError(f'{len(conflicts)} paving overlaps in {path}: {conflicts[:10]}')


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('plans',type=Path)
    parser.add_argument('--write',action='store_true',help='Update world proposals (default verifies)')
    parser.add_argument('--assembled',type=Path,help='Check the site exports from check-world-access.mjs')
    args=parser.parse_args()
    if args.assembled and args.write:
        parser.error('Rebuild and export the worlds after writing new property plans')
    plans=sorted(args.plans.glob('*.json.gz'))
    if not plans:
        parser.error(f'No generated plans in {args.plans}')
    for file in plans:
        plan=json.loads(gzip.decompress(file.read_bytes()))
        if file.name != plan['place']+'.json.gz':
            raise ValueError(f'Mismatched place in {file}')
        root=ROOT/'places/sk/localities'/plan['place']/'worlds/2026'
        profile=json.loads((root/'frontage.json').read_text())
        if plan.get('profile')!={k:v for k,v in profile.items() if k not in ('accessObservations','reviewedOpenings')}:
            raise ValueError(f'Rebuild {file} with the current profile first')
        rows=dict(proposals(plan,profile))
        sites=dict(properties(plan))
        if not sites or len(sites)!=len(plan['buildings']):
            raise ValueError('Empty or duplicate footprint inventory')
        # Keep the candidate corridors in survey metres. The visitor refits
        # each to the final carriageway, then clips against actual obstacles.
        corridors = {}
        for walk in plan['sidewalks']:
            section = {key:walk[key] for key in ('points','width','verge') if key in walk}
            corridors.setdefault(walk['street'], []).append(section)
        write_or_check(root/'sidewalks.json',corridors,args.write)
        write_or_check(root/'properties.json',sites,args.write)
        write_or_check(root/'access.json',rows,args.write)
        if args.assembled:
            check_layout(args.assembled/(plan['place']+'-sites.json'),sites)
        print(plan['place'],len(sites),'sites,',len(rows),'opening proposals')


if __name__=='__main__':
    main()
