#!/usr/bin/env bash
# From the repository root. Use a fresh output directory.
set -eu
export OPENBLAS_NUM_THREADS=1
t=tools/vehicle-v2/fleet
root=$1
mkdir -p "$root"
node "$t/raster.mjs" "$root" base
python "$t/fit.py" "$root"
for trial in base single joint press press-joint press-roll press-wrap press-focus; do
  if [[ $trial == press-roll || $trial == press-wrap || $trial == press-focus ]]; then
    mkdir -p "$root/$trial"
    cp "$root/press-joint/fit.json" "$root/$trial/fit.json"
  fi
  opts=()
  if [[ $trial == press-roll || $trial == press-focus ]]; then opts+=(--export); fi
  node "$t/raster.mjs" "$root" "$trial" "${opts[@]}"
  python "$t/fit.py" "$root" "$trial"
done
python "$t/regions.py" "$root" press-roll press-wrap press-focus > "$root/regions.json"
if [[ -n "${2:-}" ]]; then bash "$t/render.sh" "$root" "$2" clay press-focus; fi
node "$t/raster.mjs" "$root" press-focus --finish --check --export
if [[ -n "${2:-}" ]]; then
  for mode in colour orbit; do bash "$t/render.sh" "$root" "$2" "$mode" press-focus; done
fi
