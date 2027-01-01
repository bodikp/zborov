# Alžbetina from the cathedral

[Photo set](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=kosice&set=Al%C5%BEbetina+%C2%B7+shopfronts) · [Street and square](../fronts.js) · [Roof survey](cathedral-survey.md) · [2026 reconstruction](../landmarks/ke-elisabeth/2026/brief.md)

The 200 m square continues just far enough west to include the three long views. The buildings here share the townhouse templates and materials used on Hlavná. Use the two ordered edges of MP-180 way 919283019 in the [site plan](../plan.js). The kerb and façade can differ. Keep the frontage order and the intervening street width separate from any camera adjustment. The catalogue uses the original publisher credits, dates and licences.

## What survives in the photographs

The seven Commons address records below are from 23 September 2015. The numbers in parentheses are building ways where confirmed. These are additional setting references. Keep them separate from the 676 cathedral candidates and the unexamined validation pool during modelling.

| Address | Photograph | Observation and decision |
| --- | --- | --- |
| 3 (48358331) | KE-WM-43566516 | Four bays on each of two upper floors, pale relief, one broad and two small parapet heads. Two blue-framed shopfronts around a narrow door. The upper stucco is weathered and irregular. Keep the pale wall and blue frames visible again in 2020. The miniature panels and scrolls need a closer study. |
| 5 (48358332) | KE-WM-43597922 | The narrow pair of upper windows supports a steep, stepped red and pale gable. Use paired round heads in the attic. Check the ridge behind this screen independently. |
| 7 (48358333) | KE-WM-43598114 | Four upper bays on a shallow white façade with a horizontal belt. Red and brown shop frames, roof lights and a lamp just outside. Recheck the position of the door. |
| 9 | KE-WM-43588096 | Green two-storey house with a dark roof and a balcony spanning the middle two bays. The principal entry lies to the right of centre. |
| 4 (48286982) | KE-WM-43622226 | Ochre, two upper windows, low roof and a narrow side door. The high gable immediately to the left belongs to the long Hlavná 30 return. The adjacent kiosk masks the base. |
| 6 (1254647732) | KE-WM-43604703 | Pale blue-grey, four window axes with tall white surrounds. Openings below interleave posters and shop windows. |
| 8 (48286983) | KE-WM-43586813 | Cream, six upper windows, central balcony and a wide arched carriageway at the west end. Only the nearer length of this parcel lies in the model. The passage and its far view remain missing. |

KE-WM-99548774 looks down on the signs, lamps, awnings and paving from the tower. Compare the long opposite flank of Hlavná 30 in KE-WM-11314642 and KE-WM-11395408 (2010), the edge in KE-WM-43622226 (2015) and KE-WM-93843435 (2020). The earlier red surrounds are much less apparent in the latest oblique light. Use pale trim provisionally. The photograph alone cannot date a repaint. The apparent width of the longest wall varies greatly with the camera station. Seasonal light, businesses, advertising, pedestrians, paving furniture and the exact 2026 finishes remain open.

## Heights from the 2021 surface and terrain grids

Run `python3 places/sk/localities/kosice/measure-cathedral.py terrain.tif surface.tif --street` on MP-182 and MP-183, using the [same datum, tile recovery and cell-centre method](cathedral-survey.md#what-was-actually-read). The adjacent 106 × 80 m window runs from E −262935 to −262829 and N −1239665 to −1239585. SHA-256 of little-endian Float32 in row order is `09d3480752a7cb26a7cf8d8d7d4a03679bda23130be13bc18d12bb982d562275` for terrain and `2eb79e5d21584a5834c88b0daeda01ff08ebd9f4ff7cd89d10c6f5f194ca83c2` for surface. The street extension uses another ground tile from the archived range read. The original square hashes remain unchanged.

Trim 0.75 m at each end and select roof depths from 1 m up to 4.5 m behind each mapped line. Fit relative height as intercept plus slope times depth. For each of those same cells evaluate the highest model triangle. The errors below are the median and 90th percentile of the absolute differences in metres. The inputs also informed the roof profiles, so these are **in-sample** results. To reproduce the earlier geometry use the same sampler with the scene, frontage data and townhouse template from 2957b40.

| Front | Cells | Slope | Intercept m | Earlier median / P90 | Revised median / P90 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 3 | 31 | 0.33 | 14.27 | 5.52 / 5.80 | 0.08 / 0.25 |
| 5 | 14 | 0.07 | 11.41 | 1.54 / 2.96 | 0.53 / 2.00 |
| 7 | 27 | 0.70 | 8.77 | 2.54 / 2.73 | 0.20 / 0.26 |
| 9 | 34 | 0.78 | 8.47 | 2.60 / 2.93 | 0.23 / 0.31 |
| 11 | 38 | 0.82 | 9.16 | 1.83 / 2.23 | 0.27 / 0.39 |
| Hlavná 30 long | 105 | 0.87 | 15.41 | 3.15 / 3.64 | 0.31 / 0.49 |
| 4 | 17 | 0.56 | 8.63 | 4.49 / 4.59 | 0.08 / 0.17 |
| 6 | 41 | 0.60 | 8.80 | 4.46 / 4.54 | 0.40 / 1.44 |
| 8 (part) | 43 | 0.70 | 10.06 | 2.71 / 2.94 | 0.23 / 0.30 |
| Hlavná 30 short | 11 | 0.64 | 16.18 | 3.70 / 4.14 | 0.29 / 0.72 |
| Hlavná 32 | 78 | 0.28 | 9.99 | 0.97 / 1.58 | 0.34 / 0.49 |
| All | 439 | | | 2.73 / 4.53 | 0.26 / 0.47 |

The 14 cells over No. 5 mix gable and roof. Their 11.41 m intercept cannot be assigned directly to the eave. Model the eave at 8.83 m and raise the gable separately. No. 6 retains a large high-end residual. No. 11 has a measured slope but few visual constraints here. Verify the rear slopes, courtyards and party walls before treating these frontages as full building reconstructions.

### The two corners of Hlavná

Compare KE-WM-48788195 with KE-WM-48787420. No. 30 has three storeys, including a ground floor with a central doorway and a pair of windows at the south. No. 32 is lower and has a shop wrapping the corner. Measure the initial segments of the two MP-180 edges from the square, north vertices 0 to 1 and south 0 to 1. Keep the cells at least one metre from the ends. On the original 217 × 216 m grid the median heights at depths of 0–1, 1–2, 2–3 and 3–4 m are 10.40, 10.76, 11.13 and 11.67 m at No. 32, and 16.03, 16.85, 17.64 and 18.51 m at No. 30. The No. 30 cut also spans part of the wall offset. Use eaves at 10.07 and 15.53 m to meet the longer returns. The first block still needs the correct roof turn, window spacing, entrance and corner shop. See the [full-depth registration](../landmarks/ke-elisabeth/2026/registration.md#testing-the-full-street-depth--round-52).

### Bočná through No. 8

The first reconstruction at 15954bf stopped on the pedestrian polygon. It put shops across the street visible beneath the last two upper windows in KE-WM-43586813. Use the entire chord of way 48286983 from vertex 0 to 6. The mapped carriageway (48286985) runs from (−91.03, 38.62) to (−88.42, 47.06). Two footways (946007239 and 946007242) also pass through. Project the endpoints onto the façade chord. The road centre is 15.20 m along the 18.27 m front and 15.73 m along a parallel line 8.73 m behind. Use a rear centre of 15.51 m to retain masonry at the end of the simplified rectangular footprint. The passage span of 4.98 m, 2.48 m springing, 1.47 m rise and side walls behind it are approximate. Check clearances against all three routes. The road and shoulders remain schematic. The narrow middle door of No. 3 now separates two blue shopfronts.

The 439-cell comparison above uses the shorter No. 8 line from 15954bf. With the full parcel, the 58 cells at No. 8 give slope 0.70, intercept 10.12 m and model median / P90 absolute error 0.13 / 0.23 m. All 454 cells give 0.25 / 0.47 m. Changing the set of cells changes the statistic.

### Return towards Mäsiarska

Three further Commons address views from September 2015 continue the same [street study](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=kosice&set=Al%C5%BEbetina+%C2%B7+shopfronts).

- KE-WM-43622426 shows three upper bays, an iron balcony, a light yellow base and two shallow arched shop windows framing the door. Use the visible No. 10 façade on the Alžbetina edge of MP-180 way 48286962. Its map address is on Bočná. Check the unit boundary before assigning a whole building.
- KE-WM-43588602 shows a wide balcony door and two flanking sashes above three segmental openings at No. 11. Use the shared arched shop geometry on a pale façade. The model still needs the two small balustrades and shallow arch profiles.
- KE-WM-43588309 shows five upper windows in a yellow wall at No. 13. The second through arch is under the eastern pair. Use way 48358338 and the Mäsiarska route below it, way 48358410 and footways 949151735 and 949151737. The opening is inferred at 4.68 m across, with an elliptical head over 2.53 m jambs and a depth of 11.92 m. The very narrow end bearing is provisional. Measure the real width of the wall shared with No. 11. The paving curve, surviving signs, shutters, service doors and deeper street remain unresolved.

With these two extra strips, the current street command covers **531 cells on 13 fronts**. No. 10 contributes 30 cells, slope 0.57, intercept 9.84 m, median / P90 model error 0.12 / 0.19 m. No. 13 contributes 47 cells, slope 0.61, intercept 9.04 m, error 0.26 / 0.38 m. The total median / P90 is 0.25 / 0.45 m. Tests trace both mapped carriageways and four footpaths through the model. These checks only cover the passages under the buildings. Both continuations remain provisional outside the square.

Beneath both arches the raised footpaths slope down into the pavement. The two parts of the road now follow ways 48358411 and 5073915 in the same MP-180 extract. The road is nominally 2.34 m wide. It meets the estimated arch centres at each end. The portal bearing, change of grade, bollards, kerb ramps and junction materials need survey checks. No traffic simulation or accessible route compliance is implied.
