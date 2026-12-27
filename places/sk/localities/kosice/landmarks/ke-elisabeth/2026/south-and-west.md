# St Elisabeth · Matthias Tower, south aisle and west front

[Source photographs](../evidence.md) · [Roof survey](../../../cathedral-survey.md) · [Camera controls](../../../cameras.json) · [West loft](west-gallery.md)

This is a focused exterior check against the geometry at `408ef49`. The previous independent review covers `28a3740`. The changes below have no new score. All 20 independent photographs remain outside this study.

## Matthias Tower

KE-WM-10916088 and KE-WM-27300315 show paired supports projecting from adjacent faces of the square shaft. A diagonal niche sits in the cut corner below the gallery. In KE-WM-25282218 a horizontal stone bar divides the tall southern opening. KE-WM-57760237 shows a continuous west mullion. KE-WM-56577812 shows the later glazing, the shield in the south parapet and the break of pitch above the short drum.

The [tower](../../../../../../../assets/architecture/ke-elisabeth-matthias.js) has a narrow lower light, recessed upper glass, four stepped buttresses, a pierced octagonal gallery and a flared cap. MP-182 and MP-183 give a highest return of 34.3 m in 63 cells. Retain the 34.5 m tip over local east 20.04 and south 3.14 m. The 18.8 m corner cut, gallery floor at 22.63 m and pitch change at 27.95 m are estimates. The backs of the tower, escutcheon relief and figures need closer evidence.

## Southern plan

The [local frame](../../../../../../../scenes/locations/kosice/cathedral-square/2026/README.md) uses east and south in metres. The mapped edges come from MP-180, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The live API extract used here has SHA-256 `10123d3bef50d2b5d1db94b7110b2d7bb4fb6a436073422c82bec8dfe4797b95`. It differs from the archived response.

- Ways 972295264, 972295266, 972572154, 972295209 and 972295265 locate the short tower and the tips of the projecting buttresses.
- Ways 972295204–207 and 972295244–256 set the pier axes and projections. Two prominent tips lie at (28.80, 13.29) and (46.53, 13.18). The east wall in 972295267 changes direction at 972295249. KE-WM-53530624 and KE-WM-54777435 show windows on both sides of that fold. Keep the short closure against the stair turret blind.
- KE-WM-192132, KE-WM-8189793 and KE-WM-25282218 show two lights then three west of the porch, three then two east of it. The narrow western return against the tower is solid. The [windows](../../../../../../../assets/architecture/ke-elisabeth-bays.js) share their clear dimensions with the inward faces. The 4.34 m sill is provisional. The 10.24 m head is unchanged.

## Sill check at fixed cameras

Use the full frame at 1120 px wide with the [registered poses](registration.md). Each pair below gives the centre of the glass at its lower edge in the two bays west of the porch, from left to right. Coordinates start at the upper left. Photo marks were read by eye and used while modelling.

| Camera | Marked pixels | Prior projection | Revised projection |
| --- | --- | --- | --- |
| KE-WM-192132 | (312.5, 720) (410.5, 720) | (319.0, 781.3) (415.4, 779.1) | (289.3, 730.4) (398.6, 728.2) |
| KE-WM-11372359 | (267.5, 578) (336, 578) | (267.1, 613.1) (334.3, 614.5) | (247.7, 577.4) (324.4, 579.2) |
| KE-WM-25282218 | (369, 698) (470.5, 698) | (362.4, 761.7) (466.1, 762.6) | (330.5, 707.2) (447.8, 709.1) |

To repeat, call [project](../../../../../../../apps/asset-lab/landmark-camera.js) with `(v.pose, point, 1120, v.aspect, v.site)` for each [registered view](../../../register.mjs). The prior sill midpoints in east, height and south are (28.24289, 2.18, 11.42486) and (32.39024, 2.18, 11.67439). The new midpoints are (26.86384, 4.34, 11.29009) and (31.60159, 4.34, 11.27508).

Mean absolute vertical error falls from 53.4 to 6.8 px. Mean absolute horizontal error rises from 4.1 to 21.3 px. Mean distance falls from 53.6 to 22.7 px over these six marks. All six new projections land left of the marks. KE-WM-25282218 still uses the previous bay heads for the fit and the old pier positions for checks. Retain the original poses for comparison. Measure a transverse baseline and revisit the aisle axes and camera controls together before claiming a fit for the whole elevation.

## West gable and gallery

KE-WM-11314642 and KE-WM-11395408 place three roundels above paired central arches and lower side arches. KE-WM-57760237 resolves the continuous masonry behind these four arches, four lobes per roundel, four glazed lights below and six bays in the balustrade. The [west elevation](../../../../../../../assets/architecture/ke-elisabeth-west.js) keeps the two bridge openings on each side clear. The upper loft and exterior share the four divisions, foil centres and 4.44 m span between 15.60 and 22.24 m. The gap between those two glazing planes remains provisional.

Use `node --test --test-isolation=none tests/kosice-*.test.js` for the tower bounds, glass depth, south transom, open parapet, west arcade, aisle projections and interior sightlines. Check the upper aisle walls, transept returns and apse buttresses separately in the next exterior pass.
