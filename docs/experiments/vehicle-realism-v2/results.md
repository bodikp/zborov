# Results and scorecard

## V1 control · 7992684a

These are saved Lab measurements, not new v2 runs. Lower RGB is better, in mean absolute channel levels out of 255 over the shared car area. IoU measures silhouette overlap. The original photographs and the cleaned derivative are different targets.

| View | RGB | IoU | Missing | Extra |
| --- | ---: | ---: | ---: | ---: |
| [White front](../../../apps/asset-lab/photos/LS-GOLF-5K-01-pixels.json) | 26.35 | 98.88% | 12,023 | 58,747 |
| [White rear](../../../apps/asset-lab/photos/LS-GOLF-5K-02-pixels.json) | 25.15 | 98.68% | 31,575 | 57,660 |
| [Grey profile, different car](../../../apps/asset-lab/photos/LS-GOLF-ROME-pixels.json) | 33.10 | 97.21% | 28,930 | 46,092 |

The [v1 log](../../../assets/object/vehicle/golf/experiments.md) records the original front near lamp at 20.37, far corner at 53.68 and grille at 27.28. At 4272 × 2856 use rectangles `x y width height` of `2156 1488 890 463`, `3754 1307 251 503` and `3046 1550 705 380` respectively. The AI-cleaned front scored 17.642 overall. Keep it separate.

## V2 · Construction trials

For each trial, append one row per view and split. Link the board, commands and machine-readable metrics. Compare control and candidate rerendered with identical inputs.

| ID / revision | View / split | Outline missing + extra, IoU | Edge median / p95 px | Shared pixels, RGB, count above 80 | Both lamps and grille | Reviewer / outcome |
| --- | --- | --- | --- | --- | --- | --- |

Record scale and wheel errors in mm, panel and glass offsets, surface continuity, moving highlights, motion and clearance failures, export size and runtime cost alongside the table. Report elapsed time per accepted change. Establish repeatability with repeated renders and a second trace before deciding what difference matters.

### E03 · Lab-size silhouette screening

Values give missing / extra pixels and IoU. Different grid from the native control. The [working log](log.md) records the cameras and commands. Opaque placeholder materials preclude a finish judgment.

| Trial | Front | Rear | Profile |
| --- | --- | --- | --- |
| B | 3944 / 7697 · 95.43% | 5850 / 13153 · 93.17% | 1963 / 7249 · 92.69% |
| C | 2098 / 4755 · 97.28% | 9366 / 3224 · 95.31% | 2214 / 2149 · 96.39% |
| D, camera trial | 2694 / 3308 · 97.60% | 7211 / 3221 · 96.11% | 2384 / 1666 · 96.64% |
| E | 2392 / 4424 · 97.29% | 5226 / 4168 · 96.51% | 2090 / 2363 · 96.32% |
| F | 1913 / 3637 · 97.78% | 5587 / 1620 · 97.30% | 2284 / 1976 · 96.47% |
| G | 2145 / 3823 · 97.62% | 5399 / 1572 · 97.38% | 2279 / 1906 · 96.53% |

G, four-sample Cycles at Lab size, uncontrolled placeholder materials. [Front](comparisons/E03g-front.jpg) shared 244743 px, MAE 38.875, 26596 over 80. [Rear](comparisons/E03g-rear.jpg) shared 259600 px, MAE 28.419, 24811 over 80. The profile used white paint against grey and has no valid colour comparison. Neither score establishes photographic accuracy.

| Trial | Front | Rear | Profile |
| --- | --- | --- | --- |
| H | 1991 / 3766 · 97.70% | 5070 / 1599 · 97.50% | 2095 / 1904 · 96.68% |
| I | 2023 / 3817 · 97.67% | 5262 / 1625 · 97.42% | 2220 / 1925 · 96.56% |

### E04 · Fixed front crop on original photo

Use the 1950 × 720 crop, fixed source mask, six samples, OIDN, and region definitions in the [log](log.md). Lower mean absolute channel difference is better.

| Trial | Entire crop | Near lamp | Grille | Far |
| --- | ---: | ---: | ---: | ---: |
| V1 archived, V1 pose | 23.521 | 20.371 | 27.278 | 53.601 |
| V1, E02a pose | 42.753 | 51.584 | 70.774 | 61.199 |
| A | 32.574 | 37.364 | 37.525 | 43.540 |
| B | 25.142 | 30.904 | 28.354 | 33.091 |
| C | 22.797 | 30.284 | 27.967 | 30.490 |
| D | 22.653 | 30.234 | 29.033 | 30.381 |

### E04k · Street 01, 100°, EV 1.5, Lab size

| View | Missing / extra | IoU | Shared pixels | MAE | Over 80 |
| --- | --- | ---: | ---: | ---: | ---: |
| [Front](comparisons/E04k-front.jpg) | 1882 / 4090 | 97.62% | 245006 | 30.090 | 20882 |
| [Rear](comparisons/E04k-rear.jpg) | 5054 / 2194 | 97.29% | 259945 | 29.726 | 21723 |

### E04o · V, native street 01, 100°, EV 1.5

| Camera | Common pixels | Mean RGB absolute error | Common pixels above 80 | Original mask MAE |
| --- | ---: | ---: | ---: | ---: |
| Front | 6,191,964 | 29.689 | 541,125 | 29.759 |
| Rear | 6,568,557 | 28.141 | 544,637 | 28.840 |

The fixed mask includes missed car pixels. Neither result beats the earlier control. The near lamp still has a prominent dark band, and the carrier and fender joint need work.

### E06e · X, synthetic inspection

[Closed orbit](comparisons/E06e-orbit.jpg) and [open access](comparisons/E06e-access.jpg) use Cycles at 800 × 500, four samples, guided OIDN and the E04o environment. Eight 45° increments at 10° elevation are followed by two 44° obliques, an 88° top view and a 1° rear view. No matched photo or score applies. X precedes the optical changes in E04p. The open views use the runtime rig at full travel. Inspect panel backs and jambs before accepting the moving version. The grey ground ends at the HDR panorama, which accounts for the horizontal background edge.

[AB rear photo, Cycles and errors](comparisons/E04s-rear.jpg) uses the E04o setup at 850 × 568. The rear lens is now seated, but the concentric red features are too bright and the clear strip lacks contrast.

### E04u · Projected lamp

[Crop evolution and errors](comparisons/E04u-lamp.jpg) · [Rear and masks](comparisons/E04u-rear.jpg) · [AC reflection inspection](comparisons/E03h-stripes.jpg)

The near rear lamp crop dropped from 36.35 to 27.55 on a 0–255 scale. The full rear view has 259685 shared car pixels, MAE 26.426 and 18397 pixels above 80 at Lab size. E04s had 19690 above 80. This uses the fit photo. It establishes neither a held-out improvement nor a native-resolution win. The lower strip remains too uniform. The optical centre lacks bright points and depth. The front sleeve trial was rejected.

The four reflection panels are inspection renders at 45°, 90°, 135° and 315° azimuth. They use a procedural stripe pattern for direct rays on the paint. No paint texture or projected photograph goes into the model.

### E04v · Segmented reversing light

[Fixed crop and residuals](comparisons/E04v-lamp.jpg) · [Open hatch](comparisons/E04v-open.jpg)

Segmenting the diffuser takes the local error from 27.55 to 26.56. The central white portions now align better, though their intensity and red reflector structure still differ. The 850 × 568 rear error is 26.350, against 27.110 on AB. Verify the next candidate at native size before comparing against V1.

### E07a · Generated geometry guides versus Blender

[Front overlay and clay](comparisons/E07a/front-check.jpg) · [Rear overlay and clay](comparisons/E07a/rear-check.jpg)

| Fit photo at 850 px width | Generated clay before registration | After registration | Blender AJ at fitted camera | 95th percentile outline distance, generated / Blender |
| --- | ---: | ---: | ---: | ---: |
| Front | 89.93% | 96.64% | 97.66% | 11.18 / 7.07 px |
| Rear | 92.67% | 97.24% | 97.43% | 9.22 / 8.00 px |

Percentages are intersections divided by unions of car silhouettes. Cyan lines are generated edges over the input photo. The lower two panels show generated clay and rendered mesh geometry. The generated sheet suppresses reflections well, yet shifts the front wheel, mirror and outer headlamp. Inspect fender transitions, intake termination and rear bumper volume in clay. Measure them on the photographs. Opaque headlamp covers hide reflectors on the actual mesh, while the generated clay shows their internal shapes.

## E07b–e · Single-image clay and independent textures

[Front stages](comparisons/E07b/front-stages.jpg) · [Rear stages](comparisons/E07b/rear-stages.jpg) · [Front errors](comparisons/E07b/front-board.jpg) · [Rear errors](comparisons/E07b/rear-board.jpg) · [Extra angles](comparisons/E07b/inspection.jpg)

One clay image per call gave 98.88% front and 98.81% rear overlap with the original photo masks after resizing. The earlier sheets yielded 89.93% and 92.67%. Similarity registration raised the single images to 99.09% and 99.17%. Sparse internal points in the two JSON files are [guide x, guide y, source x, source y]. Median displacement after resizing to 900 × 602 was 1.84 and 1.35 px. A global similarity correction slightly worsened internal alignment. Use registered silhouettes for the first fit, original photos for panel placement. Two samples cannot establish repeatability.

The actual Blender shell went from 97.66/97.43/96.26 to 97.92/97.76/96.80% front/rear/profile. All three were used in refinement. See the log for rejected fits. The registration reports' model field refers to the starting AJ mesh. AP still has a sharp wing ridge, heavy window pillars, incorrect reflector shapes, overly dark rear lights and insufficient glass reflections. The AS texture experiment only touches rubber and clearcoat. It preserved every original geometry byte. The textured version has 16,696 front and 20,051 rear shared pixels with mean absolute RGB error above 80. The colour boards exclude silhouette mismatches, which are shown separately.

## E08 · Depth and normal integration

[Single-image prompts](comparisons/E08/prompts.txt) · [Normal comparison](comparisons/E08/normals.jpg) · [Rotated meshes](comparisons/E08/rotation.jpg) · [Median and 90th percentiles](comparisons/E08/metrics.txt)

At 850 × 568, camera-space normal directions from the Blender mesh's reciprocal-depth raster differ from generated normals by a median 33.8°. Door 12.25°, bonnet 44.27°, windscreen 64.77°. The generated depth gradient itself disagrees with the generated normals by 41.51°. This discrepancy exists independently of the Blender shape. The generated windscreen tilts through several colours across an almost planar panel. Do not bend the glass to follow it.

For each pixel, multiply its calibrated ray by axial depth. Estimate a log-depth difference between neighbours from the condition that their connecting segment lies in the local tangent plane. Solve sparse least squares with a depth prior and weight 225 on the differences, skipping large jumps. Split neighbouring samples into triangles, dropping faces spanning over 105 mm of depth. The Blender inspection uses the same camera and geometric shading for each result. Gaps behind mirrors and at the far side are expected with one viewpoint.

| Trial | Median absolute depth difference | 90th percentile |
| --- | ---: | ---: |
| Known AP depth quantized in 15.7 mm steps | 3.93 mm | 7.05 mm |
| Quantized AP + AP normals | 0.14 mm | 1.46 mm |
| Generated depth with requested scale | 229 mm | 555 mm |
| Generated depth calibrated on 321 AP samples | 100 mm | 266 mm |
| Calibrated depth + generated normals | 95 mm | 253 mm |

All differences are against AP, **not measurements of the real Golf**. Generated-map scores exclude calibration points, silhouette boundaries and sharp model depth jumps. The masks and scale depend on AP. The control uses normals derived from unquantized AP depth, so it tests the solver with consistent inputs. Near-zero reprojection error follows from staying on camera rays and says nothing about depth accuracy. Fusion smooths the door but leaves the rear wheel distorted and the windscreen disconnected. Keep the editable Blender cage. Use single clay for outlines and crease inspection. Check angles against additional real photos before moving panels.

From the repository root, with the existing public reference cache and Blender, NumPy, SciPy, Pillow, Three and pngjs available, run

```sh
t=tools/vehicle-v2
d=docs/experiments/vehicle-realism-v2/comparisons/E08
mkdir -p /tmp/golf-ap
python "$t/solve.py" /tmp/golf-ap/cameras.json
blender -b --python-exit-code 1 -P "$t/shell.py" -- /tmp/golf-ap --specimen
node tools/vehicle-pixels.mjs /tmp/golf-ap golf /tmp/golf-ap/cameras.json 1 --glb=/tmp/golf-ap/golf.glb --materials
python "$t/surfaces.py" /tmp/golf-ap/golf.glb /tmp/golf-ap/surfaced.glb
node "$t/motion.mjs" /tmp/golf-ap/surfaced.glb
python "$t/recover.py" /tmp/golf-ap/cameras.json /tmp/golf-ap "$d" /tmp/golf-recovery
blender -b --python-exit-code 1 -P "$t/recover_view.py" -- /tmp/golf-recovery
```

## E09 · Four additional vehicles

[Shape trials, local scores, colour errors and orbit renders](comparisons/E09/README.md)
