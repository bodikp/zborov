---
revision: null
achieved:
  accuracy: null
  realism: null
  coverage: null
---

# Bardejov · Summer 2026 · First assembly

[Target](target.md) · [World](world.json) · [Survey](../../../../places/sk/localities/bardejov/README.md) · [Asset needs](asset-needs.md)

Builder checks only. Open bardejov-visit.html#egidia in the visitor build. Compare #square with #radnica, then #rhodyho, #gate, #bridge, #crossing and #houses. Return via #gardens, #puskinova and #return. Use the overview to check the turn west before Jiráskova.

The [route test](../../../../tests/bardejov.test.js) checks all eleven stopping points, drives the shared pedestrian both ways and tests the deck separately from the ditch. Initial overhead ray checks found roof intersections on the return. The scene path now bends away from those footprints along Sv. Jakuba and at the Františkánov approach. The route is an interpretation of the survey. Ground support is restricted to the square and a narrow corridor. Test wayfinding separately without markers and confirm public passage at the bridge and crossing before relying on this alignment.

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

Builder work following 84251a2. Compare [MP-167 sheet 3-8 and BJ-OSM-01](../../../../places/sk/localities/bardejov/README.md) with the north-up assembly. The inspection used a 650 px square software view from (9, 1010, 403.01) towards (9, 0, 403) at 5.5° vertical field of view. The three roofs at 14, 16A and 16 now read as separate ranges. The projection shows rear returns on the eastern row and a long red extension at 15. The joins beside 13 and 17 are particularly narrow. The lighter roof at 13 and the dark patch between 16A and 18 need oblique verification. The repeated stub drives outside the selected row conflict with the open verge.

Across the street, inspect from (5, 6.7, 393) towards (28, 7, 394) and (18, 7.1, 406) towards (−6, 7, 410), both at 64°. In these untextured geometry views the east steps open onto a shared pavement. The west has short fence returns and deeper paths. Tall plinths, projecting steps and the close pair of entrances at 17 and 19 need street evidence. The [2019 north view](https://www.freemap.sk/#map=18/49.288513/21.275148&layers=X~I&show=gallery-viewer/674877) cannot establish these details. Treat the doors, finishes, fence designs and street levels as estimates.

The assembled threshold trace now finds one approach per custom house, with all 13 doors on their selected edges facing the street. Overall 24 of 42 connect. Ten remain obstructed, three have short setbacks, three have no residential opening and two are too far from the proposed gate. Check institutional uses at 9, 10 and 12 and street assignment at Puškinova 31 and 32 before adding approaches. A connected mesh gives no evidence of public access.

Inspect the first run with `node tools/compare-assembly.mjs exports/inspection bardejov NorthTrees --webgl --width=560 --pose='[8.51,8.35,434.38,13,6,352,56]'`. Repeat as SouthTrees with `--pose='[7.28,5.72,369.72,17,7.3,405,56]'`. In Chromium software WebGL the first pass lost all western trees to pavement clearance. The second pass shows the central dashes, a distinct parking strip and both rows of trees framing the street. Compared side by side with BJ-FM-674877 the north view still exposes much more of the east frontage. The crowns look sparse. The diagonal wire, parked cars and shrubs in the photo are absent and the skyline is too pale. The south view has repeated pale ramps on the west and a conspicuously bare distant road. Check the grade, planting and property boundaries against recent continuous coverage. The photo supplies an approximate position and direction only. Neither inspection is a fitted view or a visitor walk.

## Square exit at No. 27

Compare the [MP-167 corner crop](../../../../places/sk/localities/bardejov/README.md) with a 650 px square view from (42, 640, 120.01) towards (42, 0, 120), vertical field of view 5.55°. The first overhead assembly showed a widening green gap between the merchant roofs. Way 113553081 meets 113553119 along a shared line. No. 26 now follows its rear corners. The second overhead view closes the strip of grass. Its ridge still runs across the lot where the aerial shows a lengthwise ridge. Check for a roof on the west side of the rear court and clear space east of the wing in the [scene tests](../../../../tests/bardejov.test.js).

From (29, 2.15, 88) towards (40, 6.8, 106) at 62° the inspection render shows two dormers above the square and a long eave turning down Rhodyho. From (28, 2.35, 149) towards (36, 7, 126) at 59° the narrow wing leads back to the corner. The far end is blank and the side sash pattern is conspicuously regular. Check the wing height, openings and roof junction against a current view from the south. The rendered three shop bays and paint are regional estimates. These are free inspection poses.

## Upper terrace and junction

Builder inspection following e6eff99. The July 2023 terrace views and August 2019 junction use the full Freemap previews at 600 px wide, with no mask, crop or lens correction. These are the working dimensions, not the camera originals. The [camera register](cameras.json) records metric controls and the starting pose. Refit with `node tools/photo-match.mjs sk.bardejov@2026 --fit`. Use Lab → World photos → Bardejov 2026, morning, side by side. The controls informed the model. The checks below were withheld from the pose solver but inspected during development. They cannot stand in for an independent evaluation.

| Camera | Fit marks and mean error | Withheld marks and mean error |
| --- | --- | --- |
| [Schody-01](https://www.freemap.sk/#map=18/49.290684/21.275520&layers=X~I&show=gallery-viewer/511842) · 600 × 450 | 9 roof and slat ends · 4.91 px (0.82%) | 4 frame and seat ends · 7.55 px (1.26%) |
| [Basta-01](https://www.freemap.sk/#map=18/49.290829/21.275415&layers=X~I&show=gallery-viewer/511840) · 600 × 450 | 8 roof and shaft marks · 10.10 px (1.68%) | 2 vent and finial marks · 23.20 px (3.87%) |
| [Jiraskova-01](https://www.freemap.sk/#map=18/49.289474/21.275286&layers=X~I&show=gallery-viewer/674878) · 600 × 351 | 10 silhouette, rim, lamp and wall marks · 5.40 px (0.90%) | 3 parapet and finial marks · 7.15 px (1.19%) |

At the tower the first fit drifted roughly 17 m from the photo GPS position and hid the narrow right wall. The current start shifts south from the GPS reading to clear the corner at Rhodyho 8. The resulting position is about 4.7 m from the reported location. The two base levels are estimates behind foreground obstructions. The finial projects about 37 px too low and the near eave is high. The roof apex is already high in the junction view. Resolve both cameras and the hill grade before increasing the tower height. The rendered tower needs a better return at the covered stair and a rising wall behind the café.

The stair head now uses the mapped curve and four separate benches. The uprights still look heavy, the dark lift core is too solid and the pale paving misses the irregular dark joints in the source. Check the secondary view from farther up the street. The roundabout comparison shows an open foreground and similar apparent diameter but the inner and outer walls merge into one band. The dark tree behind the centrepiece is too small, the skyline lacks the blue distant ridge and the near kerb is missing. The 2019 scaffold was excluded. The first overhead render showed asphalt over much of the western zebra. Subdividing the surface across the break in grade exposed both painted halves in the second render. The [ray checks](../../../../tests/bardejov.test.js) cover three stripes on each side of the refuge. This is a geometry check only.

The built Lab loaded all five linked photos with attribution in desktop Chromium (1140 × 710, WebGL via SwiftShader). After the component changes I compared Basta-01, Schody-01 and Jiraskova-01 again side by side. The café grouping still leaves too much empty space beside the tower. All four seat rows remain distinct but the rightmost bench runs out of frame. The planted island reads clearly but the canopy behind it is too sparse. These checks used marked camera positions and do not establish an unaided visitor pass.

## Ground and sightlines

Builder pass following 239ee79. The [47 route samples](../../../../places/sk/localities/bardejov/ground.csv) include the repeated start. Compare the model street datum at each station with the terrain height, using the landing profile at stations 10–13. The mean absolute difference is 0.23 m. The largest is 0.84 m at station 17 by the crossing. These are residuals against the data used for construction. They exclude paving thickness and give no independent measure of walking clearance. The original western path had pedestrian support over a gap of nearly 5 m at station 15. The curved bank now reaches the path. The [test](../../../../tests/bardejov.test.js) checks the ground underneath as well as mesh support and pedestrian movement.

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

The initial matched view left a bare strip under the trees and an unobstructed view of the attached houses. The second showed the parked vehicles, utility box and hedge, but the wires crossed almost horizontally. From the west pavement the view past the hatchback showed a gap before the next bay. Compare also at (5, 5.84, 398) towards (13, 5.35, 384), (6, 5.2, 383) towards (14, 5.7, 399) and (4, 5.9, 401) towards (19, 6.18, 406), all at 60° vertical field. The [placement test](../../../../tests/bardejov.test.js) checks all eight tyre heights against the slope and checks for asphalt under both vehicles.

In the third Lab comparison the rebuilt wires rise diagonally to the right as in the photograph. I rechecked the parking strip from both directions and across the street. The verge and parked vehicles now screen part of the frontage. The view still exposes too much of the houses and the left skyline through sparse crowns. The photograph also shows temporary works. The street comparison remains open.

### Attached L1 continuation

After extending the east pavement and fitting the [ten adjoining L1 fronts](../../../../places/sk/localities/bardejov/README.md#eastern-continuation-to-sv-jakuba), 33 of 44 attempted approaches connect. Seven former obstructions clear and the trace includes two more plots. The [test](../../../../tests/bardejov.test.js) checks each of the ten doors against the footprint, street direction and pavement. Eleven attempts remain open. Three lack doors at Nálepku 9, 10 and 12. Three routes hit obstacles at Nálepku 5 and 7 and Puškinova 12. Puškinova 11, 13 and 14 have short setbacks and 31 and 32 are too far from the assumed gates. These are model diagnostics only.

At 60° vertical field in the Lab renderer, compare the south view (3, 6.98, 428) towards (1, 8.7, 470) with the return (−1.79, 9.72, 496.65) towards (5, 7.8, 443). Across the street check (1.32, 8.12, 457.31) towards (18, 8.1, 455) and (−1, 9.47, 490) towards (17, 9.15, 478). The lower attached east fronts contrast with the raised detached houses and garden fences to the west. The first cross view exposed a second trunk near the crown at z ≈ 456. A survey candidate duplicated the placed tree. The north-up view (4, 85, 461) towards (4, 0, 460) compared with MP-167 sheet 3-8 shows the change to red roofs and the parking breaks. It also shows how uniform the connected roof planes are. Several rear annexes have different finishes in the aerial. The west yards lack divisions, and the southbound road appears to end at a bare hillside. These are development views without matched street photography for this segment.

After suppressing automatic crown candidates in the surveyed strip I checked both walking directions and the view across from z = 457.31 again. One trunk remains at the corrected station, the entry steps behind it are visible, and the adjoining parking and footway are clear. The sparse western planting and abrupt distant edge remain visible.

### South splitter island and first frontages

The [orthophoto and footprint comparison](../../../../places/sk/localities/bardejov/README.md#houses-by-the-south-splitter-island) changed the five unresolved approaches on Nálepku. In the original assembly 9, 10 and 12 exceeded the generator's usual house dimensions, and the templates at 5 and 7 faced the adjacent walls. The [placement test](../../../../tests/bardejov.test.js) checks door, direction and path for each frontage at 3–12 and checks the mass above both two-storey frontages. Nos. 3, 4, 6 and 8 extend the check north towards the crossing.

Inspect the Lab world at 60° vertical field. From (5.97, 2.99, 329.16) towards (17, 4, 351) the splitter tapers and a row of trees screens the pavement. From (7.28, 4.66, 369.72) towards (13, 3.72, 335) a fence cut across the paved setback. The view from (25.9, 4.15, 357) towards (−2, 4, 360) showed two gate runs where MP-167 shows open paving and parking. Across from (7.65, 3.83, 350) towards (29, 4.75, 353) the taller fronts emerge behind the eastern trees. The balcony and raised steps are estimates. The view from (13, 69, 354) towards (13, 0, 353) showed a large grey roof covering the return yard at 3 and a single red finish on the rear wing at 12.

The new trace covers 48 approaches, of which 42 connect. Six remain open on Puškinova. The aerial shows parked vehicles beside the pair at 31 and 32, which share the register number 1528. Their generated gates coincide at the bend. The adjacent yard needs its own access assessment. At 11–14 the west walk is much closer to the frontage than the repeated garden template allows. Check it against footway 1271163192 before moving any fences.

The second pass opens the forecourt at 5 and 7, sets a tree pit beside the pavement and removes a duplicate crown east of the road. I checked both directions and the view from the eastern pavement. The third pass fits 3 to the angular wall and short return. From (5.97, 2.99, 329.16) towards (−5, 3, 340) the long frontage follows the curve. From (7.28, 4.66, 369.72) towards (−6, 3.72, 335) the view opens across the paved area to the corner tree. The repeated overhead view shows the red roof, short west wing and open yard behind. The forecourt still looks bare. Confirm the corner fence, opening pattern, east balconies and wing heights from recent street photography. The orthophoto cannot settle those details.

### Puškinova return

Builder inspection following 9af900c. Compare the [mapped return and parking court](../../../../places/sk/localities/bardejov/README.md#puškinova-return-and-yard) with MP-167 3-8, then use the Lab world at 60° vertical field. North-up from (−105, 89, 361) towards (−105, 0, 360), the first pass left an isolated rectangle of parking and a second asphalt strip over the carriageway. The view from (−123, 13.5, 430) towards (−104, 14, 431) gave the pale roof at 6 and 6A two prominent gables. The first east-side paths at 5 and 8 doubled back around side walls.

All thirteen Puškinova entrances now face the intended approach. In the second pass the court reaches the west edge of the pair at 31 and 32, and both gables at 6 and 6A are lower. A step in the roof between the units is still visible. From (−119.95, 13.5, 439) towards (−114.54, 10.5, 398) the east walk now leads downhill towards the tower. From (−111.04, 7.82, 371.5) towards (−120, 13, 439) the changes of setback on the east read more clearly than the gaps between west houses. The opposing view from (−114.54, 10.35, 398) towards (−132, 11, 383) exposes blank end walls. The street still lacks plot divisions, vegetation and some outbuildings visible in the aerial. The roof arrays on 11 are absent.

The [trace and tests](../../../../tests/bardejov.test.js) cover 48 modeled approaches. Of these, 46 reach their modeled walk or gate and two terminate in the separate yard. Tests exclude the yard endpoints from visitor ground. The parked car initially sat 3.7 mm below the rendered asphalt. Reusing the road finish offset corrected it. The test checks the lowest point of every tyre against an asphalt ray and samples visitor support along 1271163191. Model connectivity does not verify public access.

In the local visitor build at #puskinova I checked the new entry on the east walk at 620 × 400, a short keyboard advance and reset at 390 × 844 with touch emulation. The church tower is visible on the return axis. Check that sightline in a current street photo. The phone map was visible. This does not count towards the unmarked circuit test.

At the northern bend compare (−113, 7.7, 368.1) towards (−137, 7.4, 359) and (−138.4, 7.6, 359.4) towards (−111, 7.7, 369). The first direction exposed a second strip of asphalt painted over the mapped service lane. After removing that overlay the reverse view showed the pale apron across half the lane. Lowering the apron below the asphalt left a continuous road surface in both repeat views. The service buildings, grassy bank and sharp bend remain schematic. Inspect the boundary, sightlines and connection to Jiráskova against street evidence before treating this as a confirmed public route.
