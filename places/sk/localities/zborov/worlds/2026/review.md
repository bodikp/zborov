---
revision: 66ef66a
achieved:
  accuracy: null
  realism: null
  coverage: null
---

# Zborov · 2026 · Review

The [route record](../../research/periods.md#manor-to-footbridge) reports collision traversal in each direction at 66ef66a. Visual continuity and wayfinding remain unverified. Walk the return from the bank first.

No verdict on the whole village follows from a single walk. See the [six matched stills assessment](#six-views-at-the-r3-target) for the later realism check.

[Target](target.md) · [Evidence](evidence.json) · [Asset needs](asset-needs.md)

## Ordinary streets and a shared gate

**Partial progress at `4b5efc46`. R3 remains open.** [E07](../../../../../../docs/experiments/duklianska-realism/street-progress.md) compares the assembled 2026 visitor with `f799c4e5`. A returning independent reviewer used Visit judge v2 on selected stills, the gate sequence and reference photographs. The reviewer had seen earlier candidates. This is a focused construction review. The village scores above remain open.

- **L1 · Úzka 3 and 4, Lesná 7.** At the [shared gate](../../../../../../docs/experiments/duklianska-realism/comparisons/E07-gate.jpg) the paths now share a paved throat. The join holds through the turn at the steps and the return to the road. The long straight run past the fork and the open ground behind the birches at Lesná still make separate properties look like one field. Preserve the clear route and check the boundaries from across the street.
- **L2 · SNP, Osloboditeľov, Šarišská and the square.** The [garden comparison](../../../../../../docs/experiments/duklianska-realism/comparisons/E07-gardens.jpg) shows the largest gain at the foot of bare walls. New borders follow available space. The district references [Dubinné (BJ-WM-170563153)](https://commons.wikimedia.org/?curid=170563153) and [Kružlov (BJ-FM-191734)](https://www.freemap.sk/#map=17/49.304886/21.135658&layers=X~I&show=gallery-viewer/191734) show how garden plants frame separate entrances, leaving exact placements uncertain. The entry at SNP 28 still runs too straight. Dark, empty windows above the smoother centre marking at Námestie Čsl. Arm. 3 are a stronger giveaway than the paint now.
- **L2 · Duklianska.** [No. 28](../../../../../../docs/experiments/duklianska-realism/comparisons/E07-approaches.jpg) has a quieter road edge and physical sides to the raised paving. A dark line remains beside the narrow path. The new [Duklianska-01 and Duklianska-02](cameras.json) compare the opposite gables farther along the road. Held-out marks miss by 1.05% and 1.99% of image width on average. The repeated disagreement at the frontages is more important. The 2024 photos show a tree against No. 6 and a much lighter fence at No. 29. The model exposes the long wall and shows prominent piers, hard paving and differently placed poles. The [2025 crown survey](../../geo/tree25.json) has no matching centre at the wall. Resolve with a later reverse view. Retain the later roof colour pending dated evidence.
- **Control views.** The church and chapel silhouette holds on the parish approach. At the Kamenec road crossing a first attempt obscured the near end of the rail. Shortening the wall planting restored the sightline. These two views do not verify all landmark approaches or interiors.

On the final nine-view and three-frame recheck the reviewer saw no major regression. The shrub profiles differ more between SNP and Osloboditeľov, at the cost of barer ground beside some steps. The tree behind the red fence stays green through the turn but briefly has a coarser crown. Prioritise the missing divisions between properties at Lesná over further work on individual plants.

The centre check covered 765 links and 124,276 steps without a traversal failure. Of 678 road joins, three still exceed 50 mm at properties `51102716`, `1160410594` and `1160410604`. The highest is 66 mm. These are measurements on the mesh. The sampled walking views cannot establish complete physical access or mobile performance.

## Belfry approach and residential verge

Construction check in the public Lab world with full WebGL, reduced motion and no archive. The two stations are compared with `fb868813`. These are checks of the surroundings. They leave the landmark scores and the whole-village assessment unchanged.

- [BEL-01](../../landmarks/belfry/2026/evidence.json), 600 × 317, `e6b08fe2`. The transferred pose misses four held-out points on the belfry by a mean 0.77% of image width. Those points give no independent measure of tree placement. Five [surveyed canopy centres](../../geo/tree25.json) supply approximate roots and heights. The smaller spruce, rounded shrub and mown area in the [planting plan](ground.json) are estimates informed by the [July 2012 photograph and 2025 orthophoto](evidence.json). The entrance now has mottled shade and a clear view between the posts. The lawn still lacks the rise, grave rows and stepped approach in the photo.
- [SV-009, Duklianska 6](../../evidence/zborov/images/streetview.json), 560 × 350, `270f5dce`. The rendered verge is bare in sun and greener in the house shadow. The fence edge looks too straight. Use the reverse direction to check the transition. This is an estimated pose without a registered photo comparison.

Independent stills check by `four_town_eyes` (Codex, Visit judge v2, first review of this change). Keep the shade and planting frame. At BEL-01 the left spruce falls roughly 100 px short of overlapping the roof. The right shrub is too narrow and the canopy exposes too much sky. Check from the steps before moving trunks. The 2012 photo cannot settle present-day crown size. See the [remaining planting and memorial needs](asset-needs.md#belfry-planting-and-memorial-grounds).

A second BEL-01 trial gave the right shrub a wider silhouette but exposed a flat, faceted surface. A sixth surveyed canopy at `[512.3,-62.2,9.2]` restored the shade. Treating its centre as the trunk put a large stem on the open lawn. The returning reviewer flagged both errors. The next [plan](ground.json) uses four overlapping forms for the single bush and offsets the estimated trunk by 1.7 m to `[512.3,-60.5]`, retaining the observed height. That offset is an interpretation from the fitted view. Verify it from a different angle before treating it as measured.

At `0a9fc881`, the returning Visit judge v2 reviewer and builder preferred the revised planting to both earlier frames. The canopy overhang remains, the thick foreground trunk no longer intrudes and the lower foliage meets the lawn. The bush still reads as several clipped forms, including a blue-green ball. Compare a branching shrub at the same width before refining leaf colour. The left spruce and cemetery remain open. The checked camera bundle and all 75 street textures match the clean Lab build at this revision byte for byte.

## Four-street check · G37–G40

The [production viewer](https://zborov-lab.bodikp.chatgpt.site/inspection.html#centre) opens the village renderer. Choose an address and switch between the approach and an elevated view. The elevated perspective helps inspect the layout. Use the registered orthophoto comparison below for alignment.

| Street | Mapped records | Regional templates | Other fitted fronts | Road approaches |
| --- | ---: | ---: | ---: | ---: |
| Námestie Čsl. Arm. | 24 | 13 | 11 | 23 |
| SNP | 53 | 44 | 6 | 55 |
| Šarišská | 36 | 34 | 1 | 39 |
| Osloboditeľov | 14 | 13 | 1 | 14 |
| Total | 127 | 104 | 19 | 131 |

The other four records are the church, chapel, Šarišská 9 and the attached round volume at SNP 55. The first three have individual models. The last has no suitable independent entrance wall. Its cladding and glazing are inferred. The 131 approaches include 12 vehicle openings. An approach can share a courtyard with another. This count measures neither households nor legal rights of way.

The [survey](../../survey.md) provides the footprint and terrain context. The original modern register has height estimates for 117 records. The 2025 roof sample table covers 124. The model also uses existing shell fits and local building annotations, so sampled colour does not prove a roof material and estimated heights can differ from model ridges. Street-facing details, inferred paths and garden boundaries need ground photography for verification.

The independent check at `7870198` found broad agreement on many detached roofs. Secondary volumes at Šarišská 36 and Osloboditeľov 10 merit inspection. Occlusion at Šarišská 8 and shared roof lines limit interpretation. The ground views showed paving beyond raised kerbs and four inaccessible gable balconies. The changes in `71c3c8c` address these findings. Repetition in doors, glazing and clipped shrubs, sparse yards and the uncertain shape of secondary roofs still limit realism. This is a local check, with no change to the village score.

### Reproduce the check

Run `npm run check:world` for the archived survey comparison, through-routes, sidewalk, camera placement, approach traversal and paving checks. The route check stops at the threshold clearance and does not test entering a house or manoeuvring a vehicle. The frozen TIFF scores describe the reference geometry.

With the Lab built, Playwright and Chromium available, and the licensed visitor survey tiles locally installed, generate the comparison outside the Lab.

```sh
mkdir -p exports/centre
(cd packages/world && node geo/project.mjs ../../exports/centre)
node tools/render-street-live.mjs --centre --highlights
node tools/review-centre.mjs exports/centre exports/site-zborov/media/survey exports/centre.html exports/centre-live
```

## Village approaches and address coverage

The [street viewer](https://zborov-lab.bodikp.chatgpt.site/inspection.html#centre) keeps the four streets first, then lists the other numbered buildings outside [Duklianska](https://zborov-lab.bodikp.chatgpt.site/inspection.html#duklianska). The 693 entries include some unnumbered centre records. A missing street name appears under Zborov. The chooser covers 544 template buildings, 143 other fitted or individually dressed buildings with a generated approach, and six special cases. Those six are the church, chapel, manor, St Sophia, Šarišská 9 and the attached SNP wing. They have inspection cameras but no separate path from this generator.

The shared approach system also serves 22 unnumbered residential buildings outside the chooser. In all, 709 buildings have 770 links to lanes, including 68 vehicle openings. Each generated vehicle opening is at least 2.4 m wide and the approach strip is at least as wide as the opening. At 12 cm intervals the collision walker made 76,370 moves without obstruction. It stops within 53 cm of the opening. The check covers each approach centreline and both camera poses, with pedestrian placement tested at eye level. It does not test vehicle turning space, interior access or ownership. Across 143,624 paving quads the sampled triangle centres and edge midpoints cleared the terrain. These results do not prove an accessible grade.

The four-street table includes the Námestie and junction work below. Duklianska retains its separate 30-site fit and access checks. The 20 template houses there and the 104 template placements in the table still need individual review against the L2 goal. The remaining mapped structures include outbuildings, joined volumes and simple shells. A mapped building is not necessarily a separate dwelling. A connected approach establishes a plausible entrance, without establishing its historical position. Gates, inferred garden divisions, planting and front details remain uncertain.

Run the wider private registered comparison with the same licensed inputs. The street sample chooses the first, middle and last entries in address order within each group. Add `--highlights` for the middle entries alone. Unsampled addresses retain their registered overhead comparison.

```sh
mkdir -p exports/addresses
(cd packages/world && node geo/project.mjs ../../exports/addresses --village)
node tools/render-street-live.mjs --village
node tools/review-centre.mjs exports/addresses exports/site-zborov/media/survey exports/addresses.html exports/village-live
```

## Above-ground roof heights

The original [modern register](../../geo/modern.json) contains 899 height estimates. Compare each with the highest exported roof face above the terrain at the placement origin in the same model frame. This excludes chimneys. Previously the eaves and pitch were estimated separately, giving a median signed excess of 0.74 m. The assembly now limits the rise to the height remaining above the eaves on 793 ordinary roofs. The archive geometry and directly annotated roofs keep their separate fits. The atlas test compares each adjusted roof with its original horizontal face projections and checks its new height.

The number differing by over 1 m fell from 200 to 18. Seven of the 18 are on Šarišská. A conservative screening check flagged possible canopy interference for 197 estimates, including three of the 18. It flagged mapped trees at least as tall as the registered height whose projected crown could touch the eaves, using a radius of 30% of tree height capped at 5 m. This cannot identify which surface produced a laser return. Agreement with an input does not establish accuracy against an independent measurement. The remaining 819 mapped records have no such register estimate, including the separately modelled landmarks. Do not assume the solver's height for an additional footprint was measured.

## Tree and garden coverage

The 2026 model restores 2,218 [surveyed canopy positions](../../survey.md#yard-vegetation-in-the-2026-world) near buildings after checking space around the existing sample, structures, lanes and paths. It prioritises larger crowns where several observations compete for the same space. 412 additional building centres now have a modelled tree within 20 m. This measures proximity, not ownership. The full 2026 village has 13,213 tree placements. Tall trees use the existing birch and lime assets with inferred species. The live detailed tree and its distant crown share a specimen.

1,052 groups near 576 buildings follow textured green runs in the 2025 orthophoto. Another 658 groups come from the inferred gate layout. Each has a separate basis in the Lab placement index. Neither establishes the actual planting species or garden design. The original 1955 layout, registered roof projections and generated approach lines are unchanged. The wider comparison above also shows tree centres and the low planting associated with each building. Dark occluded gardens and sites without plausible image support can still look sparse.

## Main roof ridges

The [2025 ridge interpretations](../../survey.md#main-roof-ridges-in-the-2026-world) cover 37 properties on SNP, 14 on Námestie Čsl. Arm. and nine on Osloboditeľov. Of 60 main roofs, 38 have gable ends, 16 have one hip and six have two. Ten ridges run across the short axis of the mapped box. The renderer keeps each eave polygon and peak elevation while changing the subdivision into roof planes. The earlier atlas score cannot validate these new planes. Duklianska and Šarišská use separate roof geometry and were outside this comparison.

The one-sided hips at SNP 24, 30, 38 and 41 are visible in the orthophoto. Confidence is lower for the adjoining roofs at Námestie 2–8, particularly number 3, where the common direction is clearer than the ridge location. Several outlines there are offset. SNP 31 and 42 and Osloboditeľov 10 still need secondary roof volumes. These properties retain their previous façade assignments and remain in the template count where applicable.

## Paved edges and approaches

The [pavement observations](../../survey.md#paved-edges-in-2026) cover twelve road sections on nine streets. In the current village they replace the separate slab placement on both sides of four streets. The continuous Duklianska pavement and the separately modelled precincts retain their own geometry. Each new run follows the varying road width, drops at its ends and at vehicle approaches, and stops at conflicts with walls and intersecting lanes. Unresolved stretches shorter than six metres are omitted. At SNP 46 the stair landing meets the pavement directly.

The export has 26 runs spanning 2,093 m along the surveyed road centrelines. The collision walk sampled both directions in 49,452 steps. 77 of the 770 property approaches now meet a registered pavement, up from 34. The remaining approaches generally meet the lane directly. All 76,370 approach samples passed. These checks test clearance and surface orientation. They cannot establish that every kerb exists or that a wheelchair can traverse the route. The changed clearances also revise the planting counts above to 2,224 restored tree positions and 1,052 aerial planting groups at 574 buildings.

## Square and village forecourts

The [2025 survey interpretation](../../survey.md#paved-forecourts-and-pedestrian-crossings) covers 29,678 one-metre cells, including 3,148 traced at the square. 25,861 cells fall outside the rasterised road lanes. The terrain uses the existing street aggregate and ground channels. Lane paint takes precedence. Sixteen paths retain their full routes without an extra paving strip across an already surfaced yard. Check Námestie 6 and 7 together. The revised surface reaches the frontages, though the photographed roof row and the mapped walls still differ.

The model excludes inferred garden boundaries and planting from these areas. The new export has 13,211 trees including 2,222 restored crowns, with 1,051 aerial planting groups near 574 buildings. The approach count and sampled walking routes are unchanged. Seven pedestrian crossings follow visible paint at survey positions on Duklianska, Obrancov mieru, Hlavná, Bardejovská and Krátky rad. The aerial paint spans exceed the modeled lane in several places, particularly on Hlavná. The renderer shortens each affected crossing along its surveyed axis and reduces the stripe count to maintain spacing. The original measurements remain in the survey. Painted stripes are visual features only. The walking checks do not simulate road traffic.

## Intersecting roof volumes

[The roof survey](../../survey.md#intersecting-roofs) now describes 65 main ridges. Eighteen secondary volumes appear on 14 properties, including nine of the earlier ridge studies. The new set covers Námestie Čsl. Arm. 24, SNP 12, 13, 19, 22, 23, 26, 29, 31, 42 and 49, and Osloboditeľov 5, 10 and 11. The checks compare projected area, eave vertices, roof peak and exposed ridge spans with the input geometry. They also exercise the four repeated forms at SNP 49, where coincident roof planes can otherwise produce duplicate faces.

The main L-shaped roofs at Námestie 24 and Osloboditeľov 11 now meet at valleys. The smaller return at Osloboditeľov 10 and cross gables at SNP 31 and 42 revise the earlier single-ridge interpretation. The aerial image at SNP 13 could show two adjoining roofs. The current interpretation keeps one mapped footprint. Displaced wall outlines and missing extensions beyond the eaves remain unresolved. These are individual roof changes only. The façade template count and the village assessment are unchanged.

## Road joins and driveway openings

Reviewed the aerial context at all 68 generated vehicle approaches. Ten [driveway openings](../../survey.md#driveway-openings) guide the final path segment. The mean distance from those points to that segment is 0.21 m, maximum 0.76 m. This is a fit to selected inputs. It gives no independent accuracy estimate for the village.

The shared network changes 17 of 770 routes relative to 7bd439f. At Školská 17 the driveway runs 33 m toward the street instead of 62 m across gardens toward a footpath. The 678 direct joins are tested across the final paving edge at 101 positions each. The remaining approaches include 79 pavement joins and 16 forecourt continuations, with three in both groups. The collision check took 124,327 steps including both directions along the 26 pavement runs. The export has 13,217 trees, 2,224 restored crowns and 1,052 yard planting groups.

The checks cover geometrical road contact and pedestrian movement. They do not establish vehicle turning clearance, parcel rights, surface continuity across overlapping paths or the precise appearance of a filtered road edge at walking height. Duklianska retains its separately fitted street routes.

### Shared paving

At Krátky rad 9 a path crossed the driveway and the two finishes showed through one another. The wider approach now occupies the shared area, with narrower surfaces cut at its edges. The same rule applies between adjoining properties. On a 10 cm grid in renderer coordinates, 10,618 of 962,592 sampled positions had overlapping paving before clipping. The cut mesh covers the same positions exactly once. This test covers the generated approach surfaces. It does not include raised public pavements or guarantee flush heights at every joint.

## Continuous roofs

Compared the attached outlines on the priority streets with the [roof survey](../../survey.md#continuous-roofs-across-mapped-parts). The fitted groups cover Osloboditeľov 4, 7 and 13 and SNP 5, 8, 11, 18, 21, 25, 29, 30, 36, 37, 38, 39, 41 and 45. The resulting export changes exactly these 17 main buildings and 25 attached parts relative to 062f878. The mean absolute adjustment to the secondary peaks was 0.22 m and the largest 0.47 m. Roof shape and chimney placement remain interpretations.

Compare SNP 21 and 25 from above. Transverse ridges previously appeared at the party walls. The checks now follow the wall connections, verify projected areas and eave vertices, compare the heights of each emitted extension triangle with the main planes and locate the chimney caps. The ground rings stay separate. The original register comparison still covers the remaining 768 individually height-adjusted roofs at its previous tolerance.

The eight matched camera comparisons cover Osloboditeľov 7 and 13 and SNP 8, 21, 25, 29, 37 and 41. The roof joins are clearer, though roof windows, changes in cladding, small projections and some adjoining wall finishes still differ from the visible evidence. This work does not convert an entire property into an individually fitted model. The counts of template fronts and outstanding village assessment remain unchanged.

### Attached elevations

The 25 unnumbered wings use the main building’s wall finish, frames and roof covering. Their own exposed edges and local headroom determine the window runs. They no longer generate a second domestic entrance or a service building from the dimensions of a fragment. This interpretation does not establish the number of dwellings under a shared roof.

Compared with 062f878, 20 independent template assignments and five fallback shells now appear as attached wings. The other placement records, including the 1955 list, are unchanged. All 770 modeled approaches remain. Of 1,714 modern placements, 1,302 have direct template assignments, 25 are attached wings, 150 have fitted fronts, nine have individual designs or recorded fronts and 228 remain in the other-use or unsuitable-fit group. Look up an attached ID such as 51103426 in the existing Lab explorer to find its main building.

## Entrance heights

The 2026 property network fits the entrance to the terrain at the outer tread, including the first metre of uphill paving. This replaces a height interpolated between the ends of the wall. The stair count and door sill are inferred from available space, headroom and the original floor level. These are construction choices, not measurements of the real stairs. Garage openings remain at grade. Duklianska’s separate frontage construction is outside this check.

Compare Šarišská 11 and 38, SNP 53 and Námestie Čsl. Arm. 23, then the steeper sites on Podhradie. Against a138069, 304 of 770 approach starts moved. The same 709 buildings retain their connections, including 68 vehicle openings. Of 751 centres over private paving in the earlier export, 427 differed in height from the stair base or threshold by more than 5 cm, including 140 over 15 cm. The largest difference was 87 cm. In the new export, 752 centres intersect emitted paving and the largest absolute difference is 4.7 cm rounded up. Sixteen forecourt approaches and two stairs directly on raised public pavements have no separate strip to test. This checks the centre of each opening, not the entire width of a step or actual walkability up the stairs.

The ground check covers 971,182 occupied samples with 10,719 overlaps resolved. The route check took 124,727 steps without a blocked route. Adjusted clearance around approaches leaves 2,225 restored crowns and 1,051 planted yard groups. The fitted heights do not change the number of template fronts.

### Public landings and paving edges

At 96e804e the 18 previously unmeasured entrances included four differences above 5 cm. Námestie Čsl. Arm. 17 and Podhradie 107 stood 13 and 5.7 cm above continuous forecourts. SNP 46 and Školská 5 met public paving about 6 cm above the computed stair base. The network now tests whether the full approach stays on a forecourt before choosing its height from the terrain triangles. Raised pavement blends down beside a landing. All 770 opening centres are checked against the uppermost supporting surface, including 16 forecourts and two direct pavement joins. The largest difference is 4.62 cm rounded up. The traversal took 124,724 steps with no blocked route.

Compare the path edges at Krátky rad 86 and Podhradie 50. The former still has a pronounced rise. The path sides now extend below the terrain, including at clipped junctions. The edge check samples each of 57,115 side panels at five positions along its base. The greatest height of a top edge vertex above the terrain was 0.77 m rounded up. Filling that face does not establish the slope or construction of an actual retaining wall.

The six 720 × 450 village views above used the same camera rules as the previous version. Submitted triangles increased by 0.16–5.24% across these views. Draw calls stayed constant except at Námestie Čsl. Arm. 17, which added one. The cameras are anchored to the door and face the same way in each pair. These counts do not predict frame rate on a tablet.

## Námestie 2–6 and 26

The [frontage survey](../../survey.md#south-frontage-of-námestie-čsl-arm) gives the source frames and limits. The individual arrangements use the existing façade, window, door and downpipe components. Compared with 03357da, four regional templates and two formula-based commercial fronts became six individual elevations. The other 1,708 placement records and all 210 historical records are unchanged. Of 1,714 modern placements, 1,298 use regional templates, 25 are attached wings, 148 have fitted fronts, 15 have individual designs or recorded fronts and 228 are other uses or unsuitable fits. The six elevations alone do not establish L2 for entire properties.

The 2025 overhead comparison shows the main block and the lower extension at the east end. Some surveyed outlines are displaced from the visible eaves, particularly at the west end of 2. I kept the wall rings. At 4–6, separate estimated peaks produced a wedge of red gable above the cream wall. Continuing the planes of 5 lowers the peak of 4 by 0.49 m and raises that of 6 by 0.13 m. Their individual walls and placement IDs remain. The other four peaks retain their registered estimates. The western passage, signs, patch repairs, rear extensions and roof weathering remain incomplete.

Compare the red, cream and grey stretches from the road. Only the cream section has a clearly visible entrance. The three window-only fronts at 4, 6 and 26 no longer generate independent street doors. The open forecourt reaches the wall, but the route behind it is unknown. The 767 remaining entrances serve 706 buildings. Separate checks cover the placement of the three doors in this row, collision traversal, and the maximum difference of 4.62 cm between each approach surface and its opening centre.

## From Duklianska to the square

[The junction survey](../../survey.md#duklianska-junction-with-osloboditeľov) places the two weathered walls before the side road at the end of Duklianska. Compare the unnumbered wall 51103347 and Osloboditeľov 14 from the pavement opposite. A narrow high opening flanks the door on the first wall. A single window replaces the door, steps and shuttered bays on the second. Access behind that wall remains unknown. The unnumbered door now uses the same ground sampling as the other approaches, with a short paved strip to the sidewalk. The 766 remaining thresholds serve 705 buildings.

Compared with bfef9cf, these two placements move from regional templates to recorded fronts. The remaining 1,712 modern placement records and all 210 records for 1955 agree. The 2026 village has 1,296 regional placements. Only one of the two new elevations carries a street number. The adjacent Duklianska 1–2 and the reverse face of Osloboditeľov 15 still use templates.

The registered roof edges follow the diagonal frontage, with a discrepancy at the rear of 15 where the image shows more roof. The split into three surveyed footprints is more definite than the visible roof divisions. Keep the separate peak estimates of 6.90 m at 14, 6.62 m over the unnumbered frontage and 7.27 m at 15. Exact joints, later repairs, weathering and the rear extent remain uncertain.

## Duklianska 1 and 2

The [paired row](../../survey.md#duklianska-1-and-2) replaces two hip templates at fb3fb78. The registered overhead comparison shows the fitted main roof following the street edge. The tree at the northeastern end obscures the corner and the smaller covers behind the row remain unresolved. The two emitted roof halves meet at the same elevation. Check the three chimney silhouettes and the change of wall finish from across the street.

The short path on the blue stretch reaches the single low step. The extra path and door on the pale stretch are gone. Number 2 has no confirmed entrance. The clean finish understates the unfinished plaster in PX-07. At this stage the 29 houses on Duklianska comprised two individual layouts and 27 templates. The hall remains a separate model. Across the modern village 1,294 placements use regional templates. The other 1,712 modern placement records and all 210 historical records are unchanged from fb3fb78.

## Duklianska 4, 6, 7 and 8

[Four individual elevations](../../survey.md#duklianska-4-6-7-and-8) replace four more regional templates. At the bend, 7 and 8 now have one raised window storey instead of two. Across the paired houses the fitted roof depth increases from 6.63 to 9.55 m toward the garden. The end of 8 is blind. Its entrance is unknown. Check the route from the bridge toward the junction and the short side flights at 4, 6 and 7. Their gate positions and rise are estimates.

At 4, extending the entire west wall toward the edge of the photographed roof obstructed the walking line. The wall stays inside the roof with a wider verge overhang. The tree and the edge of the extension limit the overhead comparison. At 6, the roof ridge shifts 0.9 m toward the rear. The separately mapped way 51103382 left a strip only 0.69 m deep after footprint fitting. It projected through the roof and generated another entrance. The 2025 image shows a single roof here. The placement inventory keeps this ID as part of 51103336. The geometry check verifies that the fitted strip lies within that roof and that the other collision polygons agree with the reference. The full extent and paving of the yard, the obscured window bays and the change since the 2024 photograph remain open questions.

At b5cf1af Duklianska had six individual house layouts, 23 template houses and the hall. The 2026 inventory then had 1,290 regional templates. Five placement records change from 9417acc including the absorbed strip. The other 1,709 placements and all 210 records for 1955 agree. The village approach network outside Duklianska has 765 thresholds serving 704 buildings. Duklianska has its own 28 entrance paths, including the hall.

## Duklianska 29, 30 and 32

[Three more layouts](../../survey.md#duklianska-29-30-and-32) bring the street to nine individually assembled houses, 20 template houses and the hall. The regional export has 1,287 modern template placements. Only these three of 1,714 modern records changed from b5cf1af. All 210 records for 1955 agree.

The overhead check shows the short porch at 29 and the long covered end at 30. The fitted roof at 30 stops short of the southern edge in the image. At 32 the panel-like area behind the roof remains unresolved. Check the garage and side access there on the ground. The street photographs leave the three entrances uncertain.

## Six views at the R3 target

**Working assessment at 949c661.** I reviewed these local renders as the assembly agent after seeing earlier models and reference views. The [target](target.md) now calls for R3 at walking height. The six frames test whether changing the lighting and rendering of the same visible design removes the signs of a constructed scene. They leave the whole-visit scores open. They do not test motion, performance, seasonal changes or geographic coverage.

### Capture and controls

**Lighting correction.** A local replay at 43e6c86 reproduced an ambient fallback. The village daylight atlas expected 372,486 quads and the browser assembled 368,307. None of the 61 receiver meshes had a daylight chart. The Ready flag checked a separate volume near the castle. This limits the lighting conclusions and leaves the fully lit visitor comparison open. The shared geometry findings still apply. See the [replay and proposed retest](../../../../../../research/rendering/zborov-r3.md#establish-a-trustworthy-baseline-first). The deployed site was not tested.

- The [production engine](../../../../../../packages/world/engine.js) ran in Chromium on SwiftShader, with software quality reduction bypassed. Desktop crisp profile, 1024 × 640, four hardware-style multisamples per pixel, twelve accumulated still passes, contact, cascades, material detail, woodland, reflections, sky and bounce enabled. The visitor's adaptive geometry policy remained active. The media came from locally packaged visitor and Lab inputs. No new deployment.
- Blender 4.3.2 Cycles used meshes and instances exported from that engine, the same camera transform, sun direction, numeric strength, colour and sky map. Up to 16 samples, five bounces and Open Image Denoise. The first transfer reloaded the same pose. Distant geometry outside the view was reduced. The sky used an environment in place of the viewer sphere.
- A separate unlit WebGL pass supplied visible base colour by camera projection, including the terrain shader's road pattern. Cycles computed the shading. Indirect rays used vertex and instance colours. This preserves the visible arrangement of finishes while limiting material comparisons. Normal maps, reflected detail, thin transparency, leaf deformation, haze, denoising and AgX versus Three ACES tone mapping all affect the result. Treat changes in contrast or saturation cautiously. The strongest evidence is a repeated shape or junction visible in both renders.

**Camera check.** For each pose, 27 test points across the frame at depths of 5, 20 and 200 world units were projected through both cameras. The maximum difference was 0.023 pixels at capture resolution. This verifies perspective and framing only.

### Findings by camera

1. **Duklianska 30, custom house.** Survey eye (328, 38) at ground +1.7 m, looking toward (309, 37) at eye +1.65 m, 49° vertical. In production a dotted diagonal crosses the metal slope and plaster. It nearly disappears in Cycles, where the dormer cheeks cast clearer shadows. Test thin overhead wire shadows first. Both views retain the uniformly dark openings, sparse tufts and abrupt drive edge. [PX-10e4c365 and PX-6a6d6efd](../../survey.md#duklianska-29-30-and-32) support the paired dormers and open end. The photographed roof looks darker than the aerial colour used. Different dates and angles limit a colour comparison.
2. **Lesná 7, template house.** [Approach camera](../../../../../../packages/world/propertyNetwork.js) for 51103006, 68°. Production gives a distinct tree shadow and varying window highlights. Cycles darkens the eaves and softens the foliage shadow. Both show solid lobes by the path, identical frame divisions, a single long strip of pale paving and large empty stretches of lawn. Compare the changing base, gutter and pavement edges in [G7-03](../../evidence/zborov/images/village.json) for local construction character only.
3. **St Margaret’s, parish approach.** [Village stop 5](../../../../../../packages/world/waypoints.js), 54°. The tower, lantern and nave read well against the sky. Cycles gives the openings more depth. The smooth mass of the plaster, repetitive wall and abrupt change from paving to short grass stand out in both. [M01](../../landmarks/margaret/2026/evidence.json) shows more surface variation, irregular boundary vegetation and a different overlap. The stop and photograph do not share a camera.
4. **Úzka 3, garden.** Approach camera for 51103520, 68°. Cycles adds depth below the roof and in the fence. Both views show cone-shaped shrubs with small spikes at left. The two paths leave a sharp grass wedge and converge on a hard-edged fan of paving with conflicting joint directions. The [access system](../../../../../../packages/world/propertyNetwork.js) can pass its connectivity test while producing this shape. Check the join as a single paved area and keep the survey endpoints. [G7-04](../../evidence/zborov/images/village.json) gives a local example of irregular grass, wheel wear and a shallow edge. It does not establish this garden's layout.
5. **Main crossing.** Village stop 4, 57°. The railings and deck give the street depth. In both images the foreground windows look like dark panels, the cut hedge has a solid top and low green strips run almost uninterrupted to the bridge. Cycles deepens the eaves and tree shadow. [MP-167](evidence.json) shows irregular patches of exposed bank and denser planting beside this crossing. [PX-9d6d5275](../../evidence/zborov/images/panoramax.json) shows traffic markings, signs and layered greenery on the approach from a different position. Check bank cover and sightlines in plan before adding street furniture.
6. **Village centre, elevated control.** Village stop 3, 50°. The church, roads and river make the plan easy to follow. Both versions show a smooth ribbon of water with a clean edge, many isolated crowns of similar scale and wide gaps between buildings with little yard structure. Compare the overlapping roofs and crowns in [WM-8641630 and ZS-16](../../evidence/zborov/images/village.json). These older views give context only. Check current planting extent against MP-167. The dark rectangular foliage cards and black patch at lower left in Cycles are transfer artifacts absent from production. Exclude those regions from shading judgments. This view checks large patterns outside the street target.

### What holds back R3

None of these six production stills passes the photographic test. The church silhouette and the custom roof approach game quality in isolation. Ordinary street foregrounds remain recognizable with visible simplifications. The Cycles versions also look constructed. Start with the common geometry and placement problems that survive the lighting change.

1. **Give the planting depth.** Inspect the existing [shrub construction](../../../../../../assets/vegetation/shrubs.js) and the density requested by the world together. First replace the visible solid cores with convincing branch and leaf structure at walking distance. Check the foregrounds at Lesná, Úzka and the bridge. Separately, [street trees](../../../../../../packages/world/streetTrees.js) limit detailed specimens to 32 on desktop within 48 world units. Compare the same specimens on either side of that transition in motion before changing the budget.
2. **Build continuous ground surfaces.** Resolve the Úzka fork as one paving layout. Test the same approach at Duklianska driveways. Inspect cut edges, slope, soil, wear and the transition to grass. Check bank and canopy coverage against the orthophoto before filling empty ground.
3. **Give openings and walls depth.** Test recesses, sills, glazing reflections, visible curtains and weathering at the base of the wall on both a custom and a template house. Use the local photographs to check construction and scale. Keep unobserved details marked as inferred.
4. **Isolate the lighting defects.** Toggle wire shadow casting at Duklianska 30, then inspect shadow filtering, contact beneath eaves and how much light reaches the recesses. Match exposure, materials and tone response before using Cycles to tune the production light levels.

Repeat the six stills after each shared change and walk past the same features in both directions. A separate review of moving visitor footage on ordinary streets is still needed to judge R3 at the declared scale.

## Building review · G50

The [building pass](../../../../../../research/rendering/g50.md) compares the exported roofs with aerial and height evidence and samples 22 street views. The façades remain inferred. No change to the world rating.

## G51 · Roof fit and façade finishes

[Height checks and matched views](../../../../../../research/rendering/g51.md) cover 898 comparable roof heights and 22 numbered template examples. No comparable roof now differs from the register by more than one metre. This measures fit to an input. The aerial outline screen still flags 584 records. The street renders test plausibility and do not verify inferred openings, curtains or weathering.

In the Three.js visitor at 873e141f the first visible failure on approach to Osloboditeľov 15 is the dark pane behind the balcony. The threshold and stair edges read clearly in the 24-frame path. The soffit and door glazing lack convincing reflected light. The [comparison settings](../../../../../../research/rendering/g51.md#repeat-the-review) include six matched shadow-enabled views, a default-effects sweep and the separate Lab studies. No new world rating.

## G52 · Street reflections

The [physical material comparison](../../../../../../research/rendering/g52.md)
uses three addresses and five approach positions at Osloboditeľov 15.
Glazing picks up the sky above the balcony. The door backing, underside of
the balcony and shadow pattern still give away the model at close range.
The aerial fit and realism rating are unchanged.

## G53 · Entrances and balconies

The [building review](../../../../../../research/rendering/g53.md) covers the
approach at Osloboditeľov 15 and three service-building views. The
single-leaf correction reaches 510 timber service entrances. The
underside panel joints and ribbed lights read clearly near the door.
Shadow patterning and thin edges remain visible. The aerial results
and realism rating are unchanged.

## G54 · Façade finish and near shadows

[Matched views and checks](../../../../../../research/rendering/g54.md) cover
Osloboditeľov 15 and three service-building cameras. Plaster takes its
weathering from local sill and plinth positions. Vertical cladding reads
more clearly across the long wall at Školská 17. A close shadow artifact
is reduced, but the balcony shadow edge remains uneven. No change to
the aerial assessment or realism rating.

## G55 · Verified daylight and shaded timber

The [daylight review](../../../../../../research/rendering/g55.md) separates
the timber correction from the Cycles contribution in three matched pairs.
Boards now read in shadow at Krátky rad 74. The transfer exposes bands
around openings at Zborov 695. The aerial assessment and rating remain open.

## G56 · Continuous wall lighting

[Matched daylight views](../../../../../../research/rendering/g56.md) show
continuous plaster across the window cuts at Zborov 695. The bake covers
more wall sections and adds about 10 MB compressed. Glazing and repetition
remain visible issues. No change to the aerial assessment or realism rating.

## G57 · Window depth

The [secondary window review](../../../../../../research/rendering/g57.md)
checks the template at oblique angles and compares the Zborov 695
passage with G56. Both near windows now show the sash and depth behind
the glass. Reflected detail remains weak on the right-hand side.
The placement and aerial checks are unchanged.

## G58 · Exposed roofs

The [three roof controls](../../../../../../research/rendering/g58.md) show a
modest change in colour and reflected light at Školská 17, Podhradie 90
and SNP 46. The shape above the recessed frontage at Podhradie 90 stands
out more than the surface finish. No change to geometry or rating.

## G59 · Registered gables

The [survey and three street views](../../../../../../research/rendering/g59.md)
cover Podhradie 27 and 90 and Na Stebníčku 36. All 78 registered profiles
now have an underside following the pitch and gable infill over the wall
ring. The stepped overhang at Podhradie 90 remains uncertain. No change
to aerial triage or realism rating.

## G60 · Road connections

The [road approach review](../../../../../../research/rendering/g60.md) measures
678 direct connections against the visible terrain. Three still have a
corner more than 50 mm above the road, down from 156. All 765 threshold
checks pass. Roadside height agreement alone does not change the realism
rating or the aerial evidence.

## G61 · Paving courses

The [matched views](../../../../../../research/rendering/g61.md) show continuous
joints over the ramps at Podhradie 90 and Krátky rad 98. The approach
surfaces still lack edge wear. The three raised corners in G60 remain.

## G62 · Window reflections

The [two matched controls](../../../../../../research/rendering/g62.md) show a
small change in transmitted tint and reflected light. The repeated bright
window surrounds at Krátky rad 98 stand out more. Glazing construction
remains inferred unless a dated change specifies it.

## G63 · Opening finishes

The [surround review](../../../../../../research/rendering/g63.md) checks two
matched visitor views. 709 house recipes and 98 fitted apartment entries
now use a shared choice of plain, painted or raised surrounds. These are
inferred finishes. The row at Krátky rad 98 still has repetitive door
designs and visibly abrupt roof junctions.

## G64 · Residential joinery

The [entry review](../../../../../../research/rendering/g64.md) covers 958 glazed
leaves on 861 building IDs, including upper doors. The matched controls
show the new panels and privacy lights. Some low roofs still result in
implausibly short openings. A passing threshold check is insufficient to
verify headroom.

## G65 · Height above the entrance

The [headroom audit](../../../../../../research/rendering/g65.md) found 11
glazed doors below 1.8 m before the change and none afterwards. Only
fallback heights changed. The three Krátky rad controls still show
exposed ramp sides, overlapping eaves and uncertainty about the use of
the small timber building at 52. The 58 vertical adjustments include
one generic chapel shell and leave all registered heights alone.

## G66 · Grounded entrances

The [entrance review](../../../../../../research/rendering/g66.md) checks
walking height against the actual paving. All 743 linked landings are
within 100 mm of visible terrain, up from 658. The camera follows shared
and clipped surfaces. Three road corners still exceed 50 mm and exposed
paving can reach 460 mm on banks. Roof plans and planting are unchanged.

## G67 · Modern door canopies

The [canopy comparison](../../../../../../research/rendering/g67.md) covers
115 fitted entrances and four Duklianska houses using the same closed
hood and wall brackets. The landing study and two Šarišská views show
the change. The uninterrupted wall at 26 and bright neighbouring roof
still look synthetic. The hardware is an inference.

## G68 · Gables and roof undersides

[The roof review](../../../../../../research/rendering/g68.md) covers 1,309
inferred shells. Their 18,644 underside triangles follow the roof pitch
and the gable infill sits on the wall line. The aerial outlines and
heights match G67. A larger daylight texture maintains one sample per
metre. The joined rows at Zákutie still show abrupt roof transitions.

## G69 · Sheet roof response

[Matched physical views](../../../../../../research/rendering/g69.md) show
less glare with the shared coated sheet finish. The two selected areas
retain 14% and 43% near-white pixels at the review sun angle. The
assumed coating is not established for individual addresses. Little
changes on the shaded slopes. Bare walls and repeated adjoining bays
remain prominent.

## G70 · Shared gables

The [row review](../../../../../../research/rendering/g70.md) covers 72
homes on Zákutie and Krátky rad. Roof corners stop at all 63 shared
walls. All nine exterior outlines pass the aerial contrast screen.
Five individual properties still need inspection by that same test,
up from four. Stepped heights and roof projections remain unresolved.

## G71 · Terrace finishes and level changes

[Three matched visitor views](../../../../../../research/rendering/g71.md)
show the residential plaster palette and 69 inferred roof projections.
Wall colours remain conjectural. Of 1,718 mapped centres, 498 fall
outside the detailed valley terrain grid, including all 72 terrace
bays. Artificial ground variation contributes to the abrupt roof steps
and uneven approaches. Repeated door layouts and bare strips between
the paths remain visible. R3 is still open.

## G72 · Bare-ground coverage

The [extended DMR survey](../../../../../../research/rendering/g72.md)
encloses every mapped building. The offline trial reduces terrace
peak differences above half a metre from 22 to two. The visitor
still uses the earlier ground. Adopting the grid requires rebuilding
connected street levels and checking the resulting approaches.

### Residential approaches

[Focused comparison on Duklianska](../../../../../../docs/experiments/residential-approaches/README.md). At No. 28 the two apron ends have less of a bright lip. A dark side remains visible along the narrow walk. At 17 open road contacts, modeled clearance over the street decreased from 20–21 to 9 mm. Separately, the village centre audit found three of 678 road connections with more than 50 mm of lift. See [worn drives](asset-needs.md#worn-drives-road-repairs-and-planted-margins).

[Duklianska-02](cameras.json) and [PX-df813eef](evidence.json) agree on the side of the public walk. The August 2024 photo has a red roof and screening tree at left, a more continuous boundary and much darker wooded hills. These are larger discrepancies than the gate seam. The camera and weather differ. This check leaves the world scores unchanged.

The first pass with a continuous finish left diagonal bands along the walk in both directions. Independent reviewer residential_eyes flagged these in the stills and checked the updated views at 31bca5b1. The shared street renderer now supplies a surface normal for shadowing. The heavy ribs are gone and the gate pavers remain legible. A thin dark lip and softer fence masonry are visible in the fitted view. Check for motion shimmer during the next device walk.

## L1 access · MP-167

11 open parking strips passed the aerial selection from 66 physically feasible candidates outside excluded streets. Check (−431,−14) and (−107,725) for examples. The other sites retain their previous treatment. All 765 existing entrances connect. The fresh comparison split evenly. The survey model sometimes omits a credible field-side footpath. Existing world sidewalks remain in place.

[Local profile](frontage.json) · [Access proposals](access.json) · [Aerial comparisons and limitations](../../../../../../docs/experiments/numeric-town/README.md). These changes concern inferred layout only. World scores have not been reassessed.

## Shared L1 property assembly

All 1,559 L1 footprints resolve through the shared generator with polygon, street and roof fits retained. The other survey records cover 155 custom street buildings and four landmark replacements. Existing entrances stayed at 765/765. The independent MP-167 comparison flagged a missing covered bay near 50952009. The long diagonal at 1160409535 was present in the prior assembly and still needs evidence.

See the [generated plans](properties.json) and [assembly audit](../../../../../../docs/experiments/numeric-town/README.md) for the counting method and comparison locations. This checks layout and leaves the world scores unchanged.

## Shared street assembly

All 244 registered sections retain their local alignment and width samples. The 26 fitted pavement runs survive clipping. The first automatic pass added 11 stretches. In [MP-167](../../../../../../research/maps/README.md), the proposed lines on Na Stebníčku, Zákutie, Hlavná and the short residential way 1571322916 crossed grass or parking. The [frontage observations](frontage.json) now omit them. On Štúrova, the narrow pale strip is on the opposite side of the proposed line, behind grass. A 1.55 m verge gives three inferred stretches totaling 326 m. The line is still slightly roadward in some aerial samples. Width, finish and continuity are estimates.

The revised layout drops 16 proposed boundaries at this path. It keeps all 765 connected approaches, including 68 drives. The walking check crossed the 29 pavement runs in both directions. Three road joins still have a lip over 5 cm, with a maximum of 6.6 cm. Inspect 51102716, 1160410594 and 1160410604 before treating the route as step-free.

### Walking-height street review

On Štúrova, the worn margin softens the transition to the verge beside the fitted approaches. The walk still sits slightly roadward in places. On the independent Na Stebníčku view, the dusty shoulder now breaks up against the asphalt. MP-167 shows short pale approaches across grass on both sides. The model keeps the breaks between entrances, though the shoulder looks more uniform and the change is modest. All 765 connected approaches remain intact. See the [inspection poses and checks](../../../../../../docs/experiments/numeric-town/README.md#walking-height-street-finishes).

### Property entrances and landscaping

The change on Štúrova is subtle. One low bed breaks the grass at the fence while the short walk remains clear. On the separate Na Stebníčku 26 view, a wider turn into the drive and low shrubs soften the line of red fence panels. MP-167 shows a paved approach and gaps in the verge nearby. The planting rhythm and repeated straight fence sections still look regular. The exact flare and plants are inferred.

The generator retained all 765 connections and earlier boundary segments. Five drives accepted wider mouths and 233 fence spans gained beds. The three raised joins listed above remain. See the [poses and aerial locations](../../../../../../docs/experiments/numeric-town/README.md#property-entrances-and-landscaping).
