# Zborov in 1955 · What the evidence supports

[Locality](README.md) · [Period notes](periods.md) · [Current target](../../../../worlds/sk/zborov/1955/target.md) · [World](../../../../worlds/sk/zborov/1955/world.json)

A visitor should recognise the difference between the compact village along the Kamenec, the open estate grounds and the long plots against the fields. The most informative walk connects the two central crossings to the parish. The most informative single photograph is of the intact Šerédy manor. Keep the date at 1955 even where the available observations bracket it.

## Reading the plan

I opened the [Zborov 1955 SMO5 listing](https://www.staremapy.sk/c/BJ/Zborov/1955/SMO5/) (MP-073). It selects the 1∶5,000 series. The listing alone establishes neither the survey date nor a checked building footprint. Obtain the sheet collar and revision history before treating it as an independent 1955 control.

I inspected the black-and-white [TU Zvolen mosaic](https://mapy.tuzvo.sk/HOFM/?pcx=-255705&pcy=-1167870&psc=3150&player=orto1950cb&poverlays=rokSnimkovania) around MP-171. In the viewer's EPSG:5514 grid, level 16 column 32519 rows 33870–33871 shows the north approach, central bend, southern fork and strips of cultivation extending beyond the roofs. At level 18, column 130077 rows 135482–135485 and column 130076 rows 135483–135484 show the following relationships.

- The road bends past a compact group of roofs at the parish approach. Building fronts are interrupted by open ground. Several yards contain a second short roof behind a longer one.
- Near the centre a narrow line crosses the water toward the open grounds west of the channel. A wider road crossing lies downstream. Check both landings separately. A line of this width cannot tell us the rail design, supports or even the precise deck limits.
- On the east side many narrow plots extend back from the road. Parallel roof groups give way to long strips of open land. On the west there are conspicuous open spaces, tree lines and paths. Filling both banks with a uniform run of detached houses would erase that contrast.

[MP-079](https://gis.tuzvo.sk/?page_id=1226) describes a 0.5 m mosaic of 1940s and 1950s flights, mostly 1949 nationally. The flight-year overlay returned no year label in the 3.5 km or 14 km square centred on MP-171. Labels on neighbouring polygons do not date Zborov. Record the local exposure year from the flight index before claiming temporal agreement. Confirm the transformation from EPSG:5514 to the [model frame](survey.md) against fixed points before measuring offsets.

Historical orthophoto © GEODIS SLOVAKIA, s.r.o. Historical aerial photographs © Topografický ústav Banská Bystrica. TU Zvolen cites licence R-14586/2013/RVO. This is a viewing record. Resolve permitted use before distributing imagery or derived mapping. No pixels are included.

## What can be checked from the ground

I reopened [Monument revue 1/2014, PDF page 12, printed page 10](https://www.pamiatky.sk/fileadmin/documents/ARCHIV/Monument-1-2014.pdf#page=12). Both captions credit H. Fialová, 1955, Archív PÚ SR. The archive plates are separate from the publication date. The [image index](../../../../research/village/images.md#1944-to-1960) holds the IDs.

- **A80, lower left.** The intact Šerédy manor has a steep roof, a smaller capped projection, a chimney, two fully exposed upper arches and a further bay partly obscured by foliage. A low shrub screens part of the base. The long side recedes to the left. S01 and S02 show the same corner from other positions. They help with depth but have weaker dating. Fit A80 first, preserving the tree occlusion. Neither the roof metal nor a paint colour can be read securely from this print.
- **A82, upper left.** Two openings interrupt a ragged section of standing castle masonry with vegetation on the crest and in front. Locate that fragment against the ruin plan before judging it. This is a close view, with no control over the complete skyline from the village.
- **R13 and R14.** The municipal photographs captioned 1944 and 1960 show a narrow crossing and low houses near the ruined Rákóczi residence, then a construction site in front of St Sophia. Neither dates the final clearance. Follow the [conflicting accounts](../../../../research/landmarks/rakoczi-manor.md) and the [church brief](landmarks/sophia/1955/brief.md). The standing Šerédy manor is a different building. Keep the 1960 works out of 1955.
- **Z02 and Z10.** The wing, road bend, field pattern and line of trees align. Treat the two undated municipal obliques as one exposure until proven otherwise. They cannot independently establish postwar survival. A86 includes the school lost in 1915. A90 is a proposal.

For ordinary houses the [Podhradie accounts](../../../../research/interiors/1900-1960.md) under Zboró and Debrecenfalva document earlier rebuilding. PDF page 13 discusses wooden barracks and reconstruction after the First World War. Check survival individually before transferring a 1910s design. The [district studies](../../../../evidence/surveys/zborov/README.md) supply analogues for house forms, gates, barns and work yards. A roof mark alone does not identify a household, its occupants, use, cladding, door side, garden crop or tree species.

## What the current visit actually contains

At 394503ae, [the earlier layout](../../../../packages/world/rooftops.js) has 245 candidate rectangles and 22 road lines. [Site fitting](../../../../assets/architecture/sites.js) against roads, reserved areas and previously accepted lots shrinks 20 and omits 35. Revisit those 55 decisions against evidence before adding more detail. Do not equate candidates with distinct houses.

Selecting 1955 in [the settlement builder](../../../../packages/world/valley.js) yields 210 ordinary placements, including 171 inferred homes, 28 service buildings and 11 outside the regional recipes. Of the 171, Richvald and Frička supply 123. The other four residential families are Podhradie, Stebník, Dlhá Lúka and Mokroluh. The cart barn and byre supply the service types. Four timber spans are modelled. The period lacks the modern property access network. Check where gates, paths and doors actually meet. The [two existing asset needs](../../../../worlds/sk/zborov/1955/asset-needs.md) concern the wagon doors and farmhouse thresholds.

Run `node checks/village-walk.mjs` from packages/world. The 1955 checks exercise the 279 m manor walk and 218 m Duklianska approach in both directions. The [parish camera](../../../../packages/world/waypoints.js) looks back from a different angle because of canopy. Check the original approach on foot, including the first view of the chapel. A clear camera and a collision pass do not establish continuous wayfinding.

## Proposed extent

Keep the [river walk](../../../../scenes/locations/zborov/river-walk/1955/brief.md) as the first test. Connect it via the main crossing to the existing street approach and north to [St Margaret and St Anne](../../../../scenes/locations/zborov/parish/1955/brief.md). Include a side yard, the southern fork and a field boundary in the street review. Check the wider roof pattern and Makovica from above. Use the [dedicated castle state](landmarks/makovica/1955/brief.md) for the ruin. The current evidence supports representative exterior coverage. A complete per-property reconstruction would need the dated sheet, flight coverage, an inventory of omitted roofs and more postwar street views.

## Ordinary properties near St Sophia

The best lead is the row visible to the right of the ruined residence in [R13](https://www.zborov.sk/evt_image.php?img=8906&v=1779294172). Across the stream the low buildings have pale walls, a continuous dark base, grouped windows, broad roof slopes and little gabled projections. Check for a projecting entrance before interpreting each triangle as a separate roof. The narrow deck in the foreground provides a useful line of sight. In [R14](https://www.zborov.sk/evt_image.php?img=8908&v=1779294174) the construction and vegetation hide much of this side of the street. Similar silhouettes at the right edge do not establish continuity from 1944 through 1955.

The aerial shows a short row of parallel roofs just north of the open grounds on the west bank. H110–H114 are the corresponding **search area** in the [register](../../../../worlds/sk/zborov/1955/placements.json). H111 already needed a reduced footprint. The model mixes end and side entrances here and treats H110 as a barn. Neither the use nor a one-to-one sequence of façades is secure. Test the view from the opposite bank using the crossing, the bend and the ruined residence as controls. Seek a dated plan or a second oblique that ties an entrance and its setbacks to a particular roof. Do not use the surviving Šerédy manor as the ruin.

The [Podhradie porch](../../../../assets/building/traditional/house/podhradie-porch/review.md) and [Dlhá Lúka courtyard house](../../../../assets/building/traditional/house/dlha-luka-courtyard/review.md) provide L1 comparisons for the entrance and hip respectively. Neither identifies the inhabitants or exact design. Even a successful template fit remains L1. No ordinary property currently has both a secure identification and evidence requiring individual construction. At the parish the aerial constrains spacing. A80 and A82 concentrate on the manor and ruin respectively. None resolves an adjacent property to L2.

Two [undated winter views](../../../../research/village/images.md#streets-and-postcards) merit separate checks. Z19 has the clearest ordinary street frontage. A railing ends near a low corner building with multiple openings, exposed rafters and tall chimneys. The next property and utility poles help test a corner fit. Z26 shows the long roofless shell beside water with the hillside beyond. Check the crossing geometry and skyline before pairing the photographs. Snow and damage alone cannot date either exposure. Do not copy the collapsed roof into a 1955 street.
