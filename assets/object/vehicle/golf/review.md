---
revision: null
achieved:
  accuracy: null
  realism: null
  coverage: null
comparisons:
  - {camera: front, renderer: cycles, accuracy: null, realism: null}
  - {camera: front, renderer: webgl, accuracy: null, realism: null}
  - {camera: rear, renderer: cycles, accuracy: null, realism: null}
  - {camera: rear, renderer: webgl, accuracy: null, realism: null}
  - {camera: profile, renderer: cycles, accuracy: null, realism: null}
  - {camera: profile, renderer: webgl, accuracy: null, realism: null}
---

# Volkswagen Golf VI

[Brief](brief.md) · [Experiment log](experiments.md) · [Retrospective](../../../../docs/retrospectives/vehicle-retrospective.md) · [Source selection](evidence.json) · [Fleet checks](../../../../evidence/collections/living-streets/README.md)

Compare the rounded headlight ends, narrow horizontal grille and wide red rear clusters. Use the ordinary 4199 mm body, excluding the longer GTI.

## Front trim

The [corner and trim trials](experiments.md#85210259--corner-shape-and-panel-joints) improved the near slats, badge rake and bumper joint. The original grille crop fell from 30.74 to 27.28. The far corner worsened to 53.68 on the source and 46.39 on the cleaned target. Inspect the bright wedge at the far end of the grille and the exposed reflector together. The broad body deformations tested here damaged the near lamp and bumper outline.

## Headlamp comparison

[Reflector trials](experiments.md#78a15b07--headlamp-response-calibration) lowered the near lamp’s mean RGB error from 20.61 to 13.55 on the cleaned front reference and from 25.21 to 20.79 on the source photograph. The far corner worsened from 42.47 to 44.56 against the cleaned image. Inspect its flared lower tip and exposed reflector before adjusting the material again.

## Lower doors and rocker panels

The [sill trials](experiments.md#bc362279--fixed-rocker-panels-and-door-hems) separate the opening doors from the painted sill. Both white-car views improved in colour and outline. The Rome outline improved while colour error rose by 0.06. The rear corner of the door still needs rounding.

## Rome camera follow-up

The [camera trials](experiments.md#dc88262f--testing-the-rome-camera-against-the-roof) reduced profile RGB error from 33.60 to 33.05. Total outline disagreements fell from 100,538 to 98,166. Roof alignment improved, while the lower sill and pillar need further work.

## Rome side glass

The [glazing and tyre trials](experiments.md#6a3bd417--rome-side-glass) lowered the profile mean from 35.17 to 33.60. The centre pillar improved most. The lower window frame, roofline and dashboard still disagree with the photo. The optional tint is an estimate.

## Rome wheel follow-up

The [split-alloy trials](experiments.md#199f1456--rome-split-alloys) lowered profile error from 36.35 to 35.17 with unchanged coverage. Wheel error fell to 31.53 at the front and 27.85 at the rear. The front face depth is estimated from one photograph. The white Golf uses different wheel covers.

## Profile lighting follow-up

The [experiment log](experiments.md) compares 15 lighting and glazing trials. The retained Cycles backdrop lowers the original profile RGB error from 39.67 to 36.35 with the same geometry and camera. Both wheel crops got slightly worse. The front and rear maps remain unchanged. Earlier scores below refer to the previous lighting.

## Cleaned front target

The [cleaned cutout](../../../../evidence/collections/living-streets/fit-targets/golf-front-clean.png) is an AI edit of LS-GOLF-5K-01. Its alpha, changed highlights and glazing are the fitting target. The Lab retains the original photographic references. See [reproduction instructions](../../../../tools/vehicle-depth.md#fit-the-cleaned-golf-cutout).

### Depth-guided panel fit against 2167ee40

The cameras stayed fixed. A finer symmetric displacement grid was fit to the cleaned front cutout and the original rear image using the rendered mesh depths. The side photograph checks how well the changes transfer. The rear lighting also changed to turn the street panorama 95 degrees and reduce exposure from 1.10 to 0.85. Rear RGB gains therefore include illumination as well as mesh and material changes. The [fitting notes](../../../../tools/vehicle-depth.md) describe how to generate a further trial.

These cleaned-front measurements use a 4272 × 2856 three-sample Cycles render and a separately rasterized mesh outline. The 1533 × 1026 edit is resampled to this grid. The near lens uses a local UV texture derived from this same target, so this comparison measures fit to the edit, not independent verification of the reflector design.

| Cleaned front | Previous | Current |
| --- | ---: | ---: |
| Outline overlap | 98.8106% | 99.2427% |
| Missing pixels | 35,486 | 16,398 |
| Extra pixels | 39,611 | 31,357 |
| Mean absolute RGB error out of 255 | 20.509 | 18.248 |
| Near lamp | 23.06 | 20.61 |
| Far corner | 44.05 | 42.47 |
| Lower intake | 25.47 | 23.81 |
| Windscreen centre | 13.27 | 13.00 |
| Front wheel and arch | 20.48 | 17.23 |
| Pillar | 29.59 | 17.68 |

The regions use the same rectangles as the previous pass below. Near-lamp pixels above 80 dropped from 19,251 to 10,520. Far-corner pixels above 80 rose from 17,680 to 18,008. An intermediate fit reached 39.32 at the far corner but exposed a row of reflector ribs as stripes at grazing angles. The retained version removes the stripes and brings the near lamp down from 21.00 to 20.61. The far housing still exposes too much of the reflector, the grille edge remains low, and the badge and intake need more definition.

The independent review flagged distortion around the filler flap and the lower corner of the rear glass. The final grid smooths this area before adding a painted surround to the rear window. The rear lens tip used to curl back on itself. Adjusting both rail endpoints eliminated eight reversed faces. A mesh test now checks that the lens faces retain nonzero area and that adjacent normals do not reverse. Door glass, tyre rubber, rear lens colours and the split alloy finish were adjusted using the signed channel differences on visible materials. The fitted geometry uses the original luminance-based solve with local smoothing. A subsequent RGB solver trial is separate from this checked-in grid.

#### Original photographs in the Lab

The original masks and camera coordinates are unchanged. Common RGB means compare only pixels shared by both mesh silhouettes and the photograph. The greyscale maps store rounded bytes, so common-pixel means can differ slightly from the raw RGB measurements.

| Camera | Unmatched pixels | Mean RGB | Common RGB |
| --- | ---: | ---: | ---: |
| Front | 89,571 → 72,339 | 28.91 → 26.95 | 28.90 → 26.87 |
| Rear | 147,798 → 89,607 | 34.52 → 25.34 | 34.51 → 25.24 |
| Profile | 107,633 → 100,538 | 40.20 → 39.67 | 40.17 → 39.66 |

Common-pixel error fell in the front lamp (27.16 → 24.27), grille (29.87 → 22.33), rear lamp (29.11 → 23.26) and rear window (43.02 → 31.26). The original windscreen regressed from 40.77 to 41.27. The profile remains the weakest match, especially around the glazing, the lower sill and the front arch.

### Wheel covers, glass and optical surfaces

The front and rear wheel covers now have separate angular offsets. Sampling the cleaned photograph on circles projected from each axle showed a strong 18th harmonic and a second peak at nine cycles per turn. The paired spokes open at different radii. Each cover still rotates with its wheel. The grey specimen's five split alloys are unchanged.

The upper front surround has a rubber edge. The lower intake and bumper return are recessed and the underside now rolls into the apron. The rear plate sits inside a stamped pocket. The Australian car uses illustrative six-character plates. The default town version keeps its district plates.

The front lens now takes its local intensity pattern from the cleaned target using the projected UV grid of the curved housing. Both sides share that pattern. This incorporates the edited highlights. It can improve the near-side fit even when the physical reflector or its lighting is inaccurate. The far corner and other views therefore matter.

At the fixed 850 × 568 camera, four samples and unchanged exposure, here are the results compared with eac71619. The normally lit comparison uses the transparent pass's model alpha to exclude the background. Numbers are mean absolute channel differences in units of 1/255.

| Measure | eac71619 | Revised |
| --- | ---: | ---: |
| Silhouette IoU | 98.69% | 98.81% |
| Missing / excess pixels | 1,282 / 1,998 | 1,313 / 1,659 |
| Transparent render | 21.15 | 20.18 |
| Normally lit render | 20.99 | 19.92 |
| Near headlight | 25.43 | 22.16 |
| Far corner | 49.84 | 43.83 |
| Front wheel and arch | 20.61 | 19.29 |
| Windscreen centre | 14.82 | 13.09 |
| Bonnet | 5.76 | 4.10 |
| Grille | 32.17 | 32.30 |
| Upper bumper | 3.68 | 6.06 |

The independent reviewer found the near light, wheel covers and glass closer. The far lamp remains too exposed. The upper grille slopes too little, the mirror stalk is broad and the rear hatch seam has a sharp corner. The grille and upper bumper rectangles regressed despite the lower whole-car error. The original camera positions and original annotation paths remain fixed.

On the 4272 × 2856 front render, using the separately rasterized mesh silhouette and the cleaned target resampled to that grid, IoU increased from 98.69% to 98.81%. Mean absolute RGB error decreased from 21.646 to 20.509. There are 35,486 missing and 39,611 extra pixels. The region definitions below use the native camera grid.

| Region | Left, top, width, height | Mean before → after | Pixels above 80 before → after |
| --- | --- | ---: | ---: |
| Near lamp | 2156, 1488, 890, 463 | 26.61 → 23.06 | 27,549 → 19,251 |
| Far corner | 3754, 1307, 251, 503 | 49.62 → 44.05 | 21,826 → 17,680 |
| Lower intake | 2412, 2011, 1603, 513 | 26.90 → 25.47 | 65,442 → 53,314 |
| Windscreen centre | 1694, 588, 603, 327 | 14.99 → 13.27 | 0 → 0 |
| Front wheel | 1317, 1493, 834, 1121 | 21.84 → 20.48 | 52,264 → 42,112 |
| Pillar and mirror | 970, 397, 568, 734 | 29.42 → 29.59 | 31,141 → 33,662 |

On the original full-resolution Lab photos, the front improved on both measures. Rear and profile regressed, so the all-views comparison against eac71619 failed. The original front grille (26.17 → 29.87) and windscreen (39.35 → 40.77) are also worse. The rear plate pocket is too dark. These are separate from the cleaned-target scores.

| View | Outline misses | Revised IoU | RGB error | Common RGB error |
| --- | ---: | ---: | ---: | ---: |
| Front | 95,961 → 89,571 | 98.58% | 29.25 → 28.91 | 29.24 → 28.91 |
| Rear | 147,610 → 147,798 | 97.83% | 33.62 → 34.52 | 33.63 → 34.53 |
| Profile | 106,305 → 107,633 | 96.05% | 40.18 → 40.20 | 40.18 → 40.18 |

### Cabin, headlamps and intake at eac71619

The white Australian car now has its controls on the right. The default town model and the grey profile keep their controls on the left. The camera poses, paint and exposures are unchanged from 71676276. This pass reshaped the windscreen surround, side glazing, mirror caps, reflector housings and lower intake.

On the 850 × 568 cleaned target, transparent four-sample Cycles error fell from 22.06 to 21.15. Silhouette IoU rose from 98.61% to 98.69%, with 1,282 missing and 1,998 extra pixels. The missing count fell by 290 and the excess count rose by 95. A second run kept the environment visible through the windows and used the first run's model alpha to isolate the car. The table compares those normally lit runs, including the edited reflections.

| Region | 71676276 | Revised |
| --- | ---: | ---: |
| Whole car | 21.94 | 20.99 |
| Windscreen centre | 12.30 | 14.82 |
| Cowl | 18.91 | 18.37 |
| Near pillar and mirror | 34.12 | 28.75 |
| Near lamp | 25.84 | 25.43 |
| Far corner | 51.90 | 49.84 |
| Grille | 32.23 | 32.17 |
| Front wheel and arch | 20.61 | 20.61 |

At 4272 × 2856, using the normal three-sample render and the independent mesh silhouette, cleaned-target error went from 22.533 to 21.646. The 1533 × 1026 cutout is resampled to this grid. Upsampling adds no photographic detail. Outline misses fell from 88,183 to 82,723. The near lamp region (2156, 1488, 890, 463) had 27,549 pixels above 80 mean absolute error, down from 32,012. The far corner (3754, 1307, 251, 503) still had 21,826 of 85,152 common pixels above 80, down from 23,303 of 85,161. This concentration is visible as an overly exposed reflector below the bonnet.

The reviewer identified an overly deep far lamp, a narrow painted bumper return, thin wheel-cover arms and a bright far pillar. Raising both lamps by 7 mm improved the far corner but hurt the near lamp, so the model keeps a smaller lift. The central windscreen is now too blue. The synthetic plate also contributes a large residual.

The native Lab comparison uses the original photos and original masks. Relative to 71676276 all three outlines improved, but the all-views colour regression check failed for rear and profile. Front headlamp error on the original dropped from 28.77 to 27.32. Rear glass improved from 43.43 to 42.98 while the tail lamp stayed at 29.11.

| View | Outline misses | Revised IoU | RGB error | Common RGB error |
| --- | ---: | ---: | ---: | ---: |
| Front | 98,165 → 95,961 | 98.48% | 30.36 → 29.25 | 30.36 → 29.14 |
| Rear | 154,840 → 147,610 | 97.83% | 33.46 → 33.62 | 33.47 → 33.55 |
| Profile | 109,544 → 106,305 | 96.09% | 39.75 → 40.18 | 39.74 → 40.10 |

### Cleaned comparison at 71676276

At the fixed 850 × 568 camera, mean absolute channel difference fell from 45.21 to 22.06 and outline IoU rose from 97.21% to 98.61%. The baseline is ea32b8ff with the previous 0.73 stop exposure. The revised render uses 1.41 stops. Both are four-sample guided Cycles cutouts. The remaining 1,572 missing and 1,903 excess pixels are excluded from colour means.

| Rectangle | x, y, width, height | Earlier error | Revised error |
| --- | --- | ---: | ---: |
| Windscreen centre | 337, 117, 120, 65 | 52.12 | 9.25 |
| Cowl | 295, 187, 282, 62 | 72.19 | 18.92 |
| Near pillar and mirror | 193, 79, 113, 146 | 75.80 | 33.11 |
| Bonnet | 447, 246, 158, 50 | 18.42 | 5.58 |
| Front wheel and arch | 262, 297, 166, 223 | 41.02 | 20.61 |
| Near lamp | 429, 296, 177, 92 | 30.35 | 25.84 |
| Far corner | 747, 260, 50, 100 | 63.34 | 51.83 |
| Grille | 604, 311, 152, 69 | 40.66 | 32.23 |

An independent visual reviewer compared the error maps between iterations. The original high-contrast bands along the bottom of the windscreen largely disappeared. Narrower rear arches and tapered liners removed the shelf behind the rear wheel. Nine pairs of spokes are inferred from the cleaned image. The wheel covers still need stronger relief. Priorities for the next pass include the windscreen corners and surround, mirror trim, the overly bright far lens, and the lower intake extending through the painted lip. A different registration mark remains visible. No realism level follows from these fitting results.

### Cross-check against original photographs

These numbers compare the shared model with ea32b8ff on the unedited, native photo grids. The original masks are unchanged. The white car uses the revised wheel covers, the separate grey car retains its split alloys. Only the profile pose was refitted, reducing its control residual from 3.7 to 2.9 camera pixels.

| Camera | Outline misses before → after | IoU | RGB before → after | Common RGB before → after |
| --- | ---: | ---: | ---: | ---: |
| Front | 171,630 → 98,165 | 98.44% | 35.75 → 30.36 | 35.67 → 30.13 |
| Rear | 178,800 → 154,840 | 97.72% | 35.57 → 33.46 | 35.50 → 33.27 |
| Profile | 104,253 → 109,544 | 95.96% | 40.92 → 39.75 | 40.90 → 39.77 |

The strict comparison to ea32b8ff fails on the profile silhouette. All three common-pixel means improved. The grille improved from 38.02 to 26.32 and the rear lamp from 31.85 to 29.11. Original-photo errors increased at the near headlamp (22.52 → 28.77), windscreen (36.24 → 40.36), rear glass (38.75 → 43.43) and the grey car's front and rear wheels (35.21 → 36.47 and 37.55 → 39.67). These regions and the broken bumper seam near the headlamp still warrant inspection.

## Lamp and body refinement at ea32b8ff

All three original photograph masks are unchanged from 8389f3ee. The table reports native-resolution disagreement. Common RGB error uses only those pixels present in the photograph and in both versions of the mesh. The common means use the rounded greyscale maps.

| Camera | Outline errors before → after | Revised IoU | RGB error before → after | Common RGB error before → after |
| --- | ---: | ---: | ---: | ---: |
| White front | 259,060 → 171,630 | 97.29% | 40.05 → 35.75 | 40.05 → 35.66 |
| White rear | 281,499 → 178,800 | 97.36% | 41.92 → 35.57 | 41.89 → 35.68 |
| Grey profile | 116,788 → 104,253 | 96.14% | 42.47 → 40.92 | 42.48 → 40.91 |

The near front lens was too low at the outer corner. The rear cluster was too wide, and the outer edge sloped down too early. Both housings now use sections fitted to the photographed edges. Reflector intensities are sampled from the same photographs, so the agreement in those regions is an in-sample result.

| Fixed crop | RGB error before → after | Pixels with error above 50 before → after |
| --- | ---: | ---: |
| Headlamp | 55.71 → 22.52 | 40.8% → 10.4% |
| Windshield | 42.73 → 36.24 | 36.4% → 27.9% |
| Grille | 53.92 → 38.02 | 32.3% → 18.6% |
| Tail lamp | 57.05 → 31.85 | 47.5% → 18.2% |
| Rear window | 55.27 → 38.75 | 50.9% → 25.9% |
| Front wheel | 36.34 → 35.11 | 26.5% → 23.2% |
| Rear wheel | 35.50 → 37.55 | 27.0% → 23.0% |

Changing the shared shell and fitting more closely to the outline increased the mean wheel and badge control residuals from 2.3, 2.7 and 2.8 to 2.9, 4.2 and 3.7 camera pixels respectively. Manual boundaries at the tyre contacts, mirrors and glass remain uncertain. The Rome alloy spokes improve the design match but rear wheel mean colour error increased. The fitted exposure, simplified light sources and alternate finish contribute to the colour changes. The windscreen reflections and registration plate differ deliberately from the reference. No near-zero or independent realism claim is implied.

## Earlier full-frame exterior comparison

The standard Lab Photo comparison opens the isolated photograph beside the Cycles plate. Use Silhouette error and RGB difference to inspect individual pixels. [Method and reproduction](../../../../tools/vehicle-depth.md#compare-the-entire-parked-car).

| Photograph | Starting IoU | Revised IoU | Missing pixels | Extra pixels | RGB mean absolute error / 255 |
| --- | ---: | ---: | ---: | ---: | ---: |
| White 77TSI front | 92.95% | 95.92% | 144,229 | 114,831 | 40.05 |
| Same car rear | 91.40% | 95.86% | 172,320 | 109,179 | 41.92 |
| Grey five-door profile | 92.20% | 95.71% | 38,386 | 78,402 | 42.47 |

The baseline is 9c22dc4f. Both geometry and camera poses changed. All three views were used for fitting. The manual traces include uncertainty at tyre contacts, mirrors and shadows. Colour is measured over the overlap only. The grey car has different wheel trim. The rear glass looks pale, the lamp surrounds and bonnet edges differ and the wheels, local plate and reflected surroundings remain illustrative. Whole-asset scores stay open.

## Earlier depth-assisted body trial

The [fitting experiment](../../../../tools/vehicle-depth.md) compares the same manually reshaped shell with three displacement fields. The trial body used front depth plus the front and rear photo outlines. The Rome profile informed manual modeling and was excluded from solving the displacement field. Sampled gaps are 8.36 px in front, 11.12 px at the rear and 8.81 px in profile. The roof still projects low in the rear photograph. The left-side cabin, upholstery choices and local plate are illustrative. The lamp facets incorporate intensity samples from the two public-domain images. The current build has no new independent scores.

## Earlier five-door reconstruction at db90662b

The two obliques show the right side of the same white 77TSI. The grey Rome car checks five-door proportions only. The camera fits use wheel centres and bounds, plus the horizontal badge position on the white car. Their mean residuals of 2.5, 2.3 and 2.2 pixels describe registration.

Using the [photo traces](../../../../evidence/collections/living-streets/vehicle-traces.json) and the double-resolution masks from `node tools/vehicle-shape.mjs /tmp/shapes golf`, read the first opaque pixel from the indicated edge along each sampled row or column. Round the signed displacement to the nearest source pixel before averaging absolute values.

| View | Samples | Earlier body at c5f83a5b | Rebuilt body |
| --- | ---: | ---: | ---: |
| Front oblique | 22 | 19.9 px | 10.8 px |
| Rear oblique | 17 | 20.8 px | 17.0 px |
| Profile | 21 | 20.6 px | 9.5 px |

These samples guided construction. They cover the upper outline and ends at 850 or 860 pixels wide. The rear roof still projects too low and the hatch corners need rounding. No left-side registration or measured panel sections.

## Independent review of db90662b

General judge v1 inspected three parked views in Cycles and WebGL, then checked the selected photos and prior model. Provisional exterior accuracy 2, realism 1, coverage 1. Keep the improved axle placement, roof sweep and door spacing. Hold silhouette approval. The bonnet breaks abruptly into the wing and WebGL exposes the circular lamps. The rear glass sits low under a square roof edge. The tail lamps stop short of wrapping around the corners in both renderers. The profile shows a sharp pillar join and WebGL makes the sill look detached.

The rig check exercised the doors, bonnet, hatch, wipers and lights through a full cycle and verified return to rest. Whole-asset levels remain open pending roof and opposite-side inspection, access and steering clearance at street distances. Recheck the rear corner in both obliques before refining finishes.

## Earlier fleet exterior check

The painted rear pillars and narrower grille separate the model from the estate. Rear curvature and lamp transitions need work.

The independent working assessment for the exterior is **1 / 1 / 2** in accuracy, realism and coverage order. See the [inspection method and limits](../../../../evidence/collections/living-streets/README.md). The street brief includes motion and clearance, so the whole-asset scores stay open.
