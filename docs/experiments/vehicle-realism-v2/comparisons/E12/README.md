# E12 · How much did the camera explain?

Fit two camera corrections and one symmetric body per vehicle using E11 depth samples. The solver follows traced silhouettes, glass, lamp and grille boundaries plus estimated wheel and plate positions. It limits motion near the wheels and nominal body limits. The comparison uses freshly rasterized meshes including changes in visibility. [Reproduction instructions](../../../../../tools/vehicle-v2/fleet/README.md#e12--paired-fit).

Mean intersection over union in percent. Eight training views contribute outlines and lamp regions, seven contribute glass and four contribute grilles. The final column uses a separate Kodiaq photo with an unchanged camera.

| Body | Cameras | Outline | Glass | Lamps | Grille | Held-out outline |
|---|---|---:|---:|---:|---:|---:|
| E11 | E11 | 95.25 | 83.26 | 81.72 | 57.76 | 88.70 |
| E11 | E12 | 94.60 | 79.85 | 65.47 | 61.09 | 88.70 |
| E12 | E11 | 95.27 | 82.55 | 74.80 | 62.86 | 87.26 |
| E12 | E12 | 96.08 | 87.35 | 86.87 | 75.39 | 87.26 |

The grille gains survive a fixed-camera comparison. Lamp overlap is sensitive to registration. Even after refitting, front Fabia lamp overlap drops from 89.09 to 81.80 and its outline drops from 95.56 to 93.60. The Kodiaq holdout loss follows the body change. Keep E11 available. Inspect the Kodiaq roof and front fascia and the Fabia bumper corners and headlamp housings before accepting either body.

[Per-view results](results.json) · [Fitted cameras](poses.json) · [Grille errors](grilles.png)

![Matched front and rear renders in Fabia, Kodiaq, Sprinter and T5 order](matched.jpg)

[Colour measurements](colour.txt) list view, shared pixel count, E11 and E12 mean absolute RGB errors on a 0–255 scale. Only pixels inside the photo outline and both renders count. Six views improved. Both Sprinter views worsened. Bright pixels below show disagreement. Black includes excluded pixels. Lighting, paint and reflections also affect this test.

![Absolute colour errors](rgb.jpg)

![Side and two additional inspection angles](inspection.jpg)
