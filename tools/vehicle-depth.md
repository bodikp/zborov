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

The Golf lamp intensity grids can be reproduced with `python tools/vehicle-optics.py "$FRONT" "$REAR"`. They include photographic highlights, so inspect them under changing illumination. The turn signals, brake lights and headlamps are separate live materials. The cabin and local-style registration plate are illustrative.

## Experiment results

Mean absolute outline displacement in pixels. The baseline includes the manual shape changes. Each fit receives the same front and rear traces. The hybrid run also uses depth from the front image at weight 0.8.

| Golf view | Baseline | Outline only | Both depth maps | Hybrid |
| --- | ---: | ---: | ---: | ---: |
| Front, 22 marks | 11.41 | 8.95 | 8.64 | 8.36 |
| Rear, 17 marks | 16.53 | 11.24 | 12.29 | 11.12 |
| Profile, 21 marks | 10.29 | 8.90 | 9.67 | 8.81 |

Most of the improvement comes from fitting outlines. Small fractional differences can reflect raster resolution and manual picks. On the starting Golf mesh, median absolute depth disagreement over stable opaque regions was 83 mm in front and 92 mm at the rear. These estimates are relative to the aligned model.

For the Octavia estate transfer trial, use the same commands with `octavia` and the two Rejha cameras `front-left rear-left` in place of `front rear`. Use the two-source fit. Against the original estate, outline error improved in five views including the side profile (7.50 to 6.77 px) and rear-left (9.55 to 7.67 px). It regressed in front-high (8.94 to 10.75 px) and front-low (6.38 to 6.48 px). The front-left depth disagreement was 245 mm, which makes that map particularly suspect. The trial cage remains outside the runtime. The original estate mesh is retained.
