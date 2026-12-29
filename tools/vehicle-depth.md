# Depth-assisted vehicle fitting

A registered photo can constrain curvature inside the visible outline. A single-image depth model also makes systematic mistakes on glass, wheels and foreshortened bodywork. Use a second camera to decide whether to accept any correction. Keep the fitted wheelbase, openings, rig and camera poses fixed.

## Reproduce the Golf experiment

Run from the repository root with Node, NumPy, SciPy, Pillow and ONNX Runtime. Use full-size images from [the evidence selection](../assets/object/vehicle/golf/evidence.json). Assign `FRONT` and `REAR` to the original white five-door 77TSI photos LS-GOLF-5K-01 and LS-GOLF-5K-02 from OSX, public domain. Use LS-GOLF-ROME for `PROFILE` if running the third inference. That grey car is a different five-door. Keep all source files and maps outside the Lab.

Use the [Depth Anything V2 Small ONNX export](https://huggingface.co/onnx-community/depth-anything-v2-small/blob/main/onnx/model.onnx) as `MODEL`. The file used here has SHA-256 `afb6a5c28f3b6bf1618c6e43f02073ef9dfdc70e937502d51603e57b0a1df10c`. The [Small model](https://github.com/DepthAnything/Depth-Anything-V2) runs on CPU. NVIDIA's [nvdiffrec](https://github.com/NVlabs/nvdiffrec) needs CUDA and denser coverage. [SAM 3D Objects](https://github.com/facebookresearch/sam-3d-objects) offers a generative starting mesh, with no guarantee of matching the selected trim or moving parts.

```sh
d=$(mktemp -d)
node tools/vehicle-shape.mjs --depth --base "$d" golf
python tools/vehicle-depth.py "$MODEL" "$d" golf front="$FRONT" rear="$REAR" profile="$PROFILE"
python tools/fit-coachwork.py "$d" golf front rear --depth-weight 0 --output "$d/outline.json"
python tools/fit-coachwork.py "$d" golf front rear --output "$d/both.json"
python tools/fit-coachwork.py "$d" golf front rear --depth-views front --depth-weight .8 --output "$d/hybrid.json"
for fit in outline both hybrid; do
  node tools/vehicle-shape.mjs --cage "$d/$fit.json" "$d/$fit" golf
done
python tools/vehicle-outline.py golf "$d" "$d/outline" "$d/both" "$d/hybrid"
node tools/check-vehicle-clearance.mjs golf
node tools/check-vehicle-clearance.mjs --doors golf
```

The baseline bypasses existing offsets to prevent applying them twice. Each view uses its own registered image crop. The rasterizer stores double-resolution inverse camera depth in a float32 buffer. Regress the network's relative predictions against the model with a robust affine fit, emphasizing tyre pixels and sampling a subset of the solid surface. This uses the starting geometry for scale and bias. Agreement with it does not establish absolute accuracy.

Reject glass, unreliable edges, large jumps, grazing incidence and inconsistent predictions under horizontal reflection. Project the remaining depth residuals onto the model normals. Solve jointly with the nearest outline constraints and a smoothness penalty on neighbouring controls. The symmetric 5 × 4 × 2 grid has 40 XYZ offsets in millimetres, bounded to ±43 mm per component. The field fades at the axles, extremal dimensions and floor. It deforms panels and trim before articulation, leaving all wheels unchanged.

Compare each view separately. The score is mean absolute silhouette displacement at the original sampled scan lines, with displacements rounded to image pixels. Report any missing marks. These silhouette traces measure a subset of shape. The Rome view was excluded from the numeric fit but informed manual design and variant selection. Use a fresh view before claiming generalization.

For an accepted run, store its JSON array under the vehicle key in `assets/vehicles/body-offsets.js`. A scene uses the same builder and equipment as the Lab. New vehicle types must pass their non-wheel parts through the workshop fitter. Use `kit.finish(0, 0, {paint:'#175b73', trim:'#98522c'})` and `kit.set('Front doors', 0.5)` on a rig for a custom pose. The third argument is optional. Calling `kit.finish()` restores factory colours.

See the Golf lens grid commands below for the current headlamp and rear lamp textures. They include photographic highlights, so inspect them under changing illumination. The turn signals, brake lights and headlamps are separate live materials. The cabin and local-style registration plate are illustrative.

## Experiment results

Mean absolute outline displacement in pixels. The baseline includes the manual shape changes. Each fit receives the same front and rear traces. The hybrid run also uses depth from the front image at weight 0.8.

| Golf view | Baseline | Outline only | Both depth maps | Hybrid |
| --- | ---: | ---: | ---: | ---: |
| Front, 22 marks | 11.41 | 8.95 | 8.64 | 8.36 |
| Rear, 17 marks | 16.53 | 11.24 | 12.29 | 11.12 |
| Profile, 21 marks | 10.29 | 8.90 | 9.67 | 8.81 |

Most of the improvement comes from fitting outlines. Small fractional differences can reflect raster resolution and manual picks. On the starting Golf mesh, median absolute depth disagreement over stable opaque regions was 83 mm in front and 92 mm at the rear. These estimates are relative to the aligned model.

For the Octavia estate transfer trial, use the same commands with `octavia` and the two Rejha cameras `front-left rear-left` in place of `front rear`. Use the two-source fit. Against the original estate, outline error improved in five views including the side profile (7.50 to 6.77 px) and rear-left (9.55 to 7.67 px). It regressed in front-high (8.94 to 10.75 px) and front-low (6.38 to 6.48 px). The front-left depth disagreement was 245 mm, which makes that map particularly suspect. The trial cage remains outside the runtime. The original estate mesh is retained.

## Compare the entire parked car

The later silhouette pass changes both the camera and the mesh. The earlier depth table records the fixed-camera experiment only. Use the three originals identified above. Check body generation, door count, bumpers and trim before grouping photographs. A paint override applies to a single comparison camera and leaves the scene vehicle unchanged.

Trace the vehicle in the registered frame in `apps/asset-lab/photo-subjects.js`. Include glass and tyres, omit road shadow. The Golf traces are manual at 850 or 860 pixels wide. Rasterizing them on the original grid does not make the annotations accurate to one pixel. These are fitting views, with no independent holdout.

For a new fit, seed the cameras from the measured wheel and badge marks. Use a fixed seed for the camera bounds while updating the current solution. Recompute visibility after each pass and inspect the residuals before accepting changes to the shared body.

```sh
d=$(mktemp -d)
python tools/fit-golf.py > "$d/seed.json"
node tools/vehicle-pixels.mjs "$d/pass" golf "$d/seed.json" 2
python tools/fit-silhouette.py "$d/pass" "$d/seed.json" "$d/seed.json" "$d/next.json"
```

To reproduce the Lab comparisons with the checked-in cameras, set OIDN to the oidnDenoise executable. The plate uses Blender Cycles and external denoising. The white car uses its original wheel covers in both frames. Export the Rome five-pair wheels separately. Both builds share one body.

```sh
d=$(mktemp -d)
node tools/export-vehicles.mjs "$d/white" --photo LS-GOLF-5K-01
node tools/export-vehicles.mjs "$d/rome" --photo LS-GOLF-ROME
node tools/vehicle-pixels.mjs "$d/native" golf
for camera in front rear profile; do
  paint=e3e3dd
  car=white
  if [ "$camera" = profile ]; then
    paint=404043
    car=rome
  fi
  blender -b -t 3 --python-exit-code 1 -P tools/render-vehicle-match.py -- \
    "$d/$car/golf.glb" assets/object/vehicle/golf/cameras.json "$d/$camera.png" \
    --camera "$camera" --native --samples 3 --paint "$paint" --oidn "$OIDN"
done
node tools/vehicle-difference.mjs golf "$d/native" "$d" apps/asset-lab/photos \
  front="$FRONT" rear="$REAR" profile="$PROFILE"
node --test tests/vehicle-pixels.test.js
```

Silhouette IoU divides the common area by the union. In the silhouette map, cyan marks missed photo pixels and orange marks extra mesh pixels. Both categories are transparent in the colour map. Within the intersection, brightness in the lossless RGB map encodes mean absolute sRGB channel error rounded to the nearest byte. The reported mean uses unrounded errors before WebP compression. The transparent exterior contributes nothing. Lighting, reflections, trim, pose and geometry all contribute to the colour error. Regenerate the plates and maps together whenever the model, trace, paint or camera changes.

### Evaluate a change against the previous plates

Before generating new maps, copy the previous `*-rgb.png`, `*-outline.png` and `*-pixels.json` files into a separate directory. To compare with the first greyscale Golf benchmark, extract the committed maps into a temporary folder.

```sh
prev=$(mktemp -d)
git archive 8389f3ee apps/asset-lab/photos | tar -x -C "$prev"
node tools/compare-vehicle-errors.mjs "$prev/apps/asset-lab/photos" apps/asset-lab/photos \
  LS-GOLF-5K-01 LS-GOLF-5K-02 LS-GOLF-ROME
```

This checks the trace bit for bit. Every view must improve on the count of unmatched pixels, the colour error over its overlap and the colour error over pixels covered in both trials. The last comparison uses rounded bytes from the greyscale maps so it can be run without downloading the photos. Its improved and regressed counts omit ties.

In the second fitting pass, the same physical panels, lamps and glazing are used for all views. The Cycles plates use camera-specific exposure in stops. Only the Rome view uses split alloys, a grey finish and a pale wall with overhead fill and a darker road. These approximate the different street lighting reflected by and visible through the car. They are excluded from the silhouette calculation. They are not installed in the scene vehicle. WebGL shares the vehicle and paint but uses the Lab lighting.

The optional `--contour-weight` in `fit-silhouette.py` balances the contour against wheel and badge marks. Start at the default 2.5. Compare trial weights of 4 and 6.5, re-rasterizing each candidate. Check the control residuals separately. The stored poses interpolate the two adjustments to limit drift. Fitted exposure, camera and body all affect the score. These trials cannot measure independent accuracy.

### Inspect the lamp regions

The global mean weights every pixel equally. Small high-contrast parts can be wrong even when that mean decreases. The comparison script also reports fixed camera rectangles, including the surrounding body to catch shifts of the entire lens. Each reports mean absolute channel error and the percentage of common pixels above 50 on a scale of 0 to 255. That cutoff highlights large misses. It is not an acceptance threshold.

The near headlamp and tail lamp rails were back-projected onto the two bumper surfaces and mirrored. Each uses a local UV grid, with separate materials for brake and reversing sections. The headlamp uses 75% cleaned and 25% original front intensity. The two images come from the same exposure. Highlights are partly baked into the shared material. The rear lamp still samples the original unedited rear photograph. These are fitting references, so matching them does not establish accuracy from other viewpoints.

To rebuild the 256 × 96 intensity fields, set `FRONT` and `REAR` to the native LS-GOLF-5K-01 and LS-GOLF-5K-02 JPGs. The first command projects the registered model’s near-side lens vertices, indexed by UV, to the front camera. Use the existing optics module while generating its replacement.

```sh
d=$(mktemp -d)
node tools/golf-lens-grid.mjs > "$d/grid.json" &&
node tools/export-vehicles.mjs "$d" --photo LS-GOLF-5K-01 &&
blender -b -t 4 --python-exit-code 1 -P tools/render-vehicle-match.py -- \
  "$d/golf.glb" assets/object/vehicle/golf/cameras.json "$d/pr.png" \
  --camera front --paint e3e3dd --native --region 2156 1488 890 463 \
  --samples 2 --reflector-probes &&
python tools/vehicle-optics.py \
  evidence/collections/living-streets/fit-targets/golf-front-clean.png \
  "$REAR" "$d/grid.json" --calibrate "$FRONT" \
  "$d/pr0.png" "$d/pr1.png" "$d/pr2.png" "$d/pr3.png" > "$d/optics.js" &&
cp "$d/optics.js" assets/vehicles/golf-optics.js
```

The four crops measure the rendered response at 0, 4, 20 and 100% linear input with metallic 0.71 and roughness 0.49. Inverting that response approximates a grayscale texture for each lens texel. The original probes used the white car and grid from 78a15b07. Changes to geometry, lights, renderer or material can change the result. Compare both lamps separately before keeping a new map. Omitting `--calibrate` gives the older contrast-based estimate.

The two-argument form with the original front and rear JPG files reproduces the earlier intensity fields. They include photographed glints. Check the opposite housing and the switched lights in motion as well.

### Fit the cleaned Golf cutout

The AI cleanup of LS-GOLF-5K-01 removed the surroundings and most branch reflections. It also changed highlights and the contour. Use this as the front appearance target, including those changes. Keep the original survey images, paths and Lab comparisons intact for cross-checking. Only the front has a cleaned target.

Run from the repository root with OIDN set as above. The cutout camera retains the road for lighting, but makes it invisible to the camera. The target is resampled once across its full frame, including the transparent margins. There is no crop, image alignment, histogram matching or post-render warp.

```sh
d=$(mktemp -d)
node tools/export-vehicles.mjs "$d" --photo LS-GOLF-5K-01
blender -b -t 4 --python-exit-code 1 -P tools/render-vehicle-match.py -- \
  "$d/golf.glb" assets/object/vehicle/golf/cameras.json "$d/front.png" \
  --camera front --cutout --samples 4 --paint e3e3dd --oidn "$OIDN"
python tools/compare-vehicle-cutout.py \
  evidence/collections/living-streets/fit-targets/golf-front-clean.png \
  "$d/front.png" "$d/board.png" \
  --region windshield 337 117 120 65 --region cowl 295 187 282 62 \
  --region near-lamp 429 296 177 92 --region far-corner 747 260 50 100 \
  --region front-wheel 262 297 166 223 --region grille 604 311 152 69
```

Inspect all three rows together. From top to bottom they show the cleaned image, render and colour error. Alpha of at least 128 defines each silhouette. Cyan marks missing pixels and orange marks excess. The greyscale map covers the intersection and measures mean absolute sRGB channel difference. The ten tiles printed at the end rank total error over the intersection to locate problem areas. A tile with a severe shape miss can have low RGB error, so check unmatched counts as well. The plate has synthetic lettering and the same lamp texture sources are used during fitting. No threshold here certifies realism.

To preserve light transmitted through multiple panes of glass, omit `--cutout` from the Blender command. Run `node tools/vehicle-pixels.mjs "$d" golf assets/object/vehicle/golf/cameras.json 1` and add `--outline "$d/front-error.png"` to the Python command. The common and mesh-only classes supply the model silhouette. The cleaned target still supplies its own alpha. Omit the scale factor 1 for a native-resolution render. Compare revisions using the same lighting and mask method throughout.

Each region also reports the count of common pixels with mean channel error above 80 and the signed channel bias (render minus target). A positive red bias means the red channel is too bright on average. Opposite errors can cancel in a signed average, so inspect the error map alongside the counts.

## Refine the Golf against registered images

The fine grid in `assets/vehicles/golf-panel-fit.js` moves the mesh in millimetres after the coarse coachwork fit. Left and right share the same offsets with mirrored lateral displacement. The wheel rig stays fixed. The objective uses a signed distance to the outline and a robust RGB residual inside it. It differentiates the perspective projection and bilinear RGB sampling at visible surface samples. The first Golf grid was fitted with a luminance proxy. The refinement tool now evaluates all three channels. This approximates small changes in shape. It cannot predict newly visible surfaces, changing shadows or specular highlights.

Use the current mesh for both raster depths and renders. Generate ordinary parked Cycles renders at the camera sizes (omit `--native`) with the corresponding paint and wheel variants. Supply the original rear photograph as `REAR`. The front target is the versioned cleaned cutout. Include `--profile "$PROFILE"` only when a matching profile render is available.

```sh
d=$(mktemp -d)
cp assets/object/vehicle/golf/cameras.json "$d/"
node tools/vehicle-pixels.mjs "$d" golf "$d/cameras.json" 2
cp "$FRONT_RENDER" "$d/front.png"
cp "$REAR_RENDER" "$d/rear.png"
OPENBLAS_NUM_THREADS=1 python tools/fit-golf-panels.py "$d" "$REAR" "$d/trial.js" \
  --base assets/vehicles/golf-panel-fit.js
python tests/test_vehicle_fit.py
```

For an initial fit, export an uncorrected vehicle and omit `--base`. A refinement adds 85% of the estimated step to the previous grid. The output can be a trial JS module or a JSON array. Substitute the trial module in a working copy, regenerate the optical UV map, and export all three variants again. Check fresh raster masks, RGB errors, panel curvature, lamp crops and moving clearances before retaining a change. A lower solver objective alone cannot establish a better match.

### Find which finishes contribute the largest errors

```sh
node tools/vehicle-pixels.mjs "$d" golf "$d/cameras.json" 1 --materials
python tools/vehicle-material-errors.py "$d" front \
  evidence/collections/living-streets/fit-targets/golf-front-clean.png "$d/front.png" --cutout
python tools/vehicle-material-errors.py "$d" rear "$REAR" "$d/rear.png"
```

Use a fresh folder for a different raster scale. Each visible pixel belongs to the nearest triangle, so glass includes reflections and transmitted light. Positive median channel differences mean that channel is too bright. The total measures the contribution to overall absolute RGB error. Inspect the spatial residual before changing a finish. A displaced edge can produce a bright band even with correct reflectance.

### Refine a parked camera against a render

Use the previous camera, a render made with that exact camera and the corresponding depth raster. Keep paint, lighting, model and reference trace fixed. This example starts with the front camera and mesh at 7992684a. Set `FRONT` to the original JPG and `RENDER` to the native uncompressed Cycles PNG. Use `--clean` only for a registered derivative of that same photo.

```sh
d=$(mktemp -d)
cameras=assets/object/vehicle/golf/cameras.json
node tools/vehicle-pixels.mjs "$d/depth" golf "$cameras" 2 &&
OPENBLAS_NUM_THREADS=1 python tools/fit-vehicle-photo.py "$cameras" front "$d/depth" \
  "$FRONT" "$RENDER" "$d/trial.json" \
  --clean evidence/collections/living-streets/fit-targets/golf-front-clean.png \
  --mix .7 --region 3620 1250 652 640 --weight 3.5
```

The solver uses up to 95,000 shared interior samples. It projects their 3D positions into the proposed camera and compares luminance at four blur scales. It also penalizes silhouette distance and large camera changes. The optional region increases sample weights in native coordinates. The clean mix is a fraction of the target luminance. Without it the original photo is the only target.

This is a local estimate. The solver uses the initial visible surfaces throughout, including the original reflections, so it cannot evaluate newly visible geometry. Render the proposed pose from scratch and regenerate the masks at native resolution. Compare original RGB on the intersection of both masks as well as each outline. Inspect errors outside the weighted region and record camera improvements separately from mesh improvements.
