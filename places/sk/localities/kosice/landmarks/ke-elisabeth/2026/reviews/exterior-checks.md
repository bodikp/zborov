# Exterior checks · 173c41c

Working observations by the builder after seeing both the photographs and the previous exterior review. The comparison uses full-frame fitted views from the [registration](../registration.md) with the square Cycles renderer. No reserved photographs entered this pass. There is no new asset verdict.

- KE-WM-192132 and 25282218 show one decorated field down the nave roof. The double cross, shield and two bands of white flowers now follow that slope. The exact tile counts and the continuation on other slopes remain inferred.
- KE-WM-8189793 and 192132 show five lights over the wide aisle window west of the south porch, with the last one against a corbel. KE-WM-11119443 shows the separate four bays of the porch gallery. The arches are deeper in the render than in the close view.
- KE-WM-11083245 and 53024365 show the trefoils and the hanging flowers over the doors. The depth of the carved panels, the faces and gestures and the light under the north canopy are still approximate.
- KE-WM-3915086 and 54777435 put the perforations of the east rail above the street. Its lower return and the paving beyond the wall are inferred. The rendered post alignment is still displaced. KE-WM-53530624 shows the octagonal stair turret and the paired lower foils under the top one. The turret silhouette, dark glazing and roof glare still diverge.

## Checking the check marks

Run `node places/sk/localities/kosice/exterior-rays.mjs` from the repository root. For all 39 check pixels the script traces the original fitted sightline against the cathedral alone. The error is the original distance to the intended projection as a percentage of image width. The first intersection is a model diagnostic, not a measured replacement coordinate. No mark was moved or dropped.

| View and native pixel | Error | First surface in this model |
| --- | ---: | --- |
| 8189793 · 497.1, 552.5 | 5.95% | The return of the south arm at x 33.83. The recorded point has x 32.00. Check which rail post is meant before moving a bay. |
| 11119443 · 662.9, 780.3 | 3.25% | The gallery at height 13.30 m, 0.65 m forward of the recorded wall plane. |
| 11119443 · 2129.6, 768.5 | 3.62% | The buttress at height 13.24 m, 0.71 m forward of that plane. |
| 54777435 · 2701.4, 2934.9 | 2.42% | The rail at height 0.51 m intervenes before the intended apse foot. |

The steep south photograph needs matching points on the face and return of the gallery. The southeast photograph needs an unobstructed view of the plinth before it can settle the setback. Keep a new set of independently identified landmarks separate from these diagnostic checks.
