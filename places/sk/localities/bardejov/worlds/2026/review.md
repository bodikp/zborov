---
revision: null
achieved:
  accuracy: null
  realism: null
  coverage: null
---

# Bardejov · Summer 2026 · First assembly

[Target](target.md) · [World](world.json) · [Survey](../../README.md) · [Asset needs](asset-needs.md)

Builder checks only. Open bardejov-visit.html#egidia in the visitor build. Compare #square with #radnica, then #rhodyho, #gate, #bridge, #crossing and #houses. Return via #gardens, #puskinova and #return. Use the overview to check the turn west before Jiráskova.

The [route test](../../../../../../tests/bardejov.test.js) checks all eleven stopping points, drives the shared pedestrian both ways and tests the deck separately from the ditch. Initial overhead ray checks found roof intersections on the return. The scene path now bends away from those footprints along Sv. Jakuba and at the Františkánov approach. The route is an interpretation of the survey. Ground support is restricted to the square and a narrow corridor. Test wayfinding separately without markers and confirm public passage at the bridge and crossing before relying on this alignment.

At street height the tower and hall separate in the north view. The square reads as an open paved space between two merchant rows. The view at Rhodyho led to adding the short return arch, steps and window reveals. The bridge view exposed a blank flank at No. 12. The house run has a visible change of scale, with gates, verge, paving and overhead wires. Repeated shop openings, generic roofs, sparse distant blocks and smooth hills are conspicuous. The wall heights, junction surfaces and adjoining plots need another pass.

The L2 list defines intent. Address fits still use regional components and interpolated dimensions. Compare both sides of each street with dated local views, verify rear wings, measure the ditch and the two civic silhouettes and review independent reference matches before assigning levels.

## Southern comparison pass

Builder inspection, building on e7e6ec8. Reproduce from the [world camera register](cameras.json) with `node tools/photo-match.mjs sk.bardejov@2026 --fit`. After a Lab build use `node tools/compare-assembly.mjs exports/inspection bardejov Rhodyho-01 --webgl --full --width=408` and repeat with Most-01 at width 680. Both use the complete image reduced to 510 pixels tall. No masks or lens profiles. World axes and inferred heights follow the locality survey. These are perspective fits to the proposed geometry. The photographs informed construction. The check points were omitted from the solver and are not blind validation of the model.

| View and way | Controls and mean error | Separate checks and mean error |
| --- | --- | --- |
| [Rhodyho-01](https://commons.wikimedia.org/?curid=205186175) · 113553360 | 14 pier, cornice, corner and return marks · 7.19 px (1.76% of width) | 5 windows and arch crown · 14.70 px (3.60%) |
| [Most-01](https://commons.wikimedia.org/?curid=198089260) · 543108449 | 11 crown, spring and parapet marks · 6.12 px (0.90%) | 1 spring and 3 parapet heights · 3.27 px (0.48%) |

At Rhodyho the original model had a single opening facing the camera. The three arches belong along the short east wall, with the return on the north. The corrected view shows the entrance behind the arcade and a high hipped roof. The upper windows still project left of the corresponding openings by up to 17 pixels. Check the side elevation and eave height from a second angle. October 2026 establishes the arrangement but cannot date summer paint or signs.

At the bridge a trial north-bank pose was ambiguous because the five openings repeat. The August 2026 camera metadata projects to (8.32, 263.28) in plan, on the former amphitheatre side. The retained south-bank fit is about 5.9 m from that point. The geometry uses a provisional 6.35 m pitch and solid end sections. The south view exposed a retaining wall crossing the eastern opening. The deck parapet now continues to the curved abutment without extending a wall through the vault. The temporary metal frame obscures parts of the spring lines. A second view or a measured section is needed to constrain spacing, the landings and height above the grass.

The initial `--frontages` report found 14 connected paths, 20 obstructions, three missing doors, three short setbacks and two distant connections among 42 attempts. Inspect these against plot boundaries before accepting residential coverage. The public circuit test does not establish those connections or legal access.

In the full Lab WebGL renders (Chromium, SwiftShader, registered dimensions above) the arcade still has conspicuously even plaster, oversized window surrounds and simplified pier bases. The August bridge has rough irregular stones, low contrast at the arch rings and grass banked against the right opening. The render has regular courses, bright red rings, a straight band below the parapet and excessive height at the right wall. The metal goal frame is absent. All five arch mouths are now visible. Retest the right spring, masonry and wall junction from another viewpoint before accepting the site. The camera measurements alone do not establish the bridge section.

## Kpt. Nálepku first run

Builder work following 84251a2. Compare [MP-167 sheet 3-8 and BJ-OSM-01](../../README.md) with the north-up assembly. The inspection used a 650 px square software view from (9, 1010, 403.01) towards (9, 0, 403) at 5.5° vertical field of view. The three roofs at 14, 16A and 16 now read as separate ranges. The projection shows rear returns on the eastern row and a long red extension at 15. The joins beside 13 and 17 are particularly narrow. The lighter roof at 13 and the dark patch between 16A and 18 need oblique verification. The repeated stub drives outside the selected row conflict with the open verge.

Across the street, inspect from (5, 6.7, 393) towards (28, 7, 394) and (18, 7.1, 406) towards (−6, 7, 410), both at 64°. In these untextured geometry views the east steps open onto a shared pavement. The west has short fence returns and deeper paths. Tall plinths, projecting steps and the close pair of entrances at 17 and 19 need street evidence. The [2019 north view](https://www.freemap.sk/#map=18/49.288513/21.275148&layers=X~I&show=gallery-viewer/674877) cannot establish these details. Treat the doors, finishes, fence designs and street levels as estimates.

The assembled threshold trace now finds one approach per custom house, with all 13 doors on their selected edges facing the street. Overall 24 of 42 connect. Ten remain obstructed, three have short setbacks, three have no residential opening and two are too far from the proposed gate. Check institutional uses at 9, 10 and 12 and street assignment at Puškinova 31 and 32 before adding approaches. A connected mesh gives no evidence of public access.

Inspect the first run with `node tools/compare-assembly.mjs exports/inspection bardejov NorthTrees --webgl --width=560 --pose='[8.51,8.35,434.38,13,6,352,56]'`. Repeat as SouthTrees with `--pose='[7.28,5.72,369.72,17,7.3,405,56]'`. In Chromium software WebGL the first pass lost all western trees to pavement clearance. The second pass shows the central dashes, a distinct parking strip and both rows of trees framing the street. Compared side by side with BJ-FM-674877 the north view still exposes much more of the east frontage. The crowns look sparse. The diagonal wire, parked cars and shrubs in the photo are absent and the skyline is too pale. The south view has repeated pale ramps on the west and a conspicuously bare distant road. Check the grade, planting and property boundaries against recent continuous coverage. The photo supplies an approximate position and direction only. Neither inspection is a fitted view or a visitor walk.

## Square exit at No. 27

Compare the [MP-167 corner crop](../../README.md) with a 650 px square view from (42, 640, 120.01) towards (42, 0, 120), vertical field of view 5.55°. The first overhead assembly showed a widening green gap between the merchant roofs. Way 113553081 meets 113553119 along a shared line. No. 26 now follows its rear corners. The second overhead view closes the strip of grass. Its ridge still runs across the lot where the aerial shows a lengthwise ridge. Check for a roof on the west side of the rear court and clear space east of the wing in the [scene tests](../../../../../../tests/bardejov.test.js).

From (29, 2.15, 88) towards (40, 6.8, 106) at 62° the inspection render shows two dormers above the square and a long eave turning down Rhodyho. From (28, 2.35, 149) towards (36, 7, 126) at 59° the narrow wing leads back to the corner. The far end is blank and the side sash pattern is conspicuously regular. Check the wing height, openings and roof junction against a current view from the south. The rendered three shop bays and paint are regional estimates. These are free inspection poses.

## Upper terrace and junction

Builder inspection following e6eff99. The July 2023 terrace views and August 2019 junction use the full Freemap previews at 600 px wide, with no mask, crop or lens correction. These are the working dimensions, not the camera originals. The [camera register](cameras.json) records metric controls and the starting pose. Refit with `node tools/photo-match.mjs sk.bardejov@2026 --fit`. Use Lab → World photos → Bardejov 2026, morning, side by side. The controls informed the model. The checks below were withheld from the pose solver but inspected during development. They cannot stand in for an independent evaluation.

| Camera | Fit marks and mean error | Withheld marks and mean error |
| --- | --- | --- |
| [Schody-01](https://www.freemap.sk/#map=18/49.290684/21.275520&layers=X~I&show=gallery-viewer/511842) · 600 × 450 | 9 roof and slat ends · 4.91 px (0.82%) | 4 frame and seat ends · 7.55 px (1.26%) |
| [Basta-01](https://www.freemap.sk/#map=18/49.290829/21.275415&layers=X~I&show=gallery-viewer/511840) · 600 × 450 | 8 roof and shaft marks · 10.10 px (1.68%) | 2 vent and finial marks · 23.20 px (3.87%) |
| [Jiraskova-01](https://www.freemap.sk/#map=18/49.289474/21.275286&layers=X~I&show=gallery-viewer/674878) · 600 × 351 | 10 silhouette, rim, lamp and wall marks · 5.40 px (0.90%) | 3 parapet and finial marks · 7.15 px (1.19%) |

At the tower the first fit drifted roughly 17 m from the photo GPS position and hid the narrow right wall. The current start shifts south from the GPS reading to clear the corner at Rhodyho 8. The resulting position is about 4.7 m from the reported location. The two base levels are estimates behind foreground obstructions. The finial projects about 37 px too low and the near eave is high. The roof apex is already high in the junction view. Resolve both cameras and the hill grade before increasing the tower height. The rendered tower needs a better return at the covered stair and a rising wall behind the café.

The stair head now uses the mapped curve and four separate benches. The uprights still look heavy, the dark lift core is too solid and the pale paving misses the irregular dark joints in the source. Check the secondary view from farther up the street. The roundabout comparison shows an open foreground and similar apparent diameter but the inner and outer walls merge into one band. The dark tree behind the centrepiece is too small, the skyline lacks the blue distant ridge and the near kerb is missing. The 2019 scaffold was excluded. The first overhead render showed asphalt over much of the western zebra. Subdividing the surface across the break in grade exposed both painted halves in the second render. The [ray checks](../../../../../../tests/bardejov.test.js) cover three stripes on each side of the refuge. This is a geometry check only.

The built Lab loaded all five linked photos with attribution in desktop Chromium (1140 × 710, WebGL via SwiftShader). After the component changes I compared Basta-01, Schody-01 and Jiraskova-01 again side by side. The café grouping still leaves too much empty space beside the tower. All four seat rows remain distinct but the rightmost bench runs out of frame. The planted island reads clearly but the canopy behind it is too sparse. These checks used marked camera positions and do not establish an unaided visitor pass.

## Ground and sightlines

Builder pass following 239ee79. The [47 route samples](../../ground.csv) include the repeated start. Compare the model street datum at each station with the terrain height, using the landing profile at stations 10–13. The mean absolute difference is 0.23 m. The largest is 0.84 m at station 17 by the crossing. These are residuals against the data used for construction. They exclude paving thickness and give no independent measure of walking clearance. The original western path had pedestrian support over a gap of nearly 5 m at station 15. The curved bank now reaches the path. The [test](../../../../../../tests/bardejov.test.js) checks the ground underneath as well as mesh support and pedestrian movement.

The Lab loaded all five source comparisons after the grade change. Rhodyho, Basta and Schody moved vertically with their controls. Most retains the deck datum. At Jiraskova the refit includes the lower basilica and tower and the flatter apron. The previous fit and check means were 4.99 and 7.47 px. The table above gives the updated values. The tower still projects too high against the wall from the junction. The near view still places the finial too low. Verify the inclined terrain between the tower and wall with a second section before changing the silhouette.

For repeatable WebGL inspection use the Lab comparison module with a 640 × 400 viewport and a 60° vertical field. Each pair below looks along the outward and return directions. These are inspection positions, separate from the registered source comparisons.

| Stretch | Outward eye → target | Return eye → target |
| --- | --- | --- |
| Rhodyho | (29, 0, 94) → (28, 1.2, 137) | (28, 1.28, 148) → (30, 1, 92) |
| Gate | (25, 1.3, 167) → (17, 2.8, 213) | (17, 2.55, 239) → (24, 2, 186) |
| Deck | (5, 2.58, 245) → (−31, 2.7, 246) | (−31, 2.58, 246) → (7, 2.55, 245) |
| Junction | (1, 2.58, 284) → (9, 3, 328) | (3, 2.7, 330) → (16, 3.6, 234) |
| Nálepku | (8, 4.5, 366) → (4, 6.7, 426) | (3, 6.95, 428) → (10, 5, 372) |

The first approach showed turf against the Rhodyho façades. Broader paving now reaches No. 6. From the glass stair the square disappears along the narrow shop row. On the return the colonnade masks the west side of the square until the corner. The bridge frames a low institutional range ahead and the blank end of No. 12 behind. The junction approach looks through a tree towards the centrepiece. Test the actual turn west without guidance. Both house runs have a visible rhythm of gates and entrances. The close crowns over the pavement, repetitive roof finishes and uniform verge still need local checks. None of these fixed views demonstrates unaided navigation.

The original haze left a near-white ridge behind the gate. Reducing the local haze and darkening the distant terrain restored contrast. The hills remain smooth placeholders. On the northbound junction view, grass tufts grew through the asphalt. Extending the ground cover exclusion across all three flared approaches removed the visible tufts at the same camera. The thin discontinuity across the pavement near the refuge needs another look. The last Lab recheck of Jiraskova-01 and Most-01 still shows a missing kerb, simplified skyline, strong red arch rings and insufficient vegetation at the bridge. No reference photographs were copied into the project.

The bank recheck used eyes at (−32, 2.6, 256) and (−15, 2.58, 273), looking towards (−12, 2.5, 276) and (−28, 2.4, 260) respectively. The first view shows a continuous turn beside the parapet. The reverse view shows a fork at the connection with way 1271291053. Only the wall-side path currently has visitor support here. The other path looks equally accessible. Verify public access, the wall end and the bank between them before treating that choice as legible.

## Visitor controls

Local visitor build, Chromium with SwiftShader and touch emulation. The Slovak 960 × 620 direct entry at #bridge opened at the west landing. Switching language and selecting Kpt. Nálepku at 390 × 844 changed the English destination and the view to #houses. Tapping Fast and Reset kept the house view. Browser Back returned to the bridge in English. The original credit covered Walk and Fly on desktop and ran off both edges on the phone. The footer now retains the dedicated OpenStreetMap copyright link and links the terrain and imagery credits to the full survey. In a separate layout check with Slovak movement labels, the footer and mode controls cleared each other at 320, 360, 390, 760, 761, 768, 800, 860, 960 and 1280 px. The route map was visible. These checks do not establish physical phone performance, continuous motion or either unmarked circuit.

## Northbound residential comparison

Builder inspection after c871d56. In Lab World photos use **Bardejov 2026 → Nalepku-01**, morning, side by side. [PavolG, 18 August 2019](https://www.freemap.sk/#map=18/49.288513/21.275148&layers=X~I&show=gallery-viewer/674877), CC BY-SA 4.0. Full 600 × 621 Freemap preview, no additional crop, masking or lens correction. This is the same outing as Jiraskova-01. Neither is an independent check on the other. The metadata and direction suggest a road camera, outside the pedestrian corridor. The fitted eye is about 1.45 m from the reported position in plan and 1.37 m above the asphalt.

Reproduce the fixed correspondences with `node tools/photo-match.mjs sk.bardejov@2026 Nalepku-01 --fit`. The [register](cameras.json) includes the start and priors. The 13 marks comprise the basilica tower, base and tip of the centrepiece, the wall crest and three samples on each of three road lines. In preview pixels the working traces run from (0, 606) to (110, 500) on the faded centre, (185, 502) to (355, 620) on the parking line and (282, 518) to (571, 620) on the outer edge. The latter runs across drive openings. The points along each line were obtained by alternating nearest projection onto that trace and pose fitting, rounding to whole pixels, then freezing the pairs. A line constrains transverse displacement. Its samples are correlated and their along-road positions depend on the fit. No parked vehicle or tree served as a control.

The mean error is **2.57 px** (0.43% of width), maximum 7.39 px. Four checks excluded from the final solve average **9.36 px** (1.56%), maximum 13.66 px. The small spire falls 13.46 px low and the east roof end falls 7.36 px low. The other checks are the sanctuary height and the southern refuge tip. These are development measurements. Occlusion by leaves and temporary works limits identification. Do not infer individual property elevations or 2026 road paint from this fit.

The initial matched view left a bare strip under the trees and an unobstructed view of the attached houses. The second showed the parked vehicles, utility box and hedge, but the wires crossed almost horizontally. From the west pavement the view past the hatchback showed a gap before the next bay. Compare also at (5, 5.84, 398) towards (13, 5.35, 384), (6, 5.2, 383) towards (14, 5.7, 399) and (4, 5.9, 401) towards (19, 6.18, 406), all at 60° vertical field. The [placement test](../../../../../../tests/bardejov.test.js) checks all eight tyre heights against the slope and checks for asphalt under both vehicles.

In the third Lab comparison the rebuilt wires rise diagonally to the right as in the photograph. I rechecked the parking strip from both directions and across the street. The verge and parked vehicles now screen part of the frontage. The view still exposes too much of the houses and the left skyline through sparse crowns. The photograph also shows temporary works. The street comparison remains open.

### Attached L1 continuation

After extending the east pavement and fitting the [ten adjoining L1 fronts](../../README.md#eastern-continuation-to-sv-jakuba), 33 of 44 attempted approaches connect. Seven former obstructions clear and the trace includes two more plots. The [test](../../../../../../tests/bardejov.test.js) checks each of the ten doors against the footprint, street direction and pavement. Eleven attempts remain open. Three lack doors at Nálepku 9, 10 and 12. Three routes hit obstacles at Nálepku 5 and 7 and Puškinova 12. Puškinova 11, 13 and 14 have short setbacks and 31 and 32 are too far from the assumed gates. These are model diagnostics only.

At 60° vertical field in the Lab renderer, compare the south view (3, 6.98, 428) towards (1, 8.7, 470) with the return (−1.79, 9.72, 496.65) towards (5, 7.8, 443). Across the street check (1.32, 8.12, 457.31) towards (18, 8.1, 455) and (−1, 9.47, 490) towards (17, 9.15, 478). The lower attached east fronts contrast with the raised detached houses and garden fences to the west. The first cross view exposed a second trunk near the crown at z ≈ 456. A survey candidate duplicated the placed tree. The north-up view (4, 85, 461) towards (4, 0, 460) compared with MP-167 sheet 3-8 shows the change to red roofs and the parking breaks. It also shows how uniform the connected roof planes are. Several rear annexes have different finishes in the aerial. The west yards lack divisions, and the southbound road appears to end at a bare hillside. These are development views without matched street photography for this segment.

After suppressing automatic crown candidates in the surveyed strip I checked both walking directions and the view across from z = 457.31 again. One trunk remains at the corrected station, the entry steps behind it are visible, and the adjoining parking and footway are clear. The sparse western planting and abrupt distant edge remain visible.

### South splitter island and first frontages

The [orthophoto and footprint comparison](../../README.md#houses-by-the-south-splitter-island) changed the five unresolved approaches on Nálepku. In the original assembly 9, 10 and 12 exceeded the generator's usual house dimensions, and the templates at 5 and 7 faced the adjacent walls. The [placement test](../../../../../../tests/bardejov.test.js) checks door, direction and path for each frontage at 3–12 and checks the mass above both two-storey frontages. Nos. 3, 4, 6 and 8 extend the check north towards the crossing.

Inspect the Lab world at 60° vertical field. From (5.97, 2.99, 329.16) towards (17, 4, 351) the splitter tapers and a row of trees screens the pavement. From (7.28, 4.66, 369.72) towards (13, 3.72, 335) a fence cut across the paved setback. The view from (25.9, 4.15, 357) towards (−2, 4, 360) showed two gate runs where MP-167 shows open paving and parking. Across from (7.65, 3.83, 350) towards (29, 4.75, 353) the taller fronts emerge behind the eastern trees. The balcony and raised steps are estimates. The view from (13, 69, 354) towards (13, 0, 353) showed a large grey roof covering the return yard at 3 and a single red finish on the rear wing at 12.

The new trace covers 48 approaches, of which 42 connect. Six remain open on Puškinova. The aerial shows parked vehicles beside the pair at 31 and 32, which share the register number 1528. Their generated gates coincide at the bend. The adjacent yard needs its own access assessment. At 11–14 the west walk is much closer to the frontage than the repeated garden template allows. Check it against footway 1271163192 before moving any fences.

The second pass opens the forecourt at 5 and 7, sets a tree pit beside the pavement and removes a duplicate crown east of the road. I checked both directions and the view from the eastern pavement. The third pass fits 3 to the angular wall and short return. From (5.97, 2.99, 329.16) towards (−5, 3, 340) the long frontage follows the curve. From (7.28, 4.66, 369.72) towards (−6, 3.72, 335) the view opens across the paved area to the corner tree. The repeated overhead view shows the red roof, short west wing and open yard behind. The forecourt still looks bare. Confirm the corner fence, opening pattern, east balconies and wing heights from recent street photography. The orthophoto cannot settle those details.

### Puškinova return

Builder inspection following 9af900c. Compare the [mapped return and parking court](../../README.md#puškinova-return-and-yard) with MP-167 3-8, then use the Lab world at 60° vertical field. North-up from (−105, 89, 361) towards (−105, 0, 360), the first pass left an isolated rectangle of parking and a second asphalt strip over the carriageway. The view from (−123, 13.5, 430) towards (−104, 14, 431) gave the pale roof at 6 and 6A two prominent gables. The first east-side paths at 5 and 8 doubled back around side walls.

All thirteen Puškinova entrances now face the intended approach. In the second pass the court reaches the west edge of the pair at 31 and 32, and both gables at 6 and 6A are lower. A step in the roof between the units is still visible. From (−119.95, 13.5, 439) towards (−114.54, 10.5, 398) the east walk now leads downhill towards the tower. From (−111.04, 7.82, 371.5) towards (−120, 13, 439) the changes of setback on the east read more clearly than the gaps between west houses. The opposing view from (−114.54, 10.35, 398) towards (−132, 11, 383) exposes blank end walls. The street still lacks plot divisions, vegetation and some outbuildings visible in the aerial. The roof arrays on 11 are absent.

The [trace and tests](../../../../../../tests/bardejov.test.js) cover 48 modeled approaches. Of these, 46 reach their modeled walk or gate and two terminate in the separate yard. Tests exclude the yard endpoints from visitor ground. The parked car initially sat 3.7 mm below the rendered asphalt. Reusing the road finish offset corrected it. The test checks the lowest point of every tyre against an asphalt ray and samples visitor support along 1271163191. Model connectivity does not verify public access.

In the local visitor build at #puskinova I checked the new entry on the east walk at 620 × 400, a short keyboard advance and reset at 390 × 844 with touch emulation. The church tower is visible on the return axis. Check that sightline in a current street photo. The phone map was visible. This does not count towards the unmarked circuit test.

At the northern bend compare (−113, 7.7, 368.1) towards (−137, 7.4, 359) and (−138.4, 7.6, 359.4) towards (−111, 7.7, 369). The first direction exposed a second strip of asphalt painted over the mapped service lane. After removing that overlay the reverse view showed the pale apron across half the lane. Lowering the apron below the asphalt left a continuous road surface in both repeat views. The service buildings, grassy bank and sharp bend remain schematic. Inspect the boundary, sightlines and connection to Jiráskova against street evidence before treating this as a confirmed public route.

### Civic camera comparisons

Builder pass following 3297fa9. Run `node tools/photo-match.mjs sk.bardejov@2026 --fit` and select each [camera](cameras.json) in Lab → World photos → Bardejov 2026. Both Freemap sources are PavolG previews, CC BY-SA 4.0. See [survey and dimensions](../../README.md#civic-roof-and-stair-controls). The [reserved sequences](../../evidence/bardejov-town/README.md#reserved-civic-references) remain separate. No existing asset camera covers either building. These are direct world fits.

| Preview | Fit count and mean error | Separate point count and mean error | Largest separate error |
| --- | --- | --- | --- |
| [Namestie-01](https://www.freemap.sk/#map=18/49.292103/21.275654&layers=X~I&show=gallery-viewer/9768) · undated, 600 × 399 | 12 · 3.17 px (0.53%) | 4 · 4.00 px (0.67%) | 7.29 px |
| [Radnica-01](https://www.freemap.sk/#map=18/49.292503/21.275852&layers=X~I&show=gallery-viewer/9835) · 6 May 2011, 598 × 900 | 11 · 12.87 px (2.15%) | 4 · 30.39 px (5.08%) | 67.57 px |
| [Nalepku-01](#northbound-residential-comparison) · 18 August 2019, 600 × 621 | 13 · 2.57 px (0.43%) | 4 · 9.88 px (1.65%) | 14.49 px |

The square fit uses the hall corners, opening and eaves against the tower base, gallery and tip. The stair fit uses the northeast corner, outward projection, landing, upper chamber and distant sanctuary. The mapped photo positions are approximate. The two solved eyes are about 1.60 and 1.88 m above the grade model. A stage obscures part of the south façade. The upper return of the oriel is foreshortened. The marks in the check arrays were omitted from each pose solve. I inspected them during construction and adjusted dimensions using these images. They are development checks, with no claim of blind validation.

In the first side-by-side Lab render the south gable and nave fell low and a solid block filled the stair landing. The second pass brought the gable, clock and nave into the square skyline, but the east cap was shallow and a synthetic hill rose behind the nave. In the third pass the cap projects above the glazing, and the [sampled northern surface](../../README.md#distant-relief) leaves sky above the church. The square still lacks the texture, shadow and variation in neighbouring roof heights in the source. The stairs and railings read separately but the gate is too light and the oriel omits fine carved and painted details. Lighting, stage and people differ.

The largest stair-view error is the small spire, projected 40.43 px left and 54.14 px high. The small spire is hard to distinguish beside the oriel in the render. The wall-side landing check is 30.94 px left. Neither the close view nor its fitted station independently confirms the geometry. On Nálepku the fitted pose is unchanged. Updating the separate marks for the short spire, nave end and sanctuary changed the mean check from 9.36 to 9.88 px. The spire is now 2.82 px low, but the end of the high ridge is 14.49 px left. Revisit the roof junction with independent height evidence. Keep both earlier street checks and current results in view.

Additional Lab views at 480 × 300 and 60° use local metre coordinates (eye → aim). From (70, −4.8, −28) → (57, −2, −25) the intermediate landing is open below the glazed chamber. From (33, −4.92, −29) → (55, −1, −26) the west windows repeat too uniformly. Looking south from (36.6, −7.3, −95.79) → (50, −3, −42), the hall stands clear between the two rows but the square looks sparse. From (63, −6.72, −79) → (22, 2, −115) the choir and nave rooflines separate, while the chapel front still needs more depth.

Northbound in Nalepku-01 the distant ridge no longer dominates the skyline. The model trees leave more of the church exposed than the photograph does. Looking back south from (3, 6.98, 428) → (1, 8.7, 470), the relief stays low beyond the avenue and the abrupt end of the built frontage is still visible. This reverse view checks continuity only.

## First paired height check

Builder check on 93d32e7. The [MP-182 and MP-183 cut](../../README.md#surface-survey) was not used to fit the previous roofs. Keep the reserved street photographs separate. From each [sample](../../surface.csv) peak x,z cast a vertical ray down from y = 100 m in the untextured assembly. Compare the first hit plus 287.75 m against surface_max_bpv. The [placement test](../../../../../../tests/bardejov.test.js) checks the hit identity. These residuals combine position, underlying grade, shape, cell size and any existing roof furniture. They are not amounts to add to a model.

| Sample | Model minus raster at the peak cell |
| --- | --- |
| Rhodyho 1 and square 27 | −4.0, −4.6 m |
| Powder tower, stair enclosure and terrace house | +1.2, −0.1, −1.1 m |
| Kpt. Nálepku 13, 15, 17, 19, 21, 23 | −3.8, −6.3, −6.3, −4.3, −3.7, −6.0 m |
| Kpt. Nálepku 14, 16A, 16, 18, 20, 22, 24 | −3.5, −5.1, −2.3, −2.8, −1.7, −3.2, −3.7 m |
| Puškinova 6, 6A and 5 | −7.8, −7.9, −8.8 m |
| Hall, nave and choir | −3.3, −4.6, −10.2 m |

The 17 L2 rays, three gate-area buildings and 13 return houses hit their own IDs. The next correction needs broader profiles. In particular, the nave and choir are modeled with a 5.6 m ridge step, while 28 and 16 central cells give median heights above local terrain within 0.05 m of each other. The spire cells miss both modeled tips. At the main tower the ray gives −13.4 m even though the modeled tip itself reaches 346.61 m Bpv, only about a metre below the raster maximum. Its plan position is about 2.2 m away. Check those axes before raising the spires. The grade controls on paving give +0.4 m west and +0.1 m east at the maximum surface cells.

### Rhodyho in the visitor

In the local visitor at #rhodyho (Slovak, Chromium SwiftShader, 560 × 350, map hidden at this height), turn down the lane and use Shift + W. The steps emerge behind the piers and the lamp stands clear of the line of travel. A thin broken horizontal line cuts across the right-hand wall and columns near eye level. Check the same geometry on another GPU. With O to reverse and W back into the square the tower returns left of the hall, partly screened by a tree. The two sides of the square are too evenly spaced and the trees sit in conspicuous rectangular cutouts. Controls obscure much of the upper view in short landscape mode. Software rendering here took seconds per frame. This short control check cannot establish walking-speed appearance or the full two-way route.

## Residential roof profiles

Builder pass following ece53cc. The [profile comparison](../../README.md#fitting-the-first-residential-run) uses 1,306 inset DMP cells over all 13 Kpt. Nálepku L2 roofs. The shared surveyed roof builder supplies the planes. A separate ray check on the assembled meshes samples 14, 15, 17 and 19. All seven selected points lie within 1 m of the corresponding raster surface and hit the expected ID. The 13 new site datums are within 0.5 m of their respective inset terrain medians.

| Assembly | Mean absolute error on 974 fitting cells | Mean absolute error on 332 interleaved cells |
| --- | --- | --- |
| ece53cc | 2.553 m | 2.580 m |
| Grade and individual profiles | 0.467 m | 0.471 m |
| Separate rear roof slopes at 15 | 0.376 m | 0.382 m |

The largest remaining interleaved mean is 0.595 m at 17. This measures agreement with a first-cycle surface grid. All cells contributed to inspection and interpretation. The later orthophoto includes different finishes and possibly alterations. The results do not validate 2026 openings.

In the Lab renderer at 480 × 300, 60° vertical, I compared the first revision with the initial assembly looking south from (7.28, 5.72, 369.72) to (17, 7.3, 405) and north from (8.51, 8.35, 434.38) to (13, 6, 352). Above the west fences the second row of windows now rises into the view behind the trees. Opposite, the parallel roof slopes on the first three attached houses replace the street-facing gable. Looking east from (6, 6.35, 390) at (32, 9, 389), the parked car and crown still screen the middle doors. From (1.9, 7.48, 417) towards (33, 9, 417) the switch to taller frontages is clear. Looking west from (1.45, 8, 434) towards (−14, 9, 430) the gap between houses remains open. The high blank return and similar plaster treatments stand out.

The first fit left one continuous return on 15. After separating the roof slopes, the overhead view from (−18, 34, 407) towards (−18, 6, 393) shows the lower far end. The join looks abrupt and the rear covering is too uniformly red compared with MP-167. From (6, 6.35, 385) towards (−10, 8, 401) the red gable towers above 13. From (4.95, 6.52, 394) towards (−11, 8.5, 397) both steps and garden approaches remain visible. The balcony and upper openings are template inferences.

Looking west from (2.55, 7.53, 421) to (−9, 9.5, 410), the pair of tall cream fronts has conspicuously repetitive glazing. Looking east from (6, 6.35, 389) to (32, 9, 401), crowns and the parked car partly obscure the taller eaves. The north-up view from (9, 102, 406) to (9, 0, 405.95) confirms the street-parallel ranges but shows too little rear garden detail compared with sheet 3-8.

I reopened Nalepku-01 beside BJ-FM-674877 in Lab World photos after the roof changes. The route and camera controls are unchanged. Lab reports 2.6 px mean on 13 marks and 9.9 px on the four separate checks. The verge crowns are brighter and thinner than the photograph and the eastern façades and church are too exposed. The wires break up into dashes at this scale. The photograph does not identify the seven inferred upper floors. Keep the house elevation and street realism checks open.

## Basilica ridge and tower

Builder pass following 343a803. The [section](../../README.md#basilica-section) and [MP-183 profiles](../../surface.csv) support one high ridge, with the chapels and north aisle below it. I checked the actual intersection of the roof and finials with downward rays in the assembled world. At the two peak cells used for the ridge, the nave and choir errors are about −0.8 and −0.6 m, previously −4.6 and −10.2 m. At the separate raster peaks the main tower and small spire misses remain about −6.0 and −1.8 m. Thin finials are sensitive to cell position. Fitting the model tips to surface heights does not independently verify those heights.

Repeat with `node tools/photo-match.mjs sk.bardejov@2026 --fit` and the [world register](cameras.json). All four comparisons use the complete linked previews. The camera solve omits the four separate marks in each row. These are development images. The building work used the photos, the projection errors and the measured surface. No reserved civic image was used.

| Camera | Solve marks and mean | Separate mean | Separate maximum |
| --- | --- | --- | --- |
| [Egidia-01](https://www.freemap.sk/#map=18/49.293068/21.275602&layers=X~I&show=gallery-viewer/9352) | 12 · 5.51 px (0.92%) | 12.48 px (2.08%) | 20.29 px |
| Namestie-01 | 12 · 2.59 px (0.43%) | 3.42 px (0.57%) | 5.47 px |
| Radnica-01 | 11 · 15.23 px (2.55%) | 25.51 px (4.27%) | 33.91 px |
| Nalepku-01 | 13 · 2.70 px (0.45%) | 14.08 px (2.35%) | 20.19 px |

The new tower match uses the slit, double and triple openings, band ends and gallery. The inferred eye is 1.71 m above grade, pitched up 56.8°. It is a local hypothesis on a largely planar wall. The first Lab comparison gave 13.79 px on the solve and 13.14 px on the checks. The bottom of the single opening fell 64 px too low. Shortening that opening, changing the spacing and adjusting the upper lights improved agreement. The lower projecting course remains 20 px low. The render shows too little recess, a glimpse of roof above the gallery and much more uniform plaster than the source. Use the photo for aperture rhythm. Neither the face assignment nor the capture year is secure.

I opened the four linked previews alongside the updated world in Lab World photos at 1140 × 710. The first square comparison had one broad door in place of the visible pair. The second render separates the two arches, includes the upper pair of lights and divides the low roofs. The gable is still too pale and the eaves lack shadow. In the east stair view the small spire is visible beside the oriel, projected 21.5 px left and 26.3 px high. The four checks improved from 30.39 to 25.51 px, but the solve worsened from 12.87 to 15.23 px. The gate and carved return still need work.

On Nálepku the northbound fit changed from 2.57 to 2.70 px and the mean check from 9.88 to 14.08 px. The unchanged mark at y = 428 now lies 20.19 px below the projected crest. The old ridge step no longer exists. The mark at (149, 413) follows the former nave end station on the continuous ridge, which is no longer a distinguishable corner. Trees, wires and overlapping roofs make the identification uncertain. Retain these contrary observations and re-identify the outline from an independent angle. The verge remains too transparent.

The 480 × 300 Lab inspection views at 60° use local metres. From (36.6, −7.3, −95.79) to (20, 4, −110) the arch surrounds stand proud but the doors look flat. From (63, −6.72, −79) to (22, 2, −115) the small roof lights and long buttresses now carry across the sanctuary. From (42, −6.3, −67) to (26, 3, −106) both entrances and the roof changes are distinct. The first west probe at (8, −5.26, −49) was inside a building and is unusable. From (20, −5.4, −49) towards (23, 11, −118), a tree screens the tower base and the missing background east of the apse opens onto grass. The reverse aerial inspection from (7, 52, −174) to (23, 6, −120) shows the lower north aisle and an abrupt transition to empty ground. Check these edges against the dated orthophoto before freezing a candidate.

## Northern square edge

Builder comparison against 93c62ee. At 480 × 300 and 60° vertical, I repeated the west and reverse aerial views above. The six ranges now close the gap to the right of the church from the west. The tree still screens the lower tower. Facing (83, −4, −125) from (36.6, −7.3, −95.79), the east frontage continues past No. 7 where the grass used to start. From (72.62, −6, −60.14) towards (44, −3, −130), the row recedes beside the church. Looking straight along the street from (67, −7.25, −95) at (58, −5, −170) still exposes the far empty horizon. Check the paving seam and high plinth here.

I compared the overhead render at (38, 147, −120) facing (38, 0, −120.01) against MP-167 sheets 3-7 and 3-8, 12 August 2025. The break at Na Hradbách, the turn of the row, the gymnasium and the long block are now legible. The rear green strip still lacks the large crowns and the east rear courts are simplified. The return aerial shows blank backs. The seven additional way IDs retain separate L1 context status. Roof checks against the [surface cut](../../surface.csv) use the same survey as the fit. They check placement and scale only. Pedestrian access at the bridge and Puškinova dogleg still needs current confirmation.

Reopened the linked Lab World photos at 1140 × 710. In Namestie-01 the row continues behind the hall, but both flanks have low, uniform rooflines compared with the photo. The tower base has less contrast and the paving is pale. Radnica-01 gives little information about these new sites. The oriel still projects too far left and the stone stair flank looks solid beneath the rail. The existing photo checks remain 3.42 and 25.51 px respectively. Neither view establishes 2026 shopfronts.

## Park return and crossing clearance

Builder pass after d32d44e. The [revised walk](parts/radnicne/part.json) measures 1,689.8 m. The previous line ran diagonally past the mapped pavement and a strip of asphalt concealed the mismatch. Follow [the return survey](../../README.md#return-through-the-park) between the service lane and Františkánov. The first attempt turned at the centre of the final crossing. Using the mapped far endpoint stopped the pedestrian 0.13 m short against No. 5. The adjusted turn on the pavement passes the two-way collision test at the original body radius. The 25 revised stations from 38 to 62 have mean absolute ground error 0.23 m, maximum 0.48 m against MP-182, which was used to adjust the slope. This is a fit check.

I compared two sets of eight 480 × 300 Lab renders at 60° vertical. The overhead at (−150, 131, 180) facing down with north up shows the three marked crossings and diagonal path in the positions seen on MP-167. In the first pass most of the park path was exposed. The second uses the paired surface samples. Looking east from (−149.84, −2.46, 144.87) towards (−119, −2, 124), trunks now enclose the path and the crowns hide the skyline. The nearest trunks are thick and the overhead crowns have a conspicuous radial pattern.

From (−107.93, 2.5, 239.31) towards (−147, 0, 205) the grass verge remains sparse. From (−170.73, −0.27, 185.32) towards (−183, −1, 175) the first zebra is legible but the far horizon is empty. Compare the divided crossing from (−181.17, −1.48, 167.85) and (−165.94, −2.21, 156.29) looking at each other. The centre paving is visible, with little indication of the protecting island outside it. At (−82.58, −1.97, 118.58) towards (−86, −2.3, 104), the first render left daylight under No. 5. The second grounds the plinth. The reverse from (−85.43, −2.2, 108.29) towards (−82, −2, 119) shows a blank end wall. These fixed views precede the final 0.54 m walking-line adjustment. No independent modern street comparison or unmarked visitor pass is claimed here.

## Terrace entrance from Rhodyho

Builder pass after 42b0991. In Lab → World photos → Bardejov 2026 select Terasa-01, Schody-01 and Basta-01 in morning light. The [approach photograph](https://www.freemap.sk/#map=18/49.290798/21.275423&layers=X~I&show=gallery-viewer/511841) is the complete 600 × 450 preview by Filip009, 11 July 2023, CC BY-SA 4.0. It comes from the same outing as both neighbouring views. Refit with `node tools/photo-match.mjs sk.bardejov@2026 Terasa-01 --fit`. Eight marks on the stair, benches, Rhodyho 12 and wall return give 5.08 px mean error (0.85%), 11.86 px worst. Five marks excluded from the solve give 12.55 px mean (2.09%), 17.04 px worst. The top of the wall projects about 17 px low. The fitted eye lies 4.31 m from the recorded plan position. The [survey note](../../README.md#horná-brána-and-the-roundabout) gives the limits on the inferred positions.

I inspected the paired views in Chromium at 1140 × 710. The initial approach had a pale uniform court and lacked both dark posts, the sign and the irregular stone band. In the next render the posts lined up with the photograph but the setts were brown, the path towards the bridge had a sharp pale edge and the bin cut across the near view of the benches. Projecting the bin at z = 196.38 m produced a plausible position in Terasa-01 but put its rim inside Schody-01. Moving it to z = 194.23 m on the same sightline shifts its base by about 8 px in the approach view. These are adjustments using visible evidence. They do not count as independent checks.

I reopened the three linked photographs alongside the revised geometry. The bin clears the benches in Schody-01. The central doors now show through the front glass, and the transition to the bridge has the same paving on both sides. The stair still lacks the reflections and lettering in the photograph. In Terasa-01 a drainpipe at the extreme left intrudes into the view. The roof and wall sit against a much emptier horizon. In Basta-01 a red-banded post visible near the car is missing at the lower edge of the render. The café canopy remains undersized, with a low wall behind it. Current poses leave this discrepancy unresolved. The solver scores for Schody-01 and Basta-01 are unchanged from the [upper terrace comparison](#upper-terrace-and-junction).

## Unmarked visitor controls

Use the eye beside Walk or press H to hide the menu, route map and instructions. Use the eye again or Escape to restore them. The movement pad, walking and flight controls and credits remain. The overview keeps its own menu. The shared browser check in [check-views.mjs](../../../../../../tools/check-views.mjs) exercises hiding and restoring the guide on standalone street visits.

I used the temporary visitor build in Chromium with SwiftShader. At 560 × 350, Slovak, start at #gate and press H. A short Shift + W advance brings the glass enclosure into the foreground on the left and café tables on the right. Press O and advance again. The turn hides the square behind the row. I repeated this in the Light profile, switched to English, chose #crossing, hid the guide by touch and advanced towards the stripes. Reversing from the approach showed the tower beyond the two low walls. The walls still read as flat bands. I did not reach the island in that control check. At 390 × 844 the #houses view showed both the map and the destination. Tapping the eye cleared both without moving the camera. These movement checks preceded the last paving, bin and glass adjustments.

At #houses I turned along the east pavement using a drag, advanced briefly with Shift + W, reversed with O and moved towards the junction. In portrait the south view shows a continuous pale pavement, low fence returns, overhead wires and a sparse skyline. The opposite view frames the planted island between trees. Browser Back returned to #crossing with the guide still hidden. A tap restored the English controls and route map. This was touch emulation with keyboard travel. Actual hardware performance, a full unaided walk each way and independent review remain open.

### Western crossing at Jiráskova

In the Light visitor at 480 × 320 on 41c1999 I hid the guide at #crossing and walked towards the long grey roof, over the central refuge and onto the pavement by the entrance steps. O brought the wall and the tree-lined path back into view. Walking back across both lanes brought the tower into view on the left beyond the wall. Neither direction stopped at the refuge. The first version read as a flat painted triangle.

Compared the revised north-up WebGL view to [MP-167](../../README.md) and inspected the west crossing from both ends, the bend towards the houses and the view across the southern arm. The raised edges now stop either side of the paved gap, and the grey roof and trees frame the two directions. The planting still shows a striped patch on the taper. The road ends sharply against the grass by the trees and a small green wedge meets the pavement on the bend. Compare the next revision in motion. The street photo from 2019 looks across the junction and cannot verify the west kerb profile or access in 2026.

### Southwest bend onto Kpt. Nálepku

Builder check in Chromium. In the Light visitor on aea3ff2, 480 × 320, start at #crossing and hide the guide. Walk to the grey roof, then turn left towards the iron fence. From the crossing and the turn a triangle of grass interrupted the road edge. The [August 2025 aerial](../../README.md) shows pale marks following the pavement. The revised WebGL plan fills this gap and the street view from the grey house shows a continuous edge. From the southern arm looking back the fence and wall lead to the tower. The model verge by the entrance steps looks empty.

Before the last grade correction I opened Jiraskova-01 and Nalepku-01 in Lab World photos, 1140 × 710, side by side. BJ-FM-674878 shows a sign by the lamp, overhead lines and more roofs to the right of the wall. The 2019 scaffolding obscures part of the tower. BJ-FM-674877 shows denser, darker crowns on both verges and less of the eastern façades. Lab gave 5.4 px on 10 marks and 7.1 px on 3 checks for the junction, 2.7 px on 13 marks and 14.1 px on 4 checks for the avenue. Neither camera measures the new kerb directly.

From (−3, 2.58, 315.3) towards (5.97, 2, 329.16), 60° vertical, a dash narrowed to a point where the roundabout surface rose through the markings. After splitting the surface at z = 318, the dash is rectangular and separate. I checked back from (2.63, 2.78, 322.86) towards (−6, 1.54, 313). A narrow dark seam remains visible across the pavement from the north.

In the aea3ff2 visitor I turned before clearing the landing and forward movement stalled at the road edge. A right sidestep and aiming along the pavement let me continue. Recheck this turn with the new edge markings and on touch. These are partial movement checks. The full circuit and independent assessment remain open.

### Kpt. Nálepku street trees

Builder inspection after cbdccda. The earlier assembly rejected four west verge trees near the fence, entrances and pavement. I moved the proposed trunks within the [aerial crowns](../../avenue.json), separated the overlapping western pair near z = 396 and used the 2022 surface samples to set their height. The checks cover the final 18 identities, heights and separation from the entrance lines. The north-up WebGL view centred on (10, 386) still shows crossed planes at distance. Use that view for placement only. Compare crown outlines with MP-167 sheet 3-8 and inspect from the street.

In Lab World photos at 1140 × 710 I compared Nalepku-01 against BJ-FM-674877 before and after this change. The taller western trees now obscure part of the tower. The smaller eastern trees break up the long exposed strip of façades above the hedge. The 2019 view still shows a darker, more continuous canopy, particularly at the right edge by the utility pole. The wires remain visible in both. Repeating the fit gives 2.70 px mean and 6.94 px maximum on 13 points. Four held-out checks give 14.08 px mean and 20.19 px maximum. These marks measure the street and skyline. They do not validate the trees.

At (5.97, 3.04, 329.16) looking south, the first large trunk sits between the pavement and the iron fence. Looking back from (7.97, 3.58, 342.57), the path to the zebra stays open under the branches and the tower appears just beyond the centrepiece. Check the root flare against the fence on site.

On the west pavement from z = 369.72 looking towards z = 415.86, the gap between the entrance paving and the pair of trunks is visible beside the brown gate. In reverse the crown reaches across the pavement above the iron fence. From z = 457.31 the low branches frame the red hatchback and the opposite roofline. Near leaves look angular and the verges remain sparse in these views. The pavement and gates still need comparison with recent photographs from these positions.

At 390 × 844 in Chromium touch emulation I loaded the Light visitor directly at #houses. The first automated run stalled before a view was recorded. Repeating with the visitor's own ready state instead of waiting for network idle showed the Slovak destination, the eastern hedge and parked car. Tapping the guide hid the map and menu. A horizontal drag and O framed the west tree pit, roundabout and wall. A second tap restored the controls. This exercised the view and controls at one stop. Actual phone performance and the unmarked walk remain open.

### Inner bridge elevation

Matched [Most-02](https://commons.wikimedia.org/?curid=198052157) on the north bank. The western building is on the right, consistent with [the works view](https://commons.wikimedia.org/?curid=95599167). The EXIF position would put the camera south of the bridge. Rejected an initial pose below the model bank. The accepted eye is about 1.3 m above the smoothed ground, which differs from the local MP-182 section on this steep slope. Treat the camera as approximate. Both bridge views come from the same visit.

Used the entire 4080 × 3060 frame at 640 × 480 without lens correction. The five crowns, four spring points and two parapet marks give 6.33 px mean error, 18.32 px worst. Two central springs and two further parapet heights kept out of the fit give 7.21 px mean and 9.93 px worst. Excluded glare, temporary equipment, grass and background buildings. On Most-01 at 680 px wide, 11 controls average 6.12 px and four checks average 3.27 px.

Compared both faces in Lab before and after changing the material and arch shading. The deck used to show through the stone and the vaults looked as bright as the outer wall. The five mouths now read separately. Four channels project above the intermediate piers on the inner view. Their material and the obscured pair on the outer face are inferred. The nearest western spring still projects about 13 px high and 13 px right, the mouth looks too wide, and the masonry repeats. The foreground grass edge is sharp and the western backdrop is plain. Looking along the deck both ways, the returns read clearly but the paving is uniform. Neither elevation establishes clear passage at both ends.

### Lower tunnel and eastern wall

[Barbakan-01](https://commons.wikimedia.org/?curid=198052320) looks from the eastern crest towards the barbican. Used the complete 4080 × 3060 frame at 640 × 480 without lens correction. The phone position is about 9 m away. Rejected a solution floating over the ditch. Used the foreground wall, [terrain grid and crest samples](../../README.md#eastern-ditch) to constrain the eye to the rim, about 1.56 m above the model bank.

The roof apex, three eaves, two glazing corners, lintel and fork average 8.33 px error, worst 21.17 px. The finial, two wall corners and approximate tunnel foot held out of the fit average 14.16 px, worst 30.21 px at the foot. The sloping cheek hides the actual threshold. This is a weak check on opening depth. The stair enclosure and tower use the existing model geometry. These three August views share a photographer and date.

The original assembly left grass above the path and projected a rectangular slab past the wall. Used the mapped wall curve and lower fork, the bend visible in MP-167 and a cut through the interpolated bank. Only the first 1.4 m of the opening is represented. The recess, lining, paving and sloped returns are approximations. The path continues beyond the modelled section towards the former amphitheatre. It is outside the visitor circuit.

Compared in Lab World photos at 1140 × 710. The first candidate eye at (54.47, −0.61, 238.32) put the coping across the lower two fifths of the view, obscuring the fork. The closer rim position shows the fork, opening and glazed stair together. The coping still covers too much foreground, the paving and wall are too light, the small tower on the left is missing and the houses beyond the glass have different roof outlines. At the fork the simulated entrance is clear of grass. The threshold and extent of shadow need a closer photo. The sightline test checks visibility from the rim independently of the fit residual.

### Residential entrance identities

Builder checks after f8fa0c7. The thirteen Kpt. Nálepku paths all reported 1234309544, the glazed stair at Horná brána. The shared batch had retained the identity of the last civic object. Re-select each property when emitting the approach and garden. Compare the vertex attributes and indices of the same residential frontage with identification off and on. The [frontage test](../../../../../../tests/residential-fronts.test.js) checks both without changing geometry. In the [assembled town](../../../../../../tests/bardejov.test.js) a short ray down at each path midpoint now finds its own property ID with the suffix .path. At 16, 20 and 22 the higher pavement also intersects the ray. These checks establish model identity only. The width and position of each actual gate remain open.

### East parking apron

Compared [MP-167 sheet 3-8](../../README.md#parking-south-of-no-24) with the Lab assembly from (8, 62, 427) looking down. At 60° vertical from (1.94, 7.2, 439) towards (18, 6.2, 441), the old layout showed two thin pads and a pole on the southern lawn. From (19.9, 7.3, 441) towards (2, 5.9, 433) the strip of turf between the two spaces was especially clear. Repeated both views. The apron now meets the footway across the full width, the pole clears the south edge and the road marking stays visible. The blocks form a regular diagonal pattern in the reverse view. The paving finish and the pole position need a current photo. Looking west at 17 and 19 the paired approaches still rise steeply below their stairs. At 21 a tree trunk nearly touches the return fence.

### Residential approaches

[Focused check of cd804869 against c42ff0ea](../../../../../../docs/experiments/residential-approaches/README.md). At walking height on Kpt. Nálepku, the raised doors at Nos. 15, 17, 19, 21 and 23 retain their heights. The paths below their stairs now follow the bank. The paving at 21 and 23 reaches the public walk above the grass. Looking both ways on Puškinova, planting stays beside the gate and off the drive. All 48 walks remain connected. The inferred threshold at Nálepku 20 is 386 mm lower and needs a close view.

At [Nalepku-01](cameras.json), the smaller leaf shapes help, but [BJ-FM-674877](evidence.json) shows fuller, joined crowns screening the doors and a less uniform boundary. It cannot verify stair counts. Independent reviewer residential_eyes saw the same remaining canopy gap and flagged breaks in the Puškinova kerb. This supplements the earlier review without rescoring the world.

## L1 access · MP-167

Two of nine proposals fit the existing L1 plots on Puškinova (118630657 and 118630420). All 48 registered entrances connect. The aerial near (−113,376) supports compact hardstandings. It cannot locate every gate. Both early blind comparisons tied. Further residential streets need independent samples.

[Local profile](frontage.json) · [Access proposals](access.json) · [Aerial comparisons and limitations](../../../../../../docs/experiments/numeric-town/README.md). These changes concern inferred layout only. World scores have not been reassessed.

## Shared L1 property assembly

All 240 L1 footprints resolve through the shared generator, including 80 street rows and three complete civic overrides. The 17 L2 fits remain separate. Existing entrances stayed at 48/48. One of six additional approaches fitted. The independent MP-167 comparison found that the square frontages hold the street line but the rear offsets and the west wing at 118630900 remain incomplete.

See the [generated plans](properties.json) and [assembly audit](../../../../../../docs/experiments/numeric-town/README.md) for the counting method and comparison locations. This checks layout and leaves the world scores unchanged.

## Shared street assembly

All 200 surveyed lines enter the street plan. Existing square, park, bridge and roundabout fits retain their separate geometry. The Jiráskova crossings keep their measured axis, centre refuge and change from asphalt to setts. The mapped paths and fitted returns supply the walks in this scope. No additional inferred corridor survived the numeric checks. All 48 fitted entrances retain their connection status. The provisional side streets still need checks of surface condition and kerb heights at driveway mouths.

### Walking-height street review

On Puškinova the channel now sits in gravel where a green strip ran under the grates. Jiráskova’s taper keeps a single gravel surface, with a visible pavement face. Some lane markings visible in MP-167 are still absent there. On the independent Kpt. Nálepku view the kerb separates the walk from the darker asphalt more clearly. The marked through lane and parking edge remain visible, though the parked vehicles and trees are sparser than in the aerial. All 48 entrance connections remain intact. See the [inspection poses and checks](../../../../../../docs/experiments/numeric-town/README.md#walking-height-street-finishes).

### Property entrances and landscaping

On Puškinova the kerb now slopes down to each grate. A low border occupies the gap between the walk and drive while the public path remains clear. On the separate Kpt. Nálepku view, the improvement is small. Two beds break up the green strip by the gate, and the path looks more worn beside them. The large open lawn still dominates. MP-167 shows a mix of hard ground, trees and grass near the parking strip. The actual garden boundary needs street evidence. Seven new beds fit across the gate plots, with all 48 existing connections retained. See the [poses and aerial locations](../../../../../../docs/experiments/numeric-town/README.md#property-entrances-and-landscaping).
