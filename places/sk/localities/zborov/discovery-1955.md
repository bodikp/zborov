# Zborov in 1955 · What the evidence supports

[Locality](README.md) · [Period notes](periods.md) · [Current target](../../../../worlds/sk/zborov/1955/target.md) · [World](../../../../worlds/sk/zborov/1955/world.json)

A visitor should recognise the difference between the compact village along the Kamenec, the open estate grounds and the long plots against the fields. The most informative walk connects the two central crossings to the parish. The most informative single photograph is of the intact Šerédy manor. Keep the date at 1955 even where the available observations bracket it.

## Reading the plan

I opened the [Zborov 1955 SMO5 listing](https://www.staremapy.sk/c/BJ/Zborov/1955/SMO5/) (MP-073). It selects the 1∶5,000 series. The listing alone establishes neither the survey date nor a checked building footprint. Obtain the sheet collar and revision history before treating it as an independent 1955 control.

I inspected the black-and-white [TU Zvolen mosaic](https://mapy.tuzvo.sk/HOFM/?pcx=-255705&pcy=-1167870&psc=3150&player=orto1950cb&poverlays=rokSnimkovania) around MP-171. In the viewer's EPSG:5514 grid, level 16 column 32519 rows 33870–33871 shows the north approach, central bend, southern fork and strips of cultivation extending beyond the roofs. At level 18, column 130077 rows 135482–135485 and column 130076 rows 135483–135484 show the following relationships.

- The road bends past a compact group of roofs at the parish approach. Building fronts are interrupted by open ground. Several yards contain a second short roof behind a longer one.
- Near the centre a narrow line crosses the water toward the open grounds west of the channel. A wider road crossing lies downstream. Check both landings separately. A line of this width cannot tell us the rail design, supports or even the precise deck limits.
- On the east side many narrow plots extend back from the road. Parallel roof groups give way to long strips of open land. On the west there are conspicuous open spaces, tree lines and paths. Filling both banks with a uniform run of detached houses would erase that contrast.

[MP-079](https://gis.tuzvo.sk/?page_id=1226) describes a 0.5 m mosaic of 1940s and 1950s flights, mostly 1949 nationally. The flight-year overlay returned no year label in the 3.5 km or 14 km square centred on MP-171. I also checked the [flight overlay](https://mapy.tuzvo.sk/HOFM/?pcx=-255705&pcy=-1167870&player=orto1950cb&poverlays=rokSnimkovania) at widths of 5, 20 and 70 km in the same grid. The 5 km image was empty. The wider maps show 1955 on a separate polygon to the north. No boundary or year label there assigns the centre to that flight. Labels on neighbouring polygons do not date Zborov. Record the local exposure year from the flight index before claiming temporal agreement. Check independent fixed points and changes to the river before measuring offsets.

The [flight service](https://mapy.tuzvo.sk/HOFM/?player=orto1950cb&poverlays=rokSnimkovania) draws polygons with transparent fill, red boundaries and one label per part from the `rok` field. At 300 × 240 km centred on MP-171 (2,400 × 1,920 pixels), the 1955 labels still follow separate shapes north of the settlement. None identifies the centre. The national majority year does not settle this either.

I also checked containment on the public HOFM flight layer (`hofm/rok_snimkovania/MapServer`). I used two map exports in EPSG 5514, reading the red boundary paths separately from the text and label boxes. The national extent was (−595000, −1340000) to (−155000, −1120000), 3520 × 1760 pixels. The local extent was 60 × 60 km centred at (−255705, −1167870), 2400 × 2400 pixels. At both scales the centre was outside every displayed closed boundary. The closest boundary segment was 7.21 km away. The nearest local 1955 label was about 8.5 km away. This rules out assigning the neighbouring label by proximity. The layer may omit a background year. Only a flight record or explicit coverage key could settle that interpretation.

Historical orthophoto © GEODIS SLOVAKIA, s.r.o. Historical aerial photographs © Topografický ústav Banská Bystrica. TU Zvolen cites licence R-14586/2013/RVO. This is a viewing record. Resolve permitted use before distributing imagery or derived mapping. No pixels are included.

### Which 1955 sheets cover the marks

The [GKÚ sheet indexes, MP-129](https://www.gku.sk/geoportal/archiv/na-stiahnutie/) identify two ŠMO5 sheets. I checked the [first edition](https://www.gku.sk/files/geoportal/uagk/klady/smo5_1_vydanie_gpkg.zip) and [later editions](https://www.gku.sk/files/geoportal/uagk/klady/smo5_dalsie_vydania_gpkg.zip) GeoPackages. Both first-edition records list 1955 in `STAV_ROK`. The later index confirms that year under `VYD_I`. The [series history, MP-128](https://www.gku.sk/geoportal/archiv/statne-mapy/statne-mapy-odvodene/) describes generalisation from earlier cadastral and other sources. A state year need not be a field survey date.

| First-edition sheet | EPSG 5514 northing limits | Later ŠMO5 years | Mark centres | Fitted | Counted elsewhere | Open |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Bardejov 2-3 · BARDEJOV_2-3 | −1168000 to −1166000 | 1973 | 192 | 178 | 5 | 9 |
| Bardejov 2-4 · BARDEJOV_2-4 | −1170000 to −1168000 | 1973 and 1985 | 59 | 56 | 1 | 2 |

Both sheets extend from −257500 to −255000 east. I transformed all 251 registered centres and their rectangle corners from EPSG 8353 into the index frame using the correction grid below. H183 and H197 straddle the join. H192, H194 and H224 lie on 2-4. H192 and H194 are open. The other nine open marks lie on 2-3. Prioritise 2-3 for the parish, both crossings and the estate. Check the collar of each first-edition raster before reading individual marks. The later editions are separate evidence. The index supplies neither a building outline nor the exposure year of the aerial.

The [GKÚ series description, MP-128](https://www.gku.sk/geoportal/archiv/statne-mapy/statne-mapy-odvodene/) distinguishes the latest raster available through [MAPKA](https://zbgis.skgeodesy.sk/mapka/sk/archiv) from older holdings listed in the sheet details. The raster names alone are ambiguous. Both GeoPackages use `BARDEJOV_2-3` and `BARDEJOV_2-4`. In `smo5_1_vydanie`, records 767 and 863 have `STAV_ROK=1955`. In `smo5_dalsie_vydania`, records 774 and 872 instead have `STAV_ROK=1973` and `1985` respectively, with 1955 under `VYD_I`. The 1983 entry for 2-3 belongs to the separate THM series.

For a missing scan the authority directs enquiries to its customer centre. Specify **ŠMO5 Raster, I. vydanie, stav 1955**, the two sheet names and the need for the marginal notes. Check those notes for source dates and revision history. The first edition generalised cadastral or land consolidation plans and drew heights from other mapping. A feature shared by two editions can therefore reflect a common older survey. Verify each disputed site separately against the aerial before using the map to change the reconstruction.

### Locating the plates

The tile service declares EPSG:5514. The [model frame](survey.md) uses EPSG:8353. I checked the conversion with PROJ 9.6 and the inverse of the [Slovak JTSK03 correction grid](https://cdn.proj.org/sk_gku_JTSK03_to_JTSK.tif). MP-171 at (−255705, −1167870) in the tile frame shifts 0.766 m east and 0.461 m north. It falls at about (135.77, 99.54) in the local frame, whose v axis points south. The metre figures describe the coordinate operation. They do not measure photographic accuracy.

At level 18 the northwest edge of column 130076, row 135483 is approximately (−238.58, −167.99) in local metres. A pixel spans 1.004327 m. In a two-by-two view starting there, the model puts St Sophia near pixel (239,168), the standing manor near (264,329) and the footbridge between (362,219) and (391,215). Use these as search positions. Canopy, deep shadows and the narrow crossing make independent edge checks difficult. The wider downstream crossing and the bend in the eastern road provide a second check. The fit remains provisional. Do not shift every roof by the grid correction alone.

### Main crossing and estate boundaries

In MP-079 level 19 row 270968, place columns 260154 and 260155 side by side. A pale strip crosses the channel with a dark northern edge and continues toward the bend on the eastern road. The line in 876c0bfb crosses a mixture of light and dark areas farther south. Independent readers `review1955` and `visit_frozen` both preferred the northern trace. The eastern end is less clear where it meets the lane. In the [dated layout](../../../../worlds/sk/zborov/1955/placements.json) the main span now runs from (131,142) to (157.5,139.3), with short aprons to both roads. The previous line ran from (132,161) to (166,150). The two centre lines differ by about 17 survey metres at u = 141.

For a reproducible contrast check, take 24 samples along each straight line at integer u from 134 to 157, then repeat at v − 5 and v + 5. In the joined image, take the nearest pixel to x = (238.583 + u) × 2 / 1.004327 − 512 and y = (167.994 + v) × 2 / 1.004327 − 512. Mean eight-bit greyscale intensities from the two JPEG tiles were as follows.

| Line | 5 m north | On line | 5 m south |
| --- | ---: | ---: | ---: |
| Previous | 125 | 126 | 149 |
| Revised | 71 | 191 | 123 |

This describes the contrast along a line chosen from the same mosaic. It cannot independently date the bridge, recover its width or establish the material. The end positions also accommodate the terrain triangles and the junctions. Farther north, the middle span moved two survey metres along its existing axis to seat the planks against the banks. This is a terrain fit only. The narrow footbridge keeps its original anchors. The east approach now meets the road along the axis of the deck.

At 270967-260154 the strongest enclosure-like feature east of St Sophia has a short inner return near (60,36)–(84,34) and an outer L from about (90,5) via (101,48) to (62,55). Leave the west side open toward the church. The dark lane-side row at (22,76)–(60,70) already has tree cover. At 270968-260154 the lighter line from (36,145) toward (122,124) supports a path with a darker north edge. Thin divisions run east of the manor. Check the western boundary in column 260153 and the transverse east-bank bands in column 260155. Some dark bands may be roof or tree shadows.

The approach west of (36,145) joins the existing manor walk. Its connection and the slight northern detour past the tree at (46,145) are inferred.

The [planted margins](../../../../assets/architecture/yards.js) are a low, interrupted interpretation. The image does not establish ownership, vegetation species, masonry or an exact fence line. R13 and R14 support stronger edges in the wider setting. Retain H124, H130 and H131 as unresolved. A clearer trace at the crossing does not identify those marks.

## Traces beside St Sophia

In MP-079, level 19 row 270967, columns 260153–260154, St Sophia is near the join between the tiles. East of the church a narrow light band runs obliquely from about (17, −4) toward (74, −10). A second line roughly parallel to it runs from near the tower toward (51, 3). Several short marks join the two. Farther south a diagonal path crosses the open court. Dark vegetation obscures much of a possible return toward the river. Read the church end to within several metres at best. Roof displacement, shadow, demolition and the undated exposure limit registration.

Two readers independently identified the long alignment and open court. The [1944 and 1960 photographs and written accounts](../../../../research/landmarks/rakoczi-manor.md#rákóczi-manor-in-1955) bracket several possible states. R13 shows tall walls in 1944. R14 does not reveal the entire ground behind the works. RK-02 and RK-04 place demolition in the 1950s. RK-03 places final clearance in the early 1960s. The publication date in RK-06 does not date its observation.

The [1955 plan](../../../../worlds/sk/zborov/1955/placements.json) tests the partial clearance interpretation. Four short wall bases follow the northern trace and one follows the parallel line. Gaps keep the church entrance, crossing paths and court open. No cross walls, cellars, eastern return or direct junction with the church are asserted. The exact breaks, stonework, 0.76 m width and nominal 0.56 m height are conjectural. Set `wallBases[0].rise` to zero to test complete clearance. A dated ground view or demolition record could distinguish between the two. These fragments are separate from the 251 candidate roofs.

## What can be checked from the ground

I reopened [Monument revue 1/2014, PDF page 12, printed page 10](https://www.pamiatky.sk/fileadmin/documents/ARCHIV/Monument-1-2014.pdf#page=12). Both captions credit H. Fialová, 1955, Archív PÚ SR. The archive plates are separate from the publication date. The [image index](../../../../research/village/images.md#1944-to-1960) holds the IDs.

- **A80, lower left.** The intact Šerédy manor has a steep roof, a smaller capped projection, a chimney, two fully exposed upper arches and a further bay partly obscured by foliage. A low shrub screens part of the base. The long side recedes to the left. S01 and S02 show the same corner from other positions. They help with depth but have weaker dating. Fit A80 first, preserving the tree occlusion. Neither the roof metal nor a paint colour can be read securely from this print.
- **A82, upper left.** Two openings interrupt a ragged section of standing castle masonry with vegetation on the crest and in front. Locate that fragment against the ruin plan before judging it. This is a close view, with no control over the complete skyline from the village.
- **R13 and R14.** The municipal photographs captioned 1944 and 1960 show a narrow crossing and low houses near the ruined Rákóczi residence, then a construction site in front of St Sophia. Neither dates the final clearance. Follow the [conflicting accounts](../../../../research/landmarks/rakoczi-manor.md) and the [church brief](landmarks/sophia/1955/brief.md). The standing Šerédy manor is a different building. Keep the 1960 works out of 1955.
- **Z02 and Z10.** The wing, road bend, field pattern and line of trees align. Treat the two undated municipal obliques as one exposure until proven otherwise. They cannot independently establish postwar survival. A86 includes the school lost in 1915. A90 is a proposal.

For ordinary houses the [Podhradie accounts](../../../../research/interiors/1900-1960.md) under Zboró and Debrecenfalva document earlier rebuilding. PDF page 13 discusses wooden barracks and reconstruction after the First World War. Check survival individually before transferring a 1910s design. The [district studies](../../../../evidence/surveys/zborov/README.md) supply analogues for house forms, gates, barns and work yards. A roof mark alone does not identify a household, its occupants, use, cladding, door side, garden crop or tree species.

## Reading conflicts along the Kamenec

A second inspection of MP-079 at level 18 used the model centres as search positions. On the northeast bend the bright rectangles around H50 and H51 sit obliquely to a pale track. The track passes on the river side of both groups. In the register the straight segment passed within about 2.6 m and 4.5 m of their centres and excluded both. The fitted bend leaves the marks in place. Neither the road edge nor the existence of a particular house in 1955 is independently measured.

Around H67 a short pale feature coincides with the line of the lane. At H107 the earlier track ran toward the water with no registered crossing. These placements remain especially uncertain. Both now fit after separating the tracks on opposite banks. Retain the hypothesis in the register and look for the sheet or a second exposure before promoting either.

The apparent street at H122 and H123 is a long interrupted pale band. A crossing line, shadows and adjacent open ground make it hard to separate short roof marks from a track. At H156 and H174 parallel bright bands occupy a junction. At H213 the pale roof ends close to the road. Checking the widths and extents there is preferable to filling every gap with a smaller house. H54, H55 and H58 still conflict with the modelled channel. That channel comes from the terrain used for the visitor. Its position in the flight year is uncertain.

### The northern plots and eastern fork

I compared the original marks and road centres with MP-079, including level 19 row 270963 columns 260153–260154 and row 270968 columns 260155–260156. The northern approach meets an east–west line south of several parallel roofs. The diagonal continuation through H2 and H5 conflicts with that group. A short access on the field side is a hypothesis. The pale western mass may be a connected range. The image does not separate all the roofs or prove the number of homes.

East of the main bridge a pale frontage lies along the north side of the junction near H156. The former second road crossed the bright strip at H180 and clipped H179. I moved the fork farther east and took the side track along the north of the latter pair. The track through the junction is indistinct. H170 and H174 still coincide with the approach, so neither is resolved by this interpretation.

At level 18 the rectangles of H97 and H105 intersect on the same visible roof. I found no second distinct ridge at H105. H213 appears to extend too far into the southern road. H231, H232 and H222 lie near a bend with bright and dark roof planes on either side. Check a dated plan or a second exposure before splitting these groups. The mosaic alone cannot date their survival or establish which of two nearby marks is misplaced.

### Reading individual roofs at the bends

At level 19 of MP-079 (about 0.50 m per display pixel), I compared the unmarked image with roads and rectangles at the same scale. A second reader independently identified the same five likely roofs on the earlier layout. Display scale does not establish ground resolution or registration accuracy. These are estimated extents, with the preceding rectangles retained in the history at 75c4169c.

- On Duklianska the road passes northwest of a long diagonal roof at H166. H162 lies southeast of its old centre between H163 and H164. A probable roof at H174 lies south of the lane opposite H156. The watermark obscures part of it. Keep this fit tentative. H170 falls across the fork with no convincing separate ridge.
- In the south H213 lies west of the road almost parallel to H214. H231 appears to run along the west side of the lane. H245 follows the bright diagonal near the bend. There are two possible roof planes farther east, but the overlapping H222 and H232 marks do not establish their identities.

### Three groups at road bends

Two readers compared the unmarked MP-079 mosaic with the earlier rectangles at b00b0c08, then inspected the new outlines on the same image. The aerial and the old register share a source. Agreement between readers helps distinguish roofs from roads but gives no independent test of the date or registration. The four IDs below label replacement hypotheses within each group. The centres moved roughly 18–26 m. None is a historical property identifier.

| Group | Observed in the mosaic | Inferred in the [1955 register](../../../../worlds/sk/zborov/1955/placements.json) |
| --- | --- | --- |
| West bend | A pale transverse roof lies south of the long range at H98. The road turns east of that range. The old H106 rectangle crossed a diagonal shortcut in the model. | Route the lane around the outside of the group. Use H106 for a 20 × 9 m range centred at (−12, −162). The eastern limit and any link to H98 remain uncertain. |
| East fork | The old H170 rectangle follows the fork. A long dark and light strip extends east-northeast on the south side, between the H174 and H179 groups. | Represent the strip with one 30 × 10 m roof at (229, 144). It may combine adjoining roofs. The smaller diagonal shape north of the road is too indistinct to add. |
| Southern bend | The old H222 and H232 rectangles overlap at the verge. A dark oblong follows the east side of the road and a shorter dark and pale pair lies farther back at a different angle. | Use H222 at (7, 575) and H232 at (17, 599) for the front and rear forms. The second is modelled as a cart barn because of its size and setback. Neither use nor common ownership is established. |

### Six marks counted elsewhere

Two readers compared MP-079 with all fourteen omitted marks in the 4b3d02b7 plan. The [register](../../../../worlds/sk/zborov/1955/placements.json) retains the original rectangles. The following choices concern whether to build an additional property here. They cannot establish absence in 1955. The mosaic and the original marks share a source.

| Mark | Accounted for by | Reason and limits |
| --- | --- | --- |
| H105 | H97 | One long light and dark roof pair crosses both rectangles. No transverse ridge distinguishes the second mark. About 40% of H105 falls inside H97. |
| H129 | Šerédy manor | The mark lies inside the 18 × 18 manor core. Canopy obscures the corner. |
| H39 | St Anne group | A compact light feature beside the road coincides with the chapel. Only a quarter of the mark overlaps its square collision footprint. Reopen if a plan shows a separate neighbour. |
| H122, H123 | Road | A long pale strip follows the lane toward the T by the river. No separate roof ends appear under the breaks in the trees. |
| H224 | Road | A pale strip runs through the short dimension and continues south. No transverse roof is visible. The earlier model lane cut only the eastern end. |

To check the model overlaps I sampled cell centres on 10 cm and 5 cm grids within each rotated mark. Both grids agreed within 0.1 percentage point. This measures the model shapes alone. Before revising the west lane, H109 intersected the model road more than H224 did, but the aerial shows open ground beside the track without a clear identity for H109. An overlap threshold would misclassify it.

| Open marks | What would distinguish them |
| --- | --- |
| H38, H124 | Separate the dark canopy west of St Margaret’s tower from a roof. Check the possible estate boundary at H124, where only a fifth of the rectangle falls inside the manor core. |
| H109 | Check the open verge north of H110–111 for a separate structure. There is no clear shared ridge. |
| H54, H55, H108 | Check for roofs under bank vegetation or beside the track. |
| H58, H131 | Check historical bank position against the two pale patches before moving either mark. |

### South along the east bank

Following the pale strip through H224 brought two additional roof marks into view south of H190. Two readers checked the wider MP-079 view, including level 19 column 260155 in rows 270969 and 270970. Compare [the register](../../../../worlds/sk/zborov/1955/placements.json) with 94799b18. The positions below use local grid coordinates. They are estimates from the same mosaic, subject to the registration and dating limits above.

| Group | Reading | Assembly decision |
| --- | --- | --- |
| H189 and H191 | The pale slope east of H189 continues toward (221,315). The former H191 lies in the open strip below it. | Fit the two ends at a common angle with a narrow gap. The dark break may separate roof planes on a single range. |
| H190, H246 and H247 | The next bright band runs obliquely toward the lane. Two more bands lie farther south at about (196,351) and (209,359). Lettering crosses part of the last group. | Shorten H190 and add two L1 roofs. H247 is the less certain of the two. Their use and entrances are inferred. |
| H192 | No distinct ridge or closed shadow marks the rectangle at (262,312). | Withhold pending a second source. This adds a ninth open mark. |
| H224 to H226 | The lane continues through H224 beside the river. Both roofs in the field rise toward the right in the north-up view. | Follow the strip south to (213,460). Reverse the earlier roof angles. H225 has a possible short return at the west end that the rectangular footprint leaves out. |

The revised lane stays at least 10.09 survey units from the model channel axis. That leaves about 1.39 units between the 7.5-unit channel radius and the 1.2-unit half-width of the lane. This checks internal clearance only. The earlier 83-unit eastward spur from (180,330) crossed open ground without a convincing continuous road in the image. The reconstructed yard approaches now connect to the lane without this spur.

### Beyond the unresolved marks

Two readers checked the nine unresolved sites on MP-079 at level 19, including the surrounding plots. Both used the same mosaic. Agreement helps interpret the shapes but cannot establish when a roof stood. Coordinates below are search positions in local metres.

| Group | What the wider view shows | Decision for 1955 |
| --- | --- | --- |
| H38 | Two pale fragments near (69,−343) and (75,−328) with no connecting ridge. | Keep the church precinct open to review. |
| H54, H55, H108 | Broken dark bank edges. The transverse light line south of H108 lies away from the mark. | Withhold all three. Keep H58 and H131 open for the channel check below. |
| H248 | East of the lane opposite H55 a bounded bright plane runs from about (267,−280) to (279,−287), with a dark parallel face. | Add one provisional L1 roof. Leave the short parallel dash to its northwest unassigned. |
| H109–111 | Open verge at H109. The next roof has a broad dark flank and a bright plane rising eastward toward the track. A second bright plane begins farther south. | Retain two roofs. Move H110 north and extend it along the visible axis. Follow the pale lane east of the ends. Keep H109 open. |
| H124, H130 | A narrow curving edge passes the manor and meets an eastward strip. The dark patch northwest of H130 has no matching roof plane at the mark. | Reopen H130 alongside H124. Preserve both search positions. |
| H249 | West and north of H192 a narrow bright plane at (236,275) has a parallel dark side to the west. It runs across the direction of the H185 range. | Add one provisional L1 roof behind H186. Keep H192 open in the field. |

Neither new roof establishes a dwelling or an independent holding. The register records separate candidates to avoid transferring identities across a lane or field. Check H248 on sheet 2-3 and H249 on 2-4.

### Southern yard and transverse roofs

The first placement of H249 drew attention to the angle of its neighbours. At level 19 on MP-079 I compared the adjoining dark shapes with bright areas connected along pixel edges. At greyscale cutoffs of 177 and 210 out of 255 the bright faces near (209,233), (201,271) and (189,282) remain respectively almost east–west, slightly downhill to the right in the image and nearly north–south. These are centres of bright patches. The roof ridges sit back from the light edges. The second reader assessed the same image visually.

- H183 follows the first long face farther west. H184 represents one range across the next broken band. Its length and the gap between the two small western patches remain uncertain.
- H185 and H186 turn southeast, more sharply at the second roof. The bright end of H186 changes shape considerably between cutoffs. Its precise angle is inferred. The north–south plane along the road best fits H187. H188 may include a transverse track extending from the opposite side of the lane.
- H250 represents the short crosswise roof near (210,257). It could be a return of H184. H251 follows the light and dark pair by the lane near (184,259). A bright apron may extend its apparent length. Leave the dash between these two unassigned.
- H194 lies across a continuous strip of open ground. Reopen the mark and withhold its model and inferred path. Check all three uncertain outlines H188, H194 and H251 on sheet 2-4.

### Channel conflicts at the original scale

I rechecked MP-079 at level 19 around H58 and H131. At the northeast bend, the pale mark near H58 sits among irregular dark patches. Its edges do not resolve the bend independently of trees and shadows. South of the main crossing at H131 a longer pale patch follows the direction of the dark bands on both sides. The image alone cannot separate a roof from the exposed strip along the bank.

To distinguish the two cases, I sampled the original [rectangles](../../../../worlds/sk/zborov/1955/placements.json) before any shrinking or repositioning. At each cell centre I measured the shortest planar distance to any [channel segment](geo/channel.json). The last column counts centres within the [model radius](../../../../packages/world/land.js) of 7.5 m. The radius defines a building exclusion. The wet width varies. These percentages describe model conflicts and give no date or confidence for an individual roof.

| Mark | Centre to channel axis | Share of rectangle inside corridor |
| --- | ---: | ---: |
| H54 | 7.91 m | 46% |
| H55 | 0.09 m | 100% |
| H58 | 1.91 m | 88% |
| H108 | 4.49 m | 67% |
| H131 | 12.11 m | 12% |
| H224 | 12.61 m | 19% |

The 10 cm and 5 cm grids agreed to within 0.1 percentage point. H58 requires a fresh check of the channel itself. At H131 and H224, the [assembly check](../../../../assets/architecture/sites.js) also flags a road. Check both edges against the sheet and its revision date before narrowing a mark to fit. At this stage all six were open. The [omission review](../../../../worlds/sk/zborov/1955/review.md#omitted-building-candidates) later counted H224 with the road. Five remain open.

## What the current visit actually contains

The [dated register](../../../../worlds/sk/zborov/1955/placements.json) has 251 candidate rectangles, 22 road lines and four timber crossings. The [settlement builder](../../../../packages/world/valley.js) places 234 ordinary buildings from eight regional templates. Of these, 205 represent homes and 29 represent barns or byres. Six further marks are accounted for elsewhere. Eleven remain open. Of the 234 placed buildings, 212 use the full candidate rectangle and 22 use a reduced one. The [current fit review](../../../../worlds/sk/zborov/1955/review.md#clearance-and-source-dimensions) lists the reduced sites and the limits of this comparison. The main uncertainty is whether clearance failures indicate misregistration, a displaced road or an ambiguous mark. The historical survey may predate the modelled year.

The first reviewed layout had 185 inferred homes and 29 service buildings. The [revised lanes](../../../../worlds/sk/zborov/1955/review.md#current-placement-pass) first admitted four more marks. The northern and eastern changes brought the count to 222. The individual roof review brought it to 227. The [three group comparisons](#three-groups-at-road-bends) brought it to 231. The [east bank revision](#south-along-the-east-bank) brought it to 232. The [wider search](#beyond-the-unresolved-marks) brought it to 233. The [southern yard comparison](#southern-yard-and-transverse-roofs) brings it to 234, with six marks accounted for elsewhere and eleven still open. The repeated Richvald and Frička forms reflect template selection. The fitted yards connect pedestrian and wagon entrances to streets. The [asset needs](../../../../worlds/sk/zborov/1955/asset-needs.md) cover how those thresholds and openings look at walking distance. The open estate grounds, grouped bank planting and long strips beyond the eastern roofs are hypotheses about landscape structure. Verify individual boundaries and crops separately.

Run `node checks/village-walk.mjs` from packages/world. The 1955 checks exercise the 266 m manor walk and 219 m Duklianska approach in both directions. The [parish camera](../../../../packages/world/waypoints.js) looks back from a different angle because of canopy. Check the original approach on foot, including the first view of the chapel. A clear camera and a collision pass do not establish continuous wayfinding.

### Southern fork and field margins

On MP-079 level 18, compare rows 135485–135486 and columns 130076–130077, north up. In the northwest tile a dark diagonal line runs toward the fork. Alternating tones between that line and the street stop just behind the western roofs. In the southwest tile the strips turn almost perpendicular to the branch road. In the southeast tile they run down toward the curved river margin. The contrast with the more open ground immediately east of the fork is useful. The [dated layout](../../../../worlds/sk/zborov/1955/placements.json) separates the western block at the dark line, adds two fans toward the street, a short group below the branch and a long group toward the river. Six row segments approximate breaks in canopy along the western margin and river. The marks support broad direction and limits. Species, spacing, colours, individual cultivation lines and ownership remain conjectural.

Use `southern-fields-plan` in the [visitor set](../../../../worlds/sk/zborov/1955/views.json), then `south`, `bend-yard` and `field-fork`. The perspective view looks nearly straight down. Compare the fork, long line and channel together, allowing for terrain relief and a different extent from the four tiles. The source also informed the layout. This is a check on transferring the visible pattern, with no independent claim about 1955.

## Extent and checks

Keep the [river walk](../../../../scenes/locations/zborov/river-walk/1955/brief.md) as the first test. Connect it via the main crossing to the existing street approach and north to [St Margaret and St Anne](../../../../scenes/locations/zborov/parish/1955/brief.md). Include a side yard, the southern fork and a field boundary in the street review. Check the wider roof pattern and Makovica from above. Use the [dedicated castle state](landmarks/makovica/1955/brief.md) for the ruin. The current evidence supports representative exterior coverage. A complete per-property reconstruction would need the dated sheet, flight coverage, an inventory of omitted roofs and more postwar street views.

## Regional comparisons for ordinary homes

The [dated district photographs](../../../../research/interiors/1900-1960.md#dated-photographs) separate recurrent details from address evidence. In PH-01 (Zlaté, M. Markuš, 1954), a pale dwelling has one small window below the dark boarded end and a projecting roof skirt. The other wall has several openings. In PH-05 (S. Kovačevičová, 1957), Bogliarka shows a close pair on a pale wall. Cigeľka has a close pair in a dark horizontal timber wall below a projecting skirt. Those combinations differ even within the district. Neither an exact cladding dimension nor a one-to-one association between finish and window count follows from this sample.

Use the period photographs on the left of printed page 105 for the two 1957 examples. The Frička exhibit pictured opposite was photographed in 2022. The regional comparisons support alternative L1 parameters. To assign a specific property to L2 still requires an identifiable Zborov subject.

## Ordinary properties near St Sophia

The best lead is the row visible to the right of the ruined residence in [R13](https://www.zborov.sk/evt_image.php?img=8906&v=1779294172). Across the stream the low buildings have pale walls, a continuous dark base, grouped windows, broad roof slopes and little gabled projections. Check for a projecting entrance before interpreting each triangle as a separate roof. The narrow deck in the foreground provides a useful line of sight. In [R14](https://www.zborov.sk/evt_image.php?img=8908&v=1779294174) the construction and vegetation hide much of this side of the street. Similar silhouettes at the right edge do not establish continuity from 1944 through 1955.

The aerial shows a short row of parallel roofs just north of the open grounds on the west bank. H110–H114 are the corresponding **search area** in the [register](../../../../worlds/sk/zborov/1955/placements.json). H111 fits at full size after the west lane revision. H110, H112 and H114 use the Dlhá Lúka family, H111 uses Frička and H113 uses Podhradie. H112 and H114 test projecting porches. Neither the use nor a one-to-one sequence of façades is secure. Test the view from the opposite bank using the crossing, the bend and the ruined residence as controls. Seek a dated plan or a second oblique that ties an entrance and its setbacks to a particular roof. Do not use the surviving Šerédy manor as the ruin.

The [Podhradie porch](../../../../assets/building/traditional/house/podhradie-porch/review.md) and [Dlhá Lúka courtyard house](../../../../assets/building/traditional/house/dlha-luka-courtyard/review.md) provide L1 comparisons for the entrance and hip respectively. Neither identifies the inhabitants or exact design. Even a successful template fit remains L1. No ordinary property currently has both a secure identification and evidence requiring individual construction. At the parish the aerial constrains spacing. A80 and A82 concentrate on the manor and ruin respectively. None resolves an adjacent property to L2.

Two [undated winter views](../../../../research/village/images.md#streets-and-postcards) merit separate checks. Z19 has the clearest ordinary street frontage. A railing ends near a low corner building with multiple openings, exposed rafters and tall chimneys. The next property and utility poles help test a corner fit. Z26 shows the long roofless shell beside water with the hillside beyond. Check the crossing geometry and skyline before pairing the photographs. Snow and damage alone cannot date either exposure. Do not copy the collapsed roof into a 1955 street.

[Z17 and Z20](../../../../research/village/images.md#streets-and-postcards) offer additional context. Z17 has people walking between buildings and a distant tower. Z20 shows spacing and pruning on a tree-lined walk. Neither has a reliable 1955 date. The most useful next evidence would be a dated view taken toward the R13 row from the opposite bank, or a plan connecting the corner in Z19 to a surviving postwar footprint. Until then the row informs L1 parameters only.
