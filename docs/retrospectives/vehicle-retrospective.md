# Vehicle realism retrospective — Volkswagen Golf VI

**Decision after the Golf study** · Keep the working vehicle, rig and Lab comparisons. Pause broad adjustments to the exterior. Before applying this method to the fleet, test a separately modelled front corner against a new angle of the same car. Level 3 remains open.

We wanted a five-door Golf that could turn a corner in Zborov, change colour and open its doors while still looking right from the pavement. We spent roughly seven hours trying to get there. The most revealing failure was visible in a single image. The headlight nearest the camera looked increasingly convincing. Its mirrored counterpart still projected as a bright triangle where the photograph showed a thin, dark edge.

[V2 experiment plan](../experiments/vehicle-realism-v2/plan.md) · [Golf review](../../assets/object/vehicle/golf/review.md) · [Experiment log](../../assets/object/vehicle/golf/experiments.md) · [Photographic evidence](../../assets/object/vehicle/golf/evidence.json) · [Reproduction guide](../../tools/vehicle-depth.md)

## Where progress slowed

These are mean absolute RGB errors on the original photographs, in channel levels out of 255. Lower is better. Each score covers pixels shared by the photograph and that version of the render. The cameras, materials and illumination changed during the study, so the table measures the complete comparison pipeline. It cannot isolate improvements to the mesh.

| Checkpoint | White front | White rear | Grey profile |
| --- | ---: | ---: | ---: |
| First full-resolution colour benchmark · `8389f3ee` | 40.05 | 41.92 | 42.47 |
| First lamp and body refinements · `ea32b8ff` | 35.75 | 35.57 | 40.92 |
| Depth-guided panels and optical surfaces · `43921fea` | 26.95 | 25.34 | 39.67 |
| Last retained model · `7992684a` | 26.35 | 25.15 | 33.10 |

**The front improved by 13.10 points before the panel checkpoint and only 0.60 afterward.** The profile still made substantial gains. Changing the reflected environment alone accounted for 3.32 points of its improvement, with identical geometry and camera. That lighting setup belongs to the Cycles comparison. A car driving through town reflects the street around it.

The final front silhouette overlapped the traced car by 98.88%. That measures the outside boundary. The bonnet, grille, lights and badge can all be wrong inside it.

| Front render | Absolute RGB difference |
| --- | --- |
| [![Golf front render](../../apps/asset-lab/photos/LS-GOLF-5K-01-cycles.webp)](../../apps/asset-lab/photos/LS-GOLF-5K-01-cycles.webp) | [![Golf front colour error](../../apps/asset-lab/photos/LS-GOLF-5K-01-rgb.png)](../../apps/asset-lab/photos/LS-GOLF-5K-01-rgb.png) |

Open either image at full size. Follow the bright wedge above the grille to the far headlight. Brighter grey means greater disagreement on shared pixels. The [outline map](../../apps/asset-lab/photos/LS-GOLF-5K-01-outline.png) shows missing and extra pixels separately. These images follow the current Lab asset. The table records the study revisions.

## What worked and what failed

| Approach | Finding |
| --- | --- |
| Register cameras using wheel centres, wheel bounds and the badge. Trace the car and separate outline from colour error in the standard Lab. | We could locate errors and compare revisions on identical pixels. A passing comparison only established improvement against a baseline. |
| Combine Depth Anything V2 estimates, rendered depth, silhouettes and brightness in a symmetric deformation grid. | Broad proportions improved. Local corrections sometimes kinked the rear glass or pulled the painted bumper inward with the lamp. |
| Separate body parts that move differently. Fit wheel spokes to projected edges. | Fixed sills and moving door hems improved the lower outline. Split alloys improved wheel alignment. Seven driving poses and 63 door positions passed sampled clearance checks. |
| Adjust exposure, reflected surroundings, glass, pillars and rubber. | Side windows and pillars improved. Some gains depended on the lighting of one photograph. The lower window frame and cabin still disagreed. |
| Fit the reflector texture using four measured light levels. | Near-lamp error against the cleaned image fell from 20.61 to 13.55. Far-corner error rose from 42.47 to 44.56. The texture retained highlights from the reference. |
| Reshape the lamp rails, grille, badge and fender joint. | Broad housing changes damaged other views. Local trim changes reduced the original near-grille error from 28.31 to 19.63. A side inspection caught a seam extending into the wheel opening and we anchored it to the arch. |
| Screen 17 alternative front camera fits using 95,000 sampled surface points. | The shortlisted pose reduced outline disagreements from 70,770 to 62,069. On identical pixels, front error fell only from 26.295 to 26.183. The near lamp and grille worsened. We retained the earlier camera. |
| Add five transmitting covers over the existing reflector. | All five helped the far crop slightly. Even the best near result worsened from 15.53 to 26.01 in matched previews. We rejected the covers. A complete lamp with separate bowls and a clear lens remains untested. |

The regional numbers compare like-for-like trials within each row. Smoothed previews, native renders, original photos and the cleaned image have different baselines.

## Why we failed to converge

**The evidence left depth ambiguous.** The two oblique photographs show the same white 77TSI from the right. The profile shows a different grey five-door with different wheels and glazing. The AI-cleaned front is an edit of the first photo. It changed highlights and glass without supplying a new angle. All three views influenced fitting, leaving no independent test of the finished shape.

**The model coupled parts that needed separate controls.** The [procedural body](../../assets/vehicles/golf.js) uses shared sections and displacement fields. Blender rendered the exported mesh. We never built an independent subdivision body for comparison. In one diagnostic, fitting both upper grille edges at fixed width and camera implied recessing parts of the grille by 11–21 cm. That would bury it in the car. The test showed incompatible assumptions, without establishing whether the camera, surface or traced edges were responsible.

**The objective rewarded several different things.** A pixel can be bright because a surface is misplaced, the paint reflects the sky, or the camera is slightly off. Even a correct car would reflect a different street. A near-zero score against one photograph can reward copying its highlights into the material. The near and far lamps exposed exactly that risk.

**We changed course too late.** We kept running variations after the same near-versus-far tradeoff had repeated. Exporting, rendering three native views and reviewing the maps took minutes per cycle. Cropped renders and depth-based screening helped, but we also spent full renders confirming small gains. We should have isolated one corner and tested a different construction as soon as the first broad corrections damaged the opposite view.

## The next experiment

1. **Get a view we can withhold.** Seek a straight-on and opposite oblique photograph of the same car and trim. Reserve one before fitting. If only another specimen is available, label it and limit the comparison to shared features.
2. **Rebuild one corner.** Compare the current model with a separately authored bonnet edge, fender, grille return, housing, reflector bowls and clear cover. Mirror the assembly. Keep the current body dimensions, paint controls, rig and registered cameras fixed for the comparison.
3. **Judge shape before finish.** Inspect neutral renders and projected edges at both lamps, the grille and the bumper. Then inspect the coloured model in the standard Lab and in motion under different lighting. Check that highlights move and the doors, steering and lights still work.
4. **Decide before scaling.** Keep the new construction only if both corners improve, the withheld view supports it and the silhouette and rig remain sound. If two successive variants repeat the same tradeoff, pause and revisit the evidence or construction. Record the failed trial before trying another technique.

The practical test is whether the same Golf still looks convincing as it turns past the viewer. Until then, the [camera fitter](../../tools/fit-vehicle-photo.py), masks and error maps are useful diagnostics, and the existing model remains a working baseline.
