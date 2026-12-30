#!/usr/bin/env bash
# From the repository root. Models need no images or downloaded weights.
set -euo pipefail
d=$(realpath -m "${1:?destination}")
t=tools/vehicle-v5
mkdir -p "$d/fabia"
export OPENBLAS_NUM_THREADS=1
run_blender(){
  local script=$1
  shift
  blender -b -t 4 --python-exit-code 1 -P "$script" -- "$@"
}
if [[ ! -f "$d/v4/revision.npz" ]]; then
  bash tools/vehicle-v4/reproduce.sh "$d/v4" --build-only
fi
cp "$d/v4/revision.npz" "$d/initial.npz"
cp "$d/v4/controls.npy" "$d/fabia/"
python "$t/fit.py" "$d"
python "$t/pair_bounds.py" "$d"
run_blender "$t/test.py" "$d"
run_blender "$t/fabia.py" "$d/fabia"
run_blender tools/vehicle-v4/extract.py review "$d/fabia"
cp "$d/fabia/revision.npz" "$d/"
run_blender "$t/assembly.py" "$d" golf octavia kodiaq
g++ -O3 -shared -fPIC "$t/raster.cpp" -o "$d/draw.so"
cars=(fabia golf octavia kodiaq)
python "$t/review.py" "$d" "${cars[@]}"
for key in "${cars[@]}"; do
  model=$key
  if [[ "$key" == octavia ]]; then model=octavia2; fi
  node "$t/check.mjs" "$d/$key-finish.glb" "$model"
  node tools/vehicle-v3/open.mjs "$d/$key-finish.glb" "$d/$key-open.glb"
  if [[ "$key" == octavia ]]; then
    TEST_WHEELBASE=2.578 ONLY=$key node tools/vehicle-v2/fleet/clearance.mjs "$d" >"$d/$key-gap.json"
  else
    ONLY=$key node tools/vehicle-v2/fleet/clearance.mjs "$d" >"$d/$key-gap.json"
  fi
done
run_blender "$t/motion.py" "$d"/{fabia,golf,octavia,kodiaq}-finish.glb
run_blender "$t/motion.py" --mounts "$d"/{golf,octavia}-finish.glb
run_blender "$t/motion.py" --wheels "$d"/{fabia,golf,octavia}-finish.glb
run_blender "$t/motion.py" --combined "$d"/{fabia,golf,octavia,kodiaq}-finish.glb
python "$t/calibration.py" "$d"
python "$t/regions.py" "$d"
python "$t/audit.py" "$d"
python "$t/profile_check.py" "$d"
python "$t/rear_registration.py" "$d"
python "$t/golf_check.py" "$d"
python "$t/axle.py" "$d"
