# E19 · Cargo panels and sliding door guides

The Sprinter cargo sides and rear now use recessed steel panels. The vans have straight guide channels fitted after surface deformation. The Fabia has a support behind the hatch plate. The Kodiaq carries forward E17.

![Earlier model, revised model and absolute colour error](changes.jpg)

Rows show Sprinter front and rear, T5 front and rear, then Fabia rear. The Fabia rear photo has yellow paint and a different wheel design. Its absolute colour errors are poor proxies for geometry.

## T5 rail fit

Four hand-marked channel ends, two per photo, constrain a shared longitudinal start, end and height. Both cameras stayed fixed. The least-squares approximation uses nominal body half-width plus 10 mm. We then measured the end centres of the actual channels on the exported model. The [first and revised runs](guide.txt) show the difference between ideal placement and mounting on the fitted body.

| Mean endpoint distance | First straight rail | Revised |
|---|---:|---:|
| Nominal skin | 12.86 px | 2.01 px |
| Mounted on the export | 13.00 px | 2.91 px |

The original E18 rail was curved. Neither of the straight rail measurements describes E18. The endpoint result uses fitting views. The seam still intersects the rail before its forward end. The new position worsens local colour and gradient error in the front view, while improving both over E18 in the rear view.

## Sprinter and Fabia

[Local errors](panels.txt) use common visible pixels in fixed photo polygons. RGB is the mean absolute channel difference. Gradient error is the mean length of the grayscale gradient difference after Gaussian smoothing at sigma 1 pixel. The middle column pair uses the revised Sprinter with the first straight T5 guide.

| Sprinter region | E18 RGB | E19 RGB |
|---|---:|---:|
| Side seen from front | 62.97 | 61.17 |
| Side seen from rear | 53.87 | 51.48 |
| Rear doors | 52.24 | 52.46 |

The rear doors still need flatter lower edges and better alignment with the two recesses. The [whole rear image](colour.txt) improved from 51.22 to 50.05 for the Sprinter and 44.34 to 44.05 for the T5. The Fabia stayed near 61.85. Its mount fills a visible gap when raised, while its lower bumper remains shallow.

[Outline scores](scores.json) · [Part overlap](parts.json) · [Rear opening checks](access.txt) · [Steering clearance](clearance.json)
