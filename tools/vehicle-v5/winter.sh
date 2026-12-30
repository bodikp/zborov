#!/usr/bin/env bash
# Create a sibling experiment. Existing scene assets and the baseline stay intact.
set -euo pipefail
t=tools/vehicle-v5
base=$(realpath "${1:?base directory from reproduce.sh}")
dst=$(realpath -m "${2:?fresh output directory}")
export OPENBLAS_NUM_THREADS=1
mkdir "$dst"
cp "$base"/{kodiaq-points.npy,kodiaq.json,draw.so} "$dst/"
python "$t/snow.py" "$dst"
build() {
  blender -b -t 4 --python-exit-code 1 -P "$t/$1.py" -- "${@:2}"
}
build assembly "$dst" winter
python "$t/review.py" "$dst" kodiaq
python "$t/snow_review.py" "$base" "$dst" "${@:3}"
python "$t/visible.py" "$dst"
python "$t/part_changes.py" "$base" "$dst" kodiaq
model="$dst/kodiaq-finish.glb"
node "$t/check.mjs" "$model" kodiaq
node tools/vehicle-v3/open.mjs "$model" "$dst/kodiaq-open.glb"
ONLY=kodiaq node tools/vehicle-v2/fleet/clearance.mjs "$dst" >"$dst/kodiaq-gap.json"
build motion "$model"
build motion --combined "$model"
build motion --plates "$model"
build motion --rear "$model"
build motion --wheels "$model"
python "$t/test_rear_warp.py" "$dst"
