# Living streets · Ulice v pohybe

The fleet illustrates fictional traffic studies. No source in this collection establishes local operation in Zborov, Košice or Prešov. The 22 vehicle summaries and 36 additional file references describe families, variants and construction details. The [original eight](../transport/README.md) retain their earlier comparisons. Source images stay outside the distribution. The file records link to authorship and rights information. Dates remain open where the capture date was not established.

## What changed

- Use the standard Octavia III estate, Fabia II hatch and Golf VI dimensions. Distinguish Duster II passenger and pickup lengths, regular Kodiaq and GT, and short and long Transporter bases. The choices do not establish exact trim.
- Use the 12M Crossway front overhang of 2,605 mm and first step of 344 mm. The Praga bed vehicle is 6,780 mm long. The 8,550 mm Tatra family envelope does not resolve the exact flatbed configuration.
- The 1910 touring body uses an upright radiator, outboard wings and separate running boards. Its references span more than one year. A sporting cart, an American covered wagon and a logging sledge support limited comparisons. They do not establish Slovak chassis construction.
- Finishes are illustrative. Timber grain, iron wear, tyre shoulders, road film, bright trim and canvas have different surface treatments. A restored finish is insufficient to establish the original colour.

## Inspection method and limits

Revision 8171c1a. Run `node tools/export-vehicles.mjs /tmp/vehicles` for the stationary GLBs. Each eight-view sheet contains opposing obliques, left and right profiles, front, rear, top and a low oblique. Blender 4.3.2 Cycles used the exported materials, a level neutral plane and Poly Haven Urban Street 02 lighting. Street views were framed from at least 6 m for the new fleet. Inspection frames are 416 × 269 pixels, four or five samples, without denoising. Noise and scale limit assessment of thin trim, gaps, tyre clearance and reflections. The 640 × 320 overhead sprites are separate transparent orthographic renders.

An independent Codex reviewer saw unmarked outputs first, then compared the public material. The reviewer knew earlier versions. The first assessment at 995d82c prompted changes to the chassis, carriage supports, lamps, tourer and market wagon. The follow-up used b6490e7 and the final revisions. Unchanged views were retained after comparing geometry, material definitions and image payloads. The final van check also removes the duplicate registration panels. The individual notes record provisional exterior judgments. There are no calibrated, withheld multi-view matches for the new fleet. Variant conflicts and unobserved surfaces remain open.

Run `node --test tests/vehicles.test.js tests/vehicle-motion.test.js tests/living-streets.test.js` to verify the original envelopes, new wheel contacts and axle stations, articulation and traffic. These are implementation checks. The traffic simulation checks oriented envelopes every 50 ms. It cannot establish full steering or door clearance at mesh level. A comprehensive review also needs footage of the moving equipment under alternate lighting and direct checks of the exact body versions.

## Wheel clearance

The follow-up corrected contact with floors, sills, brackets, steps and cargo beds. On the bicycle the stays now meet the sides of the crank and seat tube. The wagons use narrower beds and room for the front axle to turn. The final inspection also prompted braced tractor steps, exposed lorry lamps and revised log restraints. Illustration and measurement are separate here. In particular, the clearance changes do not establish original construction dimensions.

Run `node tools/check-vehicle-clearance.mjs` to repeat the fixed-body triangle intersection check. At 8171c1a all 30 rigs passed at 0, 15, 17.5, 20, 58, 62.5 and 66 seconds of their scaled motion course. It samples the outer 28% of the tagged tyre radius or the outer 4% on untagged wheels, within half a radius of the wheel plane. The test excludes hub joints, moving panels, untested wheel angles and geometry outside those bands. A passed test does not establish continuous clearance.

## Three Blender benchmarks

At 2697edb the Lab evaluates the exported coachwork with the same rig, finishes and camera controls as the rest of the fleet. Regenerate the panels from the root with Blender 4.3.2 and inspect the editable subdivision cages with the following commands.

```sh
blender -b -t 4 --python-exit-code 1 -P tools/vehicle-panels.py -- /tmp/coachwork.blend
node tools/export-vehicles.mjs /tmp/moving --benchmarks
node tools/check-vehicle-clearance.mjs carriage ro octavia
node --test tests/vehicles.test.js tests/vehicle-motion.test.js tests/living-streets.test.js
```

The Blender file contains the editable panel cages. The full models combine them with the procedural parts. The exporter writes three complete animated GLBs at 30 Hz with a 72 second course. The motion tracks cover transforms. Light switching and paint selection remain interactive in the Lab. The hood of the carriage is fixed in the deployed position.

For each benchmark the returning independent Codex reviewer saw eight unmarked 600 × 388 Cycles renders before comparing them to the reference images. Review sheets downsample each view to 500 pixels across. The first inspection used 63980be. The next used 57022fd and frames 510 and 1220 of each Blender motion import. The Octavia body was checked separately at 2697edb and again with new light housings and a recessed tailgate at 8457ff5. The parked comparisons used Urban Street 02 at nine samples. Additional obliques use Asphalt 02 at 40 samples. Both are CC0 assets from Poly Haven, [Urban Street 02](https://polyhaven.com/a/urban_street_02) and [Asphalt 02](https://polyhaven.com/a/asphalt_02). The animated scenes use a plain ground plane and a sun. The reviewer knew earlier versions. Static frames and analytical rig checks do not establish photorealistic motion.

### Reference limits

The Victoria example in the Palace of Cortés is useful for proportions. Its apparent wheel diameter to wheelbase ratios are roughly 0.38 and 0.47. The revised carriage uses 0.86 / 2.31 and 1.10 / 2.31. The chosen 2.31 m remains an estimate. The image has perspective, it documents another country and it informed the build. The 1903 plate and the Atget photograph support the arrangement of the raised driver and low entry. No comparison establishes local ownership.

The 706 RO uses the Bratislava urban door arrangement. The 1314 and 3089 interurban rear views constrain corner curvature but do not establish a roof rack or ladder for this variant. The Octavia is a pre-facelift estate. Use the 2016 SE L estate for the rear and the 2015 saloon only for shared front details. The RS bumpers do not establish the standard trim. No independent camera registration or factory body sections have been demonstrated for these comparisons.

### Octavia camera and articulation checks

Run `python tools/fit-octavia.py > pose.json` with NumPy and SciPy for the approximate camera used at dc5c991. Render the static model at 1040 × 508 with a 36 mm horizontal sensor, focal length 36 × focal / 1300 and shifts (650 − cx) / 1300 and (cy − 317.5) / 1300. Camera coordinates are in the script. The previous model supplied estimated depths. At the original comparison width of 1300 pixels the projected hub residuals are (+3, −7) and (0, +2) pixels. The plate corners and badge have vertical residuals of +25, +14 and +24 pixels. The unknown crop, assumed wheel rim and differences in model shape limit this fit.

The B and C pillars, fixed quarter light, shut lines and liftgate were compared with LS-PH-OCTAVIA-2 using the same camera before and after editing. The Ambition photo LS-OCTAVIA-AMBITION then informed the rear lens guides and fuel flap. Both images informed construction. Neither serves as an independent acceptance test. The 2015 saloon informed the paired front reflectors only.

Run `node tools/check-vehicle-clearance.mjs --doors octavia` for 21 opening fractions at three course poses. This checks front and rear door meshes against the tyre bands. It does not test the hinges against the pillars, swept volumes between samples or a real car's maximum angles.

### Victoria profile and motion

The 28792be Blender cages use a 1040-pixel-wide inspection of LS-VICTORIA-1. The near hubs are about 580 pixels apart, near x = 260 and 840. At the **assumed** 2.31 m wheelbase, 250 pixels represent roughly one metre along this plane. The hood reaches forward to about x = 515 and the curved step sits around x = 560. These informed the longer canopy, upright footboard and dropped step. The spoke count, cross sections of the laminated springs and leather folds remain interpretations. The museum example has no fitted shafts.

After shaping the body, the Prague exhibition plate and Vratsa museum view provided checks against other examples. The caption to figure 3 identifies a half-covered carriage from Václav Řehoř & Co. The Dutch and English classifications differ. On a 1200-pixel-wide copy the two wheels are about 130 and 160 pixels across against roughly 325 pixels between hubs. Ratios of 0.40 and 0.49 are near the model's 0.37 and 0.48. Perspective and the different coachbuilder preclude a dimensional conclusion. The plate shows a different step bracket. The photograph from Vratsa shows the deep entrance and raised box, with the rear wheel obscured. Fortepan 22953 shows the shafts ascending toward the harness on a later vehicle. The thumbnail was available during construction. The enlarged detail was examined after freezing 28792be. None of these sources establishes a specific Zborov specimen.

Run `node tools/check-vehicle-clearance.mjs --clip carriage` for all 2161 timeline samples, including both endpoints. At 28792be the outer bands cleared the fixed body through the sampled turns from −30.96° to +30.96°. The test does not check intermediate poses, pole and harness interference, the inside of each spoke or spring travel. The steering rig moves the complete front bolster. The hood is fixed up.

### Vehicle viewer lighting

Revision 623e2e8 uses [Poly Haven Urban Street 02](https://polyhaven.com/a/urban_street_02), CC0, for reflections in the WebGL garage and motion views. Blender 4.3.2 scaled the [2K Radiance original](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/urban_street_02_2k.hdr) to 1024 × 512 with Image.scale and saved it as Radiance HDR without tone mapping. Source SHA-256 `cc3a48a0e2819786a133ccee33a81dfcf9692f6a7dbc3abeaebea43077892838`. The garage adds soft contact shading using each wheel's pivot and the body envelope. These are rendering aids. The reflected street does not establish historical surroundings. The CPU fallback and the separate town scenes do not load this environment.

### Follow-up comparisons

The reviewer revisited the carriage at 3e03f6b. This revision uses the upward shaft line in Fortepan 22953 as a guide, with the existing turntable, tapered spokes, a flat timber rim and iron band. This supersedes the level shafts in 28792be. The same clip check passed again. The independent photo check of the Octavia used the 2014 TDI side view after dc5c991. On the 920-pixel inspection image the near hubs are about 390 pixels apart and the glass band above the rear door handle about 56 pixels high. The 600-pixel side render spans about 286 and 33 pixels respectively. The ratios are about 0.14 and 0.12. This is a diagnostic of a shallow opening, with uncorrected perspective and no claim of a factory dimension.

### Standard front-drive Combi

LS-OCTAVIA-MY17 gives the change in length in the exterior section and rear track in the chassis section. For the earlier standard 1.4 TSI estate use 4667 − 8 = 4659 mm and 1540 − 20 = 1520 mm respectively. The other rear axle group was 1512 mm. The working model measures 4658 mm over the assembled geometry including plates, with rear hub centres 1520 mm apart. These two checks do not constrain the curvature of the roof or identify the wheel option. The mirror caps, alloy blades, glass openings and panel folds remain visual approximations.

Run `python tools/fit-octavia.py --side` to estimate the LS-OCTAVIA-2014 camera from the two hubs and eight tyre extremities at 920 × 518. A 28 mm equivalent focal length gives a prior of 716 pixels. Both hubs fit within one pixel, with up to 2.8 pixels of error per coordinate on the tyre edges. These are training residuals. The roof and glass are excluded from the fit, but the photograph now informs the geometry. The rear three-quarter fit without flags uses different landmarks and a different specimen. Neither comparison is independent validation.

### Victoria hood study

LS-VICTORIA-1 shows tension across three bows, bunching immediately above the lower side seam, a stitched flap at the forward corner and a sweeping plated stay. The subdivided side panels now carry diagonal and transverse gathers, the crown rises at the middle bow, and raised welts trace the edges. The hinge wear and leather tones use the restored or stored carriage as a guide. No tear or hole is copied. The opposite side is inferred and the deployed hood is fixed.

Run `node tools/check-vehicle-clearance.mjs --doors ro octavia` for the door sweep. It requires all eight RO folding leaves and both Octavia door groups, then tests wheel contact with the moving panels at 21 opening fractions and three steering poses per vehicle. Both vehicles cleared 63 sampled configurations. It does not test passenger clearance or collisions between door leaves.

### Octavia openings and cabin

With all four doors, hatch and bonnet open, 4b03d4a exposed a missing fixed centre post, thin door skins and a void under the raised cargo floor. The replacement uses fixed posts, sills, a loading lip and a lower luggage well. Side cards and armrests move with their leaves. LS-OCTAVIA-CAB guides the left-hand dashboard, centre stack, three dials and console layout. Door trim, the cargo floor and engine bay remain inferred. Test rays in `tests/vehicle-motion.test.js` check the post and sill on each side, the lower rear closure and unobstructed samples through the doorways and hatch. They do not establish clearance for a person.

Run `node tools/export-vehicles.mjs /tmp/access --access` to export two static GLBs with the articulated panels fully open. Inspect the two RO entrance pairs at each doorway and the Octavia's doors, bonnet and tailgate. The open models use the same hinges as the Lab. Use a separate output folder from the motion clips or closed exports because the filenames match.

### Repeatable landmark-style camera matches

Run the fit once per photograph and retain the JSON unchanged for each model revision. The input GLBs must be stationary, in Lab metres, without recentring. Each solver needs NumPy and SciPy. Blender 4.3 reads the fitted intrinsic and extrinsic parameters. For example, from the repository root with a directory of static models:

```sh
python tools/fit-ro.py > /tmp/ro.json
python tools/fit-victoria.py > /tmp/victoria.json
python tools/fit-octavia.py --side > /tmp/side.json
python tools/fit-octavia.py > /tmp/rear.json
blender -b --python-exit-code 1 -P tools/render-vehicle-match.py -- models/ro.glb /tmp/ro.json /tmp/ro.png --frame ro
```

Use frame names `victoria`, `side` and `rear` with the corresponding pose files and carriage or Octavia GLB. The default light uses the Lab HDR and a neutral floor. The working comparisons used the higher-resolution Urban Street 02 and Asphalt 02 colour texture via `--light` and `--asphalt`. With those files, 12 samples and the saved pose the bus render reproduced pixel for pixel. See the [RO residuals and limitations](../transport/README.md#fixed-camera-comparison-for-the-706-ro).

For LS-VICTORIA-1 use 968 × 648, one quarter of the museum photograph. The 33 mm equivalent focal length supplies a prior of about 887 pixels. The near rims alone admit a misleading low viewpoint, so the solver also uses the right and bottom limits of the far front wheel. The near rims fit within 3.3 pixels per coordinate. The deployed hood peak at f144195 appears near row 54 against 33 in the photograph. The leading footboard sits farther back. The museum display supports the front wheel and omits the projecting shafts. Do not stretch the body to force agreement with a different carriage.

Use the same crop and pose to compare versions. Check landmarks excluded from the fit, and examine a different angle before attributing residuals to the mesh. A photograph used during construction remains eligible for direct comparison but loses its independence. Reserve another photograph for review.

The [Octavia](../../../assets/object/vehicle/octavia/cameras.json), [Victoria](../../../assets/object/vehicle/carriage/cameras.json) and [706 RO](../../../assets/object/vehicle/ro/cameras.json) registrations preserve these solutions in the [shared asset frame](../../../.agents/skills/world-building/discovery.md#shared-tools). The wheel fits constrain only the marked coordinates. The Lab and Blender can use the same pose. For example, run `node tools/photo-match.mjs object.vehicle.octavia side` for pixel errors or use `assets/object/vehicle/octavia/cameras.json` and `--camera side` in the Blender command in place of the legacy pose file and frame flag.

### Victoria profile sensitivity

Run `python tools/fit-victoria.py --sensitivity` to repeat the fit with the two far-wheel limits independently shifted by −6, 0 or +6 pixels and assumed surface depths shifted by −45, 0 or +45 mm. The nominal camera on stdout stays unchanged. At the assumed 2.31 m wheelbase the upper footboard corner projects to 1.54–1.59 m forward of the origin and 1.51–1.54 m above ground. The lower corner gives 1.49–1.54 m and 1.06–1.08 m. The near hood peak gives 2.28–2.33 m above ground, the aft bow 2.20–2.24 m. The centre rises another 29 mm before adding leather thickness.

These ranges describe sensitivity to those choices alone. The revised footboard, bows and working height use this photograph, so agreement on these points measures construction fit. LS-VICTORIA-GYUMRI permits an independent comparison of layout only.

### Independent front views of the Octavia

LS-OCTAVIA-ERBEN-A and B show the same estate from two heights. They were withheld from construction through 5c76f7c. Downsample each full frame to 1024 × 768, then crop 778 × 432 starting at (130, 158). Run `python tools/check-octavia-front.py a > upper.json` or replace `a` with `b`. Use the resulting pose with `render-vehicle-match.py` and `--frame front`. The 69 mm equivalent EXIF prior uses the full image diagonal. Each fit uses two hub centres and eight alloy rim limits. The physical rim radius is unknown and fitted independently in each shot. Neither body outlines nor the headlamps enter the objective.

The default fits give outer radii of 238 and 237 mm. Each hub coordinate differs by less than one pixel and the largest rim residual is 3 pixels. Adding `--contact` constrains the vertical tyre contact rows and changes the estimated yaw by 0.3° and 1.7° respectively. The low view shows the rendered nose ending around column 763 against 730, with a shallower lower bumper. The higher view clips the rendered nose even though the photograph leaves a small margin. Wheel offsets, tyre radius, pavement grade, camera aim and trim are uncertain. A hub fit alone cannot assign the full discrepancy to the front overhang. Keep the published wheelbase and length.

Erben C shows the rear of the same car. Rejha 01 and 02 provide a different location and car. These are independent of construction, with two photographic sets rather than five independent vehicles. Reclassify any image used for future modelling as support.

The Lab names these cameras `front-high` and `front-low`. Add `--camera` to the fit command for common asset coordinates. The original crop in this coordinate system is (260, 316, 1556, 864). The two Erben photographs now use the compare role for display. The geometry predates these comparisons.

At d8c10ab the front cameras acquired checks at the badge, front plate and near lower lamp. These points are independent of the wheel fit. They are approximate centres on the frozen mesh and include differences between trims. The mean checks are 27.4 and 25.6 pixels against mean fitting errors of 0.83 and 0.72 pixels. The lower lamp accounts for the largest mismatch in each case. Update the model points if the mesh changes. Preserve the image points and the distinction between controls and checks.

### Octavia bumper construction and independent left view

The next Blender cage follows the rolled lip below the plate and the outer returns beneath the lamps. The near fog lamp now has a circular reflector in a swept aperture. The parked blades follow the screen and turn about inclined axes. The blue-banded BJ 314 ZV plate is an illustrative local-format prop. It identifies no source car or owner.

Keep the Erben cameras and their original image picks fixed. The badge, plate and near lower lamp moved with the mesh. Against Erben A the mean error for those three features went from 27.42 to 11.77 pixels, against B from 25.56 to 12.59. The lamp alone moved from 52.3 to 8.2 pixels horizontally in A and from 47.2 to 11.8 in B. These checks were excluded from fitting the cameras and informed construction. They show progress on the two working photographs. The design length and wheelbase remain 4.659 and 2.686 m.

Use LS-OCTAVIA-REJHA-01 to test the other side on a different car. This 23 May 2013 photograph was previously inspected as a thumbnail. Its wheel fit and measurements were made after the fascia was frozen. Resize the whole image to 1032 × 580. Run `python tools/check-octavia-front.py rejha --camera` to reproduce the local view, or use `tools/render-vehicle-match.py` with the Octavia camera register and `--camera front-left`. The 109 mm focal length on a Canon EOS 550D gives a prior of about 5044 pixels before any allowance for cropping. Ten wheel marks have a mean error of 0.70 px and a maximum of 2.11 px. Three separate nose checks average 18.24 px. The badge is 25.12 px from its target. The front lamp offset is smaller, about 12 px. Wheel inset, unknown crop and equipment vary. Subpixel wheel alignment alone cannot verify the body shape.

### Victoria paint and gathered cloth

In LS-VICTORIA-1, inspect the rear wheel at (2520,1355), 1080 × 970, and the lower seat at (1910,965), 1040 × 1070, in the original 3872 × 2592 frame. The rim has scattered light losses and long blue runs. A darker turned edge follows the folds of the mauve cloth. Both crops are construction evidence. The distribution of paint loss is procedural and deliberately milder than on the displayed example. The skirt folds, hem depth and colour are estimates. The photograph cannot establish wear on a working vehicle in Zborov.

### Octavia front perspective sensitivity at b4e9975f

Run `python tools/check-octavia-front.py a --sensitivity` and repeat for `b` and `rejha`. Compare the wheel fit with a diagnostic refit including the badge at a nominal 3 px uncertainty. Leave plate and near fog lamp out of both. Wheel RMS here uses individual coordinate residuals, counting both axes for a hub. The Lab separately reports mean point distance.

| View | Yaw change | Outer radius mm | Wheel RMS px | Plate px | Lamp px |
| --- | ---: | ---: | ---: | ---: | ---: |
| Erben A | −1.37° | 238 → 244 | 1.10 → 0.98 | 11.80 → 6.14 | 8.60 → 3.99 |
| Erben B | −2.05° | 237 → 242 | 1.11 → 1.09 | 11.41 → 2.52 | 11.87 → 7.43 |
| Rejha 01 | +2.06° | 229 → 236 | 0.90 → 1.19 | 17.80 → 5.18 | 11.78 → 5.24 |

Small yaw changes explain part of the apparent bumper extension while requiring larger fitted alloy radii. These radii are nuisance parameters. The diagnostic assumes the badge position is right and therefore cannot validate that position. All three checks have already been inspected. Retain the original cameras for scoring and the published overall length. A measured rim and an independently located body point would better constrain the perspective.

### Left rear check for the second Octavia

LS-OCTAVIA-REJHA-02 is the 23 May 2013 companion to Rejha 01. The earlier thumbnail supported a general inspection. No part of this fit informed construction through b4e9975f. This is one extra direction on a familiar car. Use the full 4905 × 2759 image at 1032 × 580, with no horizontal crop. Run `python tools/check-octavia-front.py rear-left --camera` for the pose. The 70 mm EXIF focal length and sensor width give a prior, with a margin for image cropping.

Ten wheel points average 0.91 px and reach 2.08 px. The 235 mm outer lip estimate differs from the mesh option. The badge, plate and left clear reversing lens centre average 23.18 px and reach 35.27 px. All three are approximate centre picks. Running `--sensitivity` instead introduces the rear badge as a control. The plate error drops from 20.05 to 8.14 px. The reversing lens still misses by 28.72 px, down from 35.27 px. Inspect the outer wrap against the pillar before altering the full rear overhang. The 70 mm and 109 mm views are separate registrations. Neither establishes the size of the wheel option.

### Rear lamp and hatch revision after 232ca6f7

Rejha 02 and the SE L rear now inform construction. Preserve the wheel-only camera and all image picks. The left reversing optic now has its own material, separate from the headlamps, and a surround that follows the turn of the rear wing. The registration uses the centre of the bounding box of that clear part, approximately (−2.2121, 0.8168, −0.7107) m in Lab space. The vehicle motion test checks that this point still lies at the mesh centre. The other two 3D centres remain unchanged.

Against Rejha 02 the clear optic error falls from 35.27 to 18.03 px. The three marks average 17.43 px, down from 23.18 px. The largest remaining miss is the plate at 20.05 px. The diagnostic fit including the badge gives a lens error of 12.23 px. These numbers measure agreement with a construction view. Do not count them as independent verification.

The rear glass rake, upper lamp edge, lower reflector, roof aerial, rail ends and rear wiper are visible. The prism pattern, heater spacing, inner liner and folded sheet thickness are estimates. A 41-position mesh test compares the moving hatch against the fixed rear light and reflector meshes from shut to open. It does not bound contact between samples or establish hinge construction.

## Milord wheel comparison

LS-MILORD-1898 is a side illustration from *Le Guide du Carrossier*. Read the caption at (142,902), 770 × 82 in the 1998 × 1110 scan. The 35 and 42½ inch wheels convert to 889 and 1079.5 mm. The Victoria uses 860 and 1100 mm, respectively 29 mm smaller and 20.5 mm larger. The rear to front ratio is therefore 1.279 against 1.214 in the print. The museum photograph gave a projected ratio of about 1.25 on the small inspection copy.

The Milord has a deep U-shaped entry, a stirrup below the body and a higher rear hub. The folded hood, colour specification and shaft fittings belong to that design. Keep the current dimensions pending measurements of a matching Victoria. This comparison does not establish the wheelbase, validate the raised hood or place this carriage in Zborov.

## Second museum carriage

LS-MEXICO-2024 shows another carriage, in Mexico City. The caption does not identify it as the same design as the Cuernavaca example. The model at 796c0b3e was frozen before fitting this additional view. No surface or wheel was changed for it.

Run `python tools/check-courtyard.py > /tmp/courtyard.json` and pass the pose file to `tools/render-vehicle-match.py` with `--camera courtyard`. The source is 4032 × 1908. The marks use the 1280 × 606 copy. Two posts and a rope cross the wheels. For the far front wheel only the right edge is clear, so its lower edge is approximate. A fit using near rims alone put the eye 0.58 m above ground, failing to reproduce the visible separation of the far wheels. Adding those two far marks gives 1.30 m. Both poses use a 26 mm equivalent focal length prior from EXIF.

The second fit still misses the inner edges of the near front and rear rims by 30 and 26 pixels. The body step is higher in the rendering, the shafts extend beyond the frame and the stay crosses the hood differently. The repeated broad shape of the low entry, high box and raised three-bow outline supports a family resemblance. The uncertain camera and different wheel spacing rule out transferring dimensions. This is a diagnostic alongside the original Lab profile, excluded from calibration of the Victoria.

## Victoria hood fittings

In LS-VICTORIA-1 inspect (470,12), 385 × 313 at 968 × 648. Three fixings on the stay and the forward and rear ends of the worn lower seam supply five blue marks. The measurements in cameras.json are at the stay centreline and seam endpoints. The lower fixing is partly obscured. The seam rose toward the back in the photograph. Its previous forward and rear ends projected to (624,247) and (780,244), against (631,229) and (776,214). The reshaped welt projects to (631,229) and (778,215). The old leather panel appeared nearly flat beneath it. The Blender side cages now gather above the hinge, with a separate apron below the seam, a flattened joint in the two-part stay and an exposed worn lip.

The five marks were excluded from the wheel fit. They average 1.9 px, with 6.4 px at the lower fixing. They were used for construction and therefore cannot establish independent accuracy. The wheel-only fit remains at 3.0 px mean error. The Mexico City comparison shows the earlier frozen geometry at 796c0b3e.

## Right rear of the estate

At 564cca00 Erben C becomes a construction comparison. The two front photographs show the same vehicle. Run `python tools/fit-octavia-rear-right.py` for the 768 × 576 camera at three eighths of the 2048 × 1536 original. A 37 mm equivalent lens supplies the focal prior. The near wheel centres, rim heights and two plate ends constrain the pose. Rim edges are estimated on an oblique view. The fit rolls 4.36° and places the principal point about 49 px right and 55 px above centre. The apparent rear width is sensitive to this solution and the assumption about the wheel face plane.

The eight controls give 4.61 px mean error, 7.91 px maximum. The badge at (262,269) and clear lamp at (418,309) stay out of the fit. Their errors are 2.29 and 8.18 px. This is the opposite side of the previously inspected Rejha 02 corner. Use both to check the break below the lamps, the diagonal folds beside the plate and the extent of the reflector.

The old stamped strip broke through the replacement bumper. In the right view, adjacent surface samples at (434,351) and (435,351) jumped between two shells. The lower section now continues around the corner with the reflector on its surface. The lamp opening follows the raked outer edge. Rejha 02 shows a dark red lower chamber, upper step and two tiers in the reversing optic. The guide and flute sections are inferred from appearance. Each side has a separate lens. The mesh test checks the two registered centres and the moving lid against both sets of optics in 41 positions.

### Apron return and stay

In LS-VICTORIA-1 the 352 × 372 detail starting at (2400,840) in the original shows the leading edge running away from the upper seam, then turning forward above the wheel guard. At quarter resolution the edge passes near (640,244), (645,255), (643,271) and (641,287). The earlier vertical boundary at x ≈ 632 missed the tightest bend by about 13 pixels. The trim mesh is checked within three pixels of these construction marks. The fold depth and hidden face remain estimates. None of these marks constrains the camera or counts as independent evidence.

The flat centre of the support is narrower than in the first reconstruction. The lower piece passes over the turned leather. Check it in the side view for any break between the centre pivot and the rear mounting.

The canopy formerly projected the near end of the front bow at about (485,83). In the museum photo the outer corner turns down near (510,60). The new bow turns earlier. Both Blender side cages follow the apron above the break, with matching displacement across each row to preserve the order of the front controls. The hood surface has a seeded grain finish. Its colour, texture and the width of the bow on the far side are estimates.

### Vienna carriages

For LS-VIENNA-1911 inspect the lower left of Ernst Graner’s depiction, roughly (158,650), 565 × 319 in the 1315 × 1053 image from the Kunsthistorisches Museum. The low step between the wheels, raised coach box and lamp beside the driver are compatible with the model. The Mylord has its hood folded, a pair of horses and a different front attachment. This picture gives no reliable scale.

LS-VIENNA-1852 shows the museum’s W 30 1 from the side and front quarter. There is a dark inner lining under the projecting hood and a shallow rounded lip. The side iron has a double sweep, the forecarriage carries lamps without a driver’s box and the rear supports a separate seat. The museum identifies mounted drivers and a court undercarriage. Keep those differences out of the 1910 example.

### Independent diesel flank

At 6484289d the geometry was frozen before inspecting LS-OCTAVIA-DIESEL-2014. Charles01 photographed a silver UK estate on 1 March 2014. The 2709 × 1935 source was resized to 960 × 686. The 14.303 mm EXIF focal length is for a compact camera. An approximate 87 mm equivalent gives a 2330 px prior. Cropping, wheel sizes and the partially obscured opposite tyre are uncertain.

Run `python tools/check-octavia-diesel.py` for the wheel registration and `--sensitivity` for nine rim and lens assumptions. The clearance to the road and the rim heights differ by at most 1.5 px at the two nearest wheels. The far contact misses by 6.5 px. In the nominal projection the badge, plate centre, right clear lamp and filler flap respectively miss by (−16,+16), (−18,+22), (−27,+8) and (−22,+4) pixels. Positive y points down. All four remain left of their marks across the nine fits. These are image residuals with estimated depths, unsuitable as direct body offsets.

The outer corner of the lower bumper is painted in the photograph, with the black insert tapering inboard. The same issue was visible in Erben C and Rejha 02. The different wheel design, registration plate, right-hand drive and equipment are outside this comparison. Preserve the frozen check when using the photograph for subsequent construction.

### Lower insert and clear lamp

After the frozen check, LS-OCTAVIA-DIESEL-2014 became a construction source. Inspect the same pose on both versions. At 360 mm above the road the centre of the bumper shows black trim. A longitudinal ray 700 mm to either side now hits painted metal. The shape of the tip is an estimate. The earlier horizontal split in the reversing chamber came from using bright metal below dull steel. Nineteen small vertical flutes over the same base take the place of that split. Their number, depth and cross-cut pitch are visual approximations. The check for hatch clearance includes both the optical base and the outer flutes.

Keep the original diesel pose for the comparison. Passing the lamp and bumper checks does not resolve the other projection discrepancies.

### Three-view fuel flap check

Run `python tools/check-octavia-diesel.py --essen` and add `--sensitivity` for the nine lens and wheel assumptions. LS-OCTAVIA-AMBITION, a previous construction source, is a 3371 × 1672 image from Essen. Use a 1000 × 496 copy. Both hub centres, four rim heights, two tyre contact heights and the far rear contact determine a second wheel-only camera. The 13 mm compact-camera lens suggests about 60 mm equivalent before any crop. The diesel fit still reproduces the original pose file.

| View | Photo flap centre | Model centre at 45cc694c | Horizontal error |
| --- | --- | --- | --- |
| Diesel, 960 px | 367,302 | 345,306 | −22 px |
| Essen, 1000 px | 523,199 | 506,208 | −17 px |
| SE L, 1300 px | 640,274 | 635,279 | −5 px |

The model centre is the midpoint of the seam bounds rounded to (−1.479,0.910,0.888) m in the Lab. Essen horizontal errors span −19 to −16 px. A 100 mm forward translation brings the diesel and Essen estimates within 3 px in x, but misses the SE L mark by 18 px. Compare the upper door seam and pillar before moving the fuel door alone. The photo marks, tyre dimensions and camera crops are estimates.

### Revised rear quarter

The estate now advances the rear door by 35 mm at the waist and 19 mm at the roof, leaving the cut by the wheel intact. The filler centre moves 50 mm forward and 14 mm up. The bounds of the fixed seal in the assembled mesh give (−1.429,0.924,0.887) m. Use the same camera fits. Add `--original-flap` to reproduce the previous marks.

| Photograph | Revised centre in pixels | Horizontal error | Vertical error |
| --- | --- | --- | --- |
| Diesel | 354.5,302.6 | −12.5 | +0.6 |
| Essen | 514.8,203.3 | −8.2 | +4.3 |
| SE L | 646.6,273.9 | +6.6 | −0.1 |

The first two horizontal errors decrease. The SE L error changes sign and grows by about 2 px in magnitude. All three now inform construction. Keep the conflicting positions visible when assessing a new photograph. The rear door and wheel remain clear through 63 equipment samples and 2161 driving samples with steering up to 29.51° in either direction.

### One estate in three views at 91d3ee34

Erben A, B and C show the same plate, body, roof rails and wheels. Use these together. In the seven fitted Lab cameras there are four groups, Erben A/B/C, Rejha 01/02, the UK SE L rear and the 2014 TDI profile. None is the RS or the liftback. Differences between these groups can affect wheels, ride height and trim. They cannot explain differences within the Erben set.

Run `node tools/check-octavia-envelope.mjs` for the registered views. For the alternate front fits run `python tools/check-octavia-front.py a --contact --camera > /tmp/a.json` and repeat for b. Supply both paths in order to the envelope tool. The camera checks below use the outermost projected mesh vertex within 2.5 pixels of a row. They sample the contour outside the calibration marks. The photo columns are visual picks with about 2 px uncertainty. Positions beyond the crop are intentional.

| Erben view | Row | Photo x | Locked model x | Model x with tyre contact |
| --- | --- | --- | --- | --- |
| A, front-high | 290 | 765 | 792.8 | 788.7 |
| B, front-low | 210 | 728 | 751.4 | 735.9 |
| C, rear-right | 280 | 161 | 127.4 | — |

The lower front view changes by 15.5 pixels under the alternate calibration. The high front view still extends 23.7 pixels too far. Both front extrema are steel parts at the outboard bumper. The far rear lamp guide projects 33.6 pixels outside the photographed return. The rear calibration also uses the plate and estimates 4.36° roll. Its camera remains uncertain. Do not shorten the body by back-projecting these pixel errors. Check the bumper return and the rake of the far pillar against multiple views. These images now guide construction.

### Full-body review

[Vehicle shape groups](vehicle-shapes.md) records the current selection for all 30 models. Generate the masks in that document, then run `node tools/vehicle-shape-report.mjs /tmp/shapes.html /tmp/shapes`. The orthographic views include all visible attachments. The camera masks have twice the linear resolution of the Lab frames. Cyan glass boundaries show model glazing even when a reflection hides the opening. The boarding view uses the open-door pose.

The next Octavia mesh retains the original camera poses. The three sampled front edges now lie 6.4, 7.4 and 10.4 pixels outside the upper, lower and left photographs, down from 27.8, 23.4 and 34.0. The left check is at row 410, x ≈ 31 on Rejha 01. Adding tyre contact to the two Erben front fits changes the signed differences to +2.5 and −6.9 px. The front fog reflector centre moves with the bumper. Check it at (2.07794, 0.37156, ±0.650) m on the steel reflector. The rear lamp discrepancy remains. The bonnet, roof and side apertures are not established by the bumper checks.

Montélimar 01 and 02 show a white demonstration estate from opposite sides in the same display. Their LT30p timestamps are 12:23:33 and 12:23:50 on 15 June 2013. A display post obscures part of 01. Keep this pair separate from the silver Erben car. The shared shell is relevant, the wheel option and lighting package are uncertain.

For clean comparisons use `--samples 48 --oidn /path/to/oidnDenoise` with `tools/render-vehicle-match.py` in Blender 4.3.2. The compositor writes floating-point linear colour, denoising normal and albedo passes to a temporary directory. Open Image Denoise 2.3.3 filters the colour before the scene view transform. Use the geometric masks for contour checks to avoid measuring filtered pixels.
