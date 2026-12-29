# Prešov

Slovakia · Prešov district SK0417 · city SK0417524140 (PO-SODB-2021). Use `presov` for Lab links and `sk.presov` for evidence. Eperjes appears on the historical material. [Source notes](../../../../evidence/collections/presov/README.md) · [Photo selection](lab.json)

## Hlavná · 2026 free visit

[Start at Neptune](https://zborov-lab.bodikp.chatgpt.site/presov-visit.html#neptune) · [North entrance](https://zborov-lab.bodikp.chatgpt.site/presov-visit.html#north) · [Museum](https://zborov-lab.bodikp.chatgpt.site/presov-visit.html#museum)

Follow the map with WASD, arrows or the touch pad. Drag to look. The [502 m route](../../../../worlds/sk/presov/2026/world.json) includes the two approaches identified below. It uses [surveyed grade and crossing](survey.md), [selected evidence](../../../../worlds/sk/presov/2026/evidence.json) and collision against the assembled street. See [checks and limits](../../../../worlds/sk/presov/2026/review.md) and [remaining asset needs](../../../../worlds/sk/presov/2026/asset-needs.md). Keep the guided study for the original fitted views.

## Discovery · Hlavná in 2026

**Can the [existing study](../../../../scenes/locations/presov/hlavna/2026/scene.json) support a continuous visit from Neptune to the museum?** The church island, park paths and two rows of narrow plots make this a useful first [visit for Prešov](../../../../worlds/sk/presov/2026/target.md). The city and district share the Slovak and English name Prešov. The [Statistical Office’s 2021 census](https://www.scitanie.sk/themes/web-sodb/assets/public/disem/data/Z02_02_OK_SK0417_OB.json) lists the city under district SK0417. The 1912 postcard PO-WM-52660574 uses Eperjes. This study covers the historic centre only. The Torysa river, wider valley, bridges and outer neighbourhoods lie outside the visit.

### What carries over

Start with the [nine stops](../../../../apps/asset-lab/presov-walk.js). At the west tower the church dominates the view. The opening between the churches brings the east fronts back into view. The crossing south of the palace and the pavement past 82 give a different impression of the museum from the frontal photograph. Keep those changes of view, the [street builder](../../../../assets/scenes/presov.js), Košice townhouse components, three dated landmarks, [Neptune](../../../../assets/scenes/neptune.js), [paving](../../../../assets/scenes/presov-paving.js), trees and registered cameras. Preserve the Lab walk for comparison. Its guided eye path does not demonstrate free movement or collision clearance.

### Two missing approaches

The following checks use PO-OSM-HLAVNA, the archived extract identified by hash in the [source inventory](../../../../evidence/collections/presov/sources.json). Sampling the Lab eye every 0.1 m of route station and ignoring height gives these minimum horizontal distances. They measure proximity to a point, not walking distance.

| Destination | Nearest guided view | Candidate connection in the extract |
| --- | ---: | --- |
| Neptune centre, node 385154560 | 41.8 m | From the park stop, way [988137556](https://www.openstreetmap.org/way/988137556) follows the existing promenade. Take 1205952989 to ring 1071580937. About 69 m to the northwest rim along these lines. |
| North tablet, node 10558800476 | 23.1 m | From between the churches follow [82143250](https://www.openstreetmap.org/way/82143250) beside the school, turn east along 82143214 and take 1132380300 to the tablet. About 59 m along these lines. |

The start nodes lie about 1.8 m and 1.5 m from the guide respectively. Test these short gaps on foot in the model. Check the path around the rail, the school corner, real gradients and access to the north landing before routing visitors. The mapped endpoint locates an inscription. It does not certify a usable door.

### What could change the scope

The [photo collection](../../../../evidence/collections/presov/README.md) supports the church silhouettes and the museum frontage better than the ends of the street. The March 2026 sequence is one outing. The fountain detail dates to 2011 and the north portal image to 2009. The camera table below gives the largest mean error on separate marks at the south porch, PO-M. Recheck it and the school occlusion at PO-L before judging the approaches.

For further extensions, obtain dated reverse views of the west shopfronts, north landing and both ends of the block. The [subsequent survey](survey.md) checks the initial flat-ground assumption against the national height products. If the school gap is impassable, investigate the approach around the west side of the school before promising a through route.

## Hlavná · 2026 study

Reconstruct both street fronts and the central public space for a continuous pedestrian visit from Južný park to the two churches and the museum. Aim for level 3 accuracy, realism and coverage at each landmark, from the skyline down to the public thresholds. Aim for at least level 2 across the surrounding streetscape, including paving, landscaping and street furniture.

[Walk Hlavná](https://zborov-lab.bodikp.chatgpt.site/presov.html#walk) · [Street scene](../../../../scenes/locations/presov/hlavna/2026/scene.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/presov.html#overview) · [St Nicholas](landmarks/mikulas/2026/brief.md) · [Rákociho palác](landmarks/palac/2026/brief.md) · [Svätá Trojica](landmarks/trojica/2026/brief.md)

Public exteriors in a 200 × 120 m strip. On the local east/south plane rotate the cross-street and down-street axes 24° anticlockwise. Their bounds are −56 to 64 m across and −80 to 120 m along. Outer context may continue past the study edges. The design stations are A in Južný park, B across from the palace and C on the eastern pavement by the passage. The 24 gallery stations include eight fitted photographs and sixteen estimates. Ten additional 3D views face individual house fronts. The Lab study covers exteriors. The visitor world has its own target.

Use `python3 measure-fronts.py LOCAL.osm` with the PO-OSM-HLAVNA XML extract to reproduce [eleven street chords](lines.js). [Garden path, corners and 30 tree positions](plan.js) share this origin. Reuse Košice's townhouse library at 81, 83, 85, 87 and 80, 80A, 82, 84, 88, 90. Number 86 has its own model. Other fronts, the school and the park sculpture are context. Paint, species, heights, party wall returns and lighting are provisional. The plaza is level. Trees use a summer canopy. Temporary scaffolding is omitted.

### On foot

The [293 m walk](../../../../apps/asset-lab/presov-walk.js) follows nine stops. It crosses the square to the south porch of St Nicholas, turns past the west tower, visits the school side of Holy Trinity and returns between the churches. Look across to the palace before using the crossing to reach the museum side. The path and sightlines are a proposed visit. Distances refer to the model.

The curved paving and plinth details follow PO-WM-186273092 and 109479227. The pink frontage, neighbouring carriage arch and clipped trees are interpretations of 110097374. The exact parcel breaks beyond the eleven mapped chords, lamp positions, tree shapes, kerb levels and verge widths remain approximate. Interior layouts and current shop tenants are unverified. The published landmark scores apply to the revisions in the linked decisions.

The [wall finishes](../../../../assets/materials/mineral-surfaces.js) use a 4.8 m sandstone repeat and a 6 m plaster repeat. Surface wear is inferred. The portal window follows the flowing head and leaded panels in PO-WM-153985169, with estimated glass colours. The vestry roof follows the two slopes visible in PO-WM-109479227. The school-side door takes its silhouette from the 2026 image. The panel carving on that side is provisional.

The [north entrance](https://zborov-lab.bodikp.chatgpt.site/presov.html#dedication) is distinct. The upper tablet in [PO-WM-8532751](https://commons.wikimedia.org/?curid=8532751) begins “ANNO MDCXLII” and names the town and Daniel Lengfelner. That text matches [node 10558800476](https://www.openstreetmap.org/node/10558800476) on the north edge of [way 82143364](https://www.openstreetmap.org/way/82143364). The node falls at (−7.81, −68.23) m in the street plane, or (−1.16, −0.16) m in Trojica’s local plan. The study centres the seven-panel leaves under it on the model wall, 16 cm from the mapped point. The curved pediment, tablets and pair of small plaques follow the 2009 image. The lettering is abbreviated. The working door height of 3.3 m, concealed stonework, adjacent windows and survival of the details in 2026 require a direct check.

## Scale and limits

The model centres on 48.998020° N, 21.239916° E. East, up and south are positive. X and Z extents below follow the individual building axes, including projections. Vertical extents include finials. The measurements are from the assembled meshes on the level plaza.

| Model | Local X × Z | Maximum height | External check |
| --- | --- | --- | --- |
| St Nicholas | 54.36 × 35.88 m | 71.22 m | PO-WIKI-MIKULAS gives 54.7 × 34.45 m and 71 m. The model differs by −0.34, +1.43 and +0.22 m respectively. Its depth includes the removable ramp. Survey endpoints may differ. |
| Palace frontage | 18.19 × 11.05 m | 15.58 m | PO-OSM-HLAVNA gives a street chord of 17.41 m. The crest height is provisional. The hood and cornice extend beyond the chord. Rear court excluded. |
| Holy Trinity | 22.82 × 39.06 m | 32.52 m | The footprint and early aerial support placement. No direct vertical control. |

Eight house footprints use a nominal 10 m depth. The southern extension uses 14.41 m for [80A](https://zborov-lab.bodikp.chatgpt.site/presov.html#front-80A) and 14.03 m for [Sedria](https://zborov-lab.bodikp.chatgpt.site/presov.html#front-80). The Metodova centreline on [way 293669491](https://www.openstreetmap.org/way/293669491) anchors the front and rear of the passage at No. 80. The passage width, height and return façades are estimates. The pink stepped front belongs between the white No. 82 and the passage, based on 56824210, 110097374 and the mapped widths. The plan shows proxy outlines, including the old school, alongside the street chords. The [fountain](https://zborov-lab.bodikp.chatgpt.site/presov.html#fountain) is centred on PO-OSM-HLAVNA node 385154560. The crown, draped figure, fish, gilded fork, rock mound, water plants and curved coping follow [PO-WM-54553132](https://commons.wikimedia.org/?curid=54553132). The September 2011 photograph shows a frog spouting water, a curled tail and wet rocks. The second spout is inferred from the crossing jet. The view looks back towards the eastern houses. The jet speed, far side, water depth, proportions, orientation and 2026 operating state remain estimates. The park rail and planting are interpretations of PO-WM-186115445. Southern buildings beyond the study provide skyline context only. Planting, paving, wires, lighting, adjoining shop fronts and the two ends of the street need a dated field check.

The south portal follows the exposed stone, woodwork, mat and temporary ramp of October 2024. The paired planters and garland reproduce the temporary 2024 dressing. Their 2026 presence is unconfirmed. The west door fittings and the school-side pediment detail are interpretations. The two cast palace titles follow PO-WM-11490124. The smaller text is suggested by relief. School cornices, drainage positions and the darkening of sheltered paving are inferred. The display cases, shop blinds and yard beyond the carriage arch suggest depth without identifying tenants or establishing the rear property layout.

## Camera measurements

The slider in each fitted Lab view requests the attributed Commons preview only when selected. Use the permanent building fabric within the recorded mask. Dates identify the source photographs. The model represents 2026.

| Camera | Image and capture | Fitted marks, mean / worst | Separate marks, mean / worst | Register |
| --- | --- | --- | --- | --- |
| [PO-S](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-S) | [62103685](https://commons.wikimedia.org/?curid=62103685) · 2017 | 9 · 1.64% / 4.00% | 5 · 1.41% / 2.23% | [St Nicholas](landmarks/mikulas/2026/cameras.json) |
| [PO-B](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-B) | [86568983](https://commons.wikimedia.org/?curid=86568983) · 2020 | 11 · 0.87% / 1.83% | 9 · 1.02% / 1.68% | [Palace](landmarks/palac/2026/cameras.json) |
| [PO-A](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-A) | [53347076](https://commons.wikimedia.org/?curid=53347076) · 2007 | 10 · 0.54% / 1.17% | 8 · 0.65% / 1.08% | [Palace](landmarks/palac/2026/cameras.json) |
| [PO-F](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-F) | [21622803](https://commons.wikimedia.org/?curid=21622803) · 2012 | 10 · 0.59% / 1.08% | 10 · 0.97% / 2.25% | [Palace](landmarks/palac/2026/cameras.json) |
| [PO-D](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-D) | [64025527](https://commons.wikimedia.org/?curid=64025527) · 2017 | 10 · 1.18% / 2.50% | 6 · 1.71% / 3.76% | [Palace](landmarks/palac/2026/cameras.json) |
| [PO-T](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-T) | [109479227](https://commons.wikimedia.org/?curid=109479227) · 2021 | 10 · 2.05% / 3.06% | 6 · 1.65% / 2.33% | [Holy Trinity](landmarks/trojica/2026/cameras.json) |
| [PO-M](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-M) | [153985168](https://commons.wikimedia.org/?curid=153985168) · 2024 | 8 · 1.27% / 1.91% | 6 · 2.81% / 5.40% | [St Nicholas](landmarks/mikulas/2026/cameras.json) |
| [PO-L](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-L) | [186273092](https://commons.wikimedia.org/?curid=186273092) · 2026 | 11 · 4.93% / 9.12% | 5 · 2.36% / 4.01% | [Holy Trinity](landmarks/trojica/2026/cameras.json) |

Each row in a register holds east, elevation and south coordinates, then image pixels measured from the top left. PO-S and PO-T use centred perspective without roll or radial correction. PO-S scales the original 330 × 247 marks to 660 × 495 and PO-T uses 500 × 375. The four palace fits use 1000 × 750 coordinates, a vertical shift in image heights and roll in degrees. PO-D uses the full width of the portrait and rows 1344 to 3755 inclusive. PO-M and PO-L also use shift and roll. Both use 800 × 600 coordinates and full-width crops beginning at rows 1670 and 550 respectively. The others use the entire image. Fit only the controls by bounded least squares. Report Euclidean distances as percentages of image width. Check marks share the same picture and model. Independent evidence is listed at each asset.

PO-M leaves its largest check discrepancy on the outer stone return. PO-L is a weaker comparison. An earlier solution placed the eye inside the cathedral. Keeping the entrance clear of the mapped tree left the easting at its lower bound, and height, southing and vertical shift at their upper bounds. The west eave and choir turn still disagree with the photograph. These two photos informed the geometry and cannot independently validate it.

The PO-S and PO-T eye heights reach the search bounds at 1.40 and 1.92 m. All four palace eye heights also reach a bound. PO-B reaches the minimum easting and PO-B, PO-A and PO-F reach their maximum vertical shifts. Treat the fitted height, position and lens as correlated estimates. The earlier frontal trial with 64027609 placed the camera inside St Nicholas and was rejected. PO-F uses a different capture, 21622803. PO-T reaches the southern limit of the approach before the trolley pole. Both Trinity fits retain the original image marks. The raised choir eave assumes a continuous roof slope across the setback. Its estimated 2.10 m lift reduced mean check errors while increasing mean control errors. PO-D retains its pose, with four check points moved 137 mm into the deeper reveal. Projection errors cannot certify a measured location, camera, building height or present condition.

From the repository root run `python3 places/sk/localities/presov/refit.py` with NumPy and SciPy to reproduce the bounded least squares fits. `node tests/presov.test.js` checks the stored coordinates in the actual renderer projection, the two independent error calculations, finite geometry, threshold clearance, footprint separation, and the assignments of the shared house types.

## Review and rendering

[St Nicholas decision](landmarks/mikulas/2026/review.md) · [Palace decision](landmarks/palac/2026/review.md) · [Holy Trinity decision](landmarks/trojica/2026/review.md)

The scene itself has no joint score. Eight of the twelve intended camera matches are fitted. Two more are open for each church. An estimated approach is useful for inspection and carries no camera score.

| Revision | Inspection |
| --- | --- |
| [ada988d](https://github.com/bodikp/zborov/commit/ada988d) | Baseline. Eight draft Cycles views at 512 × 384 and live examples at 640 × 480. One separate reviewer covered all three. |
| [9c20338](https://github.com/bodikp/zborov/commit/9c20338) | First repairs. Selected Cycles images at 800 × 600 and WebGL at 640 × 480. Builder checks. |
| [7794981](https://github.com/bodikp/zborov/commit/7794981) | Registration and detail pass. Cycles at 720 × 540, WebGL at 640 × 480. A separate Landmark judge v1 reviewer per asset. |
| [4d2f124](https://github.com/bodikp/zborov/commit/4d2f124) | Revised openings, ornament and roof details. 696 × 522. Repeat review of unmarked frames including the opposite sun in Cycles. Superseded during review after threshold intersections came to light. |
| [e30b79a](https://github.com/bodikp/zborov/commit/e30b79a) | Fourth repair pass. Same full-frame 696 × 522 for both engines, including the north entrance and palace doorstep. North framing now includes the complete porch. |
| [9772cea](https://github.com/bodikp/zborov/commit/9772cea) | Palace rounds 5–8. Four fitted cameras, four estimated stations and two range checks. Independent Landmark judge v2 review of 40 outputs. |
| [b6142df](https://github.com/bodikp/zborov/commit/b6142df) | Palace rounds 9–10. Revised frieze, glazing, timber, address plates, hip roofs and two openings at No. 84. |
| [cc433e3](https://github.com/bodikp/zborov/commit/cc433e3) | Palace round 11. Continuous plaster beside the open slot and two rows of verge planting. [Palace review and range cameras](landmarks/palac/2026/review.md#reproduce-the-palace-review). |
| [6f3c9d6](https://github.com/bodikp/zborov/commit/6f3c9d6) | New church portals, glazing, palace plaques, school trim and shaded paving. Independent Landmark judge v2 inspection of 22 cameras in both engines and two lights, plus the nine walking stops. |
| [af54b23](https://github.com/bodikp/zborov/commit/af54b23) | Builder follow-up on west paving, the carriage arch and display windows. Landmark assessments remain at 6f3c9d6. |

At 6f3c9d6 one independent reviewer with no prior exposure inspected all 88 unmarked images and the walk, then 32 distinct assigned photographs, then the previous 20 gallery images. Non-photo evidence was assessed through the repository records. The crossing, curbs, grates and wires connect the approaches. The sparse park relative to 186115445, angular crowns, weak ground contact and repeated shop displays kept the street below convincing game realism.

At af54b23 the builder checked the west Cycles view and WebGL walk. The dark gap at the paving bend is gone. The arch now frames a yard and the shop displays vary. Exact shops, rear layout and park planting remain uncertain. These local checks leave the street target open.

The gallery at e30b79a covered the original 17 cameras in both engines and light directions. The gallery at cc433e3 has 20, with three additional palace comparisons. Earlier comparisons have narrower coverage. The first independent inspection at 7794981 started with unmarked images before sources and earlier outputs. Subsequent passes use returning reviewers with prior exposure. Test the whole exterior at 5–100 m. The overview is a context check. The geometry, doors, crop and viewpoint stay fixed for changed light within a given revision.

Run `npm run render:presov` for the complete Cycles gallery or append `-- palac attic` for independent draft images. For 6f3c9d6 use `WIDTH=800 SAMPLES=6` for the morning and `WIDTH=720 SAMPLES=4` for the afternoon. WebGL was inspected at 720 × 540. Use `WIDTH=800 SAMPLES=5` with Open Image Denoise for cc433e3. The e30b79a set used `WIDTH=696 SAMPLES=4`. To recreate the alternate sun after the full render, use the same environment with `blender -b -t 3 --python-exit-code 1 -P tools/presov-afternoon.py`. Run `npm run build` for the Lab. With the gallery absent the same scene opens in WebGL. Run `npm run check:lab` with the full gallery for release.

## Focused landmark work

[Landmark workflow](../../../../.agents/skills/world-building/assets.md#landmarks) · [Settlement workflow](../../../../.agents/skills/world-building/assembly.md)

A focused builder check at [c37aaad](https://github.com/bodikp/zborov/commit/c37aaad) compared the three fitted Cycles views with the credited [Commons previews](../../../../evidence/collections/presov/README.md). The church decisions at e30b79a stand. The [revised palace](landmarks/palac/2026/review.md) has a new register covering both obliques, the front and the threshold. These previews support checks of visible proportions. Close workmanship and current condition remain open.

- **[St Nicholas](landmarks/mikulas/2026/review.md) · [PO-S](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-S).** The entrance is nearly centred on the photograph's portal axis. The tower tip projects about 17 px right and the ridge turret about 24 px left (fit marks 1 and 6). Check their separation and roof junction from the east before changing either height. Preserve the blind bay and five-light entrance. Try one adjacent window and the roof edge in both lights at street and approach distances to separate repeated glazing from tile aliasing.
- **[Rákociho palác](landmarks/palac/2026/review.md) · [PO-B](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-B).** In the earlier fit the two crest ends projected about 2 and 20 px low from left to right (fit marks 1 and 2). The middle check is about 12 px low (check 3). Compare camera roll against neighbouring verticals and the crest against a second oblique before tilting the parapet. Inspect a single projecting window, its glazed return and the shadow under its support before repeating a change. The shadowed doorway needs its own source.
- **[Holy Trinity](landmarks/trojica/2026/review.md) · [PO-T](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-T).** The two marks on the left end wall project about 12 px left, while the vestry window projects 9 px right (checks 1, 2 and 5). Test the angled return and vestry depth together against another side. Keep the corrected two vestry return windows and three main pairs visible in the check. PO-WM-54553123 informed that repair and is now supporting evidence. The school-side entrance is hidden in PO-T.

Offsets here are projected minus observed at c37aaad, including the earlier 500 × 375 palace register. Reproduce them with `residuals` in [refit.py](refit.py) using the stored pose, points or checks, width and height. They describe the projection at c37aaad. Camera bounds, feature identification and the assumed wall planes limit any inference about dimensions.

Keep findings with the building they concern. Use the [Hlavná scene](../../../../scenes/locations/presov/hlavna/2026/scene.json) to test shared ground, the passage between the churches and the joins at Nos. 84 and 88. The local repair ceiling above applies to this study only.

## Earlier plan screen

PO-OSM-HLAVNA is a live [OpenStreetMap](https://www.openstreetmap.org/copyright) extract © OpenStreetMap contributors, ODbL 1.0. Approximate east and south in metres as 73173 × (longitude − 21.239916) and 111210 × (48.998020 − latitude). Count building ways whose lines meet the closed square bounded by ±100 m on both axes, including partial edges. Ignore relations. Of 58 ways, 49 carry addr:streetnumber, 11 building:levels and none height. There are 33 individual natural=tree nodes in the square. Counts describe mapping coverage only. They do not give the number of street fronts, tree condition or surveyed heights.

Cross-check ways 82143241 (cathedral), 82143364 (Holy Trinity), 82142689 (old school), 82143084 (museum with palace node 7911459266) and the fountain at node 385154560. Reconcile party walls, entrances, bearings and thresholds before extracting a local plan.

## Survey leads

[Map register](../../../../research/maps/README.md) · [Coverage script](../../../../tools/survey-coverage.py)

The index check at this centre with 100 m half-width returned first-cycle lot 35 Košice (MP-094, MP-096), second-cycle boundary 59 Prešov (MP-095) and orthophoto sheet PRESOV_5-4 (MP-166). The lot 35 collection interval is 10–26 April 2021. Confirm second-cycle availability separately. Verify acquisition over this block within the 2025 eastern mosaic. The local export service returned HTTP 503. The country archives were too large to extract on this machine. No local raster observations or surveyed heights were used.

Request matching terrain DMR 5.0 and surface DMP 1.0, 1 m, S-JTSK03 / Bpv (MP-098, MP-099, MP-182, MP-183) with a buffer. Register the orthophoto separately. Check pavement, thresholds, roof zones and tree masks before using surface minus terrain. Hold out controls for independent error checks. Record the local transform and residuals here. Keep source downloads out of the checkout and release.

The 62103685 south view constrains the lamp to the west of the porch in projection. Its depth is estimated. The narrower upper window, arch profiles, weathered lower door rails and bosses follow 62103685 and 153985168. The greenery around the portal in the latter photograph is temporary in this interpretation. The clipped evergreens follow 186115445. The lawn shading, fountain apron and precise beds between the mapped trees and walk are inferred.

The seasonal terrace and flower stand are based on 62103685. Their present-day placement, seating, colours and dates of use are uncertain. The spire uses the light and dark areas of copper, open gallery, Roman dial and corner openings in 131418389. Individual copper repairs, roofing courses and granite joint patterns are inferred.
