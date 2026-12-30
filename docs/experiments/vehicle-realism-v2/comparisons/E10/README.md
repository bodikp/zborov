# E10 · Corner lamps and body dimensions

[Registered renders](matched.jpg) · [Errors](errors.jpg) · [Four extra angles](inspection.jpg) · [Reproduction and photo sources](../../../../../tools/vehicle-v2/fleet/README.md)

Rows are Fabia II, Kodiaq Scout, Sprinter and T5. In the error images, cyan marks missing geometry and orange marks excess. The inspection sheet shows independent camera angles without photographic targets.

## What improved

The same eight cameras were used for the first two rows below. They use the E09 fronts and revised rear poses anchored by the wheels, approximate plate endpoints and lamp positions. The third row uses a camera adjustment on frozen geometry. Values are mean intersection over union percentages across the indicated views. The glass and near lamps are visible connected components of the material masks. E09 previously used fixed rectangular crops. Its original numbers are preserved separately.

| Geometry and cameras | Outline, 8 views | Front lamps | Rear lamps | Front glass | Rear glass, 3 views |
| --- | ---: | ---: | ---: | ---: | ---: |
| E09 in E10 starting cameras | 93.78 | 59.61 | 27.20 | 71.90 | 68.88 |
| E10 in those same cameras | 93.05 | 76.50 | 84.92 | 74.27 | 83.59 |
| E10 after adjusting cameras | 95.44 | 85.76 | 77.61 | 79.61 | 88.77 |

[Per-view masks and scores](parts.json) · [Starting cameras](fixed.json) · [Adjusted cameras](poses.json) · [Outline and p95 pixel distances](scores.json)

The overall silhouette worsened with the cameras held fixed. The held-out Vienna Kodiaq dropped from 89.57% to 88.79%. Keep this as a development model. The held-out photo supplied no geometry controls. Its camera is unchanged. The fitted images have hand tracings, small pixel counts, uncertain focal lengths and in some cases different specimens.

## Decisions

- Reject the flexible rear fit. In a straight rear view the Fabia lamps almost disappeared. The plate stretched to 91 cm. Reconstruct the lamps with mirrored 3D sections on the bare shell, estimate the rear wrap using a diagonal depth raster and place rigid plates on their supports.
- Reject an intermediate 1.63 m Fabia roof despite its higher photo overlap. Subdivide long glass, trim and roof surfaces before deformation. Limit the change along the cabin and fit the overhangs beyond the tyres. The four parked exports now match the repo length and height targets within 2 mm. This checks construction against the specified dimensions. It does not verify the actual blue Sprinter variant, track, mirror span or body width.
- Retain separate trim and paint controls. Rear lamps stay on the wings. The existing hatch action still simplifies the cargo doors. Reuse the standard scene rig and leave default Lab vehicles unchanged.

## Independent review

The Sprinter needs a sloped roof transition over the glass. Check the Kodiaq roof projection and add the rails and wide split front assembly. Reconcile the Fabia glass corners and A-pillars with the hood. Bring the T5 bumper forward and connect the lamps to the grille. Add local grille measurements before tuning the next fit. The wheels and lower corners are visibly generic.

[RGB residuals](rgb.jpg) and [values](colour.txt) use the overlap of the rendered and traced car in each adjusted camera. Brighter pixels indicate larger absolute channel differences. Lighting, different trim and the yellow rear reference for the silver Fabia affect these scores. The files list the view, common pixel count and mean absolute RGB error out of 255.
