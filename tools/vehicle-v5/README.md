# Vehicle geometry transfer experiment

Run from the repository root with Blender 4.3.2, Python 3.12, SciPy, NumPy, Pillow, g++, Node and the repository Three.js dependencies. Use a fresh output folder.

```sh
bash tools/vehicle-v5/reproduce.sh /tmp/vehicle-v5
```

The generator runs offline. For side-by-side comparisons, place the optional 920 px reference JPEGs in the output folder as golf1.jpg, golf2.jpg and so on. See the [evidence and working log](../../docs/experiments/vehicle-realism-v5/). The local filename octavia refers only to the 1Z in this experiment. Use octavia2 in the scene adapter. Never replace the fleet's Octavia III Combi.

1. The V4 build provides the Fabia starting points and constraints. An existing v4/revision.npz and v4/controls.npy in the output folder allow a cached rebuild.
2. fit.py reads manually selected landmarks, calibrates cameras and shares handle positions and plate constraints across views. The first two views are training views. The remaining photos are reserved for evaluation. See the work log for changes made after evaluation.
3. surface.py creates a mirrored connected cage with subdivision and four live arch cutters. assembly.py splits the evaluated skin into leaves, glazing and reveals. details.py back-projects optical curves onto the cage. The Fabia keeps its more detailed V4 source in fabia.py. Rebuild after changing the master to regenerate the panel edges.
4. Open fabia/review.blend or the other three named Blender files. The scene exports end in -finish.glb for compatibility with the existing clearance tool. This suffix does not indicate approval.
5. review.py uses raster.cpp for a CPU depth buffer of the actual exported triangles, untextured normals, diagnostic part labels and reflection stripes. It writes 12-angle sheets, fitted and test views, and projected distances in pixels. In the vector plots, orange rings are observed points and cyan dots come from the model.
6. check.mjs exercises the batch loader, joints, lamps and course. clearance.mjs sweeps the wheel envelopes. motion.py separately reports triangle intersections of each moving group against the rest of the parked vehicle at five fractions of travel. Wipers deform on the screen and only receive a rig test. The discrete report does not certify continuous or simultaneous motion.

A successful run means that the experiment executed. Read the scores, collision reports, and images before selecting any model.

For a separate Cycles check using the standard vehicle renderer, run the following with the lighting and denoiser from V4. This uses only the fitted front cameras.

```sh
bash tools/vehicle-v5/clay.sh /tmp/vehicle-v5 /path/to/urban_street_01.hdr /path/to/oidnDenoise
```

The scorecard records exterior extents with mirrors, handles, repeaters, brackets and the flexible antenna excluded. It uses the nominal dimensions in specs.py. This tests consistency with the project targets, subject to the uncertainties in the evidence log. Motion contacts count triangle pairs, not unique collisions. The combined access sheet uses the existing scene equipment code with all four groups opened to 82%.

Two optional ablations run after the build. The first fits a lamp in two registered photographs and tests a third. The second propagates the Scout correction over the front assembly with Gaussian radial basis functions, transforms normals with the inverse transpose and measures local stretch. Neither modifies the GLB.

```sh
python tools/vehicle-v5/parallax.py /tmp/vehicle-v5
python tools/vehicle-v5/field.py /tmp/vehicle-v5
```

## Local checks

* `regions.py` reads actual GLB vertices grouped by part name. It compares the left, top, right and bottom of selected Scout, 1Z, Fabia and Golf components to manual observations at width 920. Amber rectangles mark observations, cyan marks projections. A positive delta means right or down. These boxes reveal gross placement and scale errors. They cannot measure curvature, partial occlusion or lens internals.
* `calibration.py` keeps the original camera and annotations intact and writes a separate sensitivity test to `studio-diagnostic.json`. It compares the hatch seam to the corresponding seam, then allows camera pitch and uses the plate as an extra anchor. The latter results are in-sample for the plate. Do not substitute them for the original checks.
* `motion.py` also emits `*-finish.interfaces.json`. This is a list of intersecting triangle pairs across distinct object base names with everything closed. It includes intentional joints and shared boundaries, omits pairs with identical base names, and cannot distinguish contact from penetration. Review each candidate. Empty motion reports alone cannot certify a collision-free assembly.
* `running_gear.py` builds a separate five-pair wheel assembly from the tyre radius, bead radius, tyre width, track and bolt circle. The Scout uses an estimated 19-inch rim and 235 mm tyre. The liftback and Golf use the same section generator with six and fifteen spokes respectively. The Fabia retains its earlier generator.
* `golf_check.py` runs a second camera registration on the silver rear frame from the exported Golf. It uses a crop hypothesis, hub positions and visible extents of the tyres, rear glass, spoiler and body. The seven scored points stay out of this solve. Read `golf-camera.json` alongside the unmodified primary scores.

Run `python tools/vehicle-v5/compare.py OLD_DIR NEW_DIR kodiaq` to generate the earlier/revised sheet from two builds. The script rejects changed camera matrices or observations.

## Octavia side and validation cameras

The fifth frame is the Chilean front, mirrored after resizing to 920 × 690. Supply the unmirrored 920 × 690 telephoto side image as `side.jpg` to include the photographic row in the local profile comparison. Source photos are optional. `profile_check.py` registers the side view with the hub centres, lens prior and approximate end and roof anchors. Its section estimates intersect rays with assumed lateral planes. Use them as shape constraints with uncertainty.

Run `python tools/vehicle-v5/profile_check.py NEW_DIR OLD_DIR` to render both meshes through the side camera and project the revised landmarks through the old and revised camera matrices. Use the checkpoint 2 output for OLD_DIR. The standard build omits OLD_DIR. The older set has four views, the new set five. The diagnostic keeps the original red rear handle marks and reports a separate corrected mean. `regions.py` now also checks named 1Z components. The alloy generator supports a simple single-spoke pattern as well as the Scout split pairs.

Use `motion.py --combined` after the Blender argument separator to test 22 synchronized positions. `reproduce.sh` runs both motion checks. The scorecard now requires both files and includes combined contacts by fraction of travel. No sample set proves continuous clearance or covers arbitrary combinations of hinge angles.

## Fabia diagnostics

Use a saved build from e4091056 for OLD and the updated build for NEW.

```sh
python tools/vehicle-v5/compact_fit.py OLD
python tools/vehicle-v5/optics.py NEW OLD
python tools/vehicle-v5/compare.py OLD NEW fabia
```

The first command explores bounded changes to the checkpoint 4 landmarks. It prints the shape parameters scaled by 1000 (mm and milliradians), pose deltas and predicted errors. It does not modify a build. The accepted, rounded subset is in compact.py. Use the post-export measurements for scoring. The second command hides the outer lamp covers in the lower row for geometry inspection. Omit OLD for a single column. The standard regions.py report now includes the Fabia in all six frames. The blade is omitted on the mirrored silver rear because it parks on the opposite side.

Run regions.py before audit.py. Each view now has measured boxes, including Scout view 5. The scorecard reports the worst measured edge in each frame. A missing frame, missing named part or box file older than the GLB prevents photo acceptance. This check is limited to listed parts. Changes to observations or cameras require a fresh build.

## Measuring change across builds

Run `python tools/vehicle-v5/part_changes.py OLD NEW kodiaq` after two builds with the same cameras. Substitute golf, octavia or fabia for the other vehicles. This runs the locked-view comparison, reprojects both exports against the current named observations without overwriting OLD, and writes a chart and JSON in NEW. Both exports need to include the measured components. For the Scout use 441f1ecc as OLD.

Each rectangle produces four signed edge errors at width 920. The mean of opposite signed edges measures centre displacement. Their difference measures width or height error. The chart reports the largest absolute edge error for each part. White marks 5 px, green indicates strictly below 5 px. The console reports mean absolute error across all four edges and all listed parts per frame. A recessed duct's full bounds can include hidden vertices.

The standard build also runs `axle.py`. It reads the five Scout registrations and estimates alternatives without using the scored plate, lights or handles as anchors. The three angled frames use hubs, projected rim extrema, road contacts and a wheels-and-glass pose prior. The first two use EXIF priors. For the head-on frames the four parameters are distance and height in metres, focal length in pixels and pitch in radians. Their anchors are the tyre contact, roof, two glass corners and outer tyre edge. The last anchor constrains horizontal position only to useful precision. Read `axle.json` alongside the frozen camera scores. The build never imports these alternative poses into the vehicle.

## Same-shoot Scout experiment

After reproduce.sh, run the following with a fresh second directory. The last argument is optional and enables local photo pairs using the original JPEG filenames linked in checkpoint 7.

```sh
bash tools/vehicle-v5/winter.sh /tmp/vehicle-v5 /tmp/winter /path/to/photographs
```

The baseline supplies the frozen prior, camera registrations, comparison renders, exported vehicle and rasterizer. snow.py fits a single set of 12 landmarks and four cameras. assembly.py winter applies the field to generated meshes, leaving the original hidden cage as a source for regeneration. snow_review.py verifies both sets of points against exported vertices or part centres within 0.5 mm. winter-fit.json distinguishes estimated points from realised ones. winter-errors.json records signed landmark errors in canonical image orientation, part edges in original image orientation, and each projection matrix. Box edges include occluded geometry. The separate kodiaq-errors.json and kodiaq-edges.json use the original five cameras. The default fleet remains unchanged.

### Measuring visible panes

winter.sh also runs visible.py. The JSON stores signed left, top, right and bottom differences in canonical orientation. Mirror pixels include the shell, glass, rim and repeater, excluding the foot. A profile scan reports null differences if the number of transitions differs. The visible measurement supplements the original full-vertex tests. To inspect two successive winter builds, keep the first output directory and pass both paths to detail_review.py. Add --photos for a local reference column if the newer build includes photo pairs.

```sh
python tools/vehicle-v5/test_contours.py
python tools/vehicle-v5/mirror_fit.py /tmp/winter/winter.npz
python tools/vehicle-v5/detail_review.py /tmp/winter-old /tmp/winter
```

The mirror solver prints the unrounded estimate and projections for the frozen construction parameters. Check exported contact pairs again after changing those parameters. contours.split refines an edge with a sign change. It cannot discover a complete narrow feature inside one face. The rear door divider uses two sequential cuts to preserve both edges.

### Fabia showroom fittings

Run `bash tools/vehicle-v5/dealer.sh /tmp/vehicle-v5 /tmp/dealer` with a standard V5 build and a fresh destination. Training uses only the first two frozen poses. The script copies optional fabia1.jpg through fabia6.jpg for local photo comparisons. It saves the editable Blender model at fabia/review.blend. The standard generator remains unchanged unless --dealer is supplied to fabia.py. Keep experimental and fleet output directories separate.

dealer_fit.py estimates local displacements on the baseline landmarks. The actual mesh rebuild adds curvature, cuts, rotation and bevels. Use fabia-errors.json for the same Blender landmark convention as checkpoint 5 and plate-check.json for a second calculation with the outward-facing GLB plate corners. The solver predictions in stdout are not acceptance scores. The two right-side rear renders use the opposite lateral sign to show the fuel lid. Symmetric landmark coordinates still use the original near-flank convention.

### Golf and Octavia mirror transfer

The standard build runs the updated surface generator and per-door mount checks. To replay the search after building the baseline at 92e32f2e and a new build, run the commands below. Use separate output directories. The search interpolates an approximate side surface from the baseline GLB, fits two boxes with a soft clearance constraint, and prints attachment results. It saves continuous estimates, rounded construction inputs and sampled projection errors in mirror-transfer.json. part_changes.py measures the full exported mesh.

```sh
python tools/vehicle-v5/mirror_transfer.py /tmp/old /tmp/new
python tools/vehicle-v5/part_changes.py /tmp/old /tmp/new golf
python tools/vehicle-v5/part_changes.py /tmp/old /tmp/new octavia
```

The --mounts option of motion.py expects one arm, door pressing and housing on each of two front door joints. It requires both ends of each arm to meet their respective meshes. The ordinary closed report is still needed to find unintended interfaces. These checks are specific to this mirror design.

## Frozen camera consistency

Run `python tools/vehicle-v5/pair_bounds.py /tmp/vehicle-v5` after fit.py on the standard four registers. This read-only diagnostic writes pair-bounds.json with the lower bounds explained in checkpoint 11. Keep the isolated winter and dealer registers separate. Run `python tools/vehicle-v5/test_pair_bounds.py` for rectified, perspective and budget tests.

Run `blender -b --python-exit-code 1 -P tools/vehicle-v5/motion.py -- --plates /tmp/vehicle-v5/golf-finish.glb` to distinguish the Golf front and rear plate assemblies. Counts include touching faces.

Run `python tools/vehicle-v5/rear_registration.py /tmp/vehicle-v5` after a standard build. Optionally supply a separate Octavia build as the second argument. The script keeps the original Fabia and Octavia registers intact, writes rear-registration.json and renders the grey Fabia rear under three camera hypotheses. The orange clicks in all three PNGs include the corrected lamp corner. The JSON includes both sets of scores. The camera solve uses only the wheels, body bounds, hatch window surround, spoiler and priors.

After building two winter variants with identical camera registers, run `python tools/vehicle-v5/intake_review.py OLD_WINTER NEW_WINTER`. This compares the upper and lower visible boundaries of the intake assembly at fixed columns in the oriented photos. It uses the entire exported scene for occlusion and a 3× depth buffer. The diagnostic saves intake.png and intake.json in the new directory. Positive residuals point downwards. The plate obscures several upper samples. The full 3D intake box is still measured separately in winter-errors.json.

For the Scout rear quarter run the following from the repo root with the previous and current winter build directories. Checkpoint 13 is the comparison baseline. The manual arch samples are vertical intersections at five fixed columns per oriented profile. Boxes are visible pixel extents in left, top, right, bottom order. Residuals are model minus photo in pixels. The low views use independent poses.

```sh
python tools/vehicle-v5/rear_sections.py OLD_WINTER NEW_WINTER
python tools/vehicle-v5/test_rear_warp.py NEW_WINTER
blender -b --python-exit-code 1 -P tools/vehicle-v5/motion.py -- --rear NEW_WINTER/kodiaq-finish.glb
```

The warp check samples local orientation of the rear quarter displacement field. It cannot rule out all self-intersections. Each rear contact histogram counts overlapping triangle pairs sharing zero, one, two or three identical vertex positions in the export. A shared edge is expected between adjoining patches. The complete interface count remains available separately.

### Wheel casting checks

The standard Golf and Octavia and the winter Scout use casting.py. Their builds run the exported topology check automatically. To repeat it and compare complete models in the same poses, place the three current GLBs and registers together in NEW. Use checkpoint 14 for the earlier exports. OLD_STANDARD may be supplied twice when both earlier passenger cars are in one directory.

```sh
blender -b --python-exit-code 1 -P tools/vehicle-v5/motion.py -- --wheels NEW/{kodiaq,golf,octavia}-finish.glb
python tools/vehicle-v5/wheel_review.py OLD_WINTER OLD_STANDARD OLD_STANDARD NEW
```

The audit welds identical positions at split normals, counts unpaired directed edges, checks winding by signed volume and tests nonadjacent triangles for contact. It requires four castings per car. Separate inter-part checks are in the ordinary motion report. The photo comparison tests one ellipse through the Kodiaq spokes in frame 16 and produces unscored clay comparisons for the Golf and Octavia.

### Camera sensitivity across the fleet

After a standard build, put the 19 oriented reference JPEGs described in the experiment log in PHOTOS. Use a fresh output directory that does not yet exist. The four input folders are ordered Fabia, Golf, Octavia and standard Kodiaq. Repeat the same folder for a single standard build. The optional winter check uses the separate winter build and original Storyboard JPEGs.

```sh
export OPENBLAS_NUM_THREADS=1
t=tools/vehicle-v5
python "$t/test_edge_pose.py"
python "$t/edge_pose.py" OUT PHOTOS STANDARD STANDARD STANDARD STANDARD
python "$t/pose_board.py" OUT STANDARD STANDARD STANDARD STANDARD
python "$t/edge_winter.py" OUT WINTER STORYBOARD
```

The outputs use the same filenames as camera inputs. Keep OUT separate. Each method starts from the original projection with fixed principal point. The pose prior permits transverse translation, changes in magnification and camera distance, and three rotations about the body. Corrections in the JSON are in units of the prior. Boxes contain signed left, top, right, bottom differences in pixels. The deliberately contaminated `answers` run is only a sensitivity diagnostic.

### Fabia wheel variants

The standard build uses the silver hatchback’s six-opening cover. Build the yellow car’s alloy option separately. STANDARD is a completed reproduce.sh directory. ALLOY must be new. PREVIOUS is a standard build from f8760749.

```sh
bash tools/vehicle-v5/fabia_wheels.sh STANDARD ALLOY
python tools/vehicle-v5/fabia_wheel_review.py PREVIOUS STANDARD ALLOY
```

The comparison saves fabia-wheels.jpg in ALLOY. With oriented 920-wide fabia1.jpg through fabia4.jpg in PREVIOUS it also saves a local photo comparison. The Blender option is `--five-spoke` before the directory argument. The audit counts handles of the welded shell excluding the central bore. This catches changed vent counts, but cannot validate vent shape or the fit to a particular car.

### Fabia rear bumper experiment

From the repo root run `bash tools/vehicle-v5/fabia_apron.sh STANDARD TRIAL`. Supply a standard checkpoint 17 or newer build and a fresh directory. The opt-in `--apron` switch applies the subdivision modifier to the working master and edits its vertices before cutting openings. The standard build keeps the original cage. The trial saves the editable result in TRIAL/fabia/review.blend. Its road-plate calibration assumes the original standard display geometry. Do not substitute the showroom preset.

The script also runs a sampled deformation test, a local self-contact audit on exported body triangles and a four-camera section comparison. The section test reads full-vehicle depth and normal buffers, including occlusion, at 920 wide. The comparison's red frame is the horizontally flipped March 14 rear. No photo downloads are needed to repeat the calculations.

### Front wing trials

Use the standard Fabia export as BASE. The following builds three independent opt-in cages and compares all four complete GLBs with fixed front cameras. Use fresh output folders. No images need to be downloaded.

```sh
for variant in ray forward wrap; do
    bash tools/vehicle-v5/fabia_nose.sh BASE "$variant" "$variant"
done
python tools/vehicle-v5/nose_check.py REPORT BASE ray forward wrap
```

The Blender option is `--nose ray`, `--nose forward` or `--nose wrap` before the build directory. The camera sensitivity branch uses a badge centre observation plus priors that penalize movement of the original hub projections. The photo comparison uses the unchanged cameras.
