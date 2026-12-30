# E11 · Roof, wheels and radiator openings

[Photo angles](matched.jpg) · [Side, front quarter and rear inspections](inspection.jpg) · [Outline errors](errors.jpg) · [Grayscale RGB errors](rgb.jpg)

The four rows are Fabia II, Kodiaq Scout, Sprinter and T5 Multivan. Each asset retains its own moving wheel nodes. The extra views exposed waves along the sills and trim and excessive overhang above the Sprinter windshield. Sloping the upper cab made a clearer improvement in appearance than in the outline score. Its front silhouette overlap fell from 95.55% to 94.76%. Its mean front RGB difference fell from 55.31 to 48.29.

## Opening measurements

[Grille differences](grilles.png) use cyan for missing and orange for excess, with Fabia and Kodiaq on top and Sprinter and T5 below. We traced each opening and compared it with the convex hull of the visible radiator inset pixels to bridge slats and badges. This is approximate and excludes the outer chrome. The first pass and revision share the [E10 adjusted cameras](../E10/poses.json). The grille score is a fit diagnostic. It does not measure headlight optics or resolve the location of the centre badge.

| Vehicle | First grille | Revised grille | Front glass | Near headlight | Near taillight |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fabia | 32.3% | 40.5% | 67.8% | 89.1% | 79.5% |
| Kodiaq | 44.7% | 53.9% | 79.0% | 80.2% | 83.5% |
| Sprinter | 47.6% | 56.1% | 83.6% | 90.6% | 75.9% |
| T5 | 77.3% | 80.6% | 86.8% | 83.4% | 71.6% |

[First](first.json) and [revised](grilles.json) results include bounding boxes in source pixels. [Part scores](parts.json) use the E10 component method. [Outline scores](scores.json) pair IoU with the 95th percentile contour distance in pixels. The independent Vienna Kodiaq is at 88.70%, below E09's 89.57%. The fitted views overstate transfer to other angles.

[Colour measurements](colour.txt) list name, shared car pixels and mean absolute RGB difference for E10 and E11 out of 255. Black in the difference sheet indicates agreement or excluded pixels. The renders use the same HDRI with six samples for E10 and four for E11, followed by denoising. Minor differences can be sampling noise. The Fabia rear reference shows another paint colour.

The Fabia radiator begins 18 px too far right in the oblique view. Check the nose depth and camera using the wheel hubs and grille centre before changing the width again. The Kodiaq needs a lower valance that wraps into the arch cladding. The Sprinter still lacks recessed cargo door skins. The T5 waist trim and bumper corners need smoother returns. Wheel openings on the stamped designs use dark inset faces. Door operation still uses provisional axes and some trim spans moving joints.
