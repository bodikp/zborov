#!/usr/bin/env bash
# From repo root. Use a fresh working directory. Retain the E09 camera file.
set -eu
t=tools/vehicle-v2/fleet
d=$1
export OPENBLAS_NUM_THREADS=1
mkdir -p "$d"
node "$t/raster.mjs" "$d" base
cp docs/experiments/vehicle-realism-v2/comparisons/E09/poses.json "$d/poses.json"
python "$t/fit.py" "$d" --rear
steps=()
flags=()
for i in 0 1 2 3; do
  node "$t/raster.mjs" "$d" "refine$i" "${steps[@]}" "${flags[@]}"
  if [[ $i == 3 ]]; then break; fi
  next=refine$((i+1))
  python "$t/refine.py" "$d" "refine$i" "$next" "${flags[@]}"
  steps+=("$d/$next/field.json")
  flags=(--bare)
done
python "$t/lens_fit.py" "$d" refine3 "$d/nets.js"
python "$t/freeze.py" "$d"
cmp "$t/fields.js" "$d/fields.js"
cmp "$t/nets.js" "$d/nets.js"
node "$t/raster.mjs" "$d" final --finish --export --check --e10
for name in refine0 final; do
  python "$t/fit.py" "$d" "$name"
  python "$t/refine.py" "$d" "$name" diagnostic --measure
done
python "$t/regions.py" "$d" refine0 final > "$d/regions.json"
python "$t/register.py" "$d" final "$d/registered"
node "$t/raster.mjs" "$d/registered" final --e10
python "$t/fit.py" "$d/registered" final
python "$t/refine.py" "$d/registered" final diagnostic --measure
