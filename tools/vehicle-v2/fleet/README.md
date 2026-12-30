# Four vehicle geometry trials · E09 and E10

Use the opt-in factory in a scene with the existing course and rig. The factory uses the frozen offsets and has no file, Python, Blender or network dependency at runtime.

```js
import {fleetStudy} from './tools/vehicle-v2/fleet/model.js';
import {rigBody} from './assets/vehicles/rig.js';
import {course} from './assets/vehicles/course.js';

const key='t5'; // fabia, kodiaq, sprinter or t5
const {root,drive,kit}=rigBody(key,course(),fleetStudy(key));
scene.add(root);
kit.finish(0,0,{paint:'#204c43'});
drive(12);
```

Call drive with elapsed seconds on each frame. Pass {textured:false} as the second argument to fleetStudy to skip the added maps and finish overrides. This leaves the base workshop materials including its stock road film. Use the shared renderer's --clay override to ignore every material, including transparent glass. The rig uses simplified opening axes, including paired side hinges for the Sprinter cargo doors. Tests cover transforms and action availability, not exact hinge kinematics or collision clearance.

## Repeat

Use Node with the repo's Three and @napi-rs/canvas packages, Python with NumPy, SciPy and Pillow, and Blender 4.3 for optional Cycles renders. From the repo root

```sh
t=tools/vehicle-v2/fleet
node "$t/check.mjs"
bash "$t/run.sh" /tmp/four-cars
```

A second argument to run.sh enables clay, colour and two orbit renders per final vehicle. Supply the path to Poly Haven's [Urban Street 01](https://polyhaven.com/a/urban_street_01) HDRI and optionally set OIDN to the oidnDenoise executable. The score files contain silhouette IoU in percent and symmetric boundary error p95 in source pixels. The GLBs are parked exports. Use the JS factory for runtime articulation.

Each observation records width, height, near side sign, front and rear hub triples [x,y,vertical radius], then alternating silhouette x and y. View 1 is front oblique and 2 rear oblique. View 3 is a separate Kodiaq for validation only. The optimizer fits a perspective pose against hub positions, radii and 40 projected support directions of a sampled base mesh. It freezes that pose before fitting. This introduces some baseline bias and cannot resolve unknown lens distortion. The geometry fit back-projects contour pixels from reciprocal depth, projects the 40 symmetric displacement controls onto the reference distance gradient and solves regularized least squares with robust weights. Axles are excluded. The 82 mm bound limits each control component. Independent section edits are in geometry.js. See [measurements](../../../docs/experiments/vehicle-realism-v2/comparisons/E09/README.md).

## Photo provenance

Manual measurements refer to these public Wikimedia Commons files. The photos are excluded from the repo. Match the framing and sizes in observations.json without cropping. The first six IDs and the Vienna ID refer to [living streets sources](../../../evidence/collections/living-streets/sources.json).

| Key | Front | Rear |
| --- | --- | --- |
| fabia | LS-PH-FABIA-1 | LS-PH-FABIA-2 |
| kodiaq | LS-PH-KODIAQ-2 | LS-PH-KODIAQ-3 |
| sprinter | LS-PH-SPRINTER-1 | LS-PH-SPRINTER-2 |
| t5 | [2011 Multivan 7H MY11 01](https://commons.wikimedia.org/wiki/File:2011_Volkswagen_Multivan_(7H_MY11)_Comfortline_2.0_BiTDI_van_(2015-08-07)_01.jpg) | [02](https://commons.wikimedia.org/wiki/File:2011_Volkswagen_Multivan_(7H_MY11)_Comfortline_2.0_BiTDI_van_(2015-08-07)_02.jpg) |

The Vienna Kodiaq is LS-PH-KODIAQ-1. The Fabia photos are two different cars. The Sprinter estimates inherit the repo's wheelbase and roof dimensions, which are unverified for this blue van. The two T5 photos show the same plate and trim. No image-generated depth was used as metric evidence.

For colour diagnostics, place the eight reference JPEGs in the trial root as fabia1.jpg through t52.jpg using the key and view number. Export and render press-roll and press-wrap with the same settings as press-focus, then run

```sh
for trial in press-roll press-wrap; do
  node "$t/raster.mjs" /tmp/four-cars "$trial" --finish --export
  bash "$t/render.sh" /tmp/four-cars "$HDRI" colour "$trial"
done
python "$t/colour.py" /tmp/four-cars press-roll press-wrap press-focus
```

Small score changes can occur with rounded coordinates, raster coverage, source resizing and render noise. The frozen offsets reproduce the selected model. The first press-roll clay renders predate a small front indicator and lamp material adjustment.

## E10 · Constrained bodies and wraparound lamps

The scene example at the top with {coach:false} builds [E10](../../../docs/experiments/vehicle-realism-v2/comparisons/E10/README.md). To inspect the previous E09 shape use shell(key). The older run.sh still builds E09. The new factory is computationally expensive. Build it once per vehicle type and retain the model for animation.

From the repo root, regenerate the intermediate fields in a fresh directory, compare them to the frozen JS and score the final geometry with both camera sets.

```sh
t=tools/vehicle-v2/fleet
bash "$t/rebuild.sh" /tmp/vehicle-e10
node "$t/check.mjs"
```

The front photo calibration comes from the E09 snapshot. The rear fit includes plate and corner estimates. In each of three iterations, refine.py back-projects silhouette and glass boundary pixels using reciprocal depth. The first pass also includes the original lamp edges. A robust least-squares solve estimates a symmetric 12 × 7 × 4 cubic spline field with a penalty on neighbouring control differences. The last two passes omit lamp geometry. The diagonal depth buffer in raster.mjs samples the rear corner on a 2 mm grid. lens_fit.py uses it to limit the wrap of the photo-derived lens rails. The frozen results are in fields.js and nets.js. To retune them, inspect the candidate files in the output directory before replacing either module. Numeric library versions can affect the exact byte comparison.

The final model reduces deformation across the cabin and roof, then enforces the specified length and height. register.py optionally adjusts the eight inspection cameras against the frozen car using wheel centres and visible contours. The separate Kodiaq view is never adjusted. Use the same output root for the extra angles and its registered subdirectory for the matched views.

```sh
bash "$t/render.sh" /tmp/vehicle-e10 "$HDRI" axes final
# For matched colour renders, export the parked textured version into registered.
node "$t/raster.mjs" /tmp/vehicle-e10/registered final --finish --export --e10
bash "$t/render.sh" /tmp/vehicle-e10/registered "$HDRI" colour final
```

## E11 · Local geometry

Use --e11 to reproduce the [E11](../../../docs/experiments/vehicle-realism-v2/comparisons/E11/README.md) changes. To compare with E10 at the same poses, add --e10 to the raster command in a separate directory.

```sh
t=tools/vehicle-v2/fleet
d=/tmp/geometry-e11
mkdir -p "$d"
cp docs/experiments/vehicle-realism-v2/comparisons/E10/poses.json "$d"
node "$t/raster.mjs" "$d" final --finish --export --check --e11
python "$t/grille.py" "$d" final
python "$t/fit.py" "$d" final
python "$t/refine.py" "$d" final tmp --measure
SAMPLES=4 bash "$t/render.sh" "$d" "$HDRI" axes final
SAMPLES=4 bash "$t/render.sh" "$d" "$HDRI" colour final
```

## E12 · Paired fit

Pass {sculpt:false} for E12 or {paired:false} for E11. Run the [four comparisons](../../../docs/experiments/vehicle-realism-v2/comparisons/E12/README.md) in a fresh directory from the repository root.

```sh
t=tools/vehicle-v2/fleet
d=$(mktemp -d)
bash "$t/paired.sh" "$d"
SAMPLES=4 bash "$t/render.sh" "$d/paired" "$HDRI" colour final
```

The two crossed trials reuse parked GLBs for depth and mask measurements only. The paired trial rebuilds the full moving vehicle. The script checks the fitted controls against control.js before testing that factory.

## E13 · Lamp and grille refinement

Pass {apron:false} for [E13](../../../docs/experiments/vehicle-realism-v2/comparisons/E13/README.md). The paired.sh command above also builds detail (E13) and fixed (E13 with E12 cameras). The second fit uses the previous stage’s nodes.json, camera poses, material labels and reciprocal depth. The comparison keeps the old coarse-stage plate coordinate only to reproduce E12 exactly.

To measure local colour residuals, place the original eight photos at the root of the comparison folder as fabia1.jpg through t52.jpg with their original resolution. Render E12 and E13 in their own cameras.

```sh
for stage in paired detail; do
  SAMPLES=4 bash "$t/render.sh" "$d/$stage" "$HDRI" colour final
done
python "$t/colour.py" "$d" paired/final detail/final --parts
```

## E14 · Bumper sections and intake inserts

Pass {rolled:false} for [E14](../../../docs/experiments/vehicle-realism-v2/comparisons/E14/README.md). Use --e13 in raster.mjs to reproduce the previous model. The apron stage of paired.sh builds the apron directory using the E13 cameras. To run just this comparison from the repository root, start with a fresh directory.

```sh
t=tools/vehicle-v2/fleet
d=$(mktemp -d)
cp docs/experiments/vehicle-realism-v2/comparisons/E13/poses.json "$d"
node "$t/raster.mjs" "$d" final --e14 --check --finish --export
python "$t/intakes.py" "$d"
node "$t/sections.mjs" "$d/final"
node "$t/verify-apron.mjs" "$d/final"
```

The outer skin is sampled after the coarse and fine shape adjustments. The mesh must be in vehicle coordinates. The new lower trim is attached before material finishing and rigging. Its dark backing covers intact metal, so it does not model an open passage to the engine bay.

## E15 · Wheel arches and steering clearance

Pass {fitment:false} for [E15](../../../docs/experiments/vehicle-realism-v2/comparisons/E15/README.md). The regular vehicle factory is unchanged unless supplied the arches callbacks. Use the same E13 poses for both E14 and E15.

```sh
t=tools/vehicle-v2/fleet
d=$(mktemp -d)
cp docs/experiments/vehicle-realism-v2/comparisons/E13/poses.json "$d"
node "$t/raster.mjs" "$d" final --e15 --check --finish --export
node "$t/verify-apron.mjs" "$d/final"
node "$t/clearance.mjs" "$d/final"
node "$t/hubs.mjs" "$d" --e15
bash "$t/steering.sh" "$d/final" "$HDRI"
```

The steering script makes two inspection copies of each GLB. Wheel groups turn about the exported pivots at the curvature extrema of the course. The test keeps the tyres at ride height. It uses one-degree steps and excludes central axle triangles inside a 90 mm hub radius. It does not simulate suspension travel. The photo hub diagnostic uses a nominal cap face 126 mm outboard of the wheel pivot. Use the reported pixel discrepancies to inspect registration before changing the track.

## E16 · Wheel dimensions

The wheel dimensions follow [E16](../../../docs/experiments/vehicle-realism-v2/comparisons/E16/README.md). See the [source and variant notes](../../../docs/experiments/vehicle-realism-v2/comparisons/E16/sources.md) before changing the dimensions. The running gear stage replaces only wheels, keeping the scene's nominal radius, wheelbase and steering rig. Pivot metadata follows the front and rear tracks. Use --e15 for the older factory and also for hubs.mjs when measuring that version.

```sh
t=tools/vehicle-v2/fleet
d=$(mktemp -d)
cp docs/experiments/vehicle-realism-v2/comparisons/E13/poses.json "$d"
node "$t/raster.mjs" "$d" final --check --finish --export
node "$t/verify-apron.mjs" "$d/final"
node "$t/fitment.mjs" "$d"
node "$t/hubs.mjs" "$d"
node "$t/clearance.mjs" "$d/final"
```

fitment.mjs verifies tyre widths, front and rear tracks, axle positions, rolling envelope and contact height on the exported GLBs. It also compares the old and proposed cap positions at the original and revised tracks. clearance.mjs reports both the 30-degree test and the course range rounded up to whole degrees, per wheel.

## E17 · Kodiaq hatch

The default study includes the [Scout hatch and bumper](../../../docs/experiments/vehicle-realism-v2/comparisons/E17/README.md). Use --e16 with raster.mjs to reproduce the previous hatch. Run check.mjs to verify badge clearance and fixed reflectors.

## E18 · Rear access

Run `node tools/vehicle-v2/fleet/access.mjs "$d/final"` after export. It checks the actual Hatch control and writes temporary open GLBs for inspection. Use the existing -back cameras from orbit_views.py. Pass --e17 to raster.mjs to reproduce the older one-piece Sprinter hatch. See [inspection renders](../../../docs/experiments/vehicle-realism-v2/comparisons/E18/README.md).

## E19 · Cargo panels and straight guides

Use --e18 with raster.mjs to reproduce the previous panels. Run `python tools/vehicle-v2/fleet/guide.py "$d"` on an exported study to fit the T5 rail from the two cameras and measure the exported endpoints. With the photo and two colour render sets in place, run `python tools/vehicle-v2/fleet/pressings.py "$d" e18 final` for fixed local comparisons. [Results](../../../docs/experiments/vehicle-realism-v2/comparisons/E19/README.md).

### E20–21 rear panels and door cuts

The current study uses the van sliding-door cuts and the Fabia II rear assembly by default. Use `--e19` with `raster.mjs` to reproduce the previous study. In JS, `fleetStudy('fabia',{alloy:false})` keeps the six-hole covers with the new rear. `cuts.py OLD NEW` reads parked exports under each run's `final/` and the 480 × 319 Fabia rear camera from `poses.json`. See the [clay review](../../../docs/experiments/vehicle-realism-v2/comparisons/E21/README.md).

### E22 · Side glass and door geometry

Use `--e21` with `raster.mjs` or `fleetStudy(key,{panes:false})` for the preceding version. Run `node tools/vehicle-v2/fleet/check-glazing.mjs RUN/final` on the current parked exports. The test checks which door owns each pane and mirror and samples the T5 quarter window at seven stations. `pressings.py RUN e21 final` also compares the eight side-window regions. [Visual review](../../../docs/experiments/vehicle-realism-v2/comparisons/E22/README.md).

### E23 · Moulded panels

Use `--e22` for the previous stage or `fleetStudy(key,{moulded:false})`. The new stampings run after the shared fit. `panel-kit.js` keeps fixed panels and moving hatch geometry in separate material batches. Run `check.mjs` on the factory, then `verify-apron.mjs`, `access.mjs`, `check-glazing.mjs` and `clearance.mjs` on the exported directory. `pressings.py RUN e22 final` compares local photo regions. See the [E23 review](../../../docs/experiments/vehicle-realism-v2/comparisons/E23/README.md).
