# Fabia II surface experiments

From the repository root with Blender 4.3.2, Node, Three.js and @napi-rs/canvas available

```sh
t=tools/vehicle-v3
d=/tmp/fabia
blender -b -t 4 --python-exit-code 1 -P "$t/build.py" -- cage loft shell car "$d"
node "$t/check.mjs" "$d/car.glb"
for k in cage loft shell; do
  node "$t/inspect.mjs" "$d/$k.glb" 1 2 -side -high
done
```

The final argument is the output directory. Pass just `car` before it to build only the assembly. Each build writes a native Blender file and a GLB. The hidden master and wire cutters stay in the native file. Only the parked parts and pivots go to glTF. Import the ArrayBuffer via `fabia(bytes,track)` in scene.mjs and add the returned root to a scene. Use the existing course, drive and kit interfaces. This is an opt-in study.

## Registration

Use Python with NumPy and SciPy to run `python tools/vehicle-v3/survey.py` to recompute fitted.json. The calibration starts at the V2 poses in cameras.json. The two photographs are [front](https://commons.wikimedia.org/wiki/File:Skoda_Fabia_front_20080612.jpg) and [rear](https://commons.wikimedia.org/wiki/File:Skoda_Fabia_rear_20080524.jpg). Clicks use the original full frames scaled to 920 pixels wide. Coordinates assume a left/right symmetric body and common wheelbase. Wheel types and colours differ. The fitted landmarks influence the cameras and are unsuitable as independent test data.

Use the shared Blender renderer with fitted.json and car.glb. Select fabia1 or fabia2 with --camera. Use --paint f7d569 on the rear photo. The independent orbit sequence uses --camera fabia-side --inspection fabia-angle fabia-back fabia-nose fabia-aft. Render fabia-high separately due to its different resolution. Add --clay for geometry checks. The fast inspect.mjs tool computes interpolated surface normals, reflection bands and a shaded preview directly from triangles at twice the camera grid. It does not simulate lighting, transparency, shadows or materials.

## Two trims and scene tests

Build both detailed variants from the same editable shell. The yellow build changes the wheels and paint. The plate and badges are illustrative. The test uses the actual Three.js vehicle rig, including steering, reverse, braking, lights, doors, bonnet, hatch, wipers and paint and trim resets.

```sh
t=tools/vehicle-v3
d=/tmp/fabia
blender -b -t 4 --python-exit-code 1 -P "$t/build.py" -- car alloy "$d"
for variant in car alloy; do
  node "$t/check.mjs" "$d/$variant.glb"
  mkdir -p "$d/$variant"
  ln -sf "../$variant.glb" "$d/$variant/fabia-finish.glb"
  ONLY=fabia node tools/vehicle-v2/fleet/clearance.mjs "$d/$variant"
done
node "$t/open.mjs" "$d/car.glb" "$d/open.glb"
```

The optional loader merges opaque parts with identical materials and joint metadata. It assumes the identity object transforms produced by build.py. Do not batch arbitrary imported models this way. The GLB keeps its original separate parts. The repository excludes generated binaries.

```js
import {fabia} from './tools/vehicle-v3/scene.mjs';
const vehicle = await fabia(await (await fetch('/car.glb')).arrayBuffer());
scene.add(vehicle.root);
vehicle.kit.finish(0, 0, {paint:'#bbe1eb', trim:'#796954'});
vehicle.kit.set('Front doors', 0.5);
vehicle.drive(0);
```

## Cross-checks

Run `python tools/vehicle-v3/validation.py` for the [2009 front](https://commons.wikimedia.org/wiki/File:Skoda_Fabia_II_20090426_front.JPG) and [rear](https://commons.wikimedia.org/wiki/File:Skoda_Fabia_II_20090426_rear.JPG) cameras. Mirror only the front photo horizontally. Both use the whole frame at 920 px wide. Render alloy.glb with validation.json, cameras test1 and test2 and --paint 989690. The different trim has fog lights and a projector lens. Do not score those as equivalent parts. Wheel centres, rim bounds and estimated glass corners inform the camera fit. The second pair became development references after the first inspection.

To repeat the colour check, use the shared tools/render-vehicle-match.py with fitted.json, six samples, the urban_street_01 HDRI from Poly Haven, --cutout and Intel OIDN 2.3.3. Render the previous V2 E23 fabia-finish.glb twice as v21.png and v22.png and the new car.glb and alloy.glb as photo1.png and photo2.png. Use --paint f7d569 on both rear renders. Supply the original photos resized to 480 × 307 and 480 × 319 as fabia1.jpg and fabia2.jpg in a separate directory. Run `python tools/vehicle-v3/compare.py RENDER_DIR PHOTO_DIR` with Pillow and NumPy installed. Error images ending in -0 refer to E23 and -1 to V3. RGB channel errors are absolute, averaged in encoded image values. No registration or exposure adjustment is made in this step. The common render coverage mask excludes unmatched outlines, but it cannot reject every background pixel inside both renders. Use a separate visual check for shape.

## Paired render

Use the two current GLBs together for a parked inspection. The script reads these specific untextured GLBs, applies rigid transforms and writes a temporary scene and camera. Load the single vehicles individually for driving.

```sh
python tools/vehicle-v3/pair.py "$d"
blender -b -t 4 --python-exit-code 1 -P tools/render-vehicle-match.py -- \
  "$d/pair.glb" "$d/pair.json" "$d/pair.png" --camera pair --inspection \
  --samples 20 --light "$HDR_DIR/tiergarten.hdr" \
  --asphalt assets/lighting/asphalt-02.jpg --oidn "$OIDN"
```

Set HDR_DIR to the directory with the [Tiergarten](https://polyhaven.com/a/tiergarten) lighting environment and OIDN to the oidnDenoise executable. The colour comparisons use [Urban Street 01](https://polyhaven.com/a/urban_street_01). Both environments are CC0.
