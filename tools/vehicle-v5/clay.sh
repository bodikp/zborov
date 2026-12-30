#!/usr/bin/env bash
# From the repository root, after reproduce.sh.
set -euo pipefail
d=$(realpath "${1:?destination}")
hdr=$(realpath "${2:?environment HDR}")
denoise=$(realpath "${3:?path to oidnDenoise}")
python - "$d" <<'PY'
from pathlib import Path
import json,sys
d=Path(sys.argv[1])
v={}
for name in ('fabia','golf','octavia','kodiaq'):
    j=json.loads((d/f'{name}.json').read_text())[0]
    v[name]=dict(width=920,height=j['h'],frame="asset",status="fitted",pose=j['pose'],environmentYaw=100,exposure=1.15)
(d/'clay.json').write_text(json.dumps(v))
PY
for k in fabia golf octavia kodiaq; do
  blender -b -t 3 --python-exit-code 1 -P tools/render-vehicle-match.py -- \
    "$d/$k-finish.glb" "$d/clay.json" "$d/$k-cycle.png" --camera "$k" \
    --clay --cutout --samples 12 --light "$hdr" --oidn "$denoise"
done
