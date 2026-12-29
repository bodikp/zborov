# Hlavná · surveying the 2026 street

[Locality](README.md) · [Visit](../../../../worlds/sk/kosice/2026/target.md) · [Placements](../../../../worlds/sk/kosice/2026/placements.json) · [Earlier block](../../../../scenes/locations/kosice/cathedral-square/2026/README.md)

At the south end two street walls open around the long garden. The cathedral and theatre split the street into two walks. North of the Immaculata the walls converge and a double line of trees leads towards the wider road. The 2025 aerial mosaic shows the bends and roof colours particularly well. Tree crowns mask paths in the middle and individual roof returns remain ambiguous.

## Plan and levels

[OSM-KOSICE-HLAVNA](https://api.openstreetmap.org/api/0.6/map?bbox=21.253,48.716,21.262,48.7285), retrieved 28 December 2026. The XML SHA-256 is `66f5b7129b781c2e56f9cfdd87bc2803e50a4dddf1c215c387f521c4a3ec4614`. © OpenStreetMap contributors, [ODbL 1.0](https://www.openstreetmap.org/copyright). The derived placement database retains this licence. Preserve the source and attribution. Keep raw responses outside Git.

Use the square origin, east 73,583 m per degree and south 111,204 m per degree. Cast transverse lines at half-metre steps from the mapped Hlavná ways towards each street wall. Inspect the nearest outlines, including outer members of building relations. [The reducer](measure-hlavna.py) freezes the selected wall endpoints by way and vertex. Recheck them before changing the snapshot. It supplies 45 western and 49 eastern additional fronts, 16 background elevations at the ends and behind the 108 corner, 183 trees, 92 street lamps, 39 planting beds and two basins. These are street elevations. Side wings, rear plot coverage, kiosks and the full geometry of civic and religious buildings remain open. The central 28 frontage records retain their existing parameters, including estimated infill at the Župný dom site, way 48941759.

[MP-181, MP-182 and MP-183](cathedral-survey.md) cover the extension. Use the 2025 KOSICE_5-9 RGB tile and the first-cycle DMR and DMP metre grids, lot 35, April 2021. Ortofotomozaika SR © GKÚ Bratislava and NLC Zvolen. Terrain and surface © ÚGKK SR, GKÚ Bratislava. This pass used samples from compressed raster tiles retrieved by byte range. No individual laser points or new ground survey.

For each street chord sample a strip 2–12.5 m behind it in EPSG:8353. The 12th and 88th percentiles of surface minus terrain between 4 and 60 m guide eave and ridge estimates. A red minus blue median above 19 suggests clay colour. Shadows, courtyards, machinery and canopies can mislead both estimates. The ground profile uses nine terrain samples every ten metres between the two mapped street paths. Smooth with a five-station median, use 207.75 m Bpv as the assumed datum and blend into the level square over 35 m. At z −680 and +220 the raw centre samples give 209.93 and 207.16 m. Verify crossfall and thresholds separately.

Reproduce from the repository root with Python, NumPy, Shapely, rasterio and pyproj. Use matching data in the original grids. Compare the output before adopting any update.

```sh
python3 places/sk/localities/kosice/measure-hlavna.py block.osm dmr5_jtsk03.tif dmp1_jtsk03.tif KOSICE_5-9.tif > /tmp/placements.json
diff worlds/sk/kosice/2026/placements.json /tmp/placements.json
```

## Street surface and water

The same OSM extract gives two one-way asphalt cycle lanes about 1.09 km each, 2 m wide. Way 28290202 completes the western tram route across the square opposite 28210333. Ways 26780695 and 26780696 trace the 0.7 m wide Čermeľský potôčik for 248 m north and 73 m south. The five mapped footbridge outlines are on the northern run.

KE-WM-47842709 shows the paired tracks and dark edges to the grooves. Compare KE-WM-43763532 at 106 for joint growth, a slotted drain and circled 10, KE-WM-43764084 at 108 for the stone lip and shallow brown water, KE-WM-43767683 at 115 for the dry stretch and KE-WM-198134030 for square stone colour. The bed widths, water level and flow, stone sizes, continuous drains, paint intervals and wear are estimates. Check resurfacing and seasonal water against current views.

## Street evidence

The [Commons inventory](../../../../evidence/collections/kosice/images/commons.json) provides 97 address links for 76 of the 94 extension fronts. The matcher includes Hlavná ul., Hlavna without a space and paired numbers such as 063, 065. These links are leads. Named views add three buildings and one neighbour. At 80 addresses a linked photograph informed the elevation. Two unnumbered church sites link photos by mapped way, bringing coverage to 82 of 94. Twelve fronts still lack direct links. See [selected sources](../../../../worlds/sk/kosice/2026/evidence.json) for dates and [streetSpec](../../../../assets/scenes/kosice-hlavna.js) for the interpretation. Check rainwater details, the tenancy and glazing dates before treating them as current.

| Subject | Local observations and limits |
| --- | --- |
| 7, 85 and 87 | KE-WM-131222388 shows a white two-storey building with a central balcony and carriage entrance. KE-WM-131332617 shows five decorated upper openings on a peach front. KE-WM-131332896 shows two broad upper openings on the narrow yellow neighbour. The storey estimates from roofs alone were high at all three. |
| 101, 105, 106, 108 and 115 | KE-WM-43665168, KE-WM-43665618, KE-WM-43763532, KE-WM-43764084 and KE-WM-43767683 show a shallow balcony, round shop openings, a small corner shop, a three-storey corner with a turret and a long white frontage respectively. Use the photos for rhythm and finish. Treat the retail signs as dated, not permanent. |
| Theatre and column | KE-WM-198024775 shows the pale arcades and dark cupola. KE-WM-198254298 shows the distinct rear, KE-WM-198255029 the approach through trees. KE-WM-198024957 shows the Immaculata on a fenced lawn. The [theatre](landmarks/ke-theatre/2026/brief.md) has separate south and north elevations. The enclosure, pedestal and silhouettes are described below. |

## Northern shops and the theatre gardens

The five northern photographs above guide the following choices. These are visual estimates from the street, without a fitted lens. Keep the mapped chords and roof samples separate from estimates of opening count.

| House | Observed form | Interpretation to check |
| --- | --- | --- |
| 101 | Two pairs of windows around a recessed balcony door, shallow iron rail, planted box and roof lights | A round head stands in for the wider balcony recess. The terrace is absent. |
| 105 | Paired upper windows left of a single sash, rectangular shop beside a round double gate, dentil frieze | The timber panels and fanlight divisions are inferred. |
| 106 | Small shop on a pale corner, paired upper glazing and grey hipped roof | The return and hidden pair are inferred. |
| 108 | Warm corner building with a canted turret, metal crown and contrasting bands | An octagonal projection approximates the corner. The attic silhouette and division into equal shop bays need oblique checks. |
| 115 | Four rectangular openings each side of three arches, central rail and tiled roof | Roof lights and broad shop bays approximate the rhythm. |

OSM way 22895888 sets the historic theatre axis. In the local frame the north corners near (−42.3, −189.6) and (−13.0, −199.5) give a 30.9 m span. The south loggia projects about 2.3 m beyond the main wall. The landings, ceiling heights and copper profiles are inferred. Compare [theatre evidence](landmarks/ke-theatre/2026/evidence.json).

KE-WM-198028129, 198028131, 198028132, 198028134, 198028135, 198028138 and 198028141 show successive fountain displays on 22 August 2026. Dark transverse grilles and small bright nozzles sit inside the stone lip. Outer arcs frame a varying central plume, with the south pediment visible behind it. The model freezes one interpretation of the spray. Heights, nozzle spacing and the water level are estimates. KE-WM-198255029 supports white slatted seats and clipped borders. Bench intervals, hedge lengths and bloom colours are provisional.


## Street interpretation

The photographs for these 80 elevations span May 2010 to April 2023. Count visible floors separately from the surface raster. Photo estimates change the raw level count at 71 properties. Hlavná 20 shows two storeys and roof lights in KE-WM-31011863, while the strip rises to nearly 20 m even at the low percentile. KE-WM-48731543 explicitly names Košice and shows three levels, so it takes precedence over the ambiguous title. The remaining 4.23 m eave discrepancy still needs a roof section. Also resolve differences over three metres at 10, 59, 67 and 80. At 63 and 65, KE-WM-11379700 shows the high ornamented building to the right of the lower grey house. At 68 the long pale elevation in KE-WM-44183957 interrupts the decorated fronts. The central pediments at 12, 64, 84 and 86 vary in span. Openings behind trees and umbrellas remain estimates.

The 24 exposed returns use adjoining street gaps over 2.2 m, excluding the four joins to the square. Check side elevations before relying on their bay pitch. The shop displays, enamel numbers, blind positions, signs without tenant names, small drains and canopies are illustrative. KE-WM-49039848, 43741931 and 43665168 support summer seating at 80, 95 and 101. Keep furniture clear of the through route. Dates and exact pitches are uncertain.

### Ground-floor openings

Use the [frontage observations](hlavna-fronts.js) with the [shared shop fittings](../../../../assets/architecture/shop-display.js). At 7, KE-WM-131222388 shows narrow units flanking a deep rectangular entrance, with a wider last opening on the right. At 87, KE-WM-131332896 shows a wide display beside a narrow light door. At 106, KE-WM-43763532 shows two contrasting sign panels and a notice case. At 115, KE-WM-43767683 shows a change from tall narrow openings to broad glazing. Keep these differences in the wall openings. Sign colours refer to the photographed dates. Neither the contents nor the generic signs establish current occupancy.

## Public spaces

OSM node 600209139 locates the 14 m Immaculata. The fence follows the inside of bed 955814831. KE-WM-198024957 guides the travertine courses, ironwork, drapery and halo. Individual figures, relief and the enclosure entrance need close views.

Way 575313132 gives the 5 m wide stair with 23 steps, separate from the chained grille between dry walls 697544747 and 697544748. KE-WM-49011897 and 49012007 show iron bars with masonry below. KE-WM-49027261 shows the low retaining walls. KE-WM-202148930 records older seating. The rise, lower door, rails, wall courses, benches around 697544756 and all below-grade depths are estimates. The visit ends at the stair head.


KE-WM-54461113 shows Žobrákov dom at 71 between the glazed wall of 69 and a pink three-storey front attributed to 73 from the street order. The wall painting and summit statue remain shapes. Match the paired pillars and roof crest at 72 to KE-WM-18686089. The orange façade and patterned pavilion of 81 appear behind Immaculata in KE-WM-11238847. The exact corner geometry is provisional.

The mapped building:levels values for 6, 72, 83, 88, 99, 107, 110, 111, 112, 113 and 117 replace the height rule unless a photographed elevation takes precedence. The tag at 117 also indicates pink paint. These are still provisional. At 11 three circular openings punctuate the attic screen. At 69 the glazed wall spans several floors. At 10 the deep projecting colonnade and central fanlight are visible in KE-WM-131221842. KE-WM-20757622 shows circular windows and a roof balustrade at 76.

### Two church fronts

Holy Trinity (48379555) stands beside the low Levoča House and taller Slávia. KE-WM-180760620 (2025) shows three tall round-headed windows over a square portal, two relief panels, paired blind niches, limestone courses and a deep dentilled cornice. KE-WM-180895364 shows the belfry balusters, low copper caps with circular panels and the paired central lights under the gable. Check the side lane in KE-WM-180760621. Tower depth, stone colour and the reliefs remain estimates.

St Anthony (48358523) has three portals and two oval grilles. KE-WM-106479437 (2021) and KE-WM-60445959 (2017) show a white front, paired statues, a raised triangular pediment and shallow curved shoulders. Relative to the mapped 20.3 m width the cornice is about 15 m high. The 50 m mapped height includes the rear tower. KE-WM-43646343 shows its clock, two stages of openings and grey spire from the convent. The belfry position and side walls are provisional. Both buildings are street shells. Figures, heraldry and carved reliefs are simplified.

### Summer gardens

KE-WM-198205014 shows white slatted benches turning around the Zodiac basin, low dark planting, tree crowns overlapping the theatre, a broken stone centre and a high central jet. KE-WM-198255029 shows similar seating beside the Singing Fountain. KE-WM-198024957 shows pink summer baskets and short grass around the Immaculata fence. Use the mapped beds and trees for position. Bench counts, topiary, tree heights, flower colours and the operating pattern of the jets are interpretations for a leaf-on visit.

### Upper storeys

KE-WM-43767683 shows three arches aligned over a single long balcony at 115. KE-WM-43764084 shows the diagonal display below the turret at 108, dark horizontal bands that turn the corner, and two levels of ironwork further along the front. The shop depth on the side street and exact balcony spans remain estimates. In the square, compare the paired balconies and the brackets below them at 34 (KE-WM-44141739) with the broader four-light windows at 41 (KE-WM-48788481). The surrounds at 28 use KE-WM-131443838 for the raised sides, shallow arch and panel below the sill. Moulding depths, vents and the repeated ornament between windows are interpretations.

KE-WM-20756879 resolves four paired axes at 22, with pale frames below, dark frames above, red vertical borders and paired foliate reliefs. Keep the four shop divisions separate from the eight upper openings per floor. The small wreaths and scrolls stand in for the carving.

### Displays and summer seating

KE-WM-43623908 shows the projecting canvas and recessed display at 51. KE-WM-43800758 shows the long white frame and red sign strip at 55. KE-WM-43800177 gives the raised centre and dark red timber at 57. At 85 the timber shopfront spans the pavement seating in KE-WM-131332617. KE-WM-131323989 shows clothing in the display at 67. KE-WM-43763532 shows suspended notices on the left and a photographic shop on the right at 106. The pale summer parasols at 22 follow KE-WM-20756879. Their deck, tables, planters and spacing are inferred.

In the square, KE-WM-48787420 supports the green information panels at 32. KE-WM-44141739 shows contrasting dark and cream units at 34. KE-WM-43630802 shows the food counter under the arches of 36 beside the tall black shop surround of 38. KE-WM-48788481 shows bank lettering between the window heads at 41. Generic Slovak words, merchandise, notices and glazing construction are illustrative. The model does not establish tenancy or trading hours in 2026.


## Views beyond the two turns

The walking area stops at the same entrances. The reducer retains sightline context from the same OSM snapshot. The first 104 trees and 28 beds keep their order. The extra trees, grass islands and tram curves frame the cross streets. Crossing paint follows the mapped crossing nodes near Pribinova, Rooseveltova and Hviezdoslavova. Widths, pole spacing, signals and suspended wires are illustrative. Beyond the sampled profile the height stays at the last smoothed grade.

- **North.** KE-WM-167883746 shows the raised pavilions and a rounded corner cap at way 51706853. A 2 m grid inside its outline, inset 1 m, gives 16.0, 18.7 and 24.0 m at the 10th, 50th and 95th percentiles of 2021 DMP minus DMR. Window counts, pilasters and the return are estimates. KE-WM-20757958 covers the Hlavná face of 116, leaving the lateral wing uncertain.
- **South.** At way 27037739 use the first point of the hotel chord and measure along it and inward. A 4 m grid gives about 11 m on the podium and 44–49 m roughly 28–48 m back, beginning about 20 m along the frontage. Way 1254668136 rises to 32–36 m in the front strip. The available samples over Dargov give about 18–22 m. Remote raster blocks were incomplete, so the rear profiles remain approximate. KE-IM-283112 informs the dark hotel bands and glazed base. KE-IM-274713 and KE-WM-106678289 support the mix of commercial blocks, lamps and park canopy. Shop graphics, projecting signs and distant façades are inferred.
