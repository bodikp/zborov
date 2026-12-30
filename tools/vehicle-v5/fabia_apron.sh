#!/usr/bin/env bash
set -euo pipefail
t=tools/vehicle-v5
src=$(realpath "${1:?standard V5 build}")
d=$(realpath -m "${2:?new apron directory}")
mkdir "$d" "$d/fabia"
cp "$src"/{draw.so,fabia.json,fabia-delta.npy} "$d/"
cp "$src"/fabia/controls.npy "$d/fabia/"
export OPENBLAS_NUM_THREADS=1
b(){ blender -b -t 3 --python-exit-code 1 -P "$1" -- "${@:2}"; }
b $t/fabia.py --apron "$d/fabia"
b tools/vehicle-v4/extract.py review "$d/fabia"
cp "$d/fabia/revision.npz" "$d/"
python $t/review.py "$d" fabia
m="$d/fabia-finish.glb"
b "$t/motion.py" --wheels "$m"
node "$t/check.mjs" "$m" fabia
node tools/vehicle-v3/open.mjs "$m" "$d/fabia-open.glb"
ONLY=fabia node tools/vehicle-v2/fleet/clearance.mjs "$d" >"$d/fabia-gap.json"
b "$t/motion.py" "$m"
b "$t/motion.py" --combined "$m"
b "$t/motion.py" --apron "$m" "$src/fabia-finish.glb"
python "$t/test_apron.py"
python "$t/red_pair.py" "$src" "$d"
python "$t/apron_review.py" "$src" "$d" "$d"
