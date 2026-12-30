# Working log

## E00 · V1 handoff and reproducibility audit

**Question.** Can the tools be recovered from tracked files without the previous session's temporary directories?

**Inputs.** Local main at `e822534f`, including the last retained Golf at `7992684a` and camera experiment at `30328ac5`. See [tool inventory and commands](tooling.md).

**Observed.** A partial source export omitted the renderer package required by Photo Lab. Repeated with a Git archive of the full tree, using existing installed dependencies. The Golf static photo export produced a 15,531,080-byte GLB with zero validator warnings. Five Node test files and nine Python tests passed. This tested the existing toolchain, without a fresh dependency installation or a full native rerender.

**Decision.** Keep the pipeline as a benchmark. The source JPEGs, model weights, trial drivers and uncompressed native renders require separate handling. [Results](results.md) distinguish v1 measurements from future v2 trials.

**Next.** E01 records specimen identity, rights, view coverage and the holdout split. E02 can check scale, axes and projection while evidence is collected.

## Entry template

Copy for every trial, including failures.

- ID, date, owner, parent revision and hypothesis
- Evidence IDs, split, fixed controls, one variable changed and rejection condition
- Exact command or editing steps, seed, tool versions, hardware and elapsed time
- Output locations, source revision, [results](results.md) and [board](comparisons/README.md)
- What changed visually, what regressed, independent reviewer observations
- Keep, reject or inconclusive, reason and [decision](decisions.md)
- Next test and how to resume

## E01 · Public evidence split · a82c8205

Codex, 2026-12-29 UTC. Searched the [Golf VI category](https://commons.wikimedia.org/wiki/Category:Volkswagen_Golf_VI) for a second angle and checked originals using `sha256sum` and Pillow EXIF. The [catalogue](../../../evidence/collections/living-streets/sources.json) gives original download URLs, licences and credits. Work locally with unmodified JPEGs.

| Split | Source | SHA-256 |
| --- | --- | --- |
| Fit front | LS-GOLF-5K-01 | 7afdd011635106274d14a105c1e61d588eb1a8c911cf269f9b5d3cd7dc5fe653 |
| Fit rear | LS-GOLF-5K-02 | 15772c3948ca4c19504e351ba8ebc41ac5fbc97e3d8d8b59c62cd97795f5244a |
| Profile geometry only | LS-GOLF-ROME | 1973ae8ee103fc626bb91ad7a47ca52e95332f973d466559d76b9da78df3ef7a |
| Reserve unopened | [2011 MY11 77TSI five-door](https://commons.wikimedia.org/wiki/File:2011_Volkswagen_Golf_%285K_MY11%29_77TSI_5-door_hatchback_%282011-10-25%29.jpg) | 41833c912141bbc3940cfda6df2d6b786a24c44c37eb00be1578d5beffe845df |

The white car matches by YCC 207, wheels, setting and DMC-LX100 timestamps 19 seconds apart. Its EXIF gives 50 and 49 mm equivalent. Cropping and lens correction remain uncertain. Both views show the right side. Keep the Rome car separate. Excluded other markets and unknown trims from calibration. Reserved photo identity is based on file title only. Check its angle, trim and rights before claiming validation or reproducing it.

## E02a · Camera control

Run `python tools/vehicle-v2/calibration.py` on the original three registrations. Test whether wheel observations and repeatable body landmarks can constrain a common shape without extreme camera shifts. Keep original registrations unchanged for comparison.

Run `OPENBLAS_NUM_THREADS=1 python tools/vehicle-v2/solve.py /tmp/cameras.json` (SciPy robust least squares, CPU, about 4 s). First pass wrongly paired the tip with the far bottom return and missed the near upper corner by 7 px. Rechecked the native crop at (2120,1390), 1900 × 600. Marked tip and base independently. At 900 px width wheel-coordinate RMS changed from 3.37 / 5.27 / 3.37 px to 2.07 / 1.74 / 2.23 px front / rear / profile. These residuals measure training points. All six inner junctions now project within 2.1 px. The outer corner depth is uncertain. Freeze this hypothesis for a shell test. No production camera changed.

## E03a/b · New subdivision cage · db7ab817

Built editable half surfaces from E02a dimensions and rays. Test A (sides and canopy) exposed rounded panel corners and gaps after subdivision. Enabled corner preservation for B and added independent nose and rear sections, opaque glass and lamp blanks. Through Blender 4.3.2 GLB export, Three.js and the original Lab masks, B gives front 95.43%, rear 93.17%, profile 92.69% at Lab size. The low sill and long rear valance add area in every view. Gaps remain above wheels and behind pillars. The front inner lamp junctions are close but the squared outer return is wrong. Keep as a construction checkpoint only.

Commands from the repo root after E02a, with output under /tmp/b. Run each rendered camera separately, substituting rear or profile.

```sh
blender -b -t 4 --python-exit-code 1 -P tools/vehicle-v2/shell.py -- /tmp/b
node tools/vehicle-pixels.mjs /tmp/b golf /tmp/cameras.json 1 --glb=/tmp/b/golf.glb --materials
blender -b -t 4 --python-exit-code 1 -P tools/render-vehicle-match.py -- /tmp/b/golf.glb /tmp/cameras.json /tmp/b/front.png --camera front --cutout --samples 4 --oidn /tmp/oidn-2.3.3.x86_64.linux/bin/oidnDenoise
```

## E03c/d · Correct sill and test camera sensitivity · 66dd24e5

Repeat B commands under /tmp/c with wheel liners, a raised sill, tapered lower bumpers, a spoiler return and narrower bonnet corners. C improves Lab IoU to 97.28 / 95.31 / 96.39%. Observed overcorrection at the rear lower lip and slight forward bulge in front. Check projected bounds in millimetres with `node tools/vehicle-v2/check.mjs /tmp/c/golf.glb`.

D reruns E02a to save landmarks and then `OPENBLAS_NUM_THREADS=1 python tools/vehicle-v2/contour.py /tmp/cameras.json /tmp/c /tmp/d.json`. Rerasterize C with /tmp/d.json. Overlap rose to 97.60 / 96.11 / 96.64%, but the rear eye moved 26 cm and large local errors remain on the same panels. Reject camera change and retain E02a.

## E03e · Restore rear lip and check corners

Parent 643978d3. Repeat C under /tmp/e, inspect mirrors and roof edge. Bounds of actual export 4199 × 1778 × 1479 mm excluding mirrors. Rear overlap improved to 96.51%, front 97.29%, profile 96.32%. The near headlamp now follows the brow, but its outer end remains pointed, the far mirror is too high, the hatch glass stands too far out, and the doors lack seams. Lamps, glass and wheels are still construction blanks.

## E03f · Fit bounded section corrections

Hypothesis before testing. A few smooth corrections per body section should reduce hatch, screen and lower nose errors in at least two views. Keep the axle positions, paired lamp corners, dimensional extrema and E02a cameras fixed. Reject new kinks or a worse profile even if front improves.

F improved overlap, but the upper and lower nose corrections differed by 80 mm laterally. Rejected. G constrains neighbouring offsets and preserves the centreline. Retain G provisionally while repairing seams. Run `OPENBLAS_NUM_THREADS=1 python tools/vehicle-v2/fit_sections.py /tmp/cameras.json /tmp/e tools/vehicle-v2/sections.json` on E depth, then repeat B commands under /tmp/g. Generate each board via `python tools/vehicle-v2/board.py /tmp/g front /path/to/golf1.jpg 'Golf VI    /    E03g    /    Subdivision shell with placeholder materials'`. Repeat with rear and golf2. Both photos by OSX, public domain, full frames downsized to 850 × 568. Grey map is absolute mean channel error on shared pixels at 1:1 intensity, external area black. A conspicuous opening remains at the C pillar. A small outline error can coexist with large interior errors.

## E03h · Joint continuity · 84bd07bb

Independent review of G prioritized the triangular roof opening, squared daylight openings, detached bumper and tail lens, and front arch. Hold wheel centres and roof crown fixed. Raise the arch at the crown, widen the rolled lip, join the roof edges and wrap the bumper onto the quarter skin. Check all three renders for gaps before proceeding.

H closed the roof hole, but the quarter skin poked through the tail lamp. I shared the flank rail with the hatch and moved the lens outboard. The illuminated surface is now continuous in the rear view. The tail lamp still stands proud and needs a recess. Keep I as the clean construction control for E04.

## E04a · Front assembly

Build both lamps around the existing rail constraints using recessed reflector bowls and a clear outer skin. Check near bowl placement against the photo and the mirrored unit for housing leaks and apparent width. Check whether slats remain visible at Lab size. Do not bake reflections.

E04a first render improved the far lamp but the upper grille backing hid the blades. The lens looks cloudy, with smooth reflector bowls and a squared outer corner. Scores on the original mask in the 1950 × 720 front crop, expressed as crop / near / grille / far, are 32.574 / 37.364 / 37.525 / 43.540. Stored V1 under its original camera scores 23.521 / 20.371 / 27.278 / 53.601 with the same mask and scorer. Different poses and sample budgets preclude attributing the difference to geometry alone.

Render as in B with `--native --region 2070 1260 1950 720 --samples 6` in place of `--cutout --samples 4`. Use `python tools/vehicle-v2/corners.py /path/to/golf1.jpg /path/to/native/front-mask.png /tmp/j/lamp.png`. Native mask from vehicle-pixels without scale. This scores the same traced pixels even where the candidate misses the body.

## E04b · Resolve material occlusion

Recess the backing, facet the bowls, reduce haze on the lens and adjust chrome. Require a visible blade gap and improved near and grille error while monitoring the far housing.

B values 25.142 / 30.904 / 28.354 / 33.091. Slats now clear and faceted reflector highlights visible. A coupled material and geometry change, so do not assign the gain to one parameter. The far lens remains too light. The near outer edge needs a rounded gasket.

## E04c · Front joins and wheel geometry

Add bonnet reveal, support the grille point, extend reflector housings and strengthen lens perimeter. Check near lamp and grille errors separately. In parallel replace flat caps with a revolved dish and nine split spokes on each hub. The wheel design adapts the public-photo geometry method in workshop.js. Check that hub depth and spoke shadows survive the glTF round trip.

C gives 22.797 / 30.284 / 27.967 / 30.490. The improvement depends partly on changing paint. The new wheels read in the oblique, but the manually interpolated bonnet reveal cuts through the shell and disappears. Keep the hubs. Replace the reveal.

## E04d · Surface-conforming joints

Trace reveals against the evaluated subdivision surface. Test whether this closes the nose seam without introducing floaters on either side. Constrain lateral section corrections to vanish smoothly at the centreline after the GLB bounds check found shrinkage of the rear badge.

D values 22.653 / 30.234 / 29.033 / 30.381. Native grille got worse as the badge moved back into the lip. The bonnet reveal now holds all the way to the screen and the rear badge spans the intended width. Keep the seams. The near reflector change is inconclusive. The fixed mask test `node --test tests/vehicle-pixels.test.js` passes.

## E04e · Environment sensitivity

Test if the reference-like tree cover breaks up the broad white reflection at fixed pose and exposure before changing lens geometry again. Use two-sample full Lab frames with E03b commands and `--light file.hdr`. For each yaw set front.environmentYaw in the generated camera file. Inputs are Poly Haven CC0, HDR 2k from https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/NAME_2k.hdr.

- [cloudy_vondelpark](https://polyhaven.com/a/cloudy_vondelpark), Greg Zaal, 0° and 120°, SHA256 56c511a72f27a4c5422a0324ad6d1e548579d8a264331e2643db2f54e68c06cb
- [urban_street_01](https://polyhaven.com/a/urban_street_01), Andreas Mischok, 0° and 90°, SHA256 f01830a4271be37a00af96f464c5346145b571ba2426866206650bb859e5e998

E04e screening on 850 × 568 downsampled original, fixed traced mask. Control front 29.26 MAE, central windscreen 62.01, near lens 26.98. Park 0° and 120° yielded 31.77 and 32.55 overall. Street 0° and 90° yielded 27.94 and 28.53. Street 0° reduces windscreen MAE to 34.75 but worsens near lamp to 28.48. Compare both street environments in future. These are environment sensitivity tests, not direct evidence of geometry.

## E04f · Transparent glass

Replace opaque glass with transmissive shells and add a cabin. Check whether the camera sees seats and pillars through the windows without excessive transmitted sky, and inspect the quarter pane and seals under both street environments.

F street 01 front 29.36, windscreen 37.18. Head restraints are visible but the glazing transmits too much sky. The floor extends into the wheel envelope, to be shortened in G.

## E04g · Window boundary and secondary fittings

Tune the glass tint and add an opaque frit around the glass perimeter. Add separately selectable plate geometry from the public fit photograph and integrated door pulls. Shorten the floor and side cards at wheel height. Check original and alternate street render for excessive tint or detached fittings.

G street 01 front 29.06, windscreen 37.16. Subtle change in tint. Plate carrier, door pulls and seals are visible. Use `--specimen` after the Blender output folder for the white Australian registration. Default export omits the lettering. The plate carrier still overlaps its mounting skin and the trailer-side lamp is a blank.

## E04h · Hatch and lamp cluster

Replace the rear placeholder with split red and clear lens strips, separate reflector parts, lower red reflectors, a plate inset and lower skirt. Check lens outline, lamp occlusion and position of split against the rear source.

H failed visually. A reflector stood outside the far lamp and the entire housing sat above the body surface. Projected outer reflector centre was 30 px from the left edge instead of lying within the far unit at 55–90 px (900-wide reference).

## E04i · Recess the matching pair

Reduce hatch depth near the lamps, fit both to the shared contour, bring the bulb centres under the cover, blend the apron and trace the hatch joint. Recheck both projected outlines and the lamp strip.

Rear MAE at Lab resolution improved from 35.841 (G) through 34.320 (H) to 34.156 (I). Far reflector now lies inside assembly. Remaining issues are a disconnected hatch cut and abrupt termination of the apron. At E02a poses, V1 raster gives 95.72 / 98.13 / 96.21% versus I 97.62 / 97.47 / 96.40% at Lab size. The V1 rear is still closer. Run `node tools/vehicle-pixels.mjs /tmp/control golf /tmp/cameras.json 1 --materials` without the GLB argument to reproduce V1.

## E04j · Rear panel and trim continuity

Align the geometric tailgate joint with the vertical division in the lamps. Add the rear wiper and make the apron taper towards the corner. Keep the same cameras, then run a separate lighting comparison on the same model.

J rear MAE 34.097. Wiper is visible. The hatch line now meets the lens but the lower skirt tip and lettering float in the oblique. Reject those attachments pending correction. At E02a front the V1 control rendered with six samples and the original lighting has 42.753 / 51.584 / 70.774 / 61.199 in the E04a assay. Reprojection moves V1 out of its fitted frame. Keep its own camera score alongside this ablation.

## E04k · Coherent illumination

Hold model, material, two viewpoints and HDR constant. Search street 01 rotation once for both cameras and vary camera exposure separately. Compare candidate and original lighting side by side and on each region. Use half Lab size to screen, then rerender for actual measurement. Reject lighting that wins by washing out the lamp.

K screened 18 yaws and six EV settings per view, two samples at half Lab size. Both raw and 1.5 px Gaussian screening picked 100° and EV 1.5 for both photographs. Run the E03b Blender command per camera substituting `tools/vehicle-v2/light_grid.py` as the renderer, `/tmp/r/grid/front.png` as output (create grid first), two samples, street 01 light, no OIDN. Use specimen export. Then `python tools/vehicle-v2/rank_light.py /tmp/cameras.json /tmp/r/grid golf1.jpg golf2.jpg`. Rerender with light.json in /tmp/r, full Lab size and six samples with OIDN. Both E04k boards are full frame, same rights and scale as G of E03. Source tree e2c678be. Rear colour error improves but the nose, wheel arches and window reflections still diverge.

## E04l · Attachment and intake repair

Independent review flagged the detached lettering, lamp depth, pointed valance and square intake, followed by sharp arch transitions, pale tyres and blue cast. At 0.922 m high and z=0.55 m, x on the evaluated rear shell is −1.870 m vs −1.925 on the lens. Raise the mounting surface to reduce these gaps. Reference vs model median sRGB for tyre-covered front pixels 18/20/17 vs 48/52/58, rear 20/23/20 vs 49/53/58. Separate shape repairs from material pass.

L improved front intake corners but rejected rear mounting depth. The new hatch occludes red and clear parts by up to 8 mm. Front 30.033 and rear 30.253 MAE. M changed only materials with `python tools/vehicle-v2/materials.py /tmp/t/golf.glb tools/vehicle-v2/finish-trial.json /tmp/u/golf.glb`, same K illumination and G specimen. Front 28.468, rear 27.663. Front medians for paint, tyres and wheel cover 169/169/172, 14/15/17 and 91/93/96. Retain material direction. Reject occluded lenses independently of scores.

## E04n · Restore lens clearance

Apply approximately 60% of L mounting correction, preserving clearance at z=0.60, y=0.84. Bake the successful PBR settings into the authoring materials and raise tyre brightness slightly. Close the high handle artefact, lift the lower intake upright and check both views.

N front 28.296 and rear 27.063, 97.66% and 97.49% overlap. The red lenses are visible, but a localized intrusion still clips the lower clear strip. Tyres and hub shading are closer. Side panels still lack reflected contrast and the front bumper is too square. Preserve N to compare motion and later refinements.

## E06a · Standard motion smoke test

While testing E04n, inject a prebuilt body into the same rig used by the Lab course. Flatten parked transforms, separate mirrored wheel triangles by axle and side, and batch by material and joint. Run `node tools/vehicle-v2/motion.mjs /tmp/v/golf.glb` followed by `node --test tests/vehicle-motion.test.js`. This does not select V2 in the published Lab. Test paint and the existing course before adding other pivots.

E06a 39 batches, 314820 triangles. All 721 samples had finite wheel transforms and the expected steering angle. Forward, reverse, both turns, braking, stationary hold, paint reset and the existing motion suite passed. Door pivots, loading in the town and actual frame budget remain untested.

## E04o · Native check

Rerender both original views at six samples and street 01, 100°, EV 1.5. Check the original masks before concluding that any Lab-sized gains hold at full resolution. Keep RGB error statistics on shared pixels and both outline counts.

## E06b · Moving panels

Split the evaluated GLB triangles along door, hatch and bonnet cuts without changing the parked positions. Exercise the same Lab equipment interface through four opening fractions. Export a diagnostic open GLB with `node tools/vehicle-v2/motion.mjs /tmp/v/golf.glb /tmp/open/golf.glb`. Reuse the E03b cameras. Inspect exposed edges, cavity depth, stray parts and hinge trajectories.

## E05a · Second pose sensitivity check

Native V2 N overlaps 97.64 / 97.49 / 96.47%. The excess area is larger than the V1 native control. Compare E03d contour adjustment on the new shape. Measure the actual projected wheel and grille shifts before deciding on a new pose.

E05a overlap 98.36 / 97.82 / 96.69% but wheel RMS 2.07 / 2.17 / 2.83 px and worst paired lamp tip 2.8 px instead of 2.0. Keep E02a for geometry. E06b opens in Three and exports, but the raised bonnet exposes an empty bay, while the glass panels lack upper frames. Fix before motion acceptance.

## E06c · Off-axis inspection

Keep the reserved validation photo closed. Use the existing Cycles renderer with independent orbit cameras generated via `python tools/vehicle-v2/orbit.py /tmp/orbit.json`. Angles are azimuth from +X towards +Z and elevation above horizontal. Use `--open` for access. Render as E04k but omit cutout, use four samples and camera IDs such as az315-el10. Check both sides, head and tail, top, low and elevated obliques. These are inspection angles only and supply no additional ground truth.

Engine support from [VW EA111 CBZB in Golf VI](https://commons.wikimedia.org/wiki/File:VW_EA111_1,2TSI_(Motorkennbuchstabe_CBZB).png), Mindax25, CC BY-SA 4.0, original SHA256 fb1dd92d44a0b9fa0ee843ba4ad30a0aac3514ca2f0ff9c4bc0fc95669cd2684. The [EA111 article](https://de.wikipedia.org/wiki/VW_EA111) identifies the Golf VI installation. Use the photographed engine layout for visual support only. The engine number and ancillaries of the Australian specimen are unverified.

First E06c orbit exposes a mirrored extra fuel flap, angular notches by the headlamps, over-flat sill and white mirror backs on both sides. The top view clipped the nose and tail. Widen the framing. Secondary checks [2010 Golf face](https://commons.wikimedia.org/wiki/File:2010_Golf_front_view.JPG), SHA256 e8903cc8955bd4c6e1787d4e932f2b913e68602f6f021d33bc87b55894ffc479 and [2011 Golf S 1.2](https://commons.wikimedia.org/wiki/File:2011_Volkswagen_Golf_S_1.2_Front.jpg), SHA256 c8d36a37b9c8d0b7066c362b98da0b64ece100f9d85ce3619db6ffd135fa440f. Front-only show car has fog lamps and a barrier occlusion. Silver S has matching cover style and a clear lower grille. Neither is the Australian car. Use for shape only.

E04o native front MAE 29.689 shared and 29.759 fixed. Near lamp 36.332, grille 33.932, far 33.865, combined 26.853. Street 01 improves rear and glass in previews, yet the front-corner comparison is worse than D. Keep original light as a separate benchmark. Run `python tools/vehicle-v2/native.py /tmp/v/native front golf1.jpg` with uncompressed native render, original raster and --materials.

## E06d · Close bay and improve off-axis shape

The arch shoulder net contains a vertical reversal above the tyres. Enforce strictly increasing height at each control row, soften the end crease, add a shallow rocker scallop and keep only the right fuel flap. Recheck elevated views for intrusions after adding an indicative engine and trunk structure.

E06d W revealed vertical B posts outside the roof in the head-on render, floating door seams and missing glass surrounds when the doors open. Silver alternate side-anchored prediction at 620 px width with two normalized pixel perturbations puts the badge x in 522–537 versus 524 observed and lamp top x in 456.5–469 versus 454. This is linear sensitivity, not a confidence interval. Avoid changing the nose length from this alone. Run alternate.py with the E02 camera file and an output path.

## E06e · Window frames and open doors

Follow the tapered roof at the B post. Add window returns and trim, move mirror glass with the front door, attach seams to their panel and check both closed and opened poses.

E04o native rear shared 28.1405, fixed 28.84. Shared front/rear enamel MAE 21.51/21.13, glazing 44.37/36.50. Enamel contributes the largest total absolute error in both. Both overall scores remain behind the V1 control.

## E04p · Optical cluster

From the native comparison, lower and move inboard the indicator, construct its ribbed cover and silver carrier. Return the bumper and bonnet under the housing to avoid triangular openings from different spline boundaries. Compare on the original 1950 × 720 crop under unchanged E04o lighting.

E06e X head-on check clears the two roof protrusions. Open rear oblique shows attached cards and frames. Independent inspection found raised rear discs, disconnected lamp brows, square intake ends, thin open panels and a wavy hatch edge. The new inspection mode batches synthetic cameras with a separate status. Run bash tools/vehicle-v2/inspect.sh model.glb urban_street_01.hdr /path/to/oidnDenoise with optional --open and any orbit IDs.

## E04q · Rear light seating

Try fitting the lamp footprint to the evaluated hatch and side skin. Map reflector detail to the curved lens surface and inspect from the side, low rear and registered rear. The old reflector cylinders break through the skin. Check for sharp steps at the split and at the outer corner.

E04p Y worsened near lamp 36.332 → 39.908 and crop 26.853 → 27.847. White returns are visible inside the dark housing and carrier occludes the main reflector. Retain the central optic move and ribbing, shorten and recess its bridge, thin the returns and use dark gasket material inside the case.

## E04r · Lens interference

Repeat E04p with revised inner edge and shorter bridge. Register no new camera.

E04q Z fails visibly. White paint breaks through the outer third of the near lens in the matched rear view. The subdivision net interpolates chords across the corner. E04s will densely sample the entire patch, including its vertical curvature, and check clearance on the evaluated mesh.

E04r AA near lamp 38.278 and combined 27.325. White lip corrected, but the main bowl still shows an overlap from the new bridge. E04o remains the stronger native control.

E04s AB check via blender -b /tmp/ab/golf.blend -t 1 --python-exit-code 1 -P tools/vehicle-v2/clearance.py. Z had 37 red and 18 clear vertices behind the paint. AB has none, with 1221 vertices sampled per part on the right, 3.09–10.91 mm above paint. This only samples vertices on a mirrored mesh. Rerendered the side, low rear and direct rear. Rear Lab camera shared error 27.110, over 80 count 19690. Rear crop [236,222,450,310) at 850 × 568 MAE V 36.346 / Z 45.175 / AB 36.407. Geometry improved, colour still off. Motion and pixel suites passed. AB rig passes 721 samples, 75 batches and 389156 triangles. Scene performance is unverified.

## E04t · Reduce excess red and lens glare

In the E04s crop the red lens averages RGB 159/26/18 versus 122/24/30, flutes 189/43/30 versus 146/13/22. The clear diffuser reads 104/105/111 versus 93/73/73. Test darker acrylic and a smoked diffuser, narrower gasket and less conspicuous fluting. On the front replace the bridge intruding into the main reflector with a short cylindrical fluted sleeve.

## E03h · Reflected stripe inspection

Use --stripes 0 with synthetic orbit cameras. Project periodic bands from the world-space reflection direction only for direct camera rays on enamel. Look for discontinuities away from real panel edges. These diagnostic frames are excluded from photometric scoring.

E04t AC rear crop drops to 34.717. Front sleeve regresses the near-lamp result to 39.202. Restore V optics as a control, retaining the new fender seam. The reflected bands show a sudden kink at the front of the arch and a nearly flat central door area.

## E04u · Rear contour fit

Use trace_tail.py in Blender on the AC cage with -- cameras2.json. Backproject the original fit photo's lens and split lines onto the evaluated shell. Estimate lens offset of 9 mm. Test a regularized radial section through these coordinates. This consumes no new validation images. Use rear_corner.py and repeat the low rear and side inspection.

E04u AD rear crop MAE 27.554. Zero buried vertices out of 3542 red and clear samples. [Side, direct rear, low left](comparisons/E04u-check.jpg) have no protruding discs or white paint breaking through. The corner is still angular at its outboard tip and clear strip uniformly grey. Rerun with python tools/vehicle-v2/rear_corner.py golf2.jpg /tmp/comparison.jpg AD=/tmp/ad/rear.png. Reproduce E03h by adding --stripes 0 and using three samples in the inspection sequence.

## E04v · Faceted rear optics

The direct rear view confirms a uniformly grey strip. Trial a clear, partially transmissive lens over alternating angled aluminium prism faces and recessed darker partitions, plus a red relief pattern below a transmissive red cover. Recheck the same views and watch for contrast reversal.

E04v AE regresses to 32.071, 26.771 overall. A single high-transmission surface produces a pale band across the full length. Test distinct smoked and clear sections based on the observed inner reversing and outer segments. Retain AD red cover for this comparison.

AF rear crop 26.564, full Lab rear 26.350 over 259676 pixels with 18343 above 80. Different materials on the same object export as numbered nodes such as Clear_strip_1. Normalize their names and split the lens at the angular division. motion.mjs checks that both the inner and outer sections exist. AF passes 721 samples at 79 batches and 405032 triangles. New rear and oblique renders show the optics leaving with the hatch, still missing the hatch struts and inner liner. Plate text is excluded by prepare.mjs. The open version is a mechanical diagnostic.

## E04w · Front lamp rail correction

Use the E02a rays at the depth of the existing outer wing. Read local coordinates in the 940 × 470 crop starting at (2130,1480). Main and inner bowl centres project to (279,228) and (653,305) against (276,224) and (657,305). The indicator projects to (439,174) against (491,211). At x 1.84 m the latter ray lands at y .724 z .576. Compare revised crest, outer sweep and bumper lip with the previous cage on the fixed native corner. Check for self-intersections and symmetry on the opposite side.

## E04x · Common incident lighting

Compare a single uniform street 01 environment with a directionally reweighted version. In Cycles isolate broad azimuth and elevation bands in the public panorama at reduced resolution. Solve for bounded gains shared across the two fixed cameras in scene-linear space. Use the original source for fine lighting detail. No car photograph is used as texture. Compare at original Lab camera size for a selected trial. Check other angles separately.

E04w AF 27.397 / 38.538 / 33.945 / 33.816 → AG 26.468 / 35.468 / 33.945 / 33.881. The indicator is centred, but the lip above the lamp floats and the lower return has a black triangular gap. Keep the correction and repair these visible edges.

## E04y · Shared edge and reflector sleeves

Join the fender and bumper using matching spline endpoints. Trim the leading seal at the bonnet boundary, add shallow reflector fluting, and seat the indicator sleeve behind the cover.

E04x AI on AF geometry reduces front MAE 28.512 → 27.947, rear 26.350 → 26.239. Over 80 pixels fall 19596 → 17916 front and 18343 → 16341 rear. These reduced-scale gains do not demonstrate convergence on native photos. E04y AH lowers the 192 × 142 bumper joint box from 33.48 in AF to 18.57, but the 177 × 144 indicator box worsens from 68.99 to 78.34. Keep the bumper joint and revisit the dark reflector cavities.

## E04z · Headlight case

End the surround with a tighter swept gasket, extend the chrome reflector skirts and insert a moulded silver rear tray. Test at the E04o camera and unmodified light first. Use headlight.py to inspect six fixed rectangles in addition to the original corners.py.

## E07a · Image-generated geometry guides

Test the landmark clay workflow on the public white Golf pair. Each 900 × 602 photo goes independently to the image generator. Request equal quadrants of matte clay, relative depth, camera normals and linework with the same framing. Measure alignment against the existing car masks before trusting interior lines. Render the AJ GLB in clay using the original E02a cameras. The generated passes are hypotheses, never independent photo evidence.

E07a uses the same public domain YCC 207 source pair as E02a. Image generation requests one 1536 × 1024 sheet per photo, preserving camera framing and showing only the car on black. Top row matte clay and relative near-white depth. Bottom row camera-space normals and white edges. The generated sheets are stored to make the exact test repeatable. See [front](comparisons/E07a/front-guides.png) and [rear](comparisons/E07a/rear-guides.png).

Use the usual E04o Cycles command at Lab resolution with --clay --samples 5 --cutout, guided OIDN, street 01 at 100° and EV 1.5. For each camera run the following with its E02 reference mask, original photo and model clay pass.

```sh
bash tools/vehicle-v2/guide_sheet.sh generated-sheet.png front-mask.png golf1.jpg front-clay.png /tmp/front
```

The stored overlays use 900 × 602 source previews resized to the 850 × 568 mask canvas. The code fits one orientation-preserving similarity transform per sheet using symmetric distances to the outline, with a robust loss. It applies that transform to all four passes. No interior correspondences influence the fit. IoU measures silhouette overlap only. The 95th percentile boundary distance pools nearest outline distances both ways. The pre-existing camera fit used these photos, so neither comparison is a held-out test. No generated pixels enter the GLB.

After registration the front clay hub at (326,382) in the 768 × 512 quadrant lands about 19 px from the hub at (353,456) in the 900 × 602 photo. The upper outer light corner (415,266) differs from (462,325) by about 15 px. Manual reading uncertainty is a few pixels. Rear clay hub (454,394) differs from (526,462) by about 7 px. These are spot checks only. Check edges against each photo before fitting. Depth and normals are uncalibrated predictions. Comparing camera-space normal colours across views requires transforming them into a shared coordinate frame first. Use them to identify areas for inspection, never as metric surface constraints without validation.

AJ is the pre-E07a specimen with a reflector tray. E04z near lamp MAE 30.301 and corner 24.761. The tray visibly intersects the reflector and requires revision. Use orbit.py with --road and render with --asphalt assets/lighting/asphalt-02.jpg for the elevated road inspection cameras. These are synthetic views.

## E07b · Single full-frame clay

Repeat with the same two 900 × 602 images and one full-frame output per call. [Exact prompts](comparisons/E07b/prompt.txt). Record pre-fit results using --single on register_guides.py, followed by a single similarity alignment against the source silhouette. No local image warp.

## E07c · Shape first

Use the clay silhouettes to suggest constrained smooth deformations of the existing AJ cage. Lock the original E02a cameras, wheel assemblies and centreline. Compare three versions on the original mask, first existing mesh then clay-only proposals and finally photo-refined proposals. Keep the independent Rome profile as a shape check for this trial. Render in clay before testing appearance separately.

AK single-clay proposal raises front/rear silhouette overlap to 98.01/97.57% from 97.66/97.43%, but profile falls to 95.85% from 96.26%. AL refining against two real photos only reaches 98.12/97.62/95.93%. The excess front roof and missing rear roof are partly inconsistent. AM adds the third source silhouette as a soft constraint. From this point the profile is also fit data.

AM 97.95/97.71/96.63%, AN 97.92/97.75/96.79%. Select AN for the next trial because all cameras improved relative to AJ and it has the best worst-view result. This is still a fit trial. The orbit renders supply no new observations.

## E07d · Interior body lines in clay

The new full-frame clay passes clarify the planar arch bevel, rocker scallop, mirror turn strip and rounded grille end. Refine these on the original cage and apply the same AN controls. Keep the headlamp tray behind the reflector rim. Compare with the previous mesh before any finish changes.

AO 97.92/97.76/96.80%. The opposite front angle shows the termination slit still visible on the chin and a second ridge between the bonnet and arch. AP will share the corner between the chin and bumper, reduce the upper ridge and adjust the handle profile. The rear glass seal also needs a smooth corner.

AP fixed-camera geometry scored 97.92/97.76/96.80%. Freeze the mesh for a separate surface experiment. All percentages refer to silhouettes, not accuracy of every panel.

## E07e · Independent surface layer

Apply generated repeatable tyre tread and sidewall maps, subtle clearcoat roughness and adjustable colour to a copy of AP. Keep the original geometry buffers, position, normal and index accessors byte-identical. Verify UV transfer through the moving rig and compare a material render against the same camera in clay. No reference photograph as a surface texture.

AS splits tread from the liners and filter. The 83 moving batches retain UVs through panel clipping. Rig checks passed with all four wheels, reversible paint, opening panels, braking, left and right turns, reverse and stop. At 850 px AP → AS mean absolute RGB changed 27.144 → 27.175 front and 27.596 → 27.576 rear. Little effect. AU lowered the front arch crown 20 mm and lifted the rear 23 mm with a smoother shoulder. Front arch error improved marginally (22.15 → 22.01), rear worsened (22.78 → 24.51). Discard AU. Keep AP geometry and optional AS finish.

## E08 · Recover a surface from depth and normals

Request individual full-frame depth and camera-space normal maps of the same 900 × 602 public front photo. Compare geometric normals from the AP raster against the generated directions. Back-project and triangulate the visible surface three ways, then render in Blender from an elevated side view. [Measurements, limitations and reproduction](results.md#e08--depth-and-normal-integration). Keep the recovered surfaces diagnostic only.

## E09 · Four additional vehicles

Compared single-view and paired fits on Fabia II, Kodiaq Scout, Sprinter and T5 Multivan. Front-only corrections harmed three rear views. Rebuilt fascia and tyre sections, then corrected bumper returns where the excess mask identified paint below the traced outline. Independent visual review found the low windshield bases and short lamp housings. Added local glass and lamp checks, adjusted the sections, then applied separate materials and tested the standard scene rig. Keep these vehicles opt-in pending better roof, tailgate and lamp geometry. [Trial details](comparisons/E09/README.md).

## E10 · Correct the wrap of the lamps and constrain the body dimensions

Straight rear inspections caught a failure hidden by the silhouette scores. The Fabia lamps were mostly on the side, and a flexible plate had stretched from 52 to 91 cm. Refit the rear cameras with corner and plate estimates, lofted the lamps over diagonal depth sections, rebuilt the side panels and limited the cabin deformation. Rigid plates attach after the fit. Compare the geometry in unchanged cameras before inspecting the optional pose correction. [Results and next fixes](comparisons/E10/README.md).

## E11 · Local grille measurements and four wheel designs

Followed the E10 review with a sloped upper Sprinter cab, wheels specific to the four front references, Kodiaq rails, revised air intakes and independent grille masks. Held the E10 registered cameras fixed. The wheel faces and T5 grille improve visually. The older Kodiaq camera still exposes an error along the roof and the Fabia central grille is displaced. [Comparisons](comparisons/E11/README.md).

## E12 · Paired body and camera fit

Crossed both generations of cameras and bodies to isolate registration effects. Grilles improved with either camera set. The Kodiaq holdout worsened and the Fabia front still needs work. [Results and inspection renders](comparisons/E12/README.md).

## E13 · Local lamp and grille controls

Corrected the Kodiaq plate mark for the second stage, restrained its cabin deformation and rebuilt the four reflector designs. The third Kodiaq silhouette partially recovered. Fixed cameras show a grille gain but no overall lamp gain. Added local RGB checks to distinguish coverage from internal appearance. [Images and measurements](comparisons/E13/README.md).

## E14 · Lower bumpers and inlet geometry

Kept E13 cameras fixed and built separate intake inserts against the final body pressing. All four front views improved in mean RGB error. The Sprinter's intake region got worse and average silhouette overlap slipped 0.06 points. [Measurements and inspection views](comparisons/E14/README.md).

## E15 · Wheel wells and steering clearance

Split the body at the arch tangents and added rolled returns, splash shields and recessed wheel faces. A triangle sweep across the front steering range found at least 20 mm radial clearance at the sampled positions. Local colour error improved slightly overall, with remaining offsets at the Fabia and Sprinter hubs. [Measurements and steering renders](comparisons/E15/README.md).

## E16 · Tyre sections and wheel fitment

Corrected hub depths and tyre widths across four vehicles. Mean hub error fell from 5.56 to 4.21 px. Arch colour error rose slightly and the Kodiaq has little spare clearance at full lock. [Comparisons and sources](comparisons/E16/README.md).

## E17 · Kodiaq hatch and stationary bumper

Fixed the hidden rear badge, split the bumper from the moving hatch and added reflectors and guard geometry. Discarded a cabin and nose change that failed the oblique photos. [Studio checks and measured tradeoffs](comparisons/E17/README.md).

## E18 · Rear access

Separated the remaining bumpers and split the Sprinter cargo doors around independent vertical hinges. [Open and parked comparisons](comparisons/E18/README.md).

## E19 · Cargo panels and door rails

Pressed the Sprinter cargo panels and fitted rigid van guide rails after deformation. Two-camera T5 endpoint error on the export fell from 13.00 to 2.91 px across the two straight-rail trials. [Results and remaining mismatches](comparisons/E19/README.md).

## E20–21 · Fabia II rear reconstruction and van door cuts

An independent clay review exposed a broken bumper corner, projecting plate block, floating lamps and a gap at the rear pillar. Rebuilt the rear in final vehicle coordinates. Compared the export with E19 from the same camera and checked the moving hatch separately. [Review and remaining issues](comparisons/E21/README.md).

## E22 · Door geometry and side glazing

Replaced flat panes on four vehicles. Recut the Fabia rear doors at the wheel arch, fitted door-mounted mirrors and corrected the van side panels. [Photo regions, clay and paint comparison](comparisons/E22/README.md).

## E23 · Moulded bumpers and hatch panels

Rebuilt the Sprinter front and T5 rear, fitted the Kodiaq plate recess and wraparound bumper, and added Fabia post returns and reflector flutes. [Review, experimental failures and fixed-camera comparisons](comparisons/E23/README.md).
