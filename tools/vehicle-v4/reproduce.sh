#!/usr/bin/env bash
# Run from repo root. Use a new directory for each benchmark.
set -eu
t=tools/vehicle-v4
d=$(realpath -m "${1:?output directory}")
mkdir -p "$d/final" "$d/rig" "$d/report"
export OPENBLAS_NUM_THREADS=1
run_blender() {
  local script=$1
  shift
  blender -b -t 4 --python-exit-code 1 -P "$script" -- "$@"
}
run_blender tools/vehicle-v3/build.py loft cage shell "$d"
run_blender tools/vehicle-v3/build.py car "$d/final"
ln -sf final/car.blend "$d/base.blend"
ln -sf final/car.glb "$d/v3.glb"
run_blender "$t/extract.py" "$d"
python "$t/evidence.py" "$d"
python "$t/constrained.py" "$d"
run_blender "$t/build.py" "$d"
run_blender "$t/extract.py" review "$d"
python "$t/check.py" "$d"
node tools/vehicle-v3/check.mjs "$d/review.glb"
ln -sf ../review.glb "$d/rig/fabia-finish.glb"
ONLY=fabia node tools/vehicle-v2/fleet/clearance.mjs "$d/rig"
if [[ ${2:-} == --build-only ]]; then exit 0; fi
cp docs/experiments/vehicle-realism-v4/input/*.png "$d/"
run_blender "$t/raster.py" "$d" shell loft cage v3.glb review.glb
python "$t/fit.py" "$d"
python "$t/reconstruction.py" "$d"
python "$t/dense.py" "$d"
run_blender "$t/surface.py" "$d"
methods=(stereo splat fair photo clay dense)
run_blender "$t/trial.py" "$d" "${methods[@]}"
run_blender "$t/raster.py" "$d" depth integrated hybrid curvature retopo "${methods[@]/%/.glb}"
if [[ -n ${TRIPOSR_DIR:-} ]]; then
  script=$(realpath "$t/neural.py")
  (cd "$TRIPOSR_DIR" && PYTHONPATH="$PWD/TripoSR:${PYTHONPATH:-}" python "$script" "${FABIA_FRONT:?path to 920px front photo}" "$d/clay.png")
  cp "$TRIPOSR_DIR/"*-tsr.ply "$d/"
  python "$t/register.py" "$d" clay photo
else
  # Cached geometry is enough to rerender the comparison without a model download.
  cp docs/experiments/vehicle-realism-v4/input/*Scaled.npz "$d/"
fi
run_blender "$t/raster.py" "$d" clayScaled photoScaled
python "$t/report.py" "$d" "$d/report"
