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

Historical orthophoto © GEODIS SLOVAKIA, s.r.o. Historical aerial photographs © Topografický ústav Banská Bystrica. TU Zvolen cites licence R-14586/2013/RVO. This is a viewing record. Resolve permitted use before distributing imagery or derived mapping. No pixels are included.

### Which 1955 sheets cover the marks

The [GKÚ sheet indexes, MP-129](https://www.gku.sk/geoportal/archiv/na-stiahnutie/) identify two ŠMO5 sheets. I checked the [first edition](https://www.gku.sk/files/geoportal/uagk/klady/smo5_1_vydanie_gpkg.zip) and [later editions](https://www.gku.sk/files/geoportal/uagk/klady/smo5_dalsie_vydania_gpkg.zip) GeoPackages. Both first-edition records list 1955 in `STAV_ROK`. The later index confirms that year under `VYD_I`. The [series history, MP-128](https://www.gku.sk/geoportal/archiv/statne-mapy/statne-mapy-odvodene/) describes generalisation from earlier cadastral and other sources. A state year need not be a field survey date.

| First-edition sheet | EPSG 5514 northing limits | Later ŠMO5 years | Mark centres | Fitted | Unresolved |
| --- | --- | --- | ---: | ---: | ---: |
| Bardejov 2-3 · BARDEJOV_2-3 | −1168000 to −1166000 | 1973 | 191 | 178 | 13 |
| Bardejov 2-4 · BARDEJOV_2-4 | −1170000 to −1168000 | 1973 and 1985 | 54 | 53 | 1 |

Both sheets extend from −257500 to −255000 east. I transformed all 245 registered centres and their rectangle corners from EPSG 8353 into the index frame using the correction grid below. H183 and H197 straddle the join. H224 is the remaining unresolved centre on 2-4. All other unresolved centres fall on 2-3, including the eastern fork. Prioritise 2-3 for the parish, both crossings and the estate. Check the collar of each first-edition raster before reading individual marks. The later editions are separate evidence. The index supplies neither a building outline nor the exposure year of the aerial.

The [GKÚ series description, MP-128](https://www.gku.sk/geoportal/archiv/statne-mapy/statne-mapy-odvodene/) distinguishes the latest raster available through [MAPKA](https://zbgis.skgeodesy.sk/mapka/sk/archiv) from older holdings listed in the sheet details. The raster names alone are ambiguous. Both GeoPackages use `BARDEJOV_2-3` and `BARDEJOV_2-4`. In `smo5_1_vydanie`, records 767 and 863 have `STAV_ROK=1955`. In `smo5_dalsie_vydania`, records 774 and 872 instead have `STAV_ROK=1973` and `1985` respectively, with 1955 under `VYD_I`. The 1983 entry for 2-3 belongs to the separate THM series.

For a missing scan the authority directs enquiries to its customer centre. Specify **ŠMO5 Raster, I. vydanie, stav 1955**, the two sheet names and the need for the marginal notes. Check those notes for source dates and revision history. The first edition generalised cadastral or land consolidation plans and drew heights from other mapping. A feature shared by two editions can therefore reflect a common older survey. Verify each disputed site separately against the aerial before using the map to change the reconstruction.

### Locating the plates

The tile service declares EPSG:5514. The [model frame](survey.md) uses EPSG:8353. I checked the conversion with PROJ 9.6 and the inverse of the [Slovak JTSK03 correction grid](https://cdn.proj.org/sk_gku_JTSK03_to_JTSK.tif). MP-171 at (−255705, −1167870) in the tile frame shifts 0.766 m east and 0.461 m north. It falls at about (135.77, 99.54) in the local frame, whose v axis points south. The metre figures describe the coordinate operation. They do not measure photographic accuracy.

At level 18 the northwest edge of column 130076, row 135483 is approximately (−238.58, −167.99) in local metres. A pixel spans 1.004327 m. In a two-by-two view starting there, the model puts St Sophia near pixel (239,168), the standing manor near (264,329) and the footbridge between (362,219) and (391,215). Use these as search positions. Canopy, deep shadows and the narrow crossing make independent edge checks difficult. The wider downstream crossing and the bend in the eastern road provide a second check. The fit remains provisional. Do not shift every roof by the grid correction alone.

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

At H109 a third parallel roof would likely duplicate the row at H110–H111. The pale strip at H122 and H123 reads as one continuous route. Retain these three marks for future comparison without adding buildings there. The 231 placements measure coverage of this working register. Other possible roofs outside these marks still need a wider inventory.

For the other conflicts, check the [sheet index](#which-1955-sheets-cover-the-marks) before adding buildings.

| Marks | What remains ambiguous |
| --- | --- |
| H38, H39, H124, H129 | Canopy at the parish edge and a possible estate wall. H39 and H129 may count the chapel and manor twice. |
| H105, H109 | One ridge shared with H97 and a patch of open ground near the track. |
| H122, H123 | Both marks follow a continuous pale strip. A wall, track or long range is possible. |
| H54, H55, H108, H224 | Bank vegetation or a track occupies the marks. No clear separate roof. |
| H58, H131 | Pale rectangular patches warrant a second look. The modern channel reservation cuts through them. Check historical bank position before rejecting either. |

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

The 10 cm and 5 cm grids agreed to within 0.1 percentage point. H58 requires a fresh check of the channel itself. At H131 and H224, the [assembly check](../../../../assets/architecture/sites.js) also flags a road. Check both edges against the sheet and its revision date before narrowing a mark to fit. Keep all six unresolved.

## What the current visit actually contains

The [dated register](../../../../worlds/sk/zborov/1955/placements.json) has 245 candidate rectangles, 23 road lines and four timber crossings. At 9482f12c the [settlement builder](../../../../packages/world/valley.js) resolves 214 ordinary placements through regional templates. It reduces 26 and omits 31. The [register review](../../../../worlds/sk/zborov/1955/review.md#register-and-unresolved-fits) identifies each affected mark and the checks still needed. The main uncertainty is whether clearance failures indicate misregistration, a displaced road or an ambiguous mark. The historical survey may predate the modelled year.

The first reviewed layout had 185 inferred homes and 29 service buildings. The [revised lanes](../../../../worlds/sk/zborov/1955/review.md#current-placement-pass) first admitted four more marks. The northern and eastern changes brought the count to 222. The individual roof review brought it to 227. The [three group comparisons](#three-groups-at-road-bends) bring it to 231 with 14 unresolved. The repeated Richvald and Frička forms reflect template selection. The fitted yards connect pedestrian and wagon entrances to streets. The [asset needs](../../../../worlds/sk/zborov/1955/asset-needs.md) cover how those thresholds and openings look at walking distance. The open estate grounds, grouped bank planting and long strips beyond the eastern roofs are hypotheses about landscape structure. Verify individual boundaries and crops separately.

Run `node checks/village-walk.mjs` from packages/world. The 1955 checks exercise the 266 m manor walk and 219 m Duklianska approach in both directions. The [parish camera](../../../../packages/world/waypoints.js) looks back from a different angle because of canopy. Check the original approach on foot, including the first view of the chapel. A clear camera and a collision pass do not establish continuous wayfinding.

## Extent and checks

Keep the [river walk](../../../../scenes/locations/zborov/river-walk/1955/brief.md) as the first test. Connect it via the main crossing to the existing street approach and north to [St Margaret and St Anne](../../../../scenes/locations/zborov/parish/1955/brief.md). Include a side yard, the southern fork and a field boundary in the street review. Check the wider roof pattern and Makovica from above. Use the [dedicated castle state](landmarks/makovica/1955/brief.md) for the ruin. The current evidence supports representative exterior coverage. A complete per-property reconstruction would need the dated sheet, flight coverage, an inventory of omitted roofs and more postwar street views.

## Regional comparisons for ordinary homes

The [dated district photographs](../../../../research/interiors/1900-1960.md#dated-photographs) separate recurrent details from address evidence. In PH-01 (Zlaté, M. Markuš, 1954), a pale dwelling has one small window below the dark boarded end and a projecting roof skirt. The other wall has several openings. In PH-05 (S. Kovačevičová, 1957), Bogliarka shows a close pair on a pale wall. Cigeľka has a close pair in a dark horizontal timber wall below a projecting skirt. Those combinations differ even within the district. Neither an exact cladding dimension nor a one-to-one association between finish and window count follows from this sample.

Use the period photographs on the left of printed page 105 for the two 1957 examples. The Frička exhibit pictured opposite was photographed in 2022. The regional comparisons support alternative L1 parameters. To assign a specific property to L2 still requires an identifiable Zborov subject.

## Ordinary properties near St Sophia

The best lead is the row visible to the right of the ruined residence in [R13](https://www.zborov.sk/evt_image.php?img=8906&v=1779294172). Across the stream the low buildings have pale walls, a continuous dark base, grouped windows, broad roof slopes and little gabled projections. Check for a projecting entrance before interpreting each triangle as a separate roof. The narrow deck in the foreground provides a useful line of sight. In [R14](https://www.zborov.sk/evt_image.php?img=8908&v=1779294174) the construction and vegetation hide much of this side of the street. Similar silhouettes at the right edge do not establish continuity from 1944 through 1955.

The aerial shows a short row of parallel roofs just north of the open grounds on the west bank. H110–H114 are the corresponding **search area** in the [register](../../../../worlds/sk/zborov/1955/placements.json). H111 already needed a reduced footprint. H110, H112 and H114 use the Dlhá Lúka family, H111 uses Frička and H113 uses Podhradie. H112 and H114 test projecting porches. Neither the use nor a one-to-one sequence of façades is secure. Test the view from the opposite bank using the crossing, the bend and the ruined residence as controls. Seek a dated plan or a second oblique that ties an entrance and its setbacks to a particular roof. Do not use the surviving Šerédy manor as the ruin.

The [Podhradie porch](../../../../assets/building/traditional/house/podhradie-porch/review.md) and [Dlhá Lúka courtyard house](../../../../assets/building/traditional/house/dlha-luka-courtyard/review.md) provide L1 comparisons for the entrance and hip respectively. Neither identifies the inhabitants or exact design. Even a successful template fit remains L1. No ordinary property currently has both a secure identification and evidence requiring individual construction. At the parish the aerial constrains spacing. A80 and A82 concentrate on the manor and ruin respectively. None resolves an adjacent property to L2.

Two [undated winter views](../../../../research/village/images.md#streets-and-postcards) merit separate checks. Z19 has the clearest ordinary street frontage. A railing ends near a low corner building with multiple openings, exposed rafters and tall chimneys. The next property and utility poles help test a corner fit. Z26 shows the long roofless shell beside water with the hillside beyond. Check the crossing geometry and skyline before pairing the photographs. Snow and damage alone cannot date either exposure. Do not copy the collapsed roof into a 1955 street.

[Z17 and Z20](../../../../research/village/images.md#streets-and-postcards) offer additional context. Z17 has people walking between buildings and a distant tower. Z20 shows spacing and pruning on a tree-lined walk. Neither has a reliable 1955 date. The most useful next evidence would be a dated view taken toward the R13 row from the opposite bank, or a plan connecting the corner in Z19 to a surviving postwar footprint. Until then the row informs L1 parameters only.
