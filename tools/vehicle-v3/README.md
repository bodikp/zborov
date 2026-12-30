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
