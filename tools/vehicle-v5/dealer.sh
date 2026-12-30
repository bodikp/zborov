#!/usr/bin/env bash
set -euo pipefail
t=tools/vehicle-v5
base=$(realpath "${1:?baseline from reproduce.sh}")
d=$(realpath -m "${2:?fresh destination}")
export OPENBLAS_NUM_THREADS=1
mkdir "$d" "$d/fabia"
cp "$base"/{fabia.json,fabia-delta.npy,draw.so} "$d/"
cp "$base/fabia/controls.npy" "$d/fabia/"
for file in "$base"/fabia[1-6].jpg; do
  if [[ -f "$file" ]]; then cp "$file" "$d/"; fi
done
python "$t/dealer_fit.py" "$base" "$d/dealer.json"
build(){
  blender -b -t 4 --python-exit-code 1 -P "$1" -- "${@:2}"
}
build "$t/fabia.py" --dealer "$d/fabia"
build tools/vehicle-v4/extract.py review "$d/fabia"
cp "$d/fabia/revision.npz" "$d/"
python "$t/review.py" "$d" fabia
python "$t/part_changes.py" "$base" "$d" fabia
python "$t/dealer_check.py" "$base" "$d"
model="$d/fabia-finish.glb"
node "$t/check.mjs" "$model" fabia
node tools/vehicle-v3/open.mjs "$model" "$d/fabia-open.glb"
ONLY=fabia node tools/vehicle-v2/fleet/clearance.mjs "$d" >"$d/fabia-gap.json"
build "$t/motion.py" "$model"
build "$t/motion.py" --combined "$model"
