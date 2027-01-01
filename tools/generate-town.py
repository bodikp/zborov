"""Build independent numeric settlement plans and offline review pages."""
import argparse
import gzip
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'packages/generator'))
from plan import plan, summary
from survey import lidar

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('grids',type=Path)
parser.add_argument('out',type=Path)
parser.add_argument('--town',choices=lidar['CUTS'])
parser.add_argument('--plan-only',action='store_true')
parser.add_argument('--numeric-only',action='store_true',help='Omit the optional aerial-informed frontage profile')
args = parser.parse_args()
args.out.mkdir(parents=True,exist_ok=True)
for town in ([args.town] if args.town else lidar['CUTS']):
    data = plan(town,args.grids,profiles=not args.numeric_only)
    blob = gzip.compress(json.dumps(data,allow_nan=False,separators=(',',':')).encode(),mtime=0)
    (args.out/(town+'.json.gz')).write_bytes(blob)
    print(json.dumps(summary(data)),flush=True)
if not args.plan_only:
    subprocess.run(['node','tools/town-preview.mjs',args.out.resolve(),*([args.town] if args.town else [])],
                   cwd=ROOT,check=True)
