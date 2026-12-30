#!/usr/bin/env bash
set -eu
d=$1
node tools/vehicle-v2/fleet/steering.mjs "$d"
opts=(--light "$2" --samples "${SAMPLES:-4}" --cutout)
if [[ -n "${OIDN:-}" ]]; then opts+=(--oidn "$OIDN"); fi
for key in fabia kodiaq sprinter t5; do
  for turn in left right; do
    file="$d/$key-$turn"
    blender -b -t 4 --python-exit-code 1 -P tools/render-vehicle-match.py -- "$file.glb" "$d/steering.json" "$file.png" --camera "$key" --inspection "${opts[@]}" > "$file.log" 2>&1
  done
done
