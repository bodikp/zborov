# E09 · Four vehicles beyond the Golf

The most useful combination was a joint front and rear contour fit, followed by manual section edits guided by projected glass and lamp masks. The best overall outline alone selected an inferior headlamp shape.

[Early clay, final front and outline errors](front.jpg) · [Final rear and outline errors](rear.jpg) · [Two extra angles](orbit.jpg) · [Yellow Fabia](fabia2-yellow.png)

Rows are Fabia II, Kodiaq Scout, Sprinter and T5 Multivan. Cyan marks missing geometry, orange excess. The extra angles are synthetic inspections. The left column in the front sheet is the earlier press-roll geometry, before the section and lamp revisions.

| Trial | Mean silhouette overlap, 8 fit views | Vienna Kodiaq |
| --- | ---: | ---: |
| Existing workshop | 91.52% | 87.27% |
| Front only | 92.55% | 88.21% |
| Both contours | 93.25% | 88.40% |
| New pressings alone | 92.03% | 88.51% |
| Pressings and both contours | 93.41% | 88.90% |
| Lower corner and tailgate edits | 94.42% | 89.66% |
| Cowl and wrapped lamps | 94.37% | 89.85% |
| Selected local fit | 94.40% | 89.57% |

Vienna is another Kodiaq specimen. Its camera used its own outline, but its geometry did not enter fitting. It gives a rough indication of transfer. All outlines are hand traced at modest resolution. Neither small differences nor the decimals in the raw scores establish physical precision.

| Vehicle | Front / rear outline | Windscreen area before → after | Near headlamp before → after |
| --- | --- | --- | --- |
| Fabia | 93.86 / 94.53% | 56.6 → 65.9% | 29.7 → 61.6% |
| Kodiaq | 92.12 / 93.70% | 68.9 → 75.8% | 19.7 → 52.9% |
| Sprinter | 94.71 / 95.36% | 63.7 → 77.4% | 3.0 → 64.5% |
| Multivan | 95.16 / 95.76% | 66.7 → 77.0% | 0.6 → 60.1% |

Local scores compare visible material IDs against hand annotations inside fixed front photo windows. Before means press-roll. They are fit diagnostics. The Kodiaq lamp initially regressed to 2.75% when the cowl was raised. Changing the lamp shelf independently recovered most of the projected position. The T5 needed a wider wrap toward the arch.

The finish pass applies paint roughness, mapped rubber tread, glass and trim settings. Position and normal arrays matched exactly across separately built versions. [Colour measurements](colour.txt) list view, common pixel count and mean absolute RGB errors on a 0–255 scale for press-roll, press-wrap and press-focus. The photos were compared on the intersection of the traced car and all three render masks. The silver Fabia against a yellow rear reference scored 74.22. A separate paint override of ffdf58 reduced that to 62.81 on the same 91,332 pixels. Lighting, trim and camera errors still dominate some regions.

The models remain experimental. The Fabia needs a smoother roof and rear lamp return. The Kodiaq needs its split lamp, fascia and arch cladding rebuilt. The Sprinter has a stepped roof and simplified cargo door panels. The T5 still has the wrong wheel design and lower bumper. Fix these before spending time on paint grain.

[Measurements](scores.json) · [Regional checks](regions.json) · [Fixed poses](poses.json) · [Code and reproduction](../../../../../tools/vehicle-v2/fleet/README.md)
