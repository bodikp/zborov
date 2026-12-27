# St Elisabeth · 2026 camera registration

[Model decision](brief.md) · [Camera stability](stability.md) · [Measurements](../../../cameras.json) · [Photo Lab](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-43591043) · [EXIF and duplicate audit](../../../../../../../evidence/collections/kosice/cathedral-audit.md) · [Roof grid](../../../cathedral-survey.md)

## Current comparison set

The [41 fits](../../../cameras.json) and [four estimated cameras](../../../register.mjs) use one metre frame. Columns in each pose give east, height, south, yaw clockwise from local north, pitch, vertical field, vertical shift in frame heights and roll. Angles are degrees. Keep all 20 [validation photographs](reviews/validation-57.md) separate from modelling and fitting. A fitted pose describes an image in this model, with no surveyed camera position implied.

| Fit set | Fit marks | Separate checks | Fit < 1% | Checks < 2% | Both |
| --- | ---: | ---: | ---: | ---: | ---: |
| 20 exterior | 182 | 39 | 8 | 15 | 7 |
| 21 interior | 217 | 51 | 15 | 13 | 11 |
| 41 total | 399 | 90 | 23 | 28 | 18 |

Use the unrounded mean of Euclidean pixel errors divided by the full display-oriented width, separately per photograph and set. Run `node places/sk/localities/kosice/register.mjs` to list all fits.

### Crossing from the west and south

Round 42 uses the [upper end of the cross](../../../cathedral-survey.md#tip-and-louvres-from-the-street) in six photographs. All six are refitted from their original seeds. In KE-WM-11314642 and KE-WM-11395408 also mark the foot of the south corner of Hlavná 32. The frontage in [MP-180](../../../plan.js) ends at (−6.93, 0, −11.16). Use (474, 2697) and (717, 1227) in the respective frames. The first corner is partly obscured. The eaves and the opposite return have uncertain height. Keep them outside both sets. All 90 separate check marks stay unchanged.

| Photograph | Round 41 fit / check % | Round 42 fit / check % |
| --- | ---: | ---: |
| KE-WM-192132 | 1.874 / 1.756 | 1.195 / 1.584 |
| KE-WM-11372359 | 2.035 / 1.860 | 1.694 / 1.807 |
| KE-WM-8189793 | 2.210 / 4.250 | 1.581 / 4.229 |
| KE-WM-11314642 | 2.692 / 2.131 | 1.736 / 2.104 |
| KE-WM-11395408 | 1.497 / 1.741 | 1.315 / 1.751 |
| KE-WM-73485574 | 0.883 / 1.631 | 0.994 / 1.538 |

Before adding the street corner, the long view KE-WM-11395408 solved at (−70.60, 1.65, 21.91), with 1.214% fit and 1.983% check. A ray to the visible tower door at (14.05, 1.433, −23.09) struck Hlavná 32. Adding the corner gives the less precise fit below, with both door and barred window visible. The upper yellow corner and the other side of the street were tried separately. Their height assumptions worsened the fit. Check errors were visible during diagnosis. Neither check entered the optimiser.

In round 42 the station in KE-WM-73485574 moves 8.6 m and the fitted vertical field expands from 46.86° to 58.73°. The camera passes the two numerical limits but remains [unstable](stability.md). EXIF gives 22 mm on a Canon EOS 500D. The crop and vertical correction are uncertain. Keep the close view for the porch and test the roof in less shifted frames.

### The south gallery and window

The lower ledge in KE-WM-192132, KE-WM-11372359 and KE-WM-8189793 ends at the balustrade between the shafts. The old model used the outer corners of the full wall for these three pairs of marks. The steep close view KE-WM-11119443 had a narrower span but shared the old height and plane. Retain all original pixel coordinates. Update the corresponding model locations for the four components below. No check coordinates, lens priors or camera seeds changed.

| Feature | East relative to x = 38.60 m | Height | South |
| --- | ---: | ---: | ---: |
| Finial | 0 | 30.32 | 12.201 |
| Top of glass | 0 | 20.44 | 11.99 |
| Four-light sill | ±1.44 or centre | 14.00 | 12.09 |
| Underside of gallery | ±3.08 | 11.14 | 12.54 |

For the gallery corners take (1120, 1312) and (1424, 1306.7) in KE-WM-192132. Intersect the round 42 rays with the plane 0.681 m ahead of the main face. The centre row at 1310 suggests 10.96 m elevation. The corresponding middle rows 1469 and 625 in KE-WM-11372359 and KE-WM-8189793 give 11.08 and 11.06 m. A shift of a few tenths in depth matters much more in KE-WM-11119443. Its lower edge implies only 10.05 m on that plane. The adopted section approximates the three broader angles. Count the four openings, each 1.54 m wide in the model. Width and depth need direct measurement.

| Photograph | Round 42 fit / check % | Round 44 fit / check % |
| --- | ---: | ---: |
| KE-WM-192132 | 1.195 / 1.584 | 0.490 / 1.507 |
| KE-WM-11372359 | 1.694 / 1.807 | 1.474 / 1.796 |
| KE-WM-8189793 | 1.581 / 4.229 | 0.913 / 4.871 |
| KE-WM-11119443 | 2.254 / 1.552 | 1.735 / 3.438 |
| KE-WM-8540696 | 1.516 / 2.586 | 1.454 / 2.593 |
| KE-WM-25282218 | 0.684 / 1.572 | 0.556 / 1.614 |
| KE-WM-73485574 | 0.994 / 1.538 | 0.933 / 1.524 |

All seven mean fits improve. KE-WM-192132 now meets both limits. KE-WM-8189793 meets the fit threshold but the separate error rises to 4.87%. The close photograph KE-WM-11119443 loses the check threshold. Its sharp tilt makes it particularly sensitive to the difference between the underside, the pierced front and the window plane. Recheck the lateral returns and expose the original resolution before adopting a surveyed depth. The [crossing comparison](../../../cathedral-survey.md#after-the-southern-façade-refit) remains open.

### North entrance

Round 28 keeps all native image measurements and all check coordinates. The former close view assigned an entire building section to the wall plane and put the centre 10 cm west of its neighbours. Both frontal views now share the inner corners of the jambs at x = 38.70 ± 1.81 m. The thresholds sit 23 cm in front of the main face at y = 0.12 m and the soffit ends 25 cm forward at y = 5.05 m. The outer plinths at 38.70 ± 3.063 m return 73 cm. Use 61 cm for the relief apex, 60 cm for the centre lintel and 70 cm for the projecting head of the scene. The 2015 oblique KE-WM-41185511 supplies the thresholds, plinths and relief depths. These are model coordinates and the head depth is inferred.

| Frame | Round 25 fit / check % | Round 28 fit / check % | Limits |
| --- | ---: | ---: | --- |
| KE-WM-11083245 | 1.293 / 0.507 | 0.676 / 1.386 | Both within, larger check residual |
| KE-WM-53024365 | 0.478 / 1.315 | 0.790 / 0.893 | Both within, larger fit residual |

The two original checks in KE-WM-11083245 still refer to x = 38.60 on the former wall plane. They test the older section, with a systematic offset from the revised trumeau. Neither check entered refinement. The closer image retains a large vertical shift and little depth leverage. The projected figure positions offer a further visual check only, since their heights and spacing also depend on these photographs.

KE-WM-41185513 gives an additional visibility test from the east. The twelve trial anchors yield 1.40% fit, three check marks 1.85%. The lower right plinth, upper stonework and oblique lens remain uncertain. Keep this image in supporting evidence. It has no scored camera. The [north section](north-section.md) records the marks and alternatives. Removing the sixth point from KE-WM-11083245 shifts the eye by 1.43 m in the [stability test](stability.md). No validation photographs entered this work.

### Round 25 · 4f383b6

From round 18 to 25 only three fitted stations changed. All check coordinates stayed fixed.

| Photograph | Fit + check marks | Round 18 fit / check % | Round 25 fit / check % | Current pose |
| --- | ---: | ---: | ---: | --- |
| KE-FM-335227 | 10 + 2 | 0.78 / 4.95 | 0.76 / 4.20 | `39.011 1.593 -9.38 0.633 86.777 103.749 -0.008 -90.616` |
| KE-DSA-34 | 17 + 2 | 0.98 / 1.14 | 0.98 / 1.17 | `63.072 10.929 -11.804 135.273 78.292 82.054 -0.035 45.209` |
| KE-DSA-09 | 19 + 2 | 0.79 / 1.79 | 2.67 / 2.89 | `24.197 8.95 -6.925 82.392 0.155 86.162 0.085 -0.023` |

### Near-vertical portrait

Four straight edges of the clustered shafts in KE-FM-335227 meet near **(318.91, 503.44)** in the published 683 × 1024 frame. Starting from each pair below, sample every integer x. Take the strongest negative y gradient within three pixels of the line after a 0.8 px Gaussian blur. Fit the subpixel minimum using its two neighbours. Regress y on x with a soft L1 loss at 0.35 px. The intersection is the least-squares solution of the four line equations.

| Edge endpoints, px | Slope | Intercept, px | Median absolute y residual, px |
| --- | ---: | ---: | ---: |
| (20,256) to (154,367) | 0.8271 | 240.0 | 0.12 |
| (20,751) to (154,640) | −0.8309 | 768.3 | 0.07 |
| (530,344) to (655,250) | −0.7540 | 744.0 | 0.17 |
| (530,675) to (655,776) | 0.8133 | 243.7 | 0.06 |

Omitting one line at a time gives x from 318.71 to 319.10 and y from 503.28 to 503.59. This measures internal agreement. Lens correction, the selected arrises and post-processing could still bias every line.

The previous ±45° roll limit forced a nearly vertical lens onto the 89° pitch boundary. Permit ±180° in the cathedral frame only. Start with a quarter turn, image top towards the choir, an initial pixel focal length around 400 and a shift of (503.44 − 512) / 1024. The 22.59 px horizontal offset from image centre suggests a pitch near 86.75°. Retain a 0.35° prior scale for pitch. Keep the ten ceiling points. The final vertical projects to (318.87, 503.99). This is a check of the seeded orientation. It cannot count as independent evidence.

At the earlier 275 px comparison width the unchanged suspension axis (38.95, 5.57, −9.5) now projects to (133.27, 205.39). The observed centre near (132, 208) is 1.05% of width away, down from 14.96%. The lamp was excluded from the fit. The retained organ checks still miss by 4.20%. In KE-DSA-34 relaxing the same roll limit moves the lens by 0.209° in roll. The exposed south-head mark still depends on the chosen bay. The earlier x = 64.10 m gives 3.18% at that mark and x = 65.45 m gives 1.65%.

### Elevated nave

KE-DSA-09 once passed both limits on nine marks concentrated in the sanctuary and pulpit. It lost both framing piers. Add ten nearer observations using the 1775 × 2560 original displayed proportionally at width 608. Keep those nine marks and the two separate checks on the canopy underside and altar base. The new points include the high north transept window and panel ends, two arcade heads, the foot of the far pier and the two moulded courses meeting each near pier. The window crown behind the shaft and the northern course ends have especially uncertain positions. These are inferred junctions.

| Station | Original nine | Ten nearer marks | All 19 | Two checks |
| --- | ---: | ---: | ---: | ---: |
| Round 18 | 0.79% | 32.83% | 17.65% | 1.79% |
| Round 23 onward | 1.32% | 3.88% | 2.67% | 2.89% |

An unconstrained trial entered the organ case. Start just east of the projecting pipes at x = 24.27 m, with a provisional 0.083 m prior scale to keep the eye clear. The support and height of the real camera remain unknown. Shifting the seed to 24.58 or 25.20 m gives 2.81 / 2.78% or 3.10 / 2.59%. The retained pose restores both piers and includes the pew break and the chair group. Its projected lamp centre now misses by 1.51% at 420 px. All seating and the lamp remain outside the solve. The window still sits low, the aisle opens too far and the gallery end enters the left edge. Keep this as a failed tolerance test, pending a dimensioned transverse section or another elevated photograph.

### North interior and the threshold

KE-WM-43743100 shows the whole wall on 23 September 2015. Use the 3072 × 4608 frame. EXIF records 20 mm and a 30 mm full-frame equivalent. The nominal portrait field is 61.93°. Transfer the two door heads from the outer portal at height 5.05 m, then both edges at the window sill, both spring points and its apex from the outer window. The two depth planes differ by just 6 cm. All seven marks can constrain a single elevation while leaving lens and viewing distance ambiguous.

The first solve gives 63.07°, 0.706% fit and 2.143% check. The lintel centre and middle mullion at the sill miss by about 19 and 8 px. The threshold is partly hidden and misses by 171 px, mostly vertical. Leave all three checks out of refinement. The floor level, entrance depth and modelled height need a measured section. Deleting the west door head moves the eye 0.98 m and misses that mark by 3.32%.

With the same seven marks and a tighter 1.4° lens prior, the fit is 0.727% and the check is 1.948%. With a 13° prior they are 0.642% and 2.294%. These sensitivity runs were made with the check results visible. Keep the original seed and scales in the [measurement file](../../../cameras.json), including the missed target.

Intersect the first pose with z = −24.56 m using the [north section method](north-section.md). At 580 px display width use (76, 548) and (492, 548) for the lower corners, (102, 311) and (473, 291) for the painted upper edge, then (108, 295) and (466, 275) for the bottom of the frieze and (119, 222) and (463, 199) for its top. The lower span ranges from 7.59 to 7.98 m. The main field rises from 5.10 to about 10.54 m. The upper three panels span approximately 10.97 to 13.07 m in height. These dimensions are inferred from this camera and do not independently validate it.

### Two supporting views with obstructed stations

The two undated [gallery originals](../evidence.md) are 1775 × 2560. Mark the full frames at 710 px wide and multiply both coordinates by 2.5. The [trial record](reviews/visibility-trials.json) preserves the native points and check pixels. Use the same refinement as for the registered views, once from each seed with its listed prior scales. Only the station assumptions change between solves. The three separate checks per photograph never enter the fit.

| Source | Fit marks | Initial fit / check | First obstruction | Visible fit / check | Revised east, up, south in m | Bearing, pitch, vertical field |
| --- | ---: | ---: | --- | ---: | --- | --- |
| KE-DSA-21 | 12 | 1.882% / 3.271% | West frontage and street furniture | 2.032% / 3.661% | −29.09, 1.78, 3.95 | 71.66°, −3.58°, 70.46° |
| KE-DSA-06 | 9 | 1.662% / 1.460% | Pier about 0.4 m from the lens | 1.700% / 1.830% | 43.97, 1.66, −5.11 | 0.54°, 23.71°, 57.55° |

Render both stations against the complete block at 076938d. The numerically better fits hide the subjects. Restricting the stations to the open street and aisle restores the views at the cost of a larger residual. Neither trial meets the fit target. Both guide inspection of local features only and remain outside the scored cameras and validation set.

In the west photograph the stair door and slit line up about 70 native pixels left of the high lancet. The revised pose projects roughly 60 px separation, with the whole group too far right and low. Check that offset separately from the adjacent façade. In the pulpit view all marks are on the same fitting. They constrain the rim and basket much more tightly than the surrounding arcade or the thickness of the carved fields. Use a measured bay before interpreting either station as a physical measurement.

### South porch close-up · round 46

KE-WM-11118786 remains support. For the [two trials](reviews/porch-trials.json) use the round 45 geometry at d9ea6f1. In the 2816 × 2112 frame mark the two outer arch peaks, two shield shoulders, two deeper pointed heads, two smaller canopy peaks and two outer spring points. Reserve two points on the pendant and one inner spring. None of these three entered the fit. EXIF records a 5.8 mm lens and 5 August 2010. The catalogue gives 31 July.

| Prior on eye height | Eye in metres | Vertical field | Fit % | Check % | Largest station change omitting one control |
| --- | --- | ---: | ---: | ---: | ---: |
| 0.32 m | 38.60, 5.19, 16.97 | 43.95° | 1.268 | 3.472 | 4.05 m |
| 0.046 m | 38.61, 1.66, 20.95 | 29.82° | 2.783 | 3.683 | 1.45 m |

The first station requires an unsupported elevated viewpoint. At standing height the two shoulders project 75 and 83 pixels too far towards the centre at 1232 pixels wide. The separation between front and rear elements needs an oblique measurement. Keep the full frame and both failures outside the scored set. Neither solution establishes porch depth.

### The Alžbetina camera and kerb · round 47

The [pedestrian area](../../../plan.js) from MP-180, way 919283019, shares vertices with Alžbetina 4 and 6. Between (−64.41, 28.87) and (−71.46, 31.40) the southern edge passes within 5 cm of the round 42 station (−65.756, 29.313). At window height the rebuilt shop overlaps the camera. The mapped edge is a useful limit on possible positions. It does not locate individual lamps.

For KE-WM-11395408 start at (−64, 1.65, 24.2), roughly 4.5 m inside the pedestrian area. Allow one metre along either plan axis in the position prior, as in the other short street fits. The street needs to clear the west stair and place the dominant lamp near the right edge. Estimate the lamp row from the three west photographs. Do not add movable objects as surveyed controls. Use the original ten fit pixels and two checks. Fit worsens from 1.315% to 1.429%. Check mean changes from 1.751% to 1.699%. The tight prior explains much of the improvement in [omission stability](stability.md). The lamp positions and absolute scale remain provisional.

The [plan generator](../../../measure-block.py) retains both sides of the street out to Bočná. Use the longer wall chords for the shop templates. The short step of Hlavná 30 and the overlap at the two corner buildings are simplified. Storeys, bays, lamps and benches draw on KE-WM-11314642, KE-WM-11395408 and KE-WM-93843435. Paint and shop uses differ between visits. There is no confirmation of the 2026 tenants, kiosk or wiring.

### Testing the full street depth · round 52

KE-WM-93843435 was within both limits at (−79.00, 1.65, 29.01). All seven controls and both checks were on the cathedral. At the [surveyed shopfronts](../../../alzbetina.md) the old pose places the eastern corner of No. 4 about 1,098 pixels too far left in the 5,343 pixel frame. It shows nearly all of No. 4 and some of No. 6 while the photograph shows only the edge of the ochre shop. Refit with the same seed and a broader 11 m plan prior as in KE-WM-11314642. Preserve the old marks and both checks. Append these seven reference points in order, at full resolution.

| Mark | Feature | x, y, z m | Pixel column, row |
| --- | --- | --- | --- |
| 8 | No. 3, east end below cornice | −52.79, 13.73, 5.24 | 1181, 1191 |
| 9 | No. 3, east foot | −52.79, 0, 5.24 | 1172, 3099 |
| 10 | No. 3, west foot | −62.41, 0, 8.83 | 395, 3231 |
| 11 | No. 4, east roof edge | −58.40, 8.72, 26.47 | 5030, 1068 |
| 12 | No. 3, west end below cornice | −62.41, 13.73, 8.83 | 411, 205 |
| 13 | Hlavná 32, south foot | −6.93, 0, −11.16 | 2117, 2946 |
| 14 | Hlavná 30, north foot | −0.81, 0, 5.24 | 3111, 2942 |

The first four rough preview readings gave about 1.01% fit. They were superseded by the native marks. With the five near marks fit was 1.147%, with all seven 1.127%. The original checks rise from 0.077% to 0.539%. The old fit was 0.536%. **The full-depth solve misses the fit threshold.** Even now the ochre corner projects 141 px left. Dropping it moves the eye by 1.43 m and misses that corner by 8.04%. The edge of the cornice projects beyond the wall. Ground contacts are partly masked by downpipes and pedestrians. The terrain at Nos. 3 and 4 is about 0.2 m higher than the cathedral threshold in the first-cycle grid. Retain the common zero plane until a continuous street profile can replace it. Do not use the two central check points as a claim of accuracy at the edges.

### All camera positions and directions

Choose a photograph to open its uncropped Lab comparison. Read the eye as east, height and south in metres. Direction gives clockwise bearing from local north and pitch above the horizon. These are model coordinates. The vertical field, shift and roll complete the projection. Open the camera editor for full precision. The estimates use no control marks and have no measured error.

The last column names each missed threshold using unrounded errors. A dash in both error columns identifies an estimate. Both checks and the visible correspondence still matter when the thresholds pass.

#### Exterior

| Photograph | Eye, m | Bearing, pitch ° | Field ° | Shift | Roll ° | Marks + checks | Fit % | Check % | Fit status |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| [KE-WM-192132](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-192132) | 35.94, 1.68, 66.06 | 3.19, 16.90 | 38.38 | 0.0014 | -1.33 | 9 + 2 | 0.490 | 1.507 | Within limits |
| [KE-WM-11372359](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11372359) | 40.00, 1.78, 84.46 | 4.84, 12.38 | 36.57 | 0.0060 | 1.21 | 16 + 2 | 1.474 | 1.796 | Fit high |
| [KE-WM-8189793](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-8189793) | 24.60, 1.81, 40.19 | 18.99, 30.36 | 41.24 | -0.0095 | -0.06 | 10 + 2 | 0.913 | 4.871 | Check high |
| [KE-WM-11119443](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11119443) | 38.64, 1.57, 17.13 | 0.22, 63.18 | 39.36 | 0.0029 | -0.31 | 7 + 2 | 1.735 | 3.438 | Both high |
| [KE-WM-11314642](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11314642) | -76.91, 1.63, 23.54 | 70.85, 13.90 | 33.86 | 0.0195 | -1.36 | 11 + 2 | 1.736 | 2.104 | Both high |
| [KE-WM-11395408](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11395408) | -63.95, 1.62, 24.46 | 65.20, 14.76 | 37.76 | 0.0204 | -0.71 | 10 + 2 | 1.429 | 1.699 | Fit high |
| [KE-WM-192136](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-192136) | -6.82, 1.78, -42.28 | 129.13, 3.33 | 76.06 | 0.4115 | 0.22 | 9 + 1 | 3.243 | 0.709 | Fit high |
| [KE-WM-11083245](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11083245) | 39.04, 2.01, -34.44 | 180.03, 4.85 | 69.08 | 0.2375 | -0.01 | 8 + 2 | 0.676 | 1.386 | Within limits |
| [KE-WM-3915086](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-3915086) | 89.47, 1.66, 12.55 | 301.80, 16.78 | 63.19 | 0.0136 | 2.17 | 8 + 2 | 1.668 | 1.289 | Fit high |
| [KE-WM-8540696](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-8540696) | 48.12, 1.61, 75.73 | 351.36, 19.10 | 33.92 | -0.0378 | 1.60 | 11 + 2 | 1.454 | 2.593 | Both high |
| [KE-WM-10959273](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-10959273) | 192.96, 44.00, 245.03 | 329.69, -4.29 | 16.39 | 0.0004 | -1.01 | 6 + 2 | 1.397 | 4.152 | Both high |
| [KE-WM-25282218](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-25282218) | 30.76, 1.69, 54.96 | 7.10, 11.61 | 42.72 | 0.1842 | 0.46 | 7 + 2 | 0.556 | 1.614 | Within limits |
| [KE-WM-41185511](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-41185511) | 35.07, 1.63, -41.87 | 171.20, 14.04 | 65.70 | -0.0117 | -0.24 | 8 + 2 | 0.806 | 0.803 | Within limits |
| [KE-WM-53024365](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-53024365) | 38.72, 1.62, -40.03 | 180.19, 20.93 | 70.88 | 0.0282 | -0.01 | 8 + 2 | 0.790 | 0.893 | Within limits |
| [KE-WM-53530624](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-53530624) | 90.51, 1.63, 14.87 | 298.90, 25.71 | 43.37 | -0.0102 | -0.34 | 8 + 2 | 1.471 | 1.661 | Fit high |
| [KE-WM-54777435](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-54777435) | 91.16, 1.72, 25.56 | 315.62, 19.36 | 53.58 | 0.0080 | 1.24 | 9 + 2 | 2.186 | 1.963 | Fit high |
| [KE-WM-73485574](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-73485574) | 34.72, 1.52, 39.08 | 5.82, 7.09 | 56.89 | 0.2928 | -2.02 | 7 + 2 | 0.933 | 1.524 | Within limits |
| [KE-WM-80649081](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-80649081) | 68.07, 1.67, -47.21 | 209.07, 1.17 | 72.53 | 0.3539 | 0.99 | 8 + 2 | 1.025 | 1.164 | Fit high |
| [KE-WM-93843435](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-93843435) | -77.15, 1.80, 24.27 | 70.17, 2.86 | 42.85 | 0.2444 | -0.17 | 14 + 2 | 1.127 | 0.539 | Fit high |
| [KE-WM-139698967](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-139698967) | -9.88, 1.67, -48.40 | 133.02, 13.89 | 60.00 | 0.2048 | 0.76 | 8 + 2 | 0.826 | 1.541 | Within limits |
| [KE-WM-130153898](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-130153898) | 42.00, 1.62, 75.00 | 4.50, 14.00 | 43.00 | 0.0000 | 0.00 | — | — | — | Estimate |

#### Interior

| Photograph | Eye, m | Bearing, pitch ° | Field ° | Shift | Roll ° | Marks + checks | Fit % | Check % | Fit status |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| [KE-FM-335231](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-FM-335231) | 57.63, 1.70, -9.66 | 270.72, 15.80 | 81.70 | 0.0162 | -0.19 | 8 + 2 | 0.944 | 6.867 | Check high |
| [KE-FM-335233](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-FM-335233) | 39.26, 1.74, -9.55 | 270.09, -1.13 | 102.08 | 0.0824 | -0.18 | 8 + 2 | 0.465 | 1.069 | Within limits |
| [KE-WM-62898223](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-62898223) | 39.41, 1.91, -9.90 | 268.80, 33.89 | 60.69 | 0.0121 | -0.39 | 8 + 2 | 0.967 | 1.830 | Within limits |
| [KE-WM-43599052](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-43599052) | 32.93, 1.63, -9.38 | 271.71, 44.26 | 47.09 | 0.0017 | -1.17 | 8 + 2 | 0.706 | 0.698 | Within limits |
| [KE-WM-43591043](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-43591043) | 26.10, 1.67, -8.83 | 85.24, 11.70 | 68.54 | 0.0516 | -0.98 | 8 + 2 | 1.817 | 3.958 | Both high |
| [KE-WM-81303443](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-81303443) | 45.07, -3.42, -19.59 | 94.14, -5.12 | 48.38 | -0.0010 | -0.47 | 9 + 3 | 0.653 | 0.873 | Within limits |
| [KE-WM-11243155](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11243155) | 43.87, -3.42, -19.58 | 96.42, 0.42 | 43.86 | 0.0412 | -0.61 | 9 + 3 | 0.396 | 1.442 | Within limits |
| [KE-WM-57758781](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-57758781) | 19.91, 36.18, -19.21 | 3.79, 26.35 | 54.37 | 0.0083 | -0.28 | 8 + 2 | 1.656 | 2.495 | Both high |
| [KE-FM-335215](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-FM-335215) | 19.08, 35.61, -18.73 | 26.18, 15.43 | 83.61 | -0.0167 | -0.96 | 8 + 3 | 1.068 | 5.658 | Both high |
| [KE-WM-41185465](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-41185465) | 40.94, 1.91, -7.64 | 184.76, 27.96 | 65.13 | -0.0480 | -1.63 | 21 + 5 | 0.918 | 2.551 | Check high |
| [KE-FM-335234](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-FM-335234) | 44.07, 1.75, -5.13 | 359.65, 23.39 | 56.37 | -0.0288 | -0.60 | 10 + 3 | 1.167 | 1.855 | Fit high |
| [KE-WM-131361300](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-131361300) | 46.50, 1.72, -0.38 | 353.26, 16.95 | 51.22 | 0.0045 | 0.86 | 10 + 3 | 0.959 | 1.653 | Within limits |
| [KE-DSA-07](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-DSA-07) | 59.50, 1.99, -9.50 | 270.44, -3.23 | 72.45 | 0.3493 | 0.14 | 8 + 2 | 0.791 | 1.042 | Within limits |
| [KE-DSA-09](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-DSA-09) | 24.20, 8.95, -6.93 | 82.39, 0.15 | 86.16 | 0.0854 | -0.02 | 19 + 2 | 2.665 | 2.891 | Both high |
| [KE-WM-11119311](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11119311) | 53.37, 1.76, -9.50 | 89.98, 55.75 | 32.79 | 0.0110 | 0.21 | 15 + 2 | 0.872 | 0.948 | Within limits |
| [KE-WM-43587403](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-43587403) | 45.66, 1.62, -9.47 | 88.62, 14.97 | 48.62 | -0.0012 | 0.19 | 8 + 2 | 0.802 | 1.916 | Within limits |
| [KE-WM-43674207](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-43674207) | 32.92, 1.76, -9.51 | 269.18, 22.82 | 35.78 | 0.0039 | -0.13 | 7 + 2 | 0.952 | 0.782 | Within limits |
| [KE-FM-335227](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-FM-335227) | 39.01, 1.59, -9.38 | 0.63, 86.78 | 103.75 | -0.0081 | -90.62 | 10 + 2 | 0.758 | 4.203 | Check high |
| [KE-WM-41185472](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-41185472) | 49.57, 1.77, -10.28 | 264.21, 23.36 | 63.18 | 0.0119 | -0.28 | 11 + 2 | 1.392 | 1.898 | Fit high |
| [KE-DSA-34](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-DSA-34) | 63.07, 10.93, -11.80 | 135.27, 78.29 | 82.05 | -0.0349 | 45.21 | 17 + 2 | 0.983 | 1.166 | Within limits |
| [KE-WM-43743100](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-43743100) | 39.77, 1.47, -12.06 | 355.75, 25.22 | 63.07 | -0.0003 | 0.99 | 7 + 3 | 0.706 | 2.143 | Check high |
| [KE-WM-41185467](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-41185467) | 53.00, 1.62, -10.10 | 261.00, 8.00 | 52.00 | 0.0000 | 0.00 | — | — | — | Estimate |
| [KE-FM-335230](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-FM-335230) | 52.10, 1.57, -9.50 | 90.00, 23.00 | 71.00 | 0.0000 | 0.00 | — | — | — | Estimate |
| [KE-WM-11314964](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11314964) | 38.60, 5.36, 2.97 | 180.00, -59.00 | 62.00 | 0.0000 | 0.00 | — | — | — | Estimate |

## Round 18 · aa573b3

[Forty fitted views](../../../cameras.json) and four estimates share the same [camera register](../../../register.mjs). The pose lists local east, height and south in metres, yaw clockwise from local north, pitch and vertical field in degrees, vertical shift in frame heights and roll in degrees. The 20 separate [validation photographs](reviews/validation-18.md) have no fitted station. Most inventory images lack enough evidence for a precise direction and position.

| Fitted photographs | Fit marks | Separate checks | Fit below 1% | Checks below 2% | Both |
| --- | ---: | ---: | ---: | ---: | ---: |
| 20 exterior | 175 | 39 | 6 | 16 | 6 |
| 20 interior | 200 | 48 | 15 | 14 | 12 |
| 40 total | 373 | 87 | 21 | 30 | 18 |

Count the two thresholds on unrounded mean pixel distances divided by uncropped width, separately per photograph. Every station has at least six fitting marks. Check pixels stay outside the objective. Changes to the physical interpretation of some points after seeing discrepancies make these diagnostic checks. The whole validation frames stayed outside this work. Compare the earlier decisions below before treating a lower number as a better camera.

| Photograph | Fit + check marks | Round 10 fit / check % | Current fit / check % | Current pose |
| --- | ---: | ---: | ---: | --- |
| KE-WM-11372359 | 16 + 2 | 1.65 / 1.48 | 2.03 / 1.86 | `40.091 1.773 83.523 4.914 12.86 36.967 0.001 1.494` |
| KE-WM-43591043 | 8 + 2 | 1.54 / 3.96 | 1.82 / 3.96 | `26.101 1.673 -8.831 85.236 11.699 68.538 0.052 -0.984` |
| KE-WM-41185465 | 21 + 5 | 2.02 / 6.67 | 0.92 / 2.55 | `40.942 1.913 -7.641 184.759 27.961 65.131 -0.048 -1.626` |
| KE-DSA-09 | 9 + 2 | 0.57 / 1.77 | 0.79 / 1.79 | `28.571 9.069 -8.071 82.457 -0.738 94.953 0.089 -0.161` |
| KE-WM-11119311 | 15 + 2 | 0.91 / 0.96 | 0.87 / 0.95 | `53.373 1.761 -9.504 89.981 55.747 32.791 0.011 0.212` |
| KE-DSA-34 | 17 + 2 | 1.05 / 1.92 | 0.98 / 1.14 | `63.091 10.925 -11.804 135.48 78.366 82.068 -0.035 45` |
| KE-WM-8540696 | 11 + 2 | 0.83 / 0.55 | 1.52 / 2.59 | `48.107 1.613 75.761 -8.622 19.092 33.906 -0.038 1.598` |

### Choir net and window heads

KE-WM-11119311 and KE-DSA-34 now use eight further lateral junctions each. Both sides of four successive diamonds lie 1.04 m off the axis at x = 66.8 − 1.35(i + ½), with i from 0 to 3. The repeated intersections can alias by a half bay. The earlier marks on the new WM-11119311 station give 1.026 / 0.926%. The previous DSA-34 marks give 1.054 / 1.917%. At the southern head the observed check pixel (1245.9, 1365.8) stayed fixed. Its assumed x moved from 64.10 to 65.45 m to follow the opening. This exposed check and the 45° roll bound limit confidence in the high station.

Two angled window heads had contradictory coordinates across photographs. Use x = 71.63 and z = −12.04 or −6.96 at height 21.38 m in place of x = 71 and z = −12.65 or −6.35. This brings WM-43591043, DSA-09 and DSA-34 into agreement with WM-11119311 on the object. It makes the first two views fit worse. The pulpit and far return still need independent depths.

### South oratory

KE-WM-41185465 now includes the twelve visible arch peaks across four levels in display orientation. Three retained checks on the cross and its feet plus the red cross and lower sill centre test different heights. A previous mark labelled stair edge at (1654.43, 951.49) falls on another arch. Against (38.35, 9.4, 3.46) it misses by 17.546% through the current lens. Reprojecting the entire earlier set gives 2.188 / 6.775%. The current 2.551% mean check error still exceeds the target.

### South approach across St Michael’s Chapel

Hold the [chapel footprint and roof planes](../../../cathedral-survey.md) fixed. Include four belfry and eave controls in KE-WM-8540696 and seven spanning both finials, east ridge, belfry cornice and base, eave and roundel in KE-WM-11372359. Neither passes both limits. The first had passed with the cathedral alone. A trial for the second reduced the fit to 1.32% with 3.07% check error at x = 34.90, z = 102.37 and 29.70° field, behind Hlavná 26. Reject that occluded view. A 21 mm Canon 350D lens suggests a 38.8° vertical seed. Use lateral and depth priors of 0.55 m and 2.55 m. The clear station retains 36.967°. Tree cover and the inferred belfry depth limit both solutions.

### Crossing chandelier and near-vertical lens

The lamp provides a depth test for KE-FM-335227. Compare the centre of the outer ring in full frames proportionally displayed at the widths below. These are rounded readings of a movable fitting. Treat shifts of a few pixels and partial overlap with the suspension as uncertain. The observations do not enter any camera fit.

| View | Width | Approximate centre, px | Projection of (38.95, 5.57, −9.50) m, px | Distance / width |
| --- | ---: | --- | --- | ---: |
| KE-WM-43591043 | 275 | 148, 201 | 146.1, 200.0 | 0.78% |
| KE-WM-41185472 | 420 | 236, 364 | 223.6, 357.1 | 3.38% |
| KE-FM-335231 | 275 | 134, 225 | 132.5, 229.9 | 1.85% |
| KE-DSA-07 | 275 | 135, 267 | 135.5, 273.8 | 2.49% |
| KE-DSA-09 | 420 | 198, 435 | 208.8, 445.9 | 3.65% |
| KE-FM-335227 | 275 | 132, 208 | 90.9, 206.3 | 14.96% |

Hold the six lenses fixed. Minimising the sum of squared width-normalised distances on just the first four yields a trial near (38.84, 5.58, −9.61). Its centre in the last frame misses by 13.33%. Shifting the fixture alone to suit that overhead shot would break the longitudinal views. A second trial on FM-335227 with z seeded to −9.53 m and a 0.04 m prior scale brings the centre near (133.5, 204.5) at the cost of 2.97% fit and 5.97% check. Reject both.

The ten fitted marks on FM-335227 are all near 23.4 m above the floor. They barely constrain a lateral optical offset. To test this, assume a principal point displaced horizontally by *d* pixels, subtract *d* from the observed abscissae, refit with the original starting pose and priors, then add *d* back to the model projection. Use the native 683 × 1024 frame. Keep the two organ tips and the chandelier out of the fit.

| Assumed d, px | Fitted z, m | Fit % | Organ check % | Chandelier centre error % |
| ---: | ---: | ---: | ---: | ---: |
| 0 | −10.655 | 0.779 | 4.952 | 14.96 |
| −8 | −10.229 | 0.780 | 4.926 | 9.88 |
| −16 | −9.801 | 0.781 | 4.904 | 4.80 |
| −20 | −9.586 | 0.782 | 4.893 | 2.27 |
| −24 | −9.370 | 0.782 | 4.887 | 0.71 |
| −32 | −8.937 | 0.782 | 4.892 | 5.58 |

A physically different station can therefore give almost the same ceiling error. The sweep supplies no evidence for a particular crop or offset. The organ remains far outside tolerance. Retain the original lens and ring. Seek fixed lower-level marks on both transept walls or the original lens correction and crop data before revising them.

## Round ten · 556abd8

The 40 cameras have a fitted position, direction, vertical field, principal point shift and roll in the square’s local frame. The [register](../../../register.mjs) and the [full pixel record](../../../cameras.json) reproduce them. Four extra views have estimated stations only. The remaining inventory has no complete pose assignment. Geographic or EXIF tags alone cannot locate an eye inside the church.

| Fitted photographs | Fit marks | Separate checks | Fit below 1% | Checks below 2% | Both |
| --- | ---: | ---: | ---: | ---: | ---: |
| 20 exterior | 162 | 39 | 7 | 17 | 7 |
| 20 interior | 172 | 47 | 13 | 14 | 11 |
| 40 total | 334 | 86 | 20 | 31 | 18 |

The limits apply to the mean Euclidean error as a percentage of full image width. Fit and check points are disjoint within each frame. Each retained camera has at least six fit marks. The check coordinates follow changes in the same structure. Their image pixels were left out of the fit, although the reviewers and builders saw trial discrepancies. Only the ten separate photographs in the final validation set were kept apart from modelling. The geographic subject remains `sk.kosice.ke-elisabeth`. Current camera exports use the registered model root `landmark.sk.kosice.ke-elisabeth`.

### Changes after round five

| Photo | Fit marks | Checks | Previous fit / check % | Current fit / check % | Current station, orientation and lens |
| --- | ---: | ---: | --- | --- | --- |
| KE-WM-192132 | 9 | 2 | 2.17 / 2.01 | 1.87 / 1.76 | `36.067 1.731 66.279 2.962 16.614 37.741 0.006 -1.298` |
| KE-WM-11372359 | 9 | 2 | 1.88 / 1.68 | 1.65 / 1.48 | `41.104 1.7 77.172 3.723 13.116 37.116 0.006 -1.531` |
| KE-WM-8189793 | 10 | 2 | 2.60 / 4.16 | 2.21 / 4.25 | `24.086 1.853 40.542 19.374 29.831 40.958 -0.005 -0.159` |
| KE-WM-11119443 | 7 | 2 | 2.09 / 2.94 | 2.25 / 1.55 | `38.616 1.553 16.704 0.477 64.481 37.271 0.002 -0.358` |
| KE-WM-11314642 | 10 | 2 | 2.85 / 2.13 | 2.69 / 2.13 | `-81.624 1.692 23.755 71.576 13.793 32.365 0.004 -1.387` |
| KE-WM-11395408 | 9 | 2 | 1.57 / 1.77 | 1.50 / 1.74 | `-73.559 1.667 29.952 64.561 13.635 33.706 0.009 -1.949` |
| KE-WM-62898223 | 8 | 2 | 0.84 / 1.78 | 0.97 / 1.83 | `39.411 1.909 -9.897 -91.2 33.89 60.691 0.012 -0.393` |
| KE-WM-43591043 | 8 | 2 | 2.10 / 3.99 | 1.54 / 3.96 | `26.36 1.673 -8.803 85.123 12.335 69.518 0.045 -0.9` |
| KE-WM-3915086 | 8 | 2 | 2.25 / 3.37 | 1.67 / 1.29 | `89.474 1.657 12.55 -58.203 16.778 63.194 0.014 2.172` |
| KE-WM-53530624 | 8 | 2 | 1.53 / 1.79 | 1.47 / 1.66 | `90.506 1.631 14.868 -61.099 25.71 43.371 -0.01 -0.342` |
| KE-WM-54777435 | 9 | 2 | 2.62 / 2.07 | 2.19 / 1.96 | `91.155 1.72 25.558 -44.381 19.355 53.576 0.008 1.241` |

- KE-WM-43591043 shows the east glazing disappearing behind the altar. Two rays previously assigned to sill corners at y = 7.30 m actually terminate at the visual overlap. Their source pixels (1510.4, 2675.2) and (1984.0, 2662.4) remain here for diagnosis. Retire these two fit marks. Do not count them as extra checks. The other eight and both check pixels remain. The new station still leaves the raised oval partly hidden behind the lamp.
- KE-WM-62898223 has a nominal 61.93° vertical field. Constraining the station near the crossing improves the view of the loft under the lamp. Both errors rise slightly. The registration and lamp depth remain coupled. The ring still crosses the top of the view.
- On KE-WM-3915086, KE-WM-53530624 and KE-WM-54777435, test common sill heights from 3.6 to 6.4 m by 0.2 m, clear heads from 18 to 21 m by 0.5 m and finial ends between 26 and 28 m. Refit each station against its fit marks, minimising the sum of the three mean fit errors. An exterior-only minimum near 4.6, 19.5 and 27.65 m challenges the high sills. Retain 4.6 and 27.65 m, with the taller 20.89 m outer head and a 21.38 m internal reveal pending a measured section. Lowering the whole opening conflicts with the choir net and grouped glass seen from inside.
- The smaller, lower dials follow the new dome profile. Update both western controls and the corresponding southern check coordinates to the same dial centres. The southern light head and porch crown move from 22.1 and 9.55 m to 20.65 and 8.834 m. Their pixels remain unchanged. Compare the two west and four south frames above, including the higher check error in KE-WM-8189793. The long Alžbetina axes still cross the western front after adding street context.

## Baseline, 27 December 2026

Forty full photographic frames, 20 inside and 20 outside. The earlier 13 remain. Six of the earlier ten estimates now have measured correspondences. Keep the frontal altar and shared stair landing as diagnostics, and the original two obliques as checks. Catalogue coordinates or a compass tag alone cannot supply a pose.

Mean Euclidean error uses the displayed original width, including for portrait views. Re-run `node places/sk/localities/kosice/register.mjs` for current values and poses. In the baseline 18 fits are under 1%, 25 check means are under 2% and 16 satisfy both. All 336 fit marks are disjoint from the 86 check marks within each frame. The solver sees only the fit set. This does not make the checks blind. Calibrators inspected the frames and trial residuals. Clappers, relief contours and crowded edges are weaker controls than corners of permanent masonry. A small error on a nearly flat subject leaves focal length, depth and visibility in doubt.

Keep [ten more whole photographs](../../../../../../../evidence/collections/kosice/cathedral-audit.tsv) away from model and camera fitting. The five per side are marked independent check. Their catalogue previews had been seen. Two files also had metadata read during selection. They are reserved for final comparison, independently of the two earlier checks. This split only applies to the present campaign.

| Photo | Target under landmark.sk.kosice.ke-elisabeth | Fit marks | Checks | Fit % | Check % | Both targets |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| [KE-WM-192132](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-192132) | `exterior.transept.south` | 9 | 2 | 2.17 | 2.01 | Open |
| [KE-WM-11372359](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11372359) | `exterior.transept.south` | 9 | 2 | 1.88 | 1.68 | Open |
| [KE-WM-8189793](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-8189793) | `exterior.transept.south.portal` | 10 | 2 | 2.60 | 4.16 | Open |
| [KE-WM-11119443](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11119443) | `exterior.transept.south` | 7 | 2 | 2.09 | 2.94 | Open |
| [KE-WM-11314642](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11314642) | `exterior.west` | 10 | 2 | 2.85 | 2.13 | Open |
| [KE-WM-11395408](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11395408) | `exterior.west` | 9 | 2 | 1.57 | 1.77 | Open |
| [KE-WM-192136](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-192136) | `exterior.tower.sigismund` | 9 | 1 | 3.24 | 0.71 | Open |
| [KE-WM-11083245](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11083245) | `exterior.transept.north.portal` | 8 | 2 | 1.29 | 0.51 | Open |
| [KE-FM-335231](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-FM-335231) | `interior.gallery.west` | 8 | 2 | 0.94 | 6.87 | Open |
| [KE-FM-335233](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-FM-335233) | `interior.gallery.west` | 8 | 2 | 0.49 | 0.86 | Yes |
| [KE-WM-62898223](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-62898223) | `interior.gallery.west.organ` | 8 | 2 | 0.84 | 1.78 | Yes |
| [KE-WM-43599052](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-43599052) | `interior.gallery.west.organ` | 8 | 2 | 0.71 | 0.70 | Yes |
| [KE-WM-43591043](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-43591043) | `interior.choir` | 10 | 2 | 2.10 | 3.99 | Open |
| [KE-WM-81303443](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-81303443) | `interior.crypt.tombs` | 9 | 3 | 2.49 | 6.31 | Open |
| [KE-WM-11243155](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11243155) | `interior.crypt.tombs` | 9 | 3 | 2.15 | 3.92 | Open |
| [KE-WM-57758781](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-57758781) | `interior.tower.sigismund.bells` | 8 | 2 | 2.60 | 2.98 | Open |
| [KE-FM-335215](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-FM-335215) | `interior.tower.sigismund.bells` | 8 | 3 | 1.62 | 7.08 | Open |
| [KE-WM-41185465](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-41185465) | `interior.gallery.south` | 9 | 4 | 2.02 | 6.67 | Open |
| [KE-FM-335234](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-FM-335234) | `interior.nave.pulpit` | 10 | 3 | 1.17 | 1.86 | Open |
| [KE-WM-131361300](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-131361300) | `interior.nave.pulpit` | 10 | 3 | 0.78 | 1.11 | Yes |
| [KE-DSA-07](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-DSA-07) | `interior.gallery.west` | 8 | 2 | 0.98 | 1.06 | Yes |
| [KE-DSA-09](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-DSA-09) | `interior.choir` | 9 | 2 | 0.57 | 1.77 | Yes |
| [KE-WM-11119311](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11119311) | `interior.choir` | 7 | 2 | 0.91 | 0.96 | Yes |
| [KE-WM-43587403](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-43587403) | `interior.choir.high-altar` | 8 | 2 | 0.80 | 1.92 | Yes |
| [KE-WM-43674207](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-43674207) | `interior.gallery.west.organ` | 7 | 2 | 0.95 | 0.78 | Yes |
| [KE-FM-335227](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-FM-335227) | `interior.crossing.vault` | 10 | 2 | 0.78 | 4.95 | Open |
| [KE-WM-41185472](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-41185472) | `interior.gallery.west` | 11 | 2 | 1.39 | 1.90 | Open |
| [KE-DSA-34](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-DSA-34) | `interior.choir` | 9 | 2 | 1.05 | 1.92 | Open |
| [KE-WM-3915086](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-3915086) | `exterior.apse` | 8 | 2 | 2.25 | 3.37 | Open |
| [KE-WM-8540696](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-8540696) | `exterior.transept.south` | 7 | 2 | 0.83 | 0.55 | Yes |
| [KE-WM-10959273](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-10959273) | `exterior.transept.south` | 6 | 2 | 1.40 | 4.15 | Open |
| [KE-WM-25282218](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-25282218) | `exterior.transept.south` | 7 | 2 | 0.68 | 1.57 | Yes |
| [KE-WM-41185511](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-41185511) | `exterior.transept.north.portal` | 8 | 2 | 0.81 | 0.80 | Yes |
| [KE-WM-53024365](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-53024365) | `exterior.transept.north.portal` | 8 | 2 | 0.48 | 1.32 | Yes |
| [KE-WM-53530624](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-53530624) | `exterior.apse` | 8 | 2 | 1.53 | 1.79 | Open |
| [KE-WM-54777435](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-54777435) | `exterior.apse` | 9 | 2 | 2.62 | 2.07 | Open |
| [KE-WM-73485574](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-73485574) | `exterior.transept.south.portal` | 7 | 2 | 0.88 | 1.63 | Yes |
| [KE-WM-80649081](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-80649081) | `exterior.apse` | 8 | 2 | 1.03 | 1.16 | Open |
| [KE-WM-93843435](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-93843435) | `exterior.west` | 7 | 2 | 0.54 | 0.08 | Yes |
| [KE-WM-139698967](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-139698967) | `exterior.tower.sigismund` | 8 | 2 | 0.83 | 1.54 | Yes |

## Baseline measurement notes

First mark the full photo in its display orientation. Convert proportional readings to source pixels without cropping, then refine a station with the shared lens model. The eight parameters are local east, height, south in metres, yaw clockwise from local north, pitch, vertical field in degrees, vertical shift in frame heights and roll in degrees. The solver uses a prior per parameter. The estimated pose is relative to the model and paving datum. A lens close to the limit needs independent support.

### Tombs, bells, oratory and pulpit

- KE-WM-81303443 and KE-WM-11243155 use the three plinths and stone shoulders, reserving further shoulders and steps. The implied eyes are over 2 m above the crypt floor. The first lens fits near 81° against about 48° from EXIF. The side plinths look too broad. The wreaths differ between visits.
- KE-WM-57758781 and KE-FM-335215 use the two bell mouths, crown centres and clapper knuckles. The ends of the clappers and a frame foot in the wide view are checks. A free fit placed the camera outside the room. Limit depth using the landing. Clapper position, yoke height and wall offsets remain uncertain. The wider fit gives 99° against about 77° from EXIF.
- KE-WM-41185465 uses the ends of the cross, figure heads, panel edge and arch. Hold out the cross joint, two feet and a stair edge. The near frame at KE-WM-11314964 and reverse KE-WM-11355024 produced conflicting station or scale. No fit is claimed for them.
- KE-FM-335234 and KE-WM-131361300 use basket and canopy corners, reserving base corners and the finial or underside. In the latter photograph the left edge is visible. The low-error camera puts a model pier across it. The former implies 56° versus 74° from EXIF.

### Nave and choir

Hand measurements on complete photographs. Pixel readings were taken on oriented proportional displays or details of the full image, mapped to original pixels rounded to 0.1 px. The last decimal reflects rescaling. Survey precision is unknown. Model XYZ metres use the existing cathedral frame. These are design checks of a partly inferred shell. The measured features and diagnostic discrepancies have been seen while choosing controls. Checks were not included in the solver.

- KE-DSA-07 · Parish west view past the suspended Madonna. Source date unknown. Near-vertical pier edges and the high centre of the architecture in the frame suggest perspective correction. Use an explicit vertical shift prior, retain the full frame. Resolve gallery end rail, three loft arch peaks, case pinnacles and case passage. Reserve middle pipe rim and lower balustrade course. The pendant, hanging chandelier and benches change between visits.
- KE-DSA-09 · Parish east view from above pew level. Date and elevated support unknown. The perspective resembles a corrected architectural photo. Use a provisional height with a shift prior. Resolve choir heads, altar wing corners and pulpit tip and rim. Reserve the altar base centre (partly hidden) and pulpit canopy underside. The pulpit underside misses visibly in height even when the opposite end agrees. Do not infer a visitor platform at the derived station.
- KE-WM-11119311 · Olympus, 6.02 mm actual lens. Choir fan and glass heads from below. Fit four heads on the polygon, the fan centre and the first two model intersections. The two nearer axial joints stay out. Pairing intersections uses the approximate choir cell division. At baseline, the diamond net in the photo had more repeated bosses than the study. Excluded the next head where the straight south wall starts from the final solve after a trial indicated a disagreement of about 9% of image width vertically on the far right. That discrepancy is a risk at the choir return, distinct from the reserved checks.
- KE-WM-43587403 · Nikon D3100, 18 mm (27 mm equivalent). The photographed edges follow the projecting top and lower rails of the retable, using their actual moulding corners in the model. The two secondary finials and both corners of the free altar constrain pitch and depth. Reserve the two corners of the stone table behind it. Check the cloth overhang. The projected widths of the two tables disagree slightly. The banner is temporary.
- KE-WM-43674207 · Nikon D3100, 22 mm (33 mm equivalent). Close gallery study. Use visible arch intrados approximately 14 cm below the centreline of the bevel, three peaks and projecting rail lips on both intermediate supports. The reserved two rail marks use the middle of the lower course and upper edge at centre. Distinct depths differ only by 27 cm. The solver cannot validate the recess. A trial assigning the dark arch behind to the west glass forced an elevated eye. With the nearer arcade fixed, the model glass apex projects about 10% of width too low. Identify the actual baffle and door before inferring a gallery depth from this crop.
- KE-FM-335227 · Nikon Z 7 II, 14 mm. The nearly vertical shot uses a 103.8° vertical field and reaches the 89° pitch bound. The controls use the transverse bosses and alternating rib joints and bosses along the nave. Reserve the distant pair of organ tips. The ceiling agrees better than those tips. At this station the model chandelier should be higher and to the left in the image than the photographed pendant, which is aligned under the crossing. A trial including the far western glass also showed a discrepancy near the lower edge. Ultra-wide lens correction, camera tilt, repeated rib pattern and spacing of the nave bays should all be tested. Ignore the watermark.
- KE-WM-41185472 · Nikon D90, 18 mm (27 mm equivalent), EXIF 6 right-top orientation applied before marking. Fit nave transverse ribs, case pinnacles, pipe rim, inner gallery posts and three visible arch intrados. Outer parapet returns are concealed by piers. Reserve the lower rail and dark west arch. Open doors and a bright lower transom count separately from the closed model. The two outer arch peaks disagree in opposite directions. The reference has a narrower arcade than the upper spires and ceiling suggest.
- KE-DSA-34 · Parish image looking up with east to the left. It includes the retable at the edge. Use the same three choir head references as KE-WM-43591043, the next facet and the fan and net intersections. Reserve the next southern head and transverse nave intersection. The lower eye trial put the lens inside the retable so was rejected. An elevated station gives a plausible view of the ceiling but the source gives no height or camera support. The solution reaches the solver’s roll bound. The projected position of the retable and the south window reveal a substantial unmatched depth. Do not use this angle to set their dimensions.

### Exterior

The twelve additional views use native dimensions and the local square frame. I screened 23 originals including the earlier downloaded southern portal. Measurements were picked manually on full-aspect reductions up to 900 × 1200 and rescaled per axis to delivered pixels. The 267 × 336 elevated file and smaller landscape or portrait files were kept at native size. Reporting a decimal pixel after conversion does not imply subpixel accuracy. All original files are outside Git.

Each solve uses the shared landmark engine with the existing short-exterior prior [1, 0.36, 1, 12, 12, 18, 0.045, 2]. Station, yaw, lens and shift seeds are local approximations. The original photos remain uncropped. Correspondences identify structural centre lines, corners and levels as represented by the provisional model. Deep mouldings may sit in front of a nominated wall datum. I screened alternatives and different physical anchors against their fit residuals and discarded bad initial interpretations. Two additional marks per accepted view were excluded from the numerical solve. I saw those marks when checking the pilot. Revisions to the three stations near street furniture followed ray intersections, preserving all source pixels and check assignments. The calibrator had seen these checks.

The independent whole photographs WM-34069866, WM-61979660, WM-180760611, WM-80657205 and IM-74074 were excluded. The original of WM-34069866 was downloaded in the first batch and metadata inspected before reservation. I did not inspect its image or use it in fitting. The already reserved WM-130153898 also stays outside calibration.

| Source | Fit count · mean px · % width | Check count · mean px · % width | Use and limits |
| --- | --- | --- | --- |
| KE-WM-3915086 | 8 · 23 · 2.25% | 2 · 35 · 3.37% | East light, far sill, pins, coping turns, foot. Reserve the southern return and plinth. Foreshortening and projecting masonry make the exact rear corner difficult to localise. |
| KE-WM-8540696 | 7 · 5 · 0.83% | 2 · 3 · 0.55% | Chapel overlap against south porch, lower aisle heads and one clerestory. Reserve two lower parapet junctions. The chapel and bush obscure the right and lower sides. Compare earlier red cap shape separately from current colour. |
| KE-WM-10959273 | 6 · 4 · 1.40% | 2 · 11 · 4.15% | Distant elevated view giving relative tower grouping, roof and overlap only. The original is 267 × 336. The lens is beyond the block and the source does not locate it precisely. Reserve the two tower cornices. Do not infer local dimensions or street depth. |
| KE-WM-25282218 | 7 · 22 · 0.68% | 2 · 50 · 1.57% | Full southern elevation with distant roof termination. Reserve two lower parapet junctions. Earlier red cap and partial occlusion by plantings, pedestrians and lamps. The source location does not describe the apparent southern station. |
| KE-WM-41185511 | 8 · 17 · 0.81% | 2 · 17 · 0.80% | Oblique north door profile, including both plinths and relief edges. Rotate the 3216 × 2136 source clockwise using EXIF 6. Reserve trumeau foot and relief divider. Local anchors span only half a metre of depth. EXIF implies 67.4° vertical before correction. |
| KE-WM-53024365 | 8 · 19 · 0.48% | 2 · 53 · 1.32% | Frontal north door, outer plinths and stepped relief. Reserve trumeau foot and relief divider. The upper window is a separate challenge. Near-planar. EXIF implies 67.4° vertical before correction. |
| KE-WM-53530624 | 8 · 13 · 1.53% | 2 · 15 · 1.79% | Apse pinnacles, sills and a higher transept light. Reserve two sections of coping. The 850 × 567 file cuts off most of the foreground. Check nave spacing before trusting apse depth. |
| KE-WM-54777435 | 9 · 112 · 2.62% | 2 · 89 · 2.07% | Across the southeast return to the transept and crossing. Reserve the return foot and parapet. Lamp, people and a tree obscure the lower wall. The roof ridge terminal is displaced. EXIF suggests 41.8° before corrections, against a 53.2° fit. Treat absolute distance as unresolved. |
| KE-WM-73485574 | 7 · 6 · 0.88% | 2 · 11 · 1.63% | Promoted estimate. Use the porch sill, base, opening, spire and an adjacent bay. Reserve top corners of the gate. Near-frontal view with strong vertical shift. Mask posts, foliage and visitors for calibration only. Inspect pendant depth separately. |
| KE-WM-80649081 | 8 · 61 · 1.03% | 2 · 69 · 1.16% | Northeast view joining the covered lower bay to the gable, apse and upper clocks. Reserve the doorway lintel and upper relief. Vertical convergence looks corrected. File and catalogue dates differ by one day. The north upper aisle appears to have three blind arches. |
| KE-WM-93843435 | 7 · 29 · 0.54% | 2 · 4 · 0.08% | Western gable and flanking bridges from Alžbetina. Reserve central doorway and upper sill. Outside the block. The two rows of shops continue past the model edge. EXIF implies 47.9° before correction. Street activity varies. |
| KE-WM-139698967 | 8 · 31 · 0.83% | 2 · 57 · 1.54% | Northwest view jointly testing two gables and the projecting low clock. Reserve both lintels. Upper finial is cropped. EXIF implies 47.7° vertical before correction, against 60.0° fitted. Treat distance and lens shift together as uncertain. |

The 12 stations all have a centre ray that reaches St Elisabeth before other geometry. Several sightlines cross the model’s own cornices and doorway returns. At first a model lamp obscured one near sill in WM-3915086 and WM-53530624 and an inferred railing crossed the jamb in WM-73485574. Retesting plausible stations cleared these foreground conflicts. The long Alžbetina and distant elevated stations are extrapolations. The 24 held-out checks sample fixed landmarks in the same photos and have no independent survey status.

Seven of the twelve camera fits meet the desired fit and check error together. Nine have a check mean below 2%. The other three are WM-3915086, WM-54777435 and WM-10959273. The measured source rows are kept, including the disagreements. Three eastern angles constrain the same shell while exposing depth, height and local support errors. Distinguish date, crop and projection limits from model defects during the paired comparison.

### Height diagnostics

For a discrepancy check, hold the pose and the X,Z coordinates of a feature fixed and solve for the Y that reaches its source row. Screened landmarks that were left out of the final fit are model checks, separate from the two held-out marks. These inferred values depend on the model plan and camera fit. They are not surveyed dimensions.

- South great window. WM-8540696, WM-25282218 and WM-73485574 suggest about 19.7, 20.1 and 20.5 m at the upper glass. The north views WM-53024365 and WM-80649081 suggest 19.9 and 20.2 m. The current opening peak is 22.24 m. Check nested stone returns before moving the outer framing. South clear porch intrados peaks give 8.45, 8.22 and 8.07 m compared with 9.55 m in the model.
- Southeast end. Three angles suggest 18.4 to 19.3 m at the prominent left-centre opening versus a model glass peak of about 20.9 m. Test the wall directions and corners against independent roof or plan control.
- The crossing finial projects low across seven views. A direct inversion would imply 52–60 m, in conflict with the 47.4 m maximum in the first-cycle grid. Keep the 48 m model height pending a camera and profile check. The northern tower clocks also project high against several obliques. Verify with a measured elevation.
- Strong vertical shifts in some views may reflect perspective correction or lateral cropping. The working lens values do not establish a historical station or focal length. Existing geotags do not independently establish the correct wall or facing direction.

## Changes through round five · 4c69f12

The 40 fits still use the same measured pixels. The check marks were excluded from the least squares objectives. In the two rooms their 3D coordinates follow the changed objects. These checks assess a shared reconstruction and cannot serve as independent scale controls. The separate whole photographs remain unused. Both error columns show mean Euclidean distances in percent of full image width.

| Camera | Previous fit / check | Revised fit / check | Revised camera in local metres, degrees and frame fraction |
| --- | --- | --- | --- |
| KE-FM-335233 | 0.49 / 0.86 | 0.47 / 1.07 | `39.256 1.738 -9.554 -89.905 -1.132 102.076 0.082 -0.181` |
| KE-WM-81303443 | 2.49 / 6.31 | 0.65 / 0.87 | `45.071 -3.422 -19.593 94.136 -5.12 48.378 -0.001 -0.469` |
| KE-WM-11243155 | 2.15 / 3.92 | 0.40 / 1.44 | `43.871 -3.424 -19.58 96.416 0.417 43.858 0.041 -0.612` |
| KE-WM-57758781 | 2.60 / 2.98 | 1.66 / 2.49 | `19.909 36.183 -19.206 3.788 26.346 54.371 0.008 -0.281` |
| KE-FM-335215 | 1.62 / 7.08 | 1.07 / 5.66 | `19.076 35.612 -18.732 26.181 15.425 83.607 -0.017 -0.962` |
| KE-WM-131361300 | 0.78 / 1.11 | 0.96 / 1.65 | `46.498 1.715 -0.382 -6.737 16.954 51.22 0.004 0.859` |
| KE-DSA-07 | 0.98 / 1.06 | 0.79 / 1.04 | `59.495 1.992 -9.502 -89.561 -3.227 72.451 0.349 0.143` |

The two crypt frames use one arrangement. With fixed central depth and floor datum, a joint robust fit of front edges, gaps, heights, stagger and two poses gave side half widths of about 0.525 m, a 0.75 m centre, 2.255 m spacing and a 0.975 m forward stagger. Rounded heights are 1.21 and 1.765 m. The narrower lens in KE-WM-81303443 now agrees with the 47.92° EXIF estimate. The west wall at x = 42.9 m is a cutoff behind the wider camera. No observed corridor or stair locates it.

For the bells, a joint fit to the two sets of marked lips and fittings with a soft L1 loss suggests radii 0.671 and 0.952 m. The centres lie either side of x = 20 m by 1.005 m, offset in depth by 0.236 m. Rounded profiles and knots determine the coordinates for both frames before the individual refits. The oblique view still disagrees at the far frame foot and its fitted field exceeds the 77.32° nominal estimate. Keep the resulting layout provisional. The near lens constrained the depth of the deck and window surrounds.

For KE-WM-131361300 the lowest numerical residual hid the pulpit behind a foreground pier. A second station near the outer aisle with the same fit pixels clears the pier at a small cost in error. The inferred pier depth needs a plan. The WM and FM close views constrain the basket and separate canopy. They leave most of the stair return unseen.

The west gallery marks lie close to one plane. In KE-DSA-07 the baseline station was west of the suspended oval, yet the photograph shows the entire oval. In KE-FM-335233 the lamp intruded across a clear vault. Test a view from the sanctuary steps for the former and the crossing for the latter. Refit the same organ controls with these stronger position priors. Neither station is surveyed. The foreground fittings gave qualitative placement information, separate from the measured gallery points. A wider lens and a different step could explain the same framing. KE-FM-335227 still leaves the chandelier off centre in the upward view and the pitch at its bound.
