#!/usr/bin/env bash
# Use a fresh output directory. Test the E11 and E12 models in both sets
# of poses to expose improvements attributable only to camera movement.
set -eu
t=tools/vehicle-v2/fleet
root=$1
export OPENBLAS_NUM_THREADS=1
for stage in baseline refit geometry paired; do mkdir -p "$root/$stage"; done
cp docs/experiments/vehicle-realism-v2/comparisons/E10/poses.json "$root/baseline/poses.json"
node "$t/raster.mjs" "$root/baseline" final --e11 --finish --export
python "$t/joint.py" "$root/baseline" "$root/paired"
cmp "$root/paired/control.js" "$t/control.js"
cp "$root/paired/poses.json" "$root/refit"
cp "$root/baseline/poses.json" "$root/geometry"
cp "$root/paired/nodes.json" "$root/geometry"
for stage in refit geometry; do
  PARKED="$root/baseline/final" node "$t/raster.mjs" "$root/$stage" final
done
node "$t/raster.mjs" "$root/paired" final --check --finish --export --e12
for stage in baseline refit geometry paired; do
  d="$root/$stage"
  python "$t/fit.py" "$d" final
  python "$t/refine.py" "$d" final tmp --measure
  python "$t/grille.py" "$d" final
done
python "$t/joint.py" "$root/paired" "$root/detail" --detail
cmp "$root/detail/detail.js" "$t/detail.js"
node "$t/raster.mjs" "$root/detail" final --e13 --check --finish --export
mkdir -p "$root/fixed"
cp "$root/paired/poses.json" "$root/fixed"
PARKED="$root/detail/final" node "$t/raster.mjs" "$root/fixed" final
for stage in detail fixed; do
  d="$root/$stage"
  python "$t/fit.py" "$d" final
  python "$t/refine.py" "$d" final tmp --measure
  python "$t/grille.py" "$d" final
done
# Use identical E13 camera matrices to isolate the effect of the lower body.
d="$root/apron"
mkdir -p "$d"
cp "$root/detail/poses.json" "$d"
node "$t/raster.mjs" "$d" final --e14 --check --finish --export
python "$t/fit.py" "$d" final
python "$t/refine.py" "$d" final tmp --measure
python "$t/grille.py" "$d" final
python "$t/intakes.py" "$d" > "$d/intakes.json"
node "$t/sections.mjs" "$d/final" > "$d/sections.json"
node "$t/verify-apron.mjs" "$d/final"
d="$root/arches"
mkdir -p "$d"
cp "$root/apron/poses.json" "$d"
node "$t/raster.mjs" "$d" final --e15 --check --finish --export
python "$t/fit.py" "$d" final
python "$t/refine.py" "$d" final tmp --measure
python "$t/grille.py" "$d" final
node "$t/verify-apron.mjs" "$d/final"
node "$t/clearance.mjs" "$root/apron/final" > "$root/apron/clearance.json"
node "$t/clearance.mjs" "$d/final" > "$d/clearance.json"
node "$t/hubs.mjs" "$d" --e15 > "$d/hubs.json"
d="$root/fitment"
mkdir -p "$d"
cp "$root/arches/poses.json" "$d"
node "$t/raster.mjs" "$d" final --e16 --check --finish --export
python "$t/fit.py" "$d" final
python "$t/refine.py" "$d" final tmp --measure
python "$t/grille.py" "$d" final
node "$t/verify-apron.mjs" "$d/final"
node "$t/clearance.mjs" "$d/final" > "$d/clearance.json"
node "$t/hubs.mjs" "$d" > "$d/hubs.json"
node "$t/fitment.mjs" "$d" > "$d/fitment.json"
