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
