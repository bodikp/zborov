# Photo Lab · Zborov and Košice

Use the same viewpoint to compare a photograph with the model for the selected landmark. Start with [St Sophia from the road](http://127.0.0.1:4173/landmarks.html#R38), [the central aisle](http://127.0.0.1:4173/landmarks.html#R50) or [the manor entrance](http://127.0.0.1:4173/landmarks.html#S21).

## Open the viewer

With the [shared toolchain](../../assemble-world/references/integration.md), run `npm ci`, `npm run build` and `npm run serve`. Open a landmark and choose **Photo Lab** in its study bar. You can also search for a camera ID from Assets or Scenes. WebGL 2 shows the full surface treatment. A software preview uses simpler shading when WebGL is unavailable. The village viewer links directly to the study for the selected building.

For a portable copy, run `npm run build:photo-lab`. Open `exports/photo-lab.html` in a WebGL browser. The model, plan, source register, cameras, sky and daylight maps are embedded. The accompanying `exports/zborov-cameras.json` contains the Zborov cameras and their control points. Both builds request the selected reference from the credited site. Use **Load local photo** for offline review.

## Košice

Choose **Košice** in the same viewer or open the [south front](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-192132), [north entrance](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11083245), [sanctuary](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-43591043) or [reverse view](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-FM-335231). The square’s **Photo Lab** link opens the matching study for each cathedral view. **Square** returns to the composed scene. Its eight illustrations have different cameras. In Photo Lab, **Grounds** brings the rest of the square into the exterior WebGL views. The software preview keeps the cathedral and paving. Both use fixed doors and live shading. The Zborov daylight maps apply only to Zborov.

**Estimated** adds ten studies without control points. Inspect the [crypt](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-81303443), [bell chamber](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-FM-335215), [paired stair](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11314964) and [open altar](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-FM-335230). The [chapel overlap](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-130153898) and [oblique pulpit](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-41185467) stayed out of the camera solve. The added [south porch](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-73485574) shows the entrance head on. Check the [stair from below](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-41185465), [wider crypt](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11243155) and [bell yokes](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-57758781) against the earlier views. The two crypt stations sit 3.34 and 3.73 m below local paving. The cathedral height control extends down to −6 m for this study. Neither upper nor lower room establishes an access route.

Select **Points** and **Overlay**. Orange circles and green crosses show each measured and projected pair. Blue squares and dashed lines show the separate checks. Try the reverse view first. The three gallery arches nearly align while the nearer pulpit drifts. A fit to a single wall can conceal large depth errors. Load the uncropped local original if the source host blocks the image. Changing image dimensions hides the reference checks.

The [measurement file](../../../../places/sk/localities/kosice/cameras.json) holds eight exterior and five interior views. We marked features manually on 480-pixel-wide full frames and scaled them back to delivered pixels. Each row contains a starting pose, fit points and withheld checks in the order described below. The [register](../../../../places/sk/localities/kosice/register.mjs) joins credits by inventory ID and refits from those starts on every build. The plan is schematic. Local +x points east, +z south and y up, in metres from [the square origin](../../../../scenes/locations/kosice/cathedral-square/2026/README.md). Exported `grid.frame` is `ke-square`. The standalone copy writes `exports/kosice-cameras.json` and the live viewer saves edits separately for each town. The source checks stay with the original register.

The initial eye height is 1.65 m except for the steep porch view KE-WM-11119443 at 1.60 m. The robust fit penalises drift from the starting pose, with horizontal scales of 1 m in nearby street views, 11 m for the two approaches along Alžbetina and 4 m indoors. Height, yaw, pitch, vertical field, shift and roll scales are 0.36 m, 12°, 12°, 18°, 0.045 image heights and 2°. In KE-WM-43591043, the one near pulpit mark pulls the eye back under the gallery. Scales of 1 m along the nave, 0.5 m across and 0.083 m vertically keep this camera on the aisle near standing height. These are modelling choices. Lens distortion and geolocation remain unresolved. The two far western stations fall outside the 200 m patch. The missing parts of the street cannot check either camera.

Run `node places/sk/localities/kosice/register.mjs` for the mean pixel distances as percentages of full width. Run `npm run render:square -- --registered` for all 23 photo-aspect Cycles frames in `exports/square-registered/`. Append an ID for one comparison. Override the default 480-pixel width and four samples for detail work. Run `node --test tests/kosice-cameras.test.js` for projection, sightline and roof checks. See the [results by view](../../../../places/sk/localities/kosice/landmarks/ke-elisabeth/versions/2026/review.md) and [roof measurements](../../../../places/sk/localities/kosice/cathedral-survey.md).

## Check the surfaces and lighting

The **2000+** label for St Margaret and St Anne gives the comparison era. The village uses its existing `2026` model slot. Each source keeps its actual date or dating limits. Use the [church brief](../../../../places/sk/localities/zborov/landmarks/margaret/versions/2026/brief.md#parity-brief) and [chapel brief](../../../../places/sk/localities/zborov/landmarks/chapel/versions/2026/brief.md#parity-brief) to pick the relevant features.

- Compare [the church portal](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M02) with [the north return](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M03). In [M01](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M01) check where the chapel obscures the tower. The blue sky and sun direction are estimates.
- Inside St Margaret, check the [nave](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-153) and [vestibule](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-155) against the 2011 photos. The [chandelier](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-154) has an estimated camera. Read the [parity brief](../../../../places/sk/localities/zborov/landmarks/margaret/versions/2026/brief.md#parity-brief) first.
- At St Anne, compare the [street fanlight](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-158), [east slab](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-159) and [side lunette](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-ANNE-08). These 2012 photographs show a different paint scheme from the cream frieze and ochre trim in the municipal views.
- Open [St Sophia from the road](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R38) and [the manor from the other side](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#S22). **Grounds** hides the approximate planting, lamps and low wall so you can see the whole façade. These objects are excluded from picking and the survey. Their positions and the weather are estimates.
- Check [the nave](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R50) and [the manor stairs](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#S23). Toggle **Cycles lighting** with the camera held still. A precomputed diffuse map accounts for window light, warm fittings, surface colour bounce and occlusion. The moving camera still sees real geometry. The bake uses open portals. Changing the door panels leaves the diffuse light fixed.
- **Wipe** compares the model with the source. Check the roof breaks at full size and the window returns at an oblique angle. The photographs show different dates and exposures. The plaster, roof coverings and hall depths are visual interpretations.

All four isolated assets and Photo Lab use the same detail meshes and [metric material recipes](../../../../assets/materials/architecture.js). These use the [Materials catalogue](https://zborov-lab.bodikp.chatgpt.site/materials.html), the studio edge shader and the [Duklianska sky source](../../../../scenes/locations/zborov/duklianska-26-30/2026/README.md). The 2026 village shares these surface recipes and the parish exteriors. Its original 65,416 daylight charts remain assigned to the corresponding panels. New relief receives live lighting. The portals remain open for walking. Its [Cycles comparison](https://zborov-lab.bodikp.chatgpt.site/validation.html#sophia) is a separate camera.

Run `npm run bake:landmarks` with Blender 4.3.2 to regenerate all four 1280 × 1280 light maps and the register in `assets/lighting/`. The default bake uses 64 samples and four diffuse bounces. Geometry, colour, indices and atlas placement determine the signature. A mismatch falls back to live lights. Rebuild after editing lights even when geometry stays fixed. Run `node --test tests/landmark-light.test.js tests/landmarks.test.js` and inspect the registered views before releasing.

## Render matched views

Use [Modelling a landmark](../../reconstruct-landmark/SKILL.md) for the complete workflow, source selection, camera checks, materials and independent judge. For St Margaret and St Anne run the following commands at the repository root with Blender 4.3.2.

```sh
npm run render:landmark -- LM-153 M02 M02-near
WIDTH=720 SAMPLES=18 PASSES=1 npm run render:landmark
LANDMARK_OUTPUT=exports/landmarks/neutral NEUTRAL=1 npm run render:landmark -- M02
```

Supply one or more placed parish IDs, or omit IDs for all nine. Add `M02-near` explicitly to export the provisional second sightline. The [exporter](../../../../tools/render-landmark.mjs) writes the job, maps and PNGs to `exports/landmarks/study` by default. Use separate output directories to retain each run. The defaults are 960 pixels wide, 32 samples and four threads. Set `THREADS` and `BLENDER` to override. Where Blender lacks built-in denoising, `OIDN_LIBRARY` can point to the external Open Image Denoise library. `PASSES=1` also writes multilayer EXRs with colour, direct and indirect diffuse, direct glossy, depth, normals and roughness. `NEUTRAL=1` gives diffuse light without the sun.

The [Cycles study](../../../../tools/landmark-cycles.py) shares the registered camera, door state, detail meshes and material maps. It uses a simplified ground surface, fixed interior and exterior exposure settings, and no flash. Live shader effects such as rounded plaster highlights and local runoff differ from Cycles. Check the live build separately. The **Cycles lighting** checkbox uses a diffuse bake in WebGL. In the parish interior a fixed reflection probe samples the room around the chandelier. Two fixed lights at the openings add highlights. Cycles traces those reflections directly. Check the brass and thin door panes in both outputs.

## Coverage

The [catalogue](../../../../evidence/collections/zborov/cameras.md) contains 115 entries across the four landmarks. All 115 can be opened here, with 75 saved viewpoints. They include alternate crops, construction photos, postcards, artwork and views of the former Rákóczi estate.

| Site | Records | Fitted | Estimated | Unplaced | Matched points |
| --- | ---: | ---: | ---: | ---: | ---: |
| St Sophia and estate context | 69 | 21 | 26 | 22 | 303 |
| Šerédy manor | 34 | 9 | 10 | 15 | 160 |
| St Margaret | 7 | 5 | 1 | 1 | 92 |
| St Anne | 5 | 3 | 0 | 2 | 42 |
| Total | 115 | 38 | 37 | 40 | 597 |

- **Fitted** means the camera has measured correspondences between features in the photograph and points in the model. R46–R59 cover the restored hall.
- **Estimated** places the camera from the visible façades, room layout and framing. Check the bearing and lens before tracing details.
- **Unplaced** keeps the catalogue record and a starting overview. An exhibit close-up, lost building or construction detail can lack enough surviving features for a reliable location. These records have no registered pin or exported camera until someone places them.

These are reconstructed viewpoints in the village survey grid. The historical photographers’ exact positions and lens settings remain unknown. A long lens from further away can give nearly the same image as a shorter lens from closer to a wall.

There are 105 direct image links. K13, K19, K22 and K25 use embedded images on postcard pages. LM-157 is a gallery page. A39, A80, A86, A88 and A90 point to pages in *Monument revue* 1/2014. The archive PDF was unavailable during review. Use **Original source** and **Load local photo** for these ten records or if a host blocks a request. Keep the caption and borders when reusing an existing fit. A different aspect ratio clears the active points. Check crops with the same proportions manually. No third-party photograph is distributed with the viewer.

## Match a photograph

1. Choose the landmark and a view in **View register**. **Browse cameras** shows the other placed views of that landmark in the current selection, keeping interiors and exteriors separate. Pick a marker to open it. Solid markers have control points. The orange dot is the active camera and the wedge shows its horizontal field of view.
2. Compare **Side by side**, drag the divider in **Wipe**, or adjust the photo opacity in **Overlay**. Toggle **Closed doors** for a reference showing the entrances shut. The village keeps its walkable entrances open.
3. Choose **Place** and click the north-up plan to move. Select **Aim** and click a target. Drag the rendering to turn and scroll to change the lens. Height is relative to the site datum. Use shift to move the horizon without tipping vertical edges. Adjust roll for a tilted photograph.
4. Use **Points** to see orange observation circles and green projected crosses. Choose **Add point**, click an identifiable corner on the model, then click the same feature on the photo. Repeat for at least six widely spaced features. Include different depths and heights. Avoid movable chairs, tree branches and temporary scaffolding. **Undo point** removes the last pair.
5. Choose **Fit camera**. This is a local adjustment from the current estimate. Check that the station makes sense on the plan and that corners you did not use also align. If they drift, check the crop, initial pose, landmark dimensions and point selection. Use **Reset view** to discard that view's edits and browser save.

## How close is the fit?

The readout averages the straight-line distance between each measured pixel and its projection and divides by image width. For example, 1% on a 1,000-pixel-wide image is an average displacement of 10 pixels. This measures the selected points used for fitting. It cannot establish a whole-image match or survey accuracy.

| View | Features to inspect | Mean error by width |
| --- | --- | ---: |
| LM-153 | Sanctuary arch, altar tiers, table and aisle · 12 points | 0.83% |
| LM-155 | Vestibule opening, stone arch, inner doorway · 13 points | 0.91% |
| M02 | Tower only, including entrance, pointed lights and clock · 20 points | 1.14% |
| M02 near trial | Same tower points plus two probable chapel corners · 22 points | 4.44% |
| LM-158 | Street door, fanlight and lantern · 14 points | 1.20% |
| M03 | Tower corner, courses and spire · 21 points | 1.28% |
| LM-ANNE-08 | Side lunette, eaves and cap · 14 points | 1.31% |
| LM-159 | East slab and split pediment · 14 points | 1.84% |
| M01 | Church and foreground chapel together · 26 points | 2.29% |
| R38 | Tower eaves, left wall and roofline | 0.93% |
| S21 | Tower, projecting entrance and gallery | 1.24% |
| S22 | Rear windows, chimney and roof breaks | 1.47% |
| R50 | Piers, seating and sanctuary windows | 1.69% |
| R36 | Rear corner and tower above the scaffolding | 2.35% |
| S23 | Door reveal, vestibule pier and stair | 2.69% |
| R54 | Memorial surround and adjacent pier | 4.48% |
| R52 | Sanctuary elevation | 4.90% |
| R59 | Gallery looking down at stage and seating | 5.37% |

Turn on **Points** in LM-153 and LM-155. Blue squares mark features kept out of the camera fit. The mean error at those points is 1.63% for the four nave checks and 0.30% for the three vestibule checks. The largest miss is at the partly hidden nave arch. The [first five rounds](../../../../places/sk/localities/zborov/landmarks/margaret/versions/2026/reviews/parish-iterations.md) and [rounds 6–15](../../../../places/sk/localities/zborov/landmarks/margaret/versions/2026/reviews/parish-rounds-6-15.md) record the separate resemblance and realism verdicts. The camera export keeps the reserved coordinates in `checks` when the registered dimensions are unchanged.

R59 has the largest mean discrepancy, particularly at the seats and pier mouldings. In R54 the pier sits too close to the memorial in projection. In S23 check the depth of the entrance and the height of the landing against the door on the right. The model simplifies the exhibits and stair railings.

In the parish studies **Grounds** shows the neighbouring building at its survey position. It starts on for the three church exteriors. At the three chapel cameras, turn it on to include the church. In M02 try **Tower fit** and **Tower + chapel trial** with **Points** on. The first places the chapel too far left and low. The second adds the two eave corners, exposes the red annex and narrows the tower’s right face too much. Both keep the site fixed. Compare the diagonal overlap in M01 as well. At St Sophia and the manor, switch it off to hide the approximate trees and street furniture. People, scaffolding and lost structures are absent from the isolated views. Use the village link to inspect the wider setting.

## Keep and transfer edits

- Changes stay in the tab until **Save in browser**. Storage is local to the browser and origin. **Export cameras** includes the current drafts, saved placements and untouched registered cameras. Keep an exported copy before switching devices.
- **Import** accepts version 1 camera JSON. Changed placements become editable drafts. Save the ones to keep. Local photo files stay in the current tab and are excluded from exports and links.
- **Copy camera link** on a served page encodes the source ID, pose and door state. The recipient needs access to the same build. Send camera JSON separately for custom control points. The standalone file uses export and import for sharing.

## Maintain the register

For Košice see the [cathedral register](#košice). The following placement and grid conventions describe Zborov.

[landmark-register.mjs](../../../../tools/landmark-register.mjs) joins the four building tables in the [Zborov catalogue](../../../../evidence/collections/zborov/cameras.md) to [landmark-views.json](../../../../assets/scenes/landmark-views.json) by ID. Keep one row per record. Use a null pose for unplaced records. To promote an edited placement, copy its pose, aspect, width and points into the matching entry. Omit points for estimates. Keep the source date and credit in the catalogue.

- Pose order is `[x, height, z, yaw, pitch, verticalFov, shift, roll]`. Horizontal position uses the building's local survey frame. Zero yaw looks toward negative Z and positive yaw turns toward positive X. Positive pitch looks up. Angles are degrees and shift is a fraction of image height.
- Each control point is `[x, y, z, photoX, photoY]`. Image coordinates start at the top left at the registered width, with height equal to width divided by aspect. Use the full image bounds.
- Exported `grid` gives EPSG 8353 easting, northing, relative height and clockwise bearing from grid north. The [world transform](../../../../places/sk/localities/zborov/survey.md) uses `u = E + 255840` and `v = −1167770 − N`. The `camera` field contains a `zborov/1` shot for the [shared renderer](../../../../packages/renderer/shot.js).
- The [camera mathematics](../../../../apps/asset-lab/landmark-camera.js) and [WebGL view](../../../../apps/asset-lab/landmark-view.js) are tested against one another. Run `node --test tests/landmarks.test.js` after editing the register. Use `npm run check:world` after changing architecture.
