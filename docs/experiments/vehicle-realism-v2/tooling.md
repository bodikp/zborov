# V1 tooling inventory and recovery

**Audit at `e822534f`.** The reusable pipeline and the accepted Golf are in Git. A checkout does not contain every experimental driver, original image, intermediate file or external dependency. The [v1 reproduction guide](../../../tools/vehicle-depth.md) gives commands and the depth-model checksum. The [experiment log](../../../assets/object/vehicle/golf/experiments.md) records rejected trials. Use the pinned revision for historical reproduction and current main for integration.

## What carries over

All paths below are relative to the repository root.

| Task | Tracked files | Use in v2 |
| --- | --- | --- |
| Vehicle identity, image provenance and trace | [Golf evidence](../../../assets/object/vehicle/golf/evidence.json), [source registry](../../../evidence/collections/living-streets/sources.json), [traces](../../../evidence/collections/living-streets/vehicle-traces.json) | Retain IDs, trace uncertainties, rights and specimen distinctions. |
| Camera and Lab | [cameras](../../../assets/object/vehicle/golf/cameras.json), `apps/asset-lab/{photo-fit,photo-subjects,asset-comparison,asset-preview}.js` | Reuse the standard view and fit controls. Recheck pose against physical anchors before freezing it. |
| Geometry and motion | [vehicle modules](../../../assets/vehicles/) including `transport.js`, `types.js`, `rig.js`, `options.js`, `course.js`, `cabin.js`, plus `assets/scenes/traffic.js` | Keep the factory, interface and tests. Map pivots, material names and moving parts explicitly. Check cabin clearances before transferring it. |
| Existing shell | `assets/vehicles/{golf,golf-panel-fit,golf-optics,workshop,body-fit,body-offsets}.js` | V1 control. The texture contains captured highlights. Do not seed new exterior geometry from the fitted offsets. |
| Blender authoring | [vehicle-panels.py](../../../tools/vehicle-panels.py), `tools/vehicle-blender-study.py` | Examples from the other vehicles. The panel script overwrites `assets/vehicles/panels.js`. Fork the output path for v2. No editable Golf master is supplied. |
| Export and rendering | [export-vehicles.mjs](../../../tools/export-vehicles.mjs), [render-vehicle-match.py](../../../tools/render-vehicle-match.py), `assets/lighting/urban-street-02.hdr` | Cycles can consume a compatible GLB. The static photo export uses the vehicle factory. It does not prove animated export works. |
| Masks and depths | `tools/vehicle-shape.mjs`, [vehicle-pixels.mjs](../../../tools/vehicle-pixels.mjs), `tools/vehicle-raster.mjs`, `tools/vehicle-depth.py`, `tools/vehicle-outline.py` | The rasterizer accepts a Three.js object. The CLI builds the registered car internally. Add an explicit v2 input before scoring, or it will keep scoring v1. |
| Camera and shape fitting | [fit-vehicle-photo.py](../../../tools/fit-vehicle-photo.py), `tools/vehicle_projection.py`, `tools/fit-silhouette.py`, `tools/fit-coachwork.py` | Keep projection and pose screening. Regenerate depth for each mesh and verify every candidate with fresh renders. Check assumptions about parameterization. |
| Golf-specific solvers | `tools/fit-golf.py`, `fit-golf-panels.py`, `fit-golf-profile.py`, `fit-golf-spokes.py`, `fit-golf-sill.mjs`, `golf-lens-grid.mjs`, `vehicle-optics.py` in `tools/` | Reuse ideas selectively. Wheel coordinates, material names, UV grids and sample boxes depend on the original model or camera. |
| Diagnostics | `tools/vehicle-difference.mjs`, `tools/compare-vehicle-cutout.py`, `tools/compare-vehicle-errors.mjs`, `tools/vehicle-material-errors.py` | Measure original RGB, shared pixels, missing and extra silhouette, and regional errors. The difference CLI reads the registered camera file. Adapt it for a trial pose. Keep candidate reports separate. |
| Integration checks | `tools/check-vehicle-clearance.mjs`, `tools/check-vehicle-profiles.mjs`, [motion tests](../../../tests/vehicle-motion.test.js), [street tests](../../../tests/living-streets.test.js) | Recheck access, movement and clearances. Sampled poses cannot guarantee continuous clearance. |

## What still needs obtaining or regenerating

The following SHA-256 values identify the exact JPEG bytes used locally. Look up each ID in the source registry for the Commons page, file URL and credits. A newer download may differ. Verify dimensions, crop and orientation before reusing masks.

| Source | Native dimensions | SHA-256 |
| --- | --- | --- |
| LS-GOLF-5K-01 | 4272 × 2856 | `7afdd011635106274d14a105c1e61d588eb1a8c911cf269f9b5d3cd7dc5fe653` |
| LS-GOLF-5K-02 | 4272 × 2856 | `15772c3948ca4c19504e351ba8ebc41ac5fbc97e3d8d8b59c62cd97795f5244a` |
| LS-GOLF-ROME | 4058 × 2034 | `1973ae8ee103fc626bb91ad7a47ca52e95332f973d466559d76b9da78df3ef7a` |

- **Tracked outputs.** The [cleaned front](../../../evidence/collections/living-streets/fit-targets/golf-front-clean.png) and three sets of Cycles WebP, outline PNG, RGB PNG and pixel JSON under `apps/asset-lab/photos/LS-GOLF-*` are preserved. WebP previews are lossy. Regenerate native PNGs for scoring.
- **External dependencies.** Install Node dependencies from the lockfile. Use Blender, NumPy, SciPy and Pillow, plus ONNX Runtime and Depth Anything V2 Small for inferred depth. Guided denoising uses the external OIDN executable. Record exact versions in each trial.
- **Local-only artifacts.** V1 batch sweeps, one-off image boards, downloaded weights, GLB exports, Blender files and transient depth and render buffers were outside Git. Some one-off experiments are documented only as recipes. Git ignores `*.blend`, `*.glb` and `*.npy`. For v2, commit the source generator or explicitly arrange durable storage for hand-edited sources with a revision and checksum. Never leave the only copy in a scratch folder.

## Smoke check from the repository root

With dependencies installed, use a temporary directory for generated files.

```sh
out=$(mktemp -d)
node tools/export-vehicles.mjs "$out" --photo LS-GOLF-5K-01
node --test tests/photo-match.test.js tests/vehicle-pixels.test.js tests/vehicle-coachwork.test.js tests/vehicle-lighting.test.js tests/vehicle-motion.test.js
python -m unittest discover -s tests -p 'test_vehicle*.py'
```

Before scoring a new mesh, change a single known landmark on a disposable copy. Confirm it moves in the live Lab, the GLB render and the mask. Record the mesh hash, camera file and settings used by each. This catches an accidental comparison of the old mesh against itself.
