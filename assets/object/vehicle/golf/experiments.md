# Golf VI experiment log

The goal is a reusable mesh that looks right from several angles. The [review](review.md) records the fitted cameras and full-resolution results. This log also keeps the unsuccessful trials so we can avoid repeating them.

## How to read the numbers

- Lower mean absolute RGB error is better. One unit is one channel level out of 255. Compare the same car pixels at the same camera pose. Score the silhouette separately so dropping difficult pixels cannot count as colour progress.
- The cleaned front cutout includes edited reflections and supplies the near lamp texture. It measures agreement with that target. The original front, rear and profile show how the work transfers.
- Screen trials at low resolution. Confirm changes in independent Cycles renders at photo resolution and inspect the error maps. Keep preview, proxy and native scores separate.
- Record the starting revision, what changed, the result, visual side effects and the decision for each experiment.

## 2167ee40 → 43921fea · Panel fit and optical surfaces

| Trial | Observation | Decision |
| --- | --- | --- |
| Fit a symmetric 21 × 13 × 6 displacement field using depth, outline and luminance | On the cleaned front the first selected native fit improved 20.509 → 18.535, but far-corner error rose 44.05 → 48.43. The rear glass developed a kink. | Retain the overall shape, smooth the rear quarter and score the lamps individually. |
| Raise the grille and change the sweep | In a transparent preview the far corner improved 47.74 → 30.80 but the near lamp worsened 18.86 → 22.31. | Reject the broad change. Keep a smaller correction around the junction. |
| Group residuals by the nearest visible material | Both views showed excess brightness in the side glass. In the rear preview its error fell 29.29 → 21.99 after darkening the glass. | Keep. Reflections and objects behind glass also contribute to these errors. |
| Narrow rear glass and add painted surround | Preview glass error fell 32.27 → 22.85, but the lower corner still bent. Smoothing the grid straightened the edge at a cost of about three error units in this region. | Prefer the straighter edge. |
| Exposed headlamp ribs | The ribs looked striped at grazing angles. Removing them improved near-lamp error 21.00 → 20.61 but worsened the far corner 39.32 → 42.47 at full resolution. | Remove the stripes. The far housing remains too broad and bright. |
| Correct tail lens end rails | Eight tiny reversed triangles disappeared. | Keep. Check adjacent face normals in the coachwork tests. |
| Fit all RGB channels with bilinear derivatives | Numerical gradient tests passed and a trial converged through three blur scales. No fresh mesh comparison established a gain. | Solver available for further experiments. The committed grid still comes from the luminance fit and local smoothing. |

The combined commit reduced cleaned front RGB error from 20.509 to 18.248 and outline misses from 75,097 to 47,755. Original-photo errors fell to 26.95 front, 25.34 rear and 39.67 profile. The profile improved only 0.53. These combined gains include changes to lighting and materials.

## 43921fea · Profile lighting

The Rome photograph shows another car, with dark paint and split alloys. I kept the camera, paint, geometry and silhouette fixed. The aim was to isolate what the environment could explain before changing the body again.

### Separate light contributions

I rendered linear EXRs of the sky, facade and street separately in Blender 4.3.2, with street rotations every 30 degrees. I reconstructed mixtures with a sampled AgX transfer function, fitted exposure and source strengths on a subset of alternating 26-pixel blocks and ranked them on the other blocks. These blocks share the same photograph, so this checks spatial consistency only. The 516 × 258 proxy excluded a two-pixel boundary and used three samples. It predicted 37.17 for the unrotated light mixture and 35.20 for the 150° mix. The single full-light control scored 36.86 on the entire interior. Do not compare these scores directly with the denoised previews below.

### Verify with fresh renders

Four samples per pixel, guided denoising, 860 × 431, 117,356 common pixels. Regions use the nearest triangle in a separate depth pass. Glass therefore includes reflected and transmitted light. The split alloy column catches changes to the wheels when aiming a light at the doors.

| Trial | Whole car | Paint | Side glass | Split alloy | Decision |
| --- | ---: | ---: | ---: | ---: | --- |
| Original, exposure 0.65 | 37.35 | 32.48 | 57.89 | 53.72 | Control |
| Rotate 180°, exposure 0.67 | 36.28 | 30.62 | 58.10 | 54.44 | Improves the body alone |
| Rotate 150°, exposure 1.15, wall ×0.52, sky ×0.70 | 35.95 | 30.13 | 57.88 | 55.33 | Small gain |
| Rotate 150°, exposure 1.765, wall ×0.225, sky ×0.342 | 35.58 | 29.70 | 58.88 | 53.98 | Best simple mixture |
| Same mixture, clearer door glass | 37.65 | 29.74 | 72.44 | 53.98 | Reject. The wall shows through too strongly. |
| Bright low strip at 1.57 m | 36.14 | 29.58 | 58.91 | 60.04 | Reject. Upper door error falls from 46.48 to 38.24 but lower door error rises from 11.29 to 18.17. |
| High strip at 2.45 m | 35.77 | 26.98 | 63.12 | 59.91 | Reject. Better paint, worse glass and wheels. |
| Low strip and clearer glass | 38.06 | 29.62 | 71.51 | 60.04 | Reject. Combines the weaknesses of both. |
| Two-tone facade and narrow strip | 33.96 | 27.12 | 57.62 | 55.44 | Promising. Recreates the horizontal shoulder highlight. |
| Same with a dark flag opposite the car | 34.51 | 28.38 | 57.83 | 53.63 | Better wheels, worse paint. |
| Flag and clearer glass | 37.02 | 28.44 | 74.26 | 53.62 | Reject. |
| Two-tone facade and clearer glass | 36.13 | 27.17 | 71.91 | 55.44 | Reject. The cabin needs work before increasing transparency. |
| Cool facade, strip at 1.70 m | 33.87 | 27.01 | 57.18 | 55.53 | Similar overall. Best side glass. |
| Cool facade, bright strip at 1.85 m | 34.02 | 26.95 | 57.68 | 56.19 | Reject. Further brightness hurts the wheels. |
| Cool facade, strip at 1.80 m | 33.79 | 26.80 | 57.31 | 55.65 | Select for the native check. |

The new backdrop adds a dark 1.35 m lower storey behind the car. A 64 cm high strip facing the side reflects along the shoulder. The selected setup has a street rotation of 150°, exposure 1.765, wall strength 0.7425, sky strength 2.223 and strip strength 1.7. This is a lighting calibration for one registered Cycles photograph. It changes no vehicle material, geometry or driving-scene light. The interactive WebGL preview uses the rotated panorama but does not simulate these Cycles reflection cards.

The difference between the two best previews is 0.08. That is too small to establish a unique optimum with four samples. The useful finding is the consistent gain across several heights, combined with the visual reduction of the flat grey strip beneath the windows.

### Full-resolution decision

Keep the two-tone facade with the cool 1.80 m strip. On the same 2,614,346 pixels at 4058 × 2034, three-sample Cycles error dropped **39.67 → 36.35** (8.4%). The outline image was byte-identical. The number of pixels above 80 fell from 436,691 to 337,413. The 90th percentile fell from 102 to 87.

On the rounded maps, 1,198,154 pixels improved by an average 16.81 and 1,304,300 regressed by an average 8.79. The gains were larger but less widespread. The front wheel crop rose from 33.61 to 34.01 and the rear wheel from 36.15 to 37.57. The front and rear cameras were untouched.

The error image still shows the rear side window boundary, B-pillar, handle recesses and wheel spokes. The next geometry trial should compare their projected edges before adjusting more lighting. The upper door highlight improved, but the windows are still cloudy and the lower doors lack the photograph's reflected texture.

### Reproduce the selected comparison

From the repository root, set `PHOTO` to the original LS-GOLF-ROME JPEG and `OIDN` to the oidnDenoise executable.

```sh
d=$(mktemp -d)
cameras=assets/object/vehicle/golf/cameras.json
node tools/export-vehicles.mjs "$d" --photo LS-GOLF-ROME
node tools/vehicle-pixels.mjs "$d/masks" golf "$cameras"
blender -b -t 4 --python-exit-code 1 -P tools/render-vehicle-match.py -- \
  "$d/golf.glb" "$cameras" "$d/profile.png" --camera profile \
  --native --samples 3 --paint 404043 --oidn "$OIDN"
node tools/vehicle-difference.mjs golf "$d/masks" "$d" "$d/report" profile="$PHOTO"
```

The previous profile maps remain in revision `43921fea`. With the previous maps in `OLD`, run `node tools/compare-vehicle-errors.mjs "$OLD" "$d/report" --fixed-outline LS-GOLF-ROME`. The comparison requires identical coverage at each pixel and lower mean error on both the raw RGB and rounded maps. The default geometry comparison still requires fewer outline misses.

## 199f1456 · Rome split alloys

The lighting trial helped the doors but increased wheel error. I kept its lighting and the registered pose, projected rings around each axle into the original photograph and sampled the light and dark boundaries of five repeated pairs. The fit used 18 radii between 83 and 194 mm. A separate trial allowed the projected centre to drift. That gained only 0.07 in the rear contrast objective and placed the front centre five pixels higher. I kept both wheel axes fixed.

The two estimates put the rear angle near −0.063 radians, compared with +0.023 on the old mesh. The front estimates were −0.182 and −0.198, compared with −0.116. The implied spoke widths were larger than the original 26 mm. A straight pair of arms with a slight increase in spacing towards the rim fits better than the old curved ribbons. Apparent face depths in a single photograph can also reflect camera and suspension errors. These are estimates, not measured factory specifications.

Four-sample previews at 860 × 431, using the registered wheel rectangles and the same camera and lighting as the last control.

| Trial | Front wheel | Rear wheel | Whole profile | Observation |
| --- | ---: | ---: | ---: | --- |
| Previous mesh | 30.97 | 33.40 | 33.79 | Flat backing plate and thin curved spokes |
| Rotate existing wheels | 29.43 | 34.19 | 33.74 | Small gain at the front, regression at the rear |
| Cast spokes with barrel, lip, hub and recessed rotor | 34.43 | 24.20 | 33.19 | Rear fits much better, front is too bright and poorly aligned |
| Deeper dish, front face at 132 mm, darker alloy | 28.61 | 24.54 | 32.71 | Best front result, slightly darker than the photo |
| Satin finish, front face at 124 mm, narrower arms and sidewall ridges | 30.10 | 23.39 | 32.73 | Best rear result, weaker front alignment |

The next native render combined the satin version's barrel and ridges with a 129 mm front face, 96 mm rear face, 34 mm nominal spoke width and a darker finish. The angles are −0.191 radians in front and −0.063 at the rear. The fitted front face extends farther outboard than the tyre sidewall. This is a visual approximation from the Rome view and warrants an oblique reference before treating it as an accurate wheel offset.

Opening the barrel exposed 2,769 pixels of background behind the brake rotor. Adding a 190 mm radius dust shield at 52 mm inboard restored the exact original mask. The brake components, wheels and tyres share the same axle joint. Pass `{wheels:'split-five'}` as the third argument to `rig` to use the variant in motion. The white car retains the original wheel covers.

Run `python tools/fit-golf-spokes.py "$PHOTO"` with the native Rome JPEG to repeat the edge fit. Repeat with `--allow-shift` for a diagnostic that allows the projected centre to move by up to 30 pixels. These are estimates of the visible metal boundaries. Use a real render to evaluate depth, shading and occlusion.

### Full-resolution decision

Retain the shielded version. It reduced the whole profile error from 36.35 to 35.17 with an identical outline across all 2,614,346 common pixels. Front wheel error dropped from 34.01 to 31.53 and rear from 37.57 to 27.85. Pixels over 50 dropped from 23.0% to 20.3% in the front crop and from 23.9% to 16.3% at the rear. The rear spokes now align much better. The front still shows excessive curvature at the spoke tips, the tyre tread lacks highlights and the bolt holes look flat.

The full render without the shield scored 35.19 but failed the unchanged-coverage test. The shielded version passed. Run `node tools/check-vehicle-clearance.mjs --split-five` and repeat with `--doors`. The first pass detected the intentional steel axle contact inside the boss at 17.5 seconds. The check now excludes the steel connection within 81 mm of the wheel axis and 60 mm of the wheel midplane. Seven motion samples and 63 door positions passed. These are discrete checks, not a continuous collision guarantee.

## 6a3bd417 — Rome side glass

The original Rome photo shows a dark centre pillar, a nearly vertical fixed quarter divider and a bright facade across the middle of the door glass. The previous render showed a grey pillar, a strongly curved divider and a milky veil across the cabin.

### Screening

For quick trials, render just the side glazing at the registered 860 × 431 preview scale in Cycles at 10 samples. Apply a Gaussian with a one-pixel standard deviation to the render and downsampled photo before taking absolute RGB differences to reduce sampling noise. These approximate means are useful only for ranking previews. The native results below use the original pixels without this blur. Regions overlap and include adjacent edges. Coordinates live in the Rome subject in `apps/asset-lab/photo-subjects.js`.

| Trial | Window area | Quarter | Rear pane | Centre pillar | Front pane | Lower glass |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Previous | 51.1 | 37.3 | 55.4 | 63.4 | 50.8 | 47.5 |
| Dark tint alone | 58.5 | 30.5 | 76.2 | 55.4 | 69.8 | 38.6 |
| Clearer, alpha 0.28 and IOR 1.1 | 71.8 | 44.6 | 85.0 | 75.0 | 74.9 | 37.6 |
| Reflected facade at 4.5 m, original trim | 52.3 | 51.5 | 38.2 | 88.5 | 33.8 | 48.9 |
| New trim and tint without upper reflection | 56.0 | 38.8 | 77.0 | 42.3 | 46.5 | 38.6 |
| New trim, facade 3.8 m from centre at 4.2 m | 47.9 | 37.7 | 36.2 | 41.6 | 32.6 | 45.6 |
| New trim, facade 2.5 m from centre at 4.0 m | 44.7 | 27.0 | 46.9 | 29.0 | 42.7 | 43.9 |

Reducing opacity exposed the dark interior and opposite window frame. A bright reflection helped both main panes but washed out the original pillar. The closer facade reduced spill onto the lower glass. Increasing its emission strength from 11 to 17 and 24 raised the window mean from 44.7 to 44.9 and 45.8. The native trial uses strength 12 at 3.97 m, half-height 1.32 m, with the opposite ledge at 1.12 m. No photo is projected onto the car.

The optional `privacyGlass` treatment is an interpretation of this photograph. The degree of tint and the reflective coating are estimates. A dark quarter window could also result from the cabin behind it. The white car and default rig keep their existing windows.

### Native trials

Use `node tools/compare-vehicle-errors.mjs BEFORE AFTER --fixed-outline LS-GOLF-ROME` on the two map folders. The camera, paint, wheel geometry and silhouette remain fixed. Native region scores use the rounded greyscale maps for the shared pixels. The overall mean uses the raw per-channel differences.

1. **Reject the broad reflection.** A 12 m wide upper card, brighter opposite wall (0.97) and lower ledge improved the windows from 60.15 to 53.32 but lifted both tyres out of shadow, taking front wheel error from 31.53 to 38.78 and rear from 27.85 to 36.93. Whole profile rose from 35.17 to 35.35. The independent reviewer identified the roof and sill contours, mirror placement, missing dark quarter interior and dashboard silhouette as the next geometric concerns. The wheels did not move between renders.
2. **Narrow the reflected facade.** Reduce the width to 2.3 m, centre it at X = −0.38 m and restore the original ledge height of 1.35 m and emission strength of 0.7425. Whole profile fell to 34.54. Windows scored 54.09 and centre pillar 38.96. Wheel errors of 33.48 and 31.13 still exceeded the baseline. A side-by-side comparison isolated the tyre sheen as a remaining source of light spill.
3. **Keep the narrower facade and lower tyre reflectance.** The split-alloy tyre uses #101011 with a 0.24 specular factor. The exported GLB carries this via KHR_materials_specular. All 2,614,346 common pixels stayed in the same mask. 981,877 rounded errors fell, 1,028,228 rose and the rest stayed equal. The average gain comes from larger improvements in specific regions, with many small regressions elsewhere.

| Native region | Previous | Retained | Pixels over 50 before → after |
| --- | ---: | ---: | ---: |
| Whole profile | 35.17 | 33.60 | — |
| Side windows | 60.15 | 54.10 | 58.4% → 46.6% |
| Quarter | 50.05 | 33.89 | 47.5% → 21.0% |
| Rear pane | 55.89 | 47.83 | 55.6% → 42.2% |
| Centre pillar | 72.28 | 38.97 | 75.6% → 25.9% |
| Front pane | 50.81 | 46.70 | 56.1% → 44.5% |
| Lower glass | 61.05 | 56.88 | 59.2% → 50.0% |
| Beltline | 44.66 | 43.54 | 36.8% → 35.1% |
| Front wheel | 31.53 | 31.09 | 20.3% → 20.3% |
| Rear wheel | 27.85 | 24.50 | 16.3% → 14.5% |

The reflection is still too smooth, the roof and lower window edges are visibly offset and the front wheel lacks the photographed tread highlight. The card is lighting for the registered comparison in Cycles. Moving cars use their scene environment. These numbers do not measure the white Golf or establish the correct geometry of the lamps.

## 92944061 — Window edges and mirror housing

The reviewer flagged the bright double outlines near the top of the side glass and the displaced mirror. I tested changes on both sides of the actual moving doors, with the same mesh parameters for all three views. The original dark Rome car and the two white-car views retain their respective glazing and wheel options. Camera and light stayed fixed.

### Faster checks

Use `--native --region LEFT TOP WIDTH HEIGHT` with `tools/render-vehicle-match.py` to render only a rectangle at the original camera scale. The origin is the top left. This reduces the three renders from 32.65 million pixels to 4.07 million before denoising. It does not change the lens, principal point or pose. Give the measured area some padding because denoising near a cropped edge may differ. Keep full frames for Lab comparisons.

| View | Render rectangle | Window area | Mirror | Upper edge |
| --- | --- | --- | --- | --- |
| Rome | 960 475 2016 640 | 120 82 1710 420 | 1440 330 400 230 | 275 75 800 110 |
| White front | 310 300 1190 960 | 60 90 1020 770 | 580 565 525 350 | 155 50 730 140 |
| White rear | 2200 300 1800 910 | 130 100 1370 620 | 1405 445 360 300 | 145 75 920 140 |

The three measurement boxes are relative to the render rectangle. Means use the original JPEGs and the intersection of the previous and trial hit masks. These are diagnostic crops with different boundaries from the glazing table above.

### Trial A

Increase the frame return at the centre pillar from 3.5% to 11.2% of the window section, lean the centre pillar rearward by another 51 mm at the top, add a weatherstrip and move the mirror forward 74 mm. The Rome upper edge improved from 80.12 to 70.55. The front and rear upper edges worsened from 28.72 to 43.17 and from 53.85 to 65.88 respectively. Front silhouette disagreements increased by 3,389 and rear by 2,602. Reject this shape. The strong upper-edge change fits one photograph at the expense of both other views.

An unchanged Rome mirror control used `--region 2400 805 400 230` with three samples and the same OIDN guides as the full image. Over this entire rectangle, including the margins, the photo error measured 63.82 cropped and 63.74 full. The two renders themselves differ by 1.39 per channel on average. Cropping is suitable for screening, with limited precision around highlights and edges.

### Trial B

Move the mirrors forward 57 mm, reduce the housing half-width from 154 to 131 mm, reshape the triangular mount, reduce the pillar lean change to 31 mm and the frame return to 4.3%. Retain a polished outer strip only on the dark trim. The mirror fit still conflicts across views.

| Mirror box | Previous | Trial A | Trial B |
| --- | ---: | ---: | ---: |
| Rome | 59.82 | 56.94 | 54.36 |
| White front | 29.13 | 31.76 | 33.39 |
| White rear | 41.26 | 41.01 | 48.78 |

The white rear baseline is 41.10 on A's common pixels and 41.26 on B's. Trial B still adds 224, 935 and 15 silhouette disagreements in the front, rear and profile views. Reject B too. Keep the previous geometry and all three Lab maps. The Rome plot shows a continuous orange band above the roof. Moving the glass edge alone cannot fix the outside contour. Check the body height and camera registration together before changing the window frame again.

For a diagnostic board from an original JPEG, supply the native trace matching that render. The red and cyan pixels show excess and missing geometry. Grey shows mean absolute RGB difference in the overlap.

```sh
python tools/compare-vehicle-cutout.py "$ROME_JPEG" profile-region.png board.png \
  --outline native/profile-error.png --crop-origin 960 475 --region mirror 1440 330 400 230
```

## dc88262f — Testing the Rome camera against the roof

Can a different perspective improve the orange band over the roof without changing the body used in all three views? Generate inverse depths from the original camera at twice its comparison resolution. Unproject the car boundary, then minimize its distance to the traced photo contour while preserving wheel controls. An optional second term compares the rendered and photographed brightness at 15,500 surface samples from coarse to fine. This estimate uses the original visibility and shading. Each candidate still needs a new silhouette and a real render.

The first unconstrained trial cut estimated roof error from 3.48 to 2.18 comparison pixels but displaced the two wheel centres from 1.06 and 0.92 to 4.74 and 4.99. Reject it. The more constrained trials below use an extra penalty on the two centres. The lower-edge trials also change the target boundary by half a comparison pixel, so the two changes cannot be separated from these results alone.

| Pose | All unmatched pixels | Roof | Lower body | Remainder | Mean wheel control error |
| --- | ---: | ---: | ---: | ---: | ---: |
| Previous | 100,538 | 26,614 | 51,568 | 22,356 | 2.88 |
| Centre constraints | 94,149 | 20,660 | 53,281 | 20,208 | 2.73 |
| Centre constraints and appearance | 98,166 | 17,503 | 59,116 | 21,547 | 2.82 |
| Lower edge | 95,622 | 22,066 | 47,135 | 26,421 | 2.96 |
| Lower edge and appearance | 95,816 | 21,569 | 49,357 | 24,890 | 3.04 |

Counts use freshly rasterized native masks. Roof covers X from 991 through 2500 and Y below 717 in image coordinates. Lower body starts at row 1416. Wheel controls use the 860 × 431 camera grid. These are in-sample measurements, not independent evidence of the physical lens or ride height.

To reproduce from dc88262f, use the matching full render and original Rome photo. The first command must use the original camera, since depth changes with pose. Add `--lower` to either solve to test the lower-edge variants.

```sh
cam=assets/object/vehicle/golf/cameras.json
node tools/vehicle-pixels.mjs depth golf "$cam" 2
OPENBLAS_NUM_THREADS=1 python tools/fit-golf-profile.py "$cam" depth centres.json
OPENBLAS_NUM_THREADS=1 python tools/fit-golf-profile.py "$cam" depth appearance.json --appearance "$ROME_JPEG" "$RENDER"
node tools/vehicle-pixels.mjs trial golf centres.json
```

### Native render decision

The centre-only solve reduced RGB error from 33.60 to 33.38, with 33.54 → 33.40 on common pixels. Retain the appearance-assisted solve instead. It had the lowest measured roof mismatch and RGB error of the two renders, although the centre-only fit has fewer total outline errors. The saved solver reproduced both poses from the original depth file.

| Appearance-assisted fit | Previous | Retained |
| --- | ---: | ---: |
| Profile RGB | 33.60 | 33.05 |
| RGB on 2,609,401 shared pixels | 33.52 | 33.08 |
| Front wheel | 31.09 | 29.87 |
| Rear wheel | 24.50 | 21.20 |
| Rear pane | 47.83 | 40.75 |
| Centre pillar | 38.97 | 42.31 |
| Lower glass | 56.88 | 58.88 |

The rounded pixel errors decreased at 954,784 locations and increased at 1,064,229. The improvements were larger in magnitude. The profile mask now has 28,711 missing and 69,455 excess pixels. The plot exposes a longer orange strip at the sill and residual excess at the roof. Next test the sill height independently of the tyre contact points. No physical geometry, paint, trace, lighting or white-car view changed in this pass.

## bc362279 — Fixed rocker panels and door hems

The Rome photo shows a horizontal joint below the moving doors, with a continuous painted rocker underneath. The previous door skins reached the lower outline. Vertical door seams continued down through the sill, with dark spots where the inner structure protruded. I held all cameras, traces, paint and wheel geometry fixed. Compare all three views because the rear view already lacks bodywork near the front wheel.

### Section search

Run `node tools/fit-golf-sill.mjs` to search 17 longitudinal stations at 100 mm intervals. For each candidate height and half-width, apply both existing body deformation fields, project onto the three cameras and compare vertical position with the straight traced segment between the wheels. A positive residual means the projected point is below the trace. The search penalizes excessive width. Its best points suggest a rest-space height of 220–225 mm near the middle and a half-width of about 845 mm. The solver approximates the edge by a point, so I checked actual mesh silhouettes separately. The traces and penalty are approximations, not factory dimensions.

### Rejected trials

* **A.** A deeply tucked return raised the lower edge too much in the oblique views. Remapping the full moving door to a shorter height broke the rear jamb alignment. The black wedge was visible even where the interior prevented a hole in the silhouette.
* **B.** Preserve the original jamb samples by keeping the top 26 of the 30 panel rows. Fold the bottom of each door inward and give the fixed sill a shallower return. This removed the wedge. The Rome edge still extended roughly 13 pixels too low near the centre.
* **C.** Use the fitted cross section and close the ends. All three whole-image silhouettes improved, but the lower ends of the wheel arches formed visible steps next to the sill.
* **D.** Carry the lower edge through the two inner arch returns. Blend into the existing side panels above the hem. Keep the narrow painted lip and recessed joint attached to the shell.

For the local counts, measure missing plus excess pixels between rows 1200 and 2319 of the native masks. The X intervals are [1365, 2830) for Rome, [660, 1300) for the white front and [2860, 3600) for the white rear. These intervals avoid the wheel hubs and most tyre pixels.

| Shape | Rome | White front | White rear |
| --- | ---: | ---: | ---: |
| Previous | 28,128 | 8,648 | 4,597 |
| A | 7,535 | 12,557 | 27,067 |
| B | 19,925 | 7,092 | 4,133 |
| C | 6,273 | 5,649 | 4,145 |
| D | 5,503 | 5,912 | 4,578 |

D reduced the whole-image silhouette disagreement to 75,022 for Rome, 70,770 for the front and 89,248 for the rear. The corresponding baselines were 98,166, 72,339 and 89,607. The rear sill difference of just 19 pixels is negligible. The arch return still needs checking against measured sections.

### Finish trials

Compare the 200 pixels above the traced lower boundary in each column, on shared car pixels only. Render rectangles for Rome, white front and white rear are respectively `1220 1150 1800 600`, `430 1320 1100 960` and `2640 1380 1150 880`. Use the X intervals above. These measurements are local and use the original JPEGs.

The new shape exposed too much bright paint. In C the lowest 48 pixels had mean errors of 26.16, 68.85 and 74.75. Rectangular median samples showed the same direction of bias on both cars. A better outline alone would have missed this. Trial E keeps D's vertices and multiplies the paint by a neutral gradient along the rocker and lower door fold. It models accumulated dirt and shading. The photograph does not establish the underlying material separately from the light.

| 200-pixel sill band | Previous | D | E |
| --- | ---: | ---: | ---: |
| Rome | 10.42 | 15.42 | 11.27 |
| White front | 28.15 | 36.86 | 21.06 |
| White rear | 21.81 | 27.98 | 15.08 |

These are crop screening results. The strongest change on the white car is at the very bottom. In the bottom 48 pixels the front fell from 40.52 to 20.12 and the rear from 45.15 to 22.51. In Rome the same band rose from 6.75 to 9.30. The grey car still has too much highlight on the upper lip. The rear door should curve into the sill more gradually near the rear wheel.

The fixed sill and four moving door skins have a regression check in `tests/vehicle-coachwork.test.js`. The split-alloy car passed the seven sampled driving poses and 63 door positions in `tools/check-vehicle-clearance.mjs`. These tests check tyre and alloy clearance at discrete poses. They do not prove continuous contact-free motion.

### Full-resolution decision

Retain E. The doors now end above a fixed painted sill and the three original-photo outline errors together fell from 260,112 to 235,040 pixels. The independently regenerated native masks for E matched D byte for byte. No image-space adjustments or changes to registration were used.

| Original photo | Previous RGB | E RGB | Same pixels, previous → E | Outline disagreements, previous → E |
| --- | ---: | ---: | ---: | ---: |
| White front | 26.95 | 26.77 | 26.94 → 26.77 | 72,339 → 70,770 |
| White rear | 25.34 | 25.15 | 25.30 → 25.14 | 89,607 → 89,248 |
| Rome | 33.05 | 33.11 | 33.05 → 33.11 | 98,166 → 75,022 |

The strict all-views comparison returned failure because the Rome RGB error increased by 0.06. The much smaller silhouette discrepancy, the movable door correction and both white-car colour improvements justify retaining the change. I left the strict check unchanged. The cleaned front target separately improved from 18.248 to 18.228 in RGB but lost silhouette overlap from 99.2427% to 99.1919%. The near and far headlamp crops remained at 20.61 and 42.47. The lamp issue is still open.

## 78a15b07 — headlamp response calibration

The starting near lamp averaged 20.61 and the far corner 42.47 against the cleaned target. The two sides use the same reflector texture. A single dark or light correction changes both.

### Screening

* **Move the housing along near-camera rays.** Mirror each 3D offset and blend it into the grille and bonnet. A 23 mm lift lowered the far crop from 42.57 to 32.34 but raised grille error from 28.12 to 40.26. The grille visibly bent. Even a 6 mm lift with the depth correction raised front silhouette misses from 70,770 to 74,678 and profile misses from 75,022 to 76,709. Discard the deformation.
* **Vary the finish alone.** Try seven metallic and roughness pairs. The best cleaned near preview was 19.76 at 0.56 and 0.70, down from 20.67. A shiny 0.84 and 0.28 reached 26.12. A finish change alone cannot recover the missing contrast.
* **Measure the response at four intensities.** Use 0.71 metallic and 0.49 roughness for a wider dark range. Project the [probe renders](../../../../tools/vehicle-depth.md#inspect-the-lamp-regions) into lens UVs and interpolate an input intensity per texel. The two-sample near control at this finish measured 20.91 cleaned and 21.08 original. Fitting the cleaned reference alone reached 12.63 and 17.13. Mixing in 25% original gave 12.75 and 15.97. Keep the mixed candidate for full rendering. Both targets are derived from the same photograph. This estimates appearance under one light and embeds highlights in the reflector. It cannot reconstruct the moving reflections of real optics.

These screening numbers use Gaussian smoothing at 1.45 pixels for the material crops and 1.6 for the wide geometry comparison. A separate far preview at two pixels of smoothing regressed from 42.24 to 44.11. It shows a bright triangular housing where the real car has a thin dark strip.

### Native checks

The cleaned front mean fell from 18.228 to 17.792. Over 412,070 identical near-lamp pixels it fell from 20.61 to 13.55. The same rectangle on the original fell from 25.21 to 20.79. Original pixels above 80 error fell from 13,797 to 10,920, yet cleaned pixels above 80 **rose** from 10,519 to 11,352. The vertical strip through the smaller reflector (x 2666–2865, y 1488–1950 inclusive) accounts for that increase. It rose from 1,825 to 2,852 on the cleaned target but fell from 1,760 to 1,623 on the original. Check highlight placement against the actual photograph before sharpening this texture again.

The cleaned far corner rose from 42.47 to 44.56 over 86,004 common pixels, with 3,480 outline mismatches unchanged. Independent visual review ranked the far housing first. It needs a smooth convex upper edge, a tucked lower tip and less visible reflector. Next come the joint below the near lamp and the notch in the outer lens edge, then grille slope and badge depth, then the smaller reflector facets. The upper grille mismatch is a continuous bright line across the plot, so it deserves a separate measurement from the lens.

Retain the calibrated material as a partial improvement. The native original front fell from 26.77 to 26.51 over 6,227,587 fixed car pixels. The original far crop rose from 49.65 to 51.98, pushing the full-frame count above 80 from 284,002 to 284,688. The profile fell from 33.11 to 33.10. The rear stayed at 25.15 to two decimals. All three silhouette masks are byte-identical. The strict `--fixed-outline` comparison returned 1 because the rear did not strictly improve. The five test files for coachwork, lighting, motion, photo matching and pixel comparison passed. Rebuilding the probes and running the calibration reproduced the optics module byte for byte.

## 85210259 — corner shape and panel joints

Projected the shared lens UV grid into both sides of the front view to locate the source of the triangle. At row 1650 the reference dark edge ends around x 3946 while the render extends to 3979. At row 1500 the rendered edge ends 40 pixels short. The two displacements need opposite signs.

Three series of symmetric depth corrections were tried in Blender on the same calibrated GLB. The lower rail was tucked in, the upper shoulder was rounded and the inboard end brought forward. The first series reduced the far crop from 44.11 to 34.19 against the cleaned target and from 50.71 to 39.94 on the original with a 25 mm lift. It produced a pinched upper edge. The second rounded the shoulder too abruptly. A third interpolation narrowed the exposed reflector with a smoother upper rail but still exposed too much of the silver surface. These are two-sample screens with two-pixel Gaussian smoothing.

### Wide crop rejection

A smoother transition at the grille, tested at three heights, shows why the far crop alone is insufficient. These previews use the same two samples and 1.6 pixel Gaussian smoothing on a 1930 × 800 rectangle. All errors below use the same reference pixels.

| Lower rail lift | Cleaned wide | Near | Far | Grille | Original wide | Near | Far | Grille |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Unmodified | 16.06 | 12.49 | 44.43 | 28.12 | 20.96 | 15.76 | 51.01 | 27.90 |
| 0 mm | 17.20 | 15.86 | 40.39 | 28.48 | 20.90 | 16.44 | 44.97 | 28.46 |
| 7 mm | 17.84 | 17.25 | 38.66 | 29.49 | 21.45 | 17.63 | 43.46 | 29.44 |
| 14 mm | 18.46 | 18.61 | 36.93 | 30.55 | 22.00 | 18.86 | 41.99 | 30.40 |

Reject all three. Even without lift, the exported body lost 4,022 outline pixels at the front and 1,652 in profile. The depth field pulled in the painted bumper under the lamp as well. Restore the body and isolate the trim.

### Local trim trials

Keep the lens rails, reflector map and painted panels fixed. Replace the semicircular line below the near lamp with a short rising joint, adjust the grille edges and rake the front emblem back toward the bonnet. The reference upper grille at x 3100 lies near row 1713 and the model edge was at 1699. The lower joint was about 100 pixels too far inboard. The vertical badge also projected with the opposite lean.

Three-sample denoised crops cover 2200 × 800 pixels from (1850,1190). Errors below use the original photo on the baseline intersection. The badge box is 275 × 325 at (3430,1580), the near slats are 410 × 285 at (3020,1650) and the joint is 535 × 280 at (1900,1660). These overlap. Denoising a crop can give slightly different numbers from a full frame.

| Trial | Wide | Joint | Near lamp | Near slats | Badge | Far corner |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 85210259 | 22.22 | 21.10 | 20.79 | 28.31 | 39.67 | 51.97 |
| Lowered grille | 21.65 | 20.47 | 20.19 | 18.57 | 41.33 | 54.43 |
| Tilted badge | 22.05 | 20.36 | 20.77 | 24.51 | 41.56 | 52.30 |
| Recess face 12 mm | 22.60 | 20.55 | 20.42 | 24.06 | 51.09 | 53.90 |
| Darker chrome, shorter base | 21.70 | 20.48 | 20.35 | 19.58 | 40.50 | 53.64 |
| Full-length backing, smoother joint | 21.89 | 20.42 | 20.60 | 20.94 | 42.21 | 53.03 |
| Tapered backing, full frame | 21.64 | 20.58 | 20.37 | 19.63 | 38.62 | 53.68 |

The 12 mm recess shifted the face about 14 pixels left of the target. Moving the whole emblem to hide the mount failed. A short rim with a tapered return into the slats preserves its face position. The first return looked cylindrical, and the first joint had a step between the side and bumper. Extending the side transition and shortening the curved part of the joint removed most of the visible step.

The 705 × 380 grille crop at (3046,1550) fell from 30.74 to 27.28 against the source and 28.63 to 25.41 against the cleaned target on the original mask. The reviewer recommended retaining the near grille, badge depth and joint. A bright wedge remains above the far grille where the top edge falls too low. The lower edge also needs a smaller lift. Do not raise both ends indiscriminately because the near slats now align. The letters are still narrow round strokes and need broader bevelled faces. The joint still has a slight kink and a faint crease beneath it.

### Final native decision

The side view exposed a loose end crossing the wheel opening in the tapered version. Start the joint on the raised wheel lip using the circle intersection at the actual joint height. The profile render confirms it ends on the opening. The final original wide crop measures 21.63. The other five original crop values in the last table row were unchanged to two decimals.

Retain this version as a partial improvement. The original front fell from 26.51 to 26.35 over 6,227,587 identical car pixels. Rear and Rome remained at 25.15 and 33.10 to two decimals. Front and Rome outline counts stayed at 70,770 and 75,022 and rear fell from 89,248 to 89,235. The strict all-view comparison failed because some scores tied. The five test files passed, including a new fixed-body attachment and rake check for the front badge.

The cleaned front fell from 17.792 to 17.642. Near lamp error fell from 13.55 to 13.06, including a drop from 11,352 to 9,945 pixels above 80. Far corner error rose from 44.56 to 46.39, with 22,088 pixels above 80. The original far crop also regressed. The bright wedge and triangular far housing remain open problems.

## 7992684a — paired grille edges and depth-assisted registration

### Can the grille alone explain the bright wedge?

Sample the first and last dark rows on the original at four-pixel intervals over x 3040–3450 and 3640–3830, excluding the badge and plate. Quadratics fitted to the top and bottom edges have maximum deviations of about 4.1 and 2.8 pixels respectively. Project pairs of actual upper-grille vertices at opposite lateral positions. With width fixed, solving for a common fore-aft and vertical correction to each pair suggests moving the upper edge back by 114–209 mm. That would bury it inside the car. This is a diagnostic of incompatible constraints, not a measurement of the physical grille.

A grille-only pose solve with a weak prior lowered far-edge RMS from 25.15 to 3.54 pixels but moved control points elsewhere by up to 403 pixels. With stronger roof, wheel and lens constraints the maximum movement fell to 3.6 pixels but far-edge RMS stayed at 22.20. Do not infer a new global registration from two grille edges.

### Whole-car pose screen

Used the model depth raster at 1700 × 1136 to recover 95,000 interior points. The [photo fit tool](../../../../tools/vehicle-depth.md#refine-a-parked-camera-against-a-render) optimizes the camera against luminance and outline distance with a robust loss, initially at 12 pixels of blur and finally at 0.9. Nine original-only fits crossed three silhouette weights (2, 6 and 15) with three far-corner weights (1, 10 and 40). Strong local weights lowered far-edge error but damaged the near grille. Eight more fits crossed two silhouette weights (5 and 13), two far weights (1 and 3.5) and two fractions of cleaned luminance (35% and 70%). All use the same exposure and the same underlying photograph.

Render the 5 / 3.5 / 70% candidate from the actual white GLB at 4272 × 2856. Its estimated RGB had improved on both targets. The real render exposed a tradeoff.

| Measurement | Registered | Trial |
| --- | ---: | ---: |
| Original outline disagreements | 70,770 | 62,069 |
| Original RGB on each mask | 26.354 | 26.190 |
| Original RGB on 6,216,069 common pixels | 26.295 | 26.183 |
| Far corner on 81,286 common pixels | 53.936 | 52.449 |
| Near headlamp | 20.371 | 20.673 |
| Grille | 27.278 | 27.967 |
| Cleaned RGB | 17.642 | 17.660 |
| Cleaned silhouette IoU | 99.1919% | 99.1341% |

Keep the original camera. The far housing still flares out and the wedge remains. The apparent gain mainly improves the reference outline and only partly survives the identical-pixel comparison. The new pose worsens the near lamp and grille. The separately packaged fitter reproduces the experimental pose to within 0.000001 per parameter. The screen uses fixed visibility, so recompute the pixels from an actual render before accepting any pose.

### Separate clear covers

In Blender, duplicate the two lens surfaces, move the copies forward along the car axis, add thickness, and use a fully transmitting Principled material. Both sides receive the same cover. Use the original registered camera and unmodified 7992684a GLB. The two-sample previews use Gaussian smoothing at 1.45 pixels near and 2 pixels far. Compare each column against its own control. The far screening mask uses the cleaned target with the original RGB, as in the earlier corner screens.

| Thickness / offset (mm) | Linear grey | Roughness | IOR | Near original | Far original | Near cleaned | Far cleaned |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| No cover | — | — | — | 15.53 | 52.44 | 12.21 | 45.83 |
| 1 / 6 | .99 | .03 | 1.49 | 28.26 | 50.56 | 32.22 | 44.12 |
| 1 / 7 | .93 | .16 | 1.33 | 28.72 | 49.08 | 32.93 | 42.73 |
| 2 / 13 | .92 | .10 | 1.50 | 28.21 | 49.31 | 32.33 | 44.22 |
| 1 / 20 | .99 | .14 | 1.12 | 26.01 | 49.45 | 30.58 | 44.97 |
| 1 / 27 | .93 | .22 | 1.32 | 26.08 | 48.86 | 30.00 | 45.39 |

Reject the added covers. Every cover muted the near reflector too much. Even the largest change left the flared far outline. These tests stack an additional shell over an opaque reflector that already contains photographed highlights. They do not test a headlight constructed from separate reflector bowls and a smooth outer cover. That construction remains worth testing.
