#!/usr/bin/env bash
# Render a turn sequence with one GLB import. OIDN and light are local paths.
set -euo pipefail
root=$(cd "$(dirname "$0")/../.." && pwd)
model=$1
light=$2
oidn=$3
shift 3
out=$(dirname "$model")/orbit
mkdir -p "$out"
mode=closed
if [[ ${1:-} == --open ]]; then mode=--open; shift; fi
python "$root/tools/vehicle-v2/orbit.py" "$out/cameras.json" "$mode"
if (( $# == 0 )); then
    set -- az000-el10 az045-el10 az090-el10 az135-el10 az180-el10 az225-el10 \
           az270-el10 az315-el10 az315-el44 az135-el44 az000-el88 az225-el01
fi
blender -b -t 4 --python-exit-code 1 -P "$root/tools/render-vehicle-match.py" -- \
    "$model" "$out/cameras.json" "$out/$1.png" --camera "$1" --inspection "${@:2}" \
    --light "$light" --samples 4 --oidn "$oidn"
