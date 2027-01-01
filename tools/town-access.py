"""Export sparse, replaceable L1 proposals to existing world adapters."""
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


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('plans',type=Path)
    parser.add_argument('--write',action='store_true',help='Update world proposals (default verifies)')
    args=parser.parse_args()
    plans=sorted(args.plans.glob('*.json.gz'))
    if not plans:
        parser.error(f'No generated plans in {args.plans}')
    for file in plans:
        plan=json.loads(gzip.decompress(file.read_bytes()))
        if file.name != plan['place']+'.json.gz':
            raise ValueError(f'Mismatched place in {file}')
        root=ROOT/'worlds/sk'/plan['place']/'2026'
        profile=json.loads((root/'frontage.json').read_text())
        if plan.get('profile')!={k:v for k,v in profile.items() if k not in ('accessObservations','reviewedOpenings')}:
            raise ValueError(f'Rebuild {file} with the current profile first')
        rows=dict(proposals(plan,profile))
        content='{\n'+',\n'.join(f'  "{k}": {json.dumps(v,separators=(",",":"))}' for k,v in rows.items())+'\n}\n'
        output=root/'access.json'
        if args.write:
            output.write_text(content)
        elif content!=output.read_text():
            raise ValueError(f'Stale {output}')
        print(plan['place'],len(rows),'proposals')


if __name__=='__main__':
    main()
