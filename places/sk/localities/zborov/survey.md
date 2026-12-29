# Terrain and geometry

Coordinates are metres in EPSG 8353, with u = E + 255840 and v = −1167770 − N. The model uses a separate castle-local frame. The transform is in atlas.js.

- Buildings, roads, bridge ways, administrative outlines and cemetery polygons © OpenStreetMap contributors. Open Database License 1.0. https://www.openstreetmap.org/copyright and https://opendatacommons.org/licenses/odbl/1-0/ apply to the derived database. Source rings and road attribution are retained in geo/source.json and the audit export.
- Ground and surface samples © ÚGKK SR. DMR 5.0 and DMP 1.0, CC BY 4.0. Resampled and offset into the model frame. https://www.geoportal.sk/ and https://creativecommons.org/licenses/by/4.0/
- Aerial measurements, estimated tree heights, roof colours and verification statistics derived from Ortofotomozaika SR 2025 © GKÚ Bratislava, NLC, CC BY 4.0. The full-resolution photographs are separate.
- Regional relief derived from Copernicus GLO-30. https://registry.opendata.aws/copernicus-dem/

Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA. All rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.

The terrain grids are decimal signed elevations in row order. Ground and valley are in centimetres relative to local datum, with shapes 341 × 341 and 269 × 403. Relief uses quarter units with a vertical offset and shape 561 × 561. The numbered suffix gives the starting row. All grids are transformed, resampled estimates.

Historical reconstructions use the [research catalogue](../../../../research/README.md), the plan references and inventory sources in history.js. The 1955 roof centres are interpreted from historical aerial imagery. Street reference links identify public panorama views. The published source contains generated geometry and camera parameters. Photographs, full aerial tiles, scanned plans, and material maps have separate rights and are excluded. Monument clusters are anonymous geometric estimates, with no identification of individuals.

## Extended terrain survey for the 2026 buildings

The [DMR grid](terrain/dmr-000.csv) is derived from [MP-182](../../../../research/maps/README.md), DMR 5.0 first cycle © ÚGKK SR, GKÚ Bratislava, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The archive timestamp is 26 June 2024. Acquisition predates the 2025 orthophoto. Some buildings, roads and earthworks may have changed. DMR models bare ground and cannot establish storeys, roof pitch or chimney height.

The [extractor](../../../../tools/extract-zborov-ground.py) reads 400 LZW tiles from the national archive. It uses the S-JTSK03 pixel centres from the world file, bilinear interpolation at 4 m intervals and centimetre rounding relative to 475 m Bpv. The local grid starts at x −288, z −2464 and ends at x 1600, z −320. There are 473 columns and 537 rows. The 14 decimal CSV parts have the same row convention as the earlier valley files. The [registration check](../../../../research/rendering/g72.md) compares all overlapping grid nodes.

## Yard vegetation in the 2026 world

[yard25.json](geo/yard25.json) stores 3,951 candidate runs near 654 numbered buildings from Ortofotomozaika SR 2025 © GKÚ Bratislava, NLC (CC BY 4.0, MP-167). Each row contains the run centre in survey metres, two direction components and the length in 1.2 m cells. The key identifies the nearest mapped wall. It establishes no property rights.

[The extractor](../../../../tools/yard-cover.py) uses local colour and texture to pick contiguous patches of green cover near walls, avoiding the estimated crowns in [tree25.json](geo/tree25.json). Run `python3 tools/yard-cover.py exports/site-zborov/media/survey` with the licensed 13 × 15 tile set, NumPy and Pillow to reproduce the JSON on stdout. The tiles are 1,024 pixels square at 15 cm resolution with the north-west corner at (−988, −868). No source imagery is required by the live world.

Rough lawns, crops, shadow edges and low trees can resemble shrubs. The model infers the form and height of each group and tests available space independently. Canopy positions are estimates of crown centres. They cannot locate individual trunks or determine botanical species.

## Main roof ridges in the 2026 world

[ridges25.json](geo/ridges25.json) records interpretations of the dominant roof planes from Ortofotomozaika SR 2025 © GKÚ Bratislava, NLC (CC BY 4.0, MP-167). Each key is a mapped building ID. In the local [box](geo/boxes.json) frame, each row gives the ridge axis, the hip inset at the low and high ends of that axis, and the ridge position across the other axis from its low end. All three distances are percentages of the respective projected eaves spans. Zero inset gives a gable.

I inspected crops rotated to the mapped axes and compared roof seams and changes of slope with the exported faces. A tonal break can also mark a repair or shadow. The offsets are estimates constrained to the central 42–58% of the span because aerial displacement, roof overhang and neighbouring structures make absolute position uncertain. The 2025 roof interpretation supersedes any earlier generic profile at these IDs. It does not establish roof heights or façade details.

The [G50 review](../../../../research/rendering/g50.md) adds eight interpretations. Štúrova 27 and Hlavná 27 read as local Z ridges. Zborov 457 has a smaller transverse volume along the low Z edge. The principal ridges at Zborov 653, Mlynská 3 and 10, Bardejovská 2 and Školská 17 follow local X. These estimates leave the footprint registration unchanged. The roof breaks at Zborov 666 and 695 were too ambiguous to add profiles.

The [G59 comparison](../../../../research/rendering/g59.md) adds local X ridges
at Podhradie 27 and 90 and Na Stebníčku 36. The rotated 2025 crops show
a long division between two slopes. At Podhradie 90 it runs toward the
high side of the local Z span. The inferred 58% offset uses the existing
uncertainty limit. A straight roof edge over the recessed frontage is
possible, but the crop does not settle the extent of the overhang.
The registered eaves and wall outlines are retained.

### Intersecting roofs

Some entries add a fifth field for a cross gable, dormer or return. Orient the frame with the main ridge along the first axis. The optional `band` restricts the main slopes to part of the second axis, with the ridge offset measured within that band. This allows an L-shaped building to have a separate roof over each arm.

Each `wings` row gives the two limits along the main ridge, the two limits across it, the hip inset from each of the latter limits and the percentage of the main roof rise. Positions and insets are percentages of the full projected spans. A zero hip inset means a gable at the outer boundary. The roof builder keeps the upper surface of the intersecting volumes within the registered eaves.

The 2025 orthophoto supports the ridge directions, the approximate span of each cross roof and the distinction between a single wing and repeated dormer forms. Relative rises and the shape of valleys under shadow are inferred. Small projections on SNP 23 and SNP 49 may have shed roofs. The current interpretation uses the existing pitched forms. No observation here establishes a new wall or room.

## Paved edges in 2026

[pavements25.json](geo/pavements25.json) identifies likely continuous paved verges on the [registered road network](geo/roads.json). The observations use strips from Ortofotomozaika SR 2025 © GKÚ Bratislava, NLC (CC BY 4.0, MP-167) resampled perpendicular to each road. The clearest cues are parallel seams and a sustained light band between the carriageway and gardens. A driveway or a row of parked vehicles on its own is weak evidence. Trees, shadows and a similar tone on both sides of a kerb can conceal changes.

The way ID and first point distinguish sections, including ways split in the survey. Start and end are approximate metres along the centreline in survey order. Side +1 follows the normal (−Δz, Δx) with z increasing south. Width is the estimated paved span in metres including the kerb. Attribution as a raised footway, kerb height and driveway drops are design assumptions. An unmarked side can still have a pavement.

## Paved forecourts and pedestrian crossings

The 2026 terrain uses [hard-ground intervals](geo/forecourts25.json) derived from Ortofotomozaika SR 2025 © GKÚ Bratislava, NLC (CC BY 4.0, MP-167). Each row gives the north edge z of a one-metre strip and pairs of west and east x coordinates. The east edge is excluded. [The extraction](../../../../tools/forecourts.py) uses the same survey tiles as the planting comparison. Run it with a local tile directory as its argument and redirect standard output to the interval file. It requires NumPy, SciPy and Pillow.

Four outlines around Námestie trace paved ground across shadows and parked vehicles. At shop entrances the trace extends under the eaves to avoid a strip of grass at the wall. Elsewhere the extraction looks for broad, light, nearly neutral surfaces adjoining a mapped lane and near buildings, excluding registered roofs and the river. Bright gravel and bare yards can pass this test. Dark surfaces, tree cover, fine paths and vehicles obscure others. These estimates do not create roads or establish a right of access. A paving finish, garden boundary or planting inferred from this layer remains uncertain.

[Crossing measurements](geo/crossings25.json) record street, endpoints of the painted span in the same survey frame, estimated stripe length in metres, stripe count and paint visibility. They come from inspection of road strips and the original overhead views, including the two approaches around the square. The crossing on Obrancov mieru near the junction with Duklianska has particularly faint paint. The seven observations are a sample. They do not establish present-day road safety or a complete inventory.

## Driveway openings

[drives25.json](geo/drives25.json) records ten manually interpreted driveway openings in Ortofotomozaika SR 2025 © GKÚ Bratislava, NLC (CC BY 4.0, MP-167). Each mapped building ID points to a survey coordinate pair in metres at the visible vehicle strip or gap near the street. The points guide the final leg to a drivable road. They do not fix the kerb line, garage position or property ownership.

The strip at 51103195 ends near a narrower parallel path. The modeled road edge lies about 4.5 m farther on. At 51103013 the passage beside the front building is a more plausible approach than crossing gardens to the north. The link to the rear structure remains conjectural. At 1160409532 the association with the distant opening is uncertain. All three require ground confirmation.

## Continuous roofs across mapped parts

[joined25.json](geo/joined25.json) groups 27 adjoining outlines with 18 principal buildings. Two of those adjoining outlines retain their own street fronts on Námestie. I compared wall contacts with seam direction, visible breaks in the slopes and roof shadows in Ortofotomozaika SR 2025 © GKÚ Bratislava, NLC (CC BY 4.0, MP-167). A common covering is a roof interpretation only. The separate footprints and original register heights remain available.

The key is the principal building in [ridges25.json](geo/ridges25.json). Its two longitudinal slopes continue over the listed `parts` at the same absolute elevations, including across successive party walls. The hip on the opposite end stays in place. The secondary peaks move by less than half a metre from their separate registered estimates. The visible change in colour at SNP 18 and 39 is retained with `patch`. Repair, glare and shadow are possible explanations.

The `stacks` field gives likely chimney centres in survey metres by supporting building. Compact roof features with elongated shadows informed these 25 positions. A vent or other projection may look similar. The widths, heights and finishes are inferred. A mapping unit alone does not warrant a separate chimney. The older ridge offset constraint still applies, so some seams differ from the photograph, especially at SNP 8. I left uncertain roof breaks separate, including the offset wing at Osloboditeľov 5 and the end section at SNP 14.

## Low terraces in the 2026 world

[terraces25.json](geo/terraces25.json) gives inferred stack centres in survey metres by supporting roof. I reviewed the nine rows on Zákutie and Krátky rad in the registered 15 cm orthophoto (MP-167, Ortofotomozaika SR 2025 © GKÚ Bratislava, NLC, CC BY 4.0). With each row rotated so easting increases to the right, I marked compact features with short oblique shadows beside the ridge. I left out the thin lines running down entire slopes and indistinct marks. Some bays on Krátky rad have alternating light and dark caps. There are eight likely projections along each seven-bay strip there.

The 69 positions on 66 roof records interpret a repeating pattern. I used a common transverse offset per row and kept the centres at least 0.55 m from the nominal gable ends for flashing. This shifts some positions by up to about half a metre. The supporting ID near a dividing wall is a modelling choice. The map gives no evidence of flue ownership, precise height, purpose or wall finish. The model reuses the generic capped stack and the inferred residential plaster palette.

## South frontage of Námestie Čsl. Arm.

[Six wall layouts](geo/fronts24.json) interpret seven registered [Panoramax frames](../../../../evidence/collections/zborov/images/panoramax.json) by czecko, 24 August 2024, CC BY-SA 4.0. The sequence approaches the crossing from the east. The bend, the junction with the side lane, the break between roofs, the taller gable and the lower western end locate the row against MP-167. Camera positions describe the road. Attribution of each stretch to a mapped number is an interpretation. The images do not show address numbers clearly enough to prove the divisions or confirm later repairs.

| Number | Visible evidence | Reconstruction limits |
| --- | --- | --- |
| 2 and 3 | PX-08, PX-7ea395c5 and PX-9d6d5275 show a low shop, wide display, pale doors, dark cladding and three upper windows in the tan section. | The display and narrow windows are fitted to the two wall widths. The western passage and projecting sign are outside the secure wall outline. |
| 4 and 5 | PX-e2df5910, PX-08 and PX-b67177d3 show two white-framed windows in the red wall and a doorway with a high light beside a window in the cream wall. | The door belongs to the cream stretch visually. The photographs do not establish which rooms it serves. |
| 6 and 26 | PX-07, PX-d892b2ea and PX-b67177d3 show two openings in grey plaster, then a boarded opening and worn wall under darker roofing at the eastern end. | The visible order is clear. The assignment to 26, the condition in 2026 and the back of the block are less certain. |

The edge is the zero-based side of the registered wall ring. Positions run left to right when facing the wall from the street. Window entries give fractional position, sill height, width and height, with dimensions in metres. The colours, eave heights and sizes are estimates. The estimated peaks constrain the pitches. The through roof at 4–6 uses the ridge of 5, with a flat continuation over the deeper rear return. The three probable stacks use the dark projections near the ridge in MP-167 and the stack sequence visible in PX-b67177d3. The setback behind 6 is treated as a lower rear extension. Single frontages do not imply separate houses or tenancies. No new street door is assumed behind a parked car or in a boarded window.

## Duklianska junction with Osloboditeľov

Moving southwest, PX-963097d3, PX-07 and PX-194c343d show a dark wall with a tall window, a door and a small high opening, then a rainwater pipe. PX-d892b2ea shows one pale-framed window and a long stretch of worn plaster beyond the pipe. These are frames from the same 24 August 2024 sequence by czecko (Panoramax, CC BY-SA 4.0). The left verge runs alongside these walls before the road bends past the open forecourt. In MP-167 this diagonal row stops at the side road. Námestie 7 and 8 lie across that road on a different alignment.

The [wall layouts](geo/fronts24.json) assign the darker stretch to the unnumbered footprint 51103347 and the last window to Osloboditeľov 14. The unnumbered footprint backs onto 15. The pictures establish neither ownership nor internal connections. The two narrow footprints divide the roof close to its crest, so the opposing pitches put their high edges near the shared wall. The end hip at 14 follows the taper toward the junction. Ridge breaks, exact colours and the condition of the plaster in 2026 remain uncertain.

## Duklianska 1 and 2

The [Panoramax sequence](../../../../evidence/collections/zborov/images/panoramax.json) by czecko on 24 August 2024 (CC BY-SA 4.0) shows the row immediately before the darker wall at the junction. PX-963097d3 and PX-07 show two windows above a blue plinth in a pale, unfinished wall beside the tree. The blue stretch has a narrow opening, a recessed door and two wider windows. PX-194c343d shows the transition into the darker wall. The position of the colour change relative to the mapped division is approximate. The tree hides the outer end. Neither a second street door nor an internal connection can be established.

The [paired building layouts](../../../../packages/world/duklianska2026.js) retain the registered party wall. The 2025 overhead view supports a long parallel ridge, with three likely chimney positions near it. The common ridge uses the higher estimate of 6.59 m above the entrance datum, 0.23 m above the separate estimate for number 2. The visible seams suggest sheet roofing. The exact finish, subsequent repairs and rear openings remain uncertain.

## Duklianska 4, 6, 7 and 8

The [Panoramax inventory](../../../../evidence/collections/zborov/images/panoramax.json) includes the approach to the junction on 24 August 2024 by czecko (CC BY-SA 4.0). The order of the bridge, paired houses, open space, yard and lower row ties the views to the 2025 overhead survey. The mapped numbers are inferred from that sequence. The registered photographs show only the road-facing portion of each property.

| Number | Street observations | Interpretation in the 2026 world |
| --- | --- | --- |
| 4 | PX-10e4c365, PX-6a6d6efd and PX-01a205b8 show pale horizontal cladding, a dark gable, two windows, a red-brown base and two stacks. | Extend the roof toward the tree. The side entrance and steps behind the low structure are inferred. The small projecting cover is unresolved. |
| 6 | PX-4c3e6028, PX-df813eef, PX-06 and PX-10e4c365 show a red roof, a small high window, a tree and a long wall beside the wire fence. | The later MP-167 crop shows a dark blue-grey roof and a large hard surface on the west. Use the later colour sample and a ridge toward the rear. The tree obscures parts of the earlier wall. The reason for the change and the exact yard entrance are unknown. |
| 7 and 8 | PX-e3f7f6e4, PX-05 and PX-1778815e show a blank end, shutters, peach and ochre walls, a raised base, one window storey and a small projecting cover at the end. | The rear roof edge extends beyond the shared mapped wall. Keep the front wall and extend the fitted depth to 9.55 m. The common peak uses the higher 8.19 m estimate, 0.15 m above the lower one. The canopy informs a possible side stair at 7. Access at 8 is unknown. |

The [layouts](../../../../packages/world/duklianska2026.js) interpret the visible openings using fractional wall positions. Roof colour, seam treatment, stack count, plaster, shutter position and side paths are separate judgments. The camera sequence cannot establish the rear windows or verify the current condition of the buildings.

## Duklianska 29, 30 and 32

The numbers follow the model register. Read the 24 August 2024 Panoramax sequence by czecko alongside the 2025 orthophoto. The view across the bend compresses the gaps between properties.

| Record | Panoramax | Interpretation and limits |
| --- | --- | --- |
| 51103362 · 29 | PX-4c3e6028, PX-df813eef, PX-06 | Yellow blind end, small rear light, tiled red slopes and one visible stack. The short front roof projection informs the porch. Door and front windows are estimates. |
| 51103357 · 30 | PX-06, PX-10e4c365, PX-6a6d6efd | Peach wall, paired dark windows, gabled dormers and an open covered end. Two further dormers appear on the garden slope from above. Retained the lighter aerial colour despite the dark appearance from the road. The position of the side flight is inferred. |
| 51103361 · 32 | PX-01a205b8, PX-963097d3 | The red roof, two windows and garage are a tentative match to the farther frontage. The nearer pale wall in the first image is a separate volume. The side entrance, chimney and rear elevation remain uncertain. |

## Checking planting against MP-167

The 2026 assembly accepts up to two clear runs per building. Each accepted centre and direction comes from yard25. The run can be a clipped or loose hedge, flowering bank, upright evergreen, rounded shrub or spreading conifer. A second run on relatively level ground away from lanes can instead be a kitchen bed. These shapes, planting heights and uses are inferred. The gate planting is a separate inference based on free space and is excluded from the survey count.

To inspect the registration locally, run these commands from the repository root. Supply the licensed survey tile directory as SURVEY. Keep the annotated crops with the local review.

```sh
PLANTING_SURVEY="$PWD/exports/planting-survey.json" npm run check:world
python3 tools/planting-survey.py exports/planting-survey.json "$SURVEY" exports/planting-survey.png
```

The paired images show three dense blocks containing inferred kitchen beds. Each is 72 m across. Cyan circles indicate canopy centres, yellow circles show shrub runs and magenta indicates kitchen beds. This is a targeted check of coordinates. It cannot estimate the accuracy of the crop classification or the completeness of the village inventory.
