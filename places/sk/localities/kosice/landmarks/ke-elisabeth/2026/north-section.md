# North entrance and return walls · 2026 study

[Evidence and links to the originals](../evidence.md) · [Camera register](registration.md) · [Focused reviews](reviews/north-rounds.md) · [Roof measurements](../../../research/cathedral-survey.md)

## Width and section

The north front has four lights above the portal. The gallery has three pairs of openings with the middle pair lower and farther back than the outer ones. The two outer spouts project beyond its face. The four main lights occupy about a third of the gallery width. The section is a photographic estimate. The half-metre roof grid constrains roof heights and misses the undercuts.

Measure the blue aperture immediately above the crest of the parapet. Use the full frame at display width 620 px. Intersect the two sightlines from the round 25 cameras with z = −25.40 m in the local east, up, south frame. For a ray with origin O and unit direction D, use O + D × (−25.40 − Oz) / Dz. Take the absolute difference in eastings. The second view is oblique, so its edge pixels differ in height.

| Source | Left px | Right px | Clear span |
| --- | --- | --- | ---: |
| KE-WM-53024365 | 258, 210 | 363, 210 | 2.91 m |
| KE-WM-41185511 | 224, 111 | 334, 101 | 3.05 m |

At the first camera, bringing the plane 0.60 m towards the observer removes about 12 cm from the result. Model 2.92 m across the glass and a crown at 19.95 m, replacing the 5.40 m opening and 22.24 m crown. The later frontal refits in [round 28](registration.md#north-entrance) alter this projection. Preserve the earlier estimates and their dependence on the original cameras.

The near corner conceals both eastern jamb figures from the oblique station below. The three farther figures remain visible. At frontal KE-WM-11083245, projected to 510 px wide, rays through x = 130, 156, 277, 392 and 423 at y = 482 meet the five robed bodies. A centre ray through the lintel meets stone. The occlusion and feature order give stronger evidence here than the individual depth values.

## Oblique trial outside the scored set

KE-WM-41185513 and KE-WM-41185511 are from the same April 2015 visit. Rotate the former clockwise per EXIF 6. Its orientation gives a 2136 × 3216 frame. The camera recorded 18 mm, equivalent to 27 mm on a full-frame sensor. For repeatability the following table gives the selected image positions at 635 px display width. Multiply each image coordinate by 2136 / 635 and round to 0.1 px. The 3D columns are model assumptions in metres.

| Landmark | East | Up | South | Display x | Display y | Use |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Trumeau foot | 38.70 | 0.15 | −26.08 | 316 | 915 | Fit |
| West threshold | 36.89 | 0.12 | −25.63 | 352 | 902 | Fit |
| East door head | 40.51 | 5.00 | −25.63 | 264 | 698 | Fit |
| West door head | 36.89 | 5.00 | −25.63 | 347 | 711 | Fit |
| West plinth | 35.637 | 0.15 | −26.13 | 409 | 895 | Fit |
| Tympanum apex | 38.70 | 7.48 | −26.01 | 311 | 624 | Fit |
| Stepped relief | 38.70 | 10.55 | −26.10 | 320 | 521 | Fit |
| East gallery foot | 43.26 | 11.95 | −26.15 | 223 | 398 | Fit |
| West gallery foot | 34.14 | 11.95 | −26.15 | 408 | 506 | Fit |
| North gable tip | 38.70 | 34.00 | −25.65 | 302 | 47 | Fit |
| Tower finial | 20 | 59 | −21.8 | 396 | 65 | Fit |
| Tower crown | 20 | 42 | −21.8 | 412 | 202 | Fit |
| Relief divider | 38.70 | 6.121 | −25.995 | 308 | 669 | Check |
| Centre lintel | 38.70 | 5.12 | −26 | 310 | 703 | Check |
| East gallery crest | 43.26 | 14.46 | −26.30 | 223 | 324 | Check |

Run the cathedral refinement in the [Lab camera module](../../../../../../../apps/asset-lab/landmark-camera.js) on the fit rows in order. Use the seed `[49, 1.63, -35, 226, 24, 67.44, 0, 0]` and prior scales `[5, 0.32, 5, 20, 8, 4, 0.049, 2]`. The final pose is `[54.89203, 1.74775, -37.73520, 234.24666, 27.21782, 67.55879, -0.00993, -1.18133]`. Fields follow the [camera table](registration.md#all-camera-positions-and-directions). The checks stay outside refinement.

| Included fit rows | Fit error | Three check errors, mean | Bearing | Field |
| --- | ---: | ---: | ---: | ---: |
| First 7 | 0.964% | 2.513% | 225.48° | 68.58° |
| First 9 | 1.405% | 1.470% | 230.99° | 66.63° |
| First 10 | 1.413% | 1.795% | 231.01° | 68.46° |
| All 12 | 1.396% | 1.849% | 234.25° | 67.56° |

The tower points move the lens appreciably. The trial gives a 53 px horizontal separation for the revised glass against roughly 54 px between the observed edges. Vertical offsets of 10–18 px remain at those edges. Use this station for an unscored visibility test only. It contributes neither a fitted match nor an independent photograph.

A separate trial at KE-WM-80649081 retained the eight pixels and two checks. Moving the trumeau, dial, gallery and east aisle head to their revised depths gave 1.084% fit and 1.181% check against 1.025% and 1.164% previously. The registered pose stays unchanged. The permanent points need an independent section through the entrance and tower and a clearer sightline to the aisle.

## Connecting the outside to the inside

- KE-DSA-02 shows the western return as a blind pointed field. Two distinct narrow two-light windows stand below it on either side of a projecting pier. The separate pair of dark slots below the low tower dial belongs to the stair wall. KE-WM-192136 shows a door offset to the left below them. The interior route from this door remains unverified.
- In KE-WM-53025455 inspect the east head near (555, 3440) on the 3888 × 5845 original. Three mullions, four lights and an interlaced stone head sit behind an outer arch. The relationship repeats in KE-WM-80649081 and the upward view KE-FM-335227. One shared four-light profile now fills both faces at z = −19.88 m, with a 17.60 m sill and 21.47 m crown. Exterior glass and the separate illuminated lining approximate the two exposures. The actual glass and lead pattern still need a closer source.
- At the southern stair, rays through (232, 88) and (239, 72) at 347 px wide in KE-WM-41185465 previously reached exterior masonry at z = 5.78 m. Turn the plaster lining behind the winders and end its shaft at the upper landing. Verify the top of the shaft in KE-FM-335227 and the figure and grille in the first frame. The inscription remains incomplete. Retain the original independent red cross and sill checks.

The [geometry tests](../../../../../../../tests/kosice-cameras.test.js) exercise these sightlines in the composed square. They check the intended physical parts and occlusions. They cannot certify workmanship, capture date or visual parity.

## Parts in the Lab

Open a row to inspect its materials and place in the [cathedral hierarchy](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth). The 18 paths introduced in rounds 26–32 extend `landmark.sk.kosice.ke-elisabeth`. The 92 existing IDs and all 44 camera links keep their original targets. A view belongs to the subject it was registered against, so a detail visible in that view can have its own path without a camera attached.

| Part | Path below the cathedral |
| --- | --- |
| Two pairs of lancets on the north flank | [`exterior.aisles.north.paired`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.exterior.aisles.north.paired) |
| Pier between the two windows | [`exterior.aisles.north.paired.pier`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.exterior.aisles.north.paired.pier) |
| North wall of the Žigmund tower | [`exterior.tower.sigismund.north`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.exterior.tower.sigismund.north) |
| Stepped supports beside the low clock | [`exterior.tower.sigismund.north.buttresses`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.exterior.tower.sigismund.north.buttresses) |
| Lower dial | [`exterior.tower.sigismund.north.dial`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.exterior.tower.sigismund.north.dial) |
| Offset stair door | [`exterior.tower.sigismund.north.entrance`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.exterior.tower.sigismund.north.entrance) |
| Two small openings below the dial | [`exterior.tower.sigismund.north.slits`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.exterior.tower.sigismund.north.slits) |
| Buttresses flanking the north gallery | [`exterior.transept.north.buttresses`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.exterior.transept.north.buttresses) |
| Recessed four-light head on the east | [`exterior.transept.north.clerestory.east`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.exterior.transept.north.clerestory.east) |
| Blind western return | [`exterior.transept.north.clerestory.west`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.exterior.transept.north.clerestory.west) |
| Two high pairs and the lower middle pair | [`exterior.transept.north.gallery`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.exterior.transept.north.gallery) |
| Spouts at the ends of the parapet | [`exterior.transept.north.gallery.spouts`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.exterior.transept.north.gallery.spouts) |
| Two doors and lintel | [`exterior.transept.north.portal.doors`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.exterior.transept.north.portal.doors) |
| Outer stone mouldings | [`exterior.transept.north.portal.surround`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.exterior.transept.north.portal.surround) |
| Window over the north portal | [`exterior.transept.north.window`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.exterior.transept.north.window) |
| Four-light tracery | [`exterior.transept.north.window.tracery`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.exterior.transept.north.window.tracery) |
| Iron screen near the south stair | [`interior.gallery.south.west-return.screen`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.interior.gallery.south.west-return.screen) |
| Standing figure beside the grille | [`interior.gallery.south.west-return.statue`](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.interior.gallery.south.west-return.statue) |
