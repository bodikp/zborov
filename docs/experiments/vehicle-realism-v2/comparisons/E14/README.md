# E14 · Bumpers and lower openings at fixed poses

All nine [camera matrices](../E13/poses.json) are unchanged from E13. Back-projecting the corners of the visible air intakes onto E13 supplied approximate heights and spans. The new parts follow a sampled depth grid of the final bumper pressing, with a raised edge, separate vanes and a dark backing. The underlying body remains closed. The T5 gets round fog lamps, the Sprinter gets two separate side intakes, the Kodiaq gets a curved lower opening and skid trim, and the Fabia gets distinct centre and side openings. The front plates moved vertically as rigid assemblies.

## What changed

The first attempt reduced the bumper bow but also shifted the outer corners too far. It scored 96.24% mean silhouette overlap. The second pass limits the displacement at the outer edge and adjusts the vertical positions of the intakes. The Sprinter side opening moved up and changed slope.

| Vehicle | Intake overlap, first → second | Intake RGB error, E13 → E14 | Plate centre error in pixels, E13 → E14 | Front rise in mm, E13 → E14 |
|---|---:|---:|---:|---:|
| Fabia | 54.22 → 76.64% | 46.91 → 21.57 | 12.29 → 12.04 | 81 → 61 |
| Kodiaq | 58.97 → 71.21% | 54.58 → 24.64 | 15.06 → 13.63 | 60 → 42 |
| Sprinter | 24.25 → 74.85% | 23.31 → 29.51 | 11.93 → 6.37 | 54 → 33 |
| T5 | 78.83 → 81.82% | 79.74 → 21.98 | 8.71 → 2.54 | 49 → 21 |

Intake overlap measures the visible backing, rim and vanes against hand traces within the reported crop. E13 used shared materials that prevent equivalent isolation. The first column compares two E14 trials. The Sprinter trace covers the near side opening only. The measurements are sensitive to a few pixels, especially on the small Kodiaq photo. Rise is a shape diagnostic measured from the centre to 60% of half-width, not a measured factory dimension.

![Intake errors in table order. Cyan is missing and orange is excess.](intakes.png)

The average silhouette overlap went from 96.64% to 96.58%, upper grille from 79.49% to 80.88%, lamps from 90.46% to 90.33%, and glass stayed at 87.65%. The third Kodiaq silhouette rose from 88.47% to 88.55%. All four front RGB errors decreased. The Sprinter opening is still too dark, the Fabia and Kodiaq plates are laterally displaced and the bumper corners need a smoother transition to the wheel arches. The new observations are fitting data, not independent verification.

[Plate baseline](previous-plates.json) · [Intake masks and plates](intakes.json) · [Sections](sections.json) · [Boundaries](scores.json) · [Parts](parts.json) · [Grilles](grilles.json) · [Colour](colour.txt) · [Reproduction](../../../../../tools/vehicle-v2/fleet/README.md#e14--bumper-sections-and-intake-inserts)

## Visual checks

![Front, profile, opposite quarter and rear inspection](inspection.jpg)

![Front and rear renderings in table order](colour.jpg)

![Absolute RGB differences on common vehicle pixels. Black includes excluded areas.](rgb.jpg)

![Silhouette errors. Cyan is missing and orange is excess.](diff.jpg)
