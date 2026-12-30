#!/usr/bin/env bash
# Run from repository root. OIDN is optional.
set -eu
root=$1
light=$2
d=$root/${4:-press-roll}
mode=$3
opts=(--light "$light" --samples "${SAMPLES:-6}")
if [[ -n "${OIDN:-}" ]]; then opts+=(--oidn "$OIDN"); fi
python tools/vehicle-v2/fleet/orbit_views.py "$root"
for k in fabia kodiaq sprinter t5; do
  glb="$d/$k-finish.glb"
  if [[ $mode == axes ]]; then
    blender -b -t 4 --python-exit-code 1 -P tools/render-vehicle-match.py -- "$glb" "$root/inspection.json" "$d/$k-aft.png" --camera "$k-aft" --inspection "$k-nose" "$k-angle" "$k-back" "$k-side" "${opts[@]}" --cutout > "$d/$k-axis.log" 2>&1
  elif [[ $mode == orbit ]]; then
    blender -b -t 3 --python-exit-code 1 -P tools/render-vehicle-match.py -- "$glb" "$root/inspection.json" "$d/$k-high.png" --camera "$k-high" --inspection "$k-low" --asphalt assets/lighting/asphalt-02.jpg "${opts[@]}" > "$d/$k-orbit.log" 2>&1
  else
    if [[ $mode == clay ]]; then glb="$d/$k.glb"; fi
    for i in 1 2; do
      args=(--cutout)
      if [[ $mode == clay ]]; then args+=(--clay); fi
      blender -b -t 3 --python-exit-code 1 -P tools/render-vehicle-match.py -- "$glb" "$root/poses.json" "$d/$k$i-$mode.png" --camera "$k$i" "${opts[@]}" "${args[@]}" > "$d/$k$i-$mode.log" 2>&1
    done
  fi
done
