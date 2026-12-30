# E13 · Local front end and lamp geometry

The second fit adds two rows of short-range controls around each front lens and the radiator lip. Both sides share one mirrored field. The Kodiaq gets additional rear corner controls and approximately reverses the previous cabin corrections. Rechecking the photos exposed a bad Kodiaq front plate centre at (51,95), inside the grille. The second stage uses (52,116) and estimates wheel positions at the outer tyre face. The solver still has no direct depth measurement of the real cars.

The four headlamp designs now have different reflector footprints, fluted bowls and raised rims. The Kodiaq uses a lower light guide. Their internal dimensions are estimates. The measured lamp outline follows the cover and cannot validate those internal parts.

## Camera sensitivity

Mean mask intersection over union in percent across eight views, seven glass regions and four grille openings. The third Kodiaq camera stayed fixed. Its photo was excluded from the solver but has informed model selection, so it is no longer a blind test.

| Body | Poses | Outline | Glass | Lamp | Grille | Third Kodiaq |
|---|---|---:|---:|---:|---:|---:|
| E12 | E12 | 96.08 | 87.35 | 86.87 | 75.39 | 87.26 |
| E13 | E12 | 96.06 | 87.23 | 86.29 | 77.52 | 88.47 |
| E13 | E13 | 96.64 | 87.65 | 90.46 | 79.49 | 88.47 |

The Fabia front boundary error at the 95th percentile fell from 14.21 to 6.40 pixels with refitting. Its lamp improved from 81.80 to 85.35 at the original pose and 89.52 after refitting. The Sprinter grille improved with both cameras but the front lamp fell to 79.26 at the old pose. The T5 grille slipped slightly. Kodiaq front glass and lamp overlap declined even with the adjusted pose. The third Kodiaq outline remains below E11's 88.70.

[Per-view results including boundary errors](results.json) · [Cameras](poses.json) · [Reproduction](../../../../../tools/vehicle-v2/fleet/README.md#e13--lamp-and-grille-refinement)

![Fabia, Kodiaq, Sprinter and T5 from front and rear reference cameras](colour.jpg)

![Outline errors with cyan for missing and orange for excess](diff.jpg)

## Local colour checks

[Measurements](colour.txt) give region, pixel count, E12 and E13 absolute RGB error averaged over channels and pixels on a 0–255 scale. Both trials use the same intersection of the photo mask and the two renders. The regions refer to the photo polygons. Black also includes excluded pixels. Paint, exposure and reflections affect these numbers. Whole-view error rose in five of eight views. Front lamp error fell on the Fabia and Sprinter but rose on the Kodiaq and T5.

![Colour differences](rgb.jpg)

## Additional views

![Straight front, side, opposite quarter and rear](inspection.jpg)

The next structural work should separate the lower intakes from the surrounding bumper, check their depth in straight views and address the Kodiaq roof and windscreen together. Avoid compensating for these errors with a camera change.

[Lower edge samples](sections.json) record the minimum trim or body vertex height in millimetres within 275 mm of each end. The strips run from the centre to the outside in tenths of nominal half-width. Null denotes no vertices. At 60% of half-width, the front edge rises above the centre by 81 mm on the Fabia, 60 on the Kodiaq, 54 on the Sprinter and 49 on the T5. The Fabia rear rises 110 mm. These are model measurements only. Verify the intended rise against photos before flattening a bumper.
