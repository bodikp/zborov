#!/usr/bin/env bash
# Test a single environment for two registered views. Pass the specimen GLB,
# fitted lighting JSON, public panorama, raster directory, photographs and output.
set -euo pipefail
tools=$(cd "$(dirname "$0")" && pwd)
model=$1
cameras=$2
light=$3
masks=$4
front=$5
rear=$6
out=$7
mkdir -p "$out"
for view in front rear; do
    blender -b -t 4 --python-exit-code 1 -P "$tools/incident.py" -- "$model" "$cameras" \
        "$out/$view.png" --camera "$view" --samples 5 --cutout --light "$light" > "$out/$view.log" 2>&1
done
OPENBLAS_NUM_THREADS=1 python "$tools/fit_incident.py" "$out" "$masks" "$front" "$rear" "$out/gain.json"
blender -b -t 2 --python-exit-code 1 -P "$tools/incident.py" -- --bake "$light" "$out/gain.json" "$out/test.hdr"
