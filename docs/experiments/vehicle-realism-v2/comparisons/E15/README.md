# E15 · Wheel openings, rims and steering

The earlier side panels sampled straight across the vertical arch tangents. That created thin wedges of metal between the sill and tyre. E15 splits the panels at those tangents and samples the curved part by angle. The rolled lip continues down both legs, with an inboard splash shield and an inner liner. The Kodiaq uses continuous arch trim, the T5 gets mud flaps and the Fabia and Sprinter wheel faces use recessed sectors with formed edges. The existing pivots, radius, wheelbase, track and [camera poses](../E13/poses.json) stay fixed.

![Comparison with E14 above E15 for each vehicle](profiles.jpg)

## Steering check

The two columns show the extreme course curvatures. Only the front wheel assemblies are steered for these inspections.

![Front wheel positions at opposite steering angles](steering.jpg)

For each wheel, intersect the parked body triangles with the slab spanning the full tyre width, then compute the closest radial distance to the axle. Subtract the tyre radius. Both sides tested at one-degree intervals from −30° through +30° for the fronts and straight ahead for the rear. The conservative bounding cylinder includes the rounded tyre shoulders. Central steel axle triangles inside 90 mm of the pivot are excluded. This check covers static ride height with closed panels. It cannot certify suspension travel, continuous steering or door clearance.

| Minimum sampled radial gap in mm | Front E14 → E15 | Rear E14 → E15 |
|---|---:|---:|
| Fabia | 20.67 → 23.77 | 34.12 → 36.67 |
| Kodiaq | 18.66 → 23.73 | 18.33 → 34.43 |
| Sprinter | 20.02 → 20.02 | 29.30 → 36.64 |
| T5 | 16.42 → 20.91 | 33.06 → 35.80 |

[E14 sweep](previous-clearance.json) · [E15 sweep](clearance.json) · [Reproduction](../../../../../tools/vehicle-v2/fleet/README.md#e15--wheel-arches-and-steering-clearance)

## Visual agreement

Mean outline overlap across the eight registration views went from 96.58% to 96.56%. The Fabia and T5 front boundaries improved. The Kodiaq rear lost 0.36 points. The extra Kodiaq frame remains at 88.55%. The local RGB error over all sampled arch regions decreased from 42.90 to 42.42 and over wheel regions from 40.22 to 40.10 on a 0–255 scale. The Fabia front wheel got worse, from 37.30 to 39.61. The gain in mechanical clearance is clearer than the visual gain.

The colour regions are ellipses around the photo hub marks, clipped to car pixels shared by both renders. The inner 92% measures the wheel and the upper band from 92% to 142% measures the surrounding arch. Horizontal radii are scaled to 85% of vertical radii. These approximate regions include some adjacent surfaces. A projected cap centre is 7.82 px from the front Fabia mark. The two Fabia frames show different specimens, so the wheel style and offset need independent verification before further tuning.

[Hub positions](hubs.json) · [Outline and p95](scores.json) · [Parts](parts.json) · [Grilles](grilles.json) · [Colour measurements](colour.txt)

![Front, side, opposite quarter and rear](inspection.jpg)
![Photo camera renders in table order](colour.jpg)
![Absolute RGB residuals with excluded areas black](rgb.jpg)
![Silhouette errors. Orange is excess and cyan is missing.](diff.jpg)
