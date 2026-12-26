# Zborov

[Explore Zborov](https://zborov.bodikp.chatgpt.site/) · [1955 village](https://zborov.bodikp.chatgpt.site/#1955/village-3) · [Asset Lab](https://zborov-lab.bodikp.chatgpt.site/)

**Building a world?** [Start here](docs/world-building.md) · [Slovakia and the repository layout](places/sk/README.md) · [Current visits and open work](docs/worlds.md) · [Shared materials](docs/materials.md) · [Building templates](docs/templates/modelling.md) · [Landmarks](docs/landmarks/modelling.md) · [People and animals](docs/life.md)

[G13 and G36 · Duklianska 2026](https://zborov-lab.bodikp.chatgpt.site/production.html#duklianska) · [Five-house pilot](https://zborov-lab.bodikp.chatgpt.site/production.html?pilot#duklianska) · [Rendering and testing](docs/duklianska-2026.md)

[G8 · Duklianska 26–30](https://zborov-lab.bodikp.chatgpt.site/g8.html) · [Clusters and Cycles / Klastre a Cycles](docs/g8.md)

[G7 · Street atlas / Atlas ulíc](https://zborov-lab.bodikp.chatgpt.site/g7.html) · [Coverage and reproduction / Pokrytie a reprodukcia](docs/g7.md) · [Photo sources / Fotografie](docs/g7-photos.md)

[Zborov evidence](evidence/README.md) · [Košice Old Town](kosice/evidence/README.md) · [Build both sites and review the module boundaries](docs/architecture.md)

[Open the public Asset Lab](https://zborov-lab.bodikp.chatgpt.site/) to inspect procedural 3D assets, compare them with photographs and explore outdoor scenes. Use the workspace tabs to find the following studies.

| Tab | What to open |
| --- | --- |
| Places | [Shared studies and town evidence](https://zborov-lab.bodikp.chatgpt.site/places.html) for Zborov and Košice. |
| Photos | [Zborov](https://zborov-lab.bodikp.chatgpt.site/photos.html), [Bardejov district](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov) or [Košice](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=kosice). Search the selected inventory by ID, period or subject. |
| Assets | [Landmarks](https://zborov-lab.bodikp.chatgpt.site/#landmarks/sophia/orbit), houses, objects, vegetation, ground and materials. Search by English or Slovak name. Use the filters for camera registrations, photo references and baked lighting. |
| Scenes | [Košice · Cathedral square](https://zborov-lab.bodikp.chatgpt.site/square.html#square) with [street and landmark evidence](kosice/square.md). [Village locations](https://zborov-lab.bodikp.chatgpt.site/world/?scene#sophia), castle, streets, construction bays, farmsteads, landscapes and integration tests. Search for Street Atlas (G7), Duklianska 26–30 (G8) or SNP walk. |
| Map | [North-up plan](https://zborov-lab.bodikp.chatgpt.site/world/), 3D and [Review](https://zborov-lab.bodikp.chatgpt.site/world/#review/sophia/R38). Search by location, survey feature ID, street address or registered camera. The plan and review work without WebGL 2. |
| Benchmarks | [Choose a test](https://zborov-lab.bodikp.chatgpt.site/#benchmarks). Device baseline, orchard detail and canopy walk have dedicated plans. The current-view test uses Live stats. The street entries lead to their original tools. |

Search from Assets or Scenes across the whole Lab. Try `R37`, `S22`, `Šarišská 29`, `SV-023`, `H1A` or `oak bark`. A selected filter narrows search to the current category. Press Enter to open the top match. The street studies distinguish local models from surveyed locations and fictional walks.

The study bar below the tabs offers **3D**, **Photo Lab**, **Rendering**, **Evidence** and **Related tests** wherever available. Rendering carries the free camera and vertical field of view between Geometry and Production for the same scene and period. Production retains its daylight and quality settings on the return trip. A fixed comparison has a separate camera. Select **Resume** to return to the free view. Use **Related tests** to inspect a comparison or choose a measurement before running it.

Open St Sophia, Šerédy manor, St Margaret or St Anne in Assets, Scenes or Map and choose **Photo Lab**. The inspected model is isolated in Assets and surrounded by the village in Scenes. The links share one camera register. **Back** returns to the previous selection, filters and viewpoint. A camera on the plan shows the registered station. The dashed line connects it to the subject. The on-screen register includes photographs that still need placement.

Use [Zborov production](https://zborov-lab.bodikp.chatgpt.site/production.html#sophia) to walk or fly with the visitor engine. **Geometry** opens the survey model. Both the Lab and visitor build remember **Drag scene** or **Turn view** on their own origin. Orbit remains separate. **Benchmarks** includes the opt-in 60-second castle route and [fixed-camera Cycles comparisons](https://zborov-lab.bodikp.chatgpt.site/validation.html#fricka). See [render validation and release inputs](research/rendering/validation.md) for coverage, the reviewed daylight register and instructions for rebuilding packed Blender scenes.

## Village and castle · Obec a hrad

[Landmark evidence and decisions by period](docs/landmarks/README.md) · [2026 landmark image index and modelling notes](docs/landmarks-2026.md) · [Photo Lab guide and camera register](docs/photo-lab.md)

The [Zborov world](packages/world) and [Asset Lab](apps/asset-lab) share the [renderer](packages/renderer). Run `npm ci`, `npm run build` and `npm run serve`. Open **Map** for the 2026 plan. In **Scenes**, choose the 1955 village reconstruction or Makovica Castle in 1680 or 2026. The 1910 and 1950 farmsteads are illustrative compositions. **Open Zborov** goes to the separate visitor site.

[Rendering guide, verification and next steps](docs/rendering.md) · [Geometry and terrain sources](packages/world/SOURCES.md)

**Review** shows edge agreement between surveyed 2026 features and the 2025 aerial imagery. The legend is calculated from the audit. An edge score applies only to a footprint or road section. It cannot establish building use, historical appearance or accuracy of a camera fit. Select a feature to see its source ID and available links. The same road way can appear as several sections. Suffixes such as `-2` distinguish these in the Lab.

Legacy `/world/#sophia`, `/world/#castle-1680` and numeric presets still open 3D when supported. New links can also record the view and selection, for example `/world/#plan/building-51103392` or `/world/#review/sophia/R38`. Keep the URL fragments on shared copies.

Model obce obsahuje 1 718 budov, 244 úsekov ciest a 13 mostov či lávok. Na leteckých snímkach z roku 2025 zostáva neistá poloha 383 objektov. Na mape ich zvýrazní tlačidlo **Review**.

## Domestic studies · Domy a predmety

[Six houses](https://zborov-lab.bodikp.chatgpt.site/#houses/H4/exterior) · [Stebník walk](https://zborov-lab.bodikp.chatgpt.site/#houses/H6/walk) · [Frička in Cycles](https://zborov-lab.bodikp.chatgpt.site/#houses/H1/cycles-room) · [Three table forms](https://zborov-lab.bodikp.chatgpt.site/#objects/01/variants) · [G1–G4 and rendering instructions / G1–G4 a vizualizácie](docs/household.md)

Six editable houses and twenty objects share the same catalogue, cameras and geometry with the offline Blender renderer. Open **Evidence** for the records and unresolved details. All 18 house presets have Cycles daylight in the moving Three.js view. Tap **Cycles · Baked light** to compare with live lighting. **Cycles** opens the fixed views, including furnished rooms.

Šesť domov a dvadsať predmetov majú meniteľné rozmery. V nastaveniach prepnite na **SK**. Karta **Pramene** obsahuje odkazy a otvorené otázky. Všetkých 18 variantov domov používa pri otáčaní aj prechádzke osvetlenie z Cycles. Ťuknutím na označenie svetla ho môžete vypnúť. Tlačidlo **Cycles** otvorí samostatné zábery aj so zariadenými izbami.

[Compare 12 rooms with museum photographs](https://zborov-lab.bodikp.chatgpt.site/rooms.html) · [Porovnať 12 izieb s fotografiami zo skanzenu](https://zborov-lab.bodikp.chatgpt.site/rooms.html?sk) · [World integration proposal / Návrh začlenenia do obce](docs/world-integration.md)

## Lab materials · Povrchy

Open `/materials.html` in the Lab build to browse 59 procedural surfaces side by side with photographs. Choose **Compare in 3D**, then close the photo and select **Inspect built detail** on any new surface. Eight bays show the construction from roof to ground. In **Scenes**, open **Gazdovstvo** and switch between 1910 and 1950 at a fixed viewpoint. Both farmsteads are experimental exterior studies.

[Review and evidence](research/materials/study.md) · [Photo credits](research/materials/README.md) · [Kontrola a pramene](research/sk/materials/study.md) · [Autori fotografií](research/sk/materials/README.md)

## Research

[Prehľad prameňov v slovenčine](research/sk/README.md) obsahuje dobové fotografie, pôdorysy, mapy, videá a technické podklady. Začnite [bývaním okolo roku 1955](research/sk/interiors/README.md) alebo [hradom Makovica](research/sk/castle/README.md).

[Browse the source index in English](research/README.md) for historical images, house plans, maps, videos and technical references. Start with [homes around 1955](research/interiors/README.md) or [Makovica Castle](research/castle/README.md).

## Run the lab

The [shared build](docs/architecture.md) uses Node 24, npm and Python 3. WebGL 2 is recommended.

```sh
npm ci
npm run build
npm run serve
```

For an end-to-end check after the build, run `npm run check:visit` with Python Playwright and Chromium installed. This compares two short motions in the Lab and a temporary visitor build. See [route checks and limitations](docs/worlds.md#run-the-checks). For publication use the [full Lab checks](docs/world-building.md#shared-releases).

Open [the lab](http://127.0.0.1:4173/), [a cherry](http://127.0.0.1:4173/#cherry-medium-b/tree), [an oak leaf comparison](http://127.0.0.1:4173/#oak-medium/leaf/compare) or [the orchard](http://127.0.0.1:4173/#scenes/orchard/orbit). The static build includes Three.js, fonts, license files, the generated texture atlas and links to photographic references. External images require internet access.

- **[Photo Lab](http://127.0.0.1:4173/landmarks.html#R38)** compares St Sophia, Šerédy manor, [St Margaret](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M02) and [St Anne](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-158) with photographs. Pick a camera on the plan, drag the wipe across the image or fit another angle using matching corners. These photographs load from the credited sites or a local file. Run `npm run build:photo-lab` for a standalone viewer and camera data.
- **Assets** filters by Slovak, English, scientific or internal name. Search works without diacritics. Each tree has three sizes and three independently seeded growth forms. Rotate by dragging, zoom with the wheel or pinch, and pan with a right-drag or two fingers. Tap a leaf to inspect that instance. Use the bark, branch and foliage views to compare against photographs.
- **Export GLB** saves the full source specimen, including the per-instance foliage transforms and colors even when the viewer simplifies it. Grass exports are static snapshots. Reference photos, wind shaders, light rigs and the macro lens stay in the browser.
- **Scenes** opens the scale studies. Select Orbit, Walk or Fly. Drag to look in Walk and Fly, use WASD or the arrow keys to move, Shift for speed and Q / E for altitude. Touch controls provide a movement pad and flight buttons. Walking follows the terrain without object collision detection.
- **Fullscreen** uses the top-right control or F. Press F, Esc or the on-screen exit button to leave. Browsers that deny native fullscreen can still expand the viewer within the tab.
- **Performance** reports recent frame rate and p95 frame interval, submitted triangles and draw calls, estimated buffer and map memory, selection-to-first-frame time and tree detail distribution. Use the repeatable ten-second orbit to compare settings on the same device at the same resolution. Estimates exclude render targets, shaders and driver allocations. The load timer excludes downloading the app shell and GPU synchronization.

## Compare devices

[Open the benchmark](https://zborov-lab.bodikp.chatgpt.site/#benchmark) or choose **Benchmarks → Device baseline** in the Lab header. Tap **Run benchmark** to start. Leave the tab visible and keep the device in one orientation. The test usually takes 35–60 seconds. A hidden tab, a resize or Stop ends the run and preserves any complete passes.

The first six passes use 1280 × 720 on WebGL 2. They cover the medium oak, a cherry leaf, a meadow in wind, an orchard, a forest and the 50,000-tree valley. The last pass repeats the valley motion in the full viewer with the current aspect ratio and normal pixel budget. The CPU preview uses 640 × 360 for its first six passes and is labeled separately. It cannot be compared directly with WebGL 2.

Each pass warms up for at least 850 ms and measures at least 3.6 s of frame intervals. The report includes the app revision when built with a Git SHA, browser and device class, idle animation callback rate, canvas resolution, FPS, frame counts and percentiles, update and rendering submission time, slow frames, peak work and memory estimates. Submission time measures CPU work including any driver stalls. It does not measure GPU execution directly. The device-size pass reuses the loaded valley. Browser scheduling, display refresh limits, power saving and thermal throttling can affect results.

Benchmark 2 keeps the same camera routes, timing, resolutions and detail thresholds as benchmark 1. The table now shows the longest frame too. An isolated hitch can be invisible at p95 or p99. In the report, check the CPU update and submission times for that frame. For scene transitions, compare the promoted form, number of frames with a mesh, and frames waiting. A fast pass with zero mesh frames may have ended before tree preparation completed. Build time on a worker can overlap rendering. Install time and the longest texture upload call are CPU timings.

The overlay refreshes about four times per second. FPS covers the latest half second. Max is the longest interval in the current pass. Draw calls, triangles, tree representations and blades come from the latest frame. The switch counts accumulate for the pass.

[Compare LOD in the orchard](https://zborov-lab.bodikp.chatgpt.site/#lod) to isolate visible changes with the same movement and wind off. A is automatic. B holds tree detail fixed. C locks the choice of front or side image. D freezes the grass layout. These are diagnostic controls. See the [vegetation experiments](docs/vegetation-lod.md) for measurements, limitations and next steps.

Use **Copy results**, or expand **View report** to select the text manually. The app never uploads benchmark results. Note the exact device model, browser and power mode when comparing runs. For consistent comparisons, keep orientation and power settings the same.

## Vegetation catalog

108 modeled trees = 12 species × small, medium and large × natural, upright and irregular. The original specimen URLs select the natural form. The table reports measured natural-form heights in metres and individual leaf or needle counts for the large tree.

| Slovak | English | Scientific | S | M | L | L foliage |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Dub letný | Pedunculate oak | *Quercus robur* | 3.13 | 6.51 | 10.99 | 76,064 |
| Breza previsnutá | Silver birch | *Betula pendula* | 3.22 | 7.40 | 12.77 | 64,934 |
| Smrek obyčajný | Norway spruce | *Picea abies* | 2.46 | 5.46 | 9.55 | 2,251,128 |
| Buk lesný | European beech | *Fagus sylvatica* | 3.19 | 7.00 | 12.64 | 86,574 |
| Jedľa biela | Silver fir | *Abies alba* | 2.57 | 6.08 | 10.96 | 1,925,616 |
| Lipa malolistá | Small-leaved lime | *Tilia cordata* | 2.86 | 6.19 | 10.84 | 74,627 |
| Hrab obyčajný | European hornbeam | *Carpinus betulus* | 2.55 | 6.47 | 9.79 | 61,169 |
| Jelša lepkavá | Black alder | *Alnus glutinosa* | 3.23 | 7.14 | 12.45 | 66,776 |
| Vŕba krehká | Crack willow | *Salix × fragilis* | 2.80 | 6.10 | 10.31 | 70,437 |
| Jabloň domáca | Domestic apple | *Malus domestica* | 2.06 | 3.57 | 5.76 | 35,622 |
| Čerešňa vtáčia | Sweet cherry | *Prunus avium* | 2.65 | 5.25 | 8.71 | 47,166 |
| Hruška obyčajná | European pear | *Pyrus communis* | 2.47 | 5.04 | 8.55 | 47,708 |

[Zborov's development programme, p. 11](https://www.zborov.sk/dokumenty/uradna-tabula/PRO_Zborov_MA_V1.pdf#page=11) reports beech as the most prevalent broadleaf and also lists birch, oak and spruce. [Lesník, April 2021, p. 25](https://www.lesy.sk/files/lesy/media/casopis-lesnik/casopisy-pdf/2021/lesnik-2021-04-web.pdf#page=25) records 32 pedunculate oaks planted during restoration of the castle avenue. Silver birch and Norway spruce are regional species choices. The municipal text gives the general names only. The first three species were selected for visual contrast. The broader catalog adds woodland, riparian, avenue and cultivated fruit trees as plausible subjects for scenes. Local abundance varies.

### Photo study

| Species | Observations and adjustments | Further examples |
| --- | --- | --- |
| Oak | Lowered and lengthened the lowest scaffold limbs. The crown spreads outwards in overlapping clusters. Rounded the lobe contours and aligned secondary veins with them. | [Young form](https://catalog.boomkwekerij-debruyn.com/en/plantenboek/quercus-robur/) · [Crown](https://www.rootsplants.co.uk/products/english-oak-tree-quercus-robur) · [Leaf](https://wovenwood.co.uk/products/5ft-english-oak-tree-quercus-robur-9l-pot-2-years-old) |
| Birch | Opened gaps around the pale trunk and lengthened the fine hanging sprays. Dark horizontal marks break up the bark. Leaves have a longer stalk and a double-toothed margin. | [Young form](https://www.vdberk.sk/stromy/betula-pendula/) · [Crown](https://www.sadko-plant.ru/catalog/index.html/nid/6880) · [Leaf](https://www.flora-cs.com/foto/cz/143528/) |
| Spruce | Spaced the major whorls farther apart, lowered their side shoots and turned up the tips. Increased needle density within each spray and added a terminal bud. | [Young form](https://dvorik.ua/ru/product/el-obyknovennaya-picea-abies-25-30-p9) · [Crown](https://www.baumprojekt.de/artikel/baum-des-jahres-2017.html) · [Needles](https://treesplanet.blogspot.com/2016/05/picea-abies-norway-spruce.html) |

The [36 reference images and their credits](apps/asset-lab/photos/CREDITS.md) cover crown, bark and foliage. They illustrate botanical features across different ages, seasons and locations. The meshes and materials are procedurally generated. Leaves and needle sprays repeat within each crown and can intersect neighboring geometry.

[Grass and ground recipes](assets/ground/catalog.js) combine meadow bluegrass, red fescue, cocksfoot, tall oatgrass, Timothy and reed canary grass into a mown lawn, village yard, overgrown garden, wildflower meadow, roadside verge, stream bank and forest floor. Density, cut height and moisture affect patches. Ground cover includes small flowers, litter or moss depending on the habitat.

## Scale studies

Start with the [kitchen garden](https://zborov-lab.bodikp.chatgpt.site/#scenes/garden/walk) or [walk through the orchard](https://zborov-lab.bodikp.chatgpt.site/#scenes/orchard/walk). These two scenes use individual 3D leaves on WebGL 2. The garden follows a worn path past vegetable beds. The larger plot follows a sloping cart track through irregular groups of apple, pear and cherry trees. Vegetation responds to mowing, shade, damp hollows and foot traffic.

Use **Environment → Tree rendering** to switch between Classic, Cluster and Reference. Cluster and Reference share their geometry buffers, so you can toggle between them without moving the camera. The [three-pass walk](https://zborov-lab.bodikp.chatgpt.site/#canopy) compares them on the same route with a copyable report. Full detail can be very slow. See [how the experiment works](docs/vegetation-lod.md).

These layouts are synthetic tests. The landmarks and houses are schematic scale cues. Their dimensions, positions and tree populations are not historical or geographic survey results.

| Scene | Footprint | Trees at 100% |
| --- | --- | ---: |
| [Village garden](https://zborov-lab.bodikp.chatgpt.site/#scenes/garden/orbit) | 20 × 20 m | 5 |
| [Mixed grove](https://zborov-lab.bodikp.chatgpt.site/#scenes/grove/orbit) | 48 × 48 m | 30 |
| [Orchard](https://zborov-lab.bodikp.chatgpt.site/#scenes/orchard/orbit) | 80 × 80 m | 50 |
| [Village street](https://zborov-lab.bodikp.chatgpt.site/#scenes/street/walk) | 250 × 60 m | 100 |
| [Kamenec](https://zborov-lab.bodikp.chatgpt.site/#scenes/river/orbit) | 400 × 150 m | 500 |
| [Castle forest](https://zborov-lab.bodikp.chatgpt.site/#scenes/forest/orbit) | 500 × 500 m | 5,000 |
| [Zborov valley](https://zborov-lab.bodikp.chatgpt.site/#scenes/valley/orbit) | 2 × 2 km | 50,000 |

The other five scenes, Classic and the original benchmarks use the atlas renderer. The build projects 36 medium growth forms into a shared texture atlas. Far trees use a front, side or top cutout scaled for age. Closer trees use four depth slices, up to 128 trees. A 32 m grid culls groups before testing individual crowns. The nearest tree can promote to real branch geometry after a short dwell. Proximity to individual blades or shoots switches those instances from cutouts to 3D geometry. Crossing these thresholds can cause visible transitions. Outside the two new plots, grass streams around the camera in 2 m tiles with three detail ranges. Adjust density, sky conditions, sun and wind from Environment.

When a crown approaches the detail threshold, the lab starts one module worker per active landscape. It generates the nearest likely specimen and surface maps using the same generators as the asset inspector. The worker transfers typed arrays with the original bounds. The viewer stages at most one tree in addition to the active specimen and uploads one material map per frame. Until it is ready the crown stays in the existing scene batch. The viewer drops stale jobs and releases prepared resources when leaving a landscape. On browsers that block workers or worker canvases, the lab waits for a stationary camera before generating a requested tree on the main thread.

The inspector hides the old canvas during selection and reveals the new asset on its first rendered frame. Changing trees cancels an unfinished worker. Changing size or form within the species reuses the texture buffers and generates fresh geometry. If the worker is unavailable, the inspector builds the tree locally on the main thread.

WebGL **Full detail** forces the original specimen, which can reach roughly 21 million triangles. **Full nearest** limits this override to one tree in a scene. The CPU preview uses a software depth buffer if WebGL 2 is unavailable. It keeps the interactive camera, simplified foliage, photo comparisons and exports, with reduced lighting, initially still wind and a smaller landscape resolution. It is unsuitable for measuring GPU performance.

## Reusing assets

```js
import { buildTree, disposeTree } from './assets/vegetation/growth.js';
import { createMaterials } from './assets/vegetation/materials.js';
import { buildPatch } from './assets/ground/index.js';

const materials = createMaterials('cherry');
const tree = buildTree('cherry', 'medium', materials, 1);
const meadow = buildPatch('meadow', { density: 0.8 });
scene.add(tree.root, meadow.root);
// In the frame loop
meadow.update(seconds, 0.3);
// When the assets are removed
meadow.dispose();
disposeTree(tree);
for (const m of Object.values(materials)) {
  m.map?.dispose();
  m.dispose();
}
```

Coordinates are Y-up in metres. Roots start at the origin. Tree generators, ground recipes and seeded placements live in separate modules under [assets](assets/). The lab owns rendering, input, comparison, telemetry and export. Add discoverable entries in the [Lab catalogue](apps/asset-lab/catalogue.js). Keep reusable construction in the [owning family](docs/world-building.md#pick-the-owner) and handle viewing and cleanup in the relevant viewer. [Landscapes](assets/scenes/landscapes.js) is one example of a scene recipe.

```sh
npm test
npm run assets
```

The tests cover catalog IDs, determinism, triangle winding, numeric validity, foliage selection, terrain placement, ground streaming, scene budgets and photo coverage. The second command generates 108 GLBs under `exports/` (about 1.4 GB), checks foliage instance counts and runs the Khronos glTF validator. Generated files are excluded from Git. Use a glTF 2.0 loader with [EXT_mesh_gpu_instancing](https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Vendor/EXT_mesh_gpu_instancing) and per-instance color support.

## Deploying the Asset Lab through ChatGPT

Follow [Shared releases](docs/world-building.md#shared-releases) for the complete Lab build, media checks, publication and live revision check. See [build outputs and ownership](docs/architecture.md) for the two Sites.

## Village life · Život v obci

Open **Scenes → Café terrace** ([2026](https://zborov-lab.bodikp.chatgpt.site/life.html#2026)) or **Harvest yard** ([1950](https://zborov-lab.bodikp.chatgpt.site/life.html#1950)). The default view is animated 3D. Choose [Farmer](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/farmer), [Hen](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/hen) or [Café guest](https://zborov-lab.bodikp.chatgpt.site/life.html#2026/guest) on the same page. Each has fixed cameras, isolation, a playhead, quarter speed and frame stepping. Pause to share the camera preset and frame. **Review** shows [independent findings](docs/life.md), jumps to contact, saves a clean frame or compares a local image. The scene menu retains the host close-ups. Concept shows an independent AI-generated illustration.

The people, clothes, locations and activities are interpretive. The farmer uses CMU 80_34 hand, shoulder and hip motion with a constrained rake. The guests and walkers use Rocketbox clips. The two Rocketbox chicken rigs use a hand-animated peck. The horse and cart are static. The visitor site has no new placements. [Sources and licenses](assets/life/credits.txt).

### Rebuild the people and hens

For releases, use the previous Lab's `dist/world` as `ZBOROV_G7_CACHE` or prepare `exports/life/people` locally. Keep the source packs and exported media outside Git. Use [Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox/tree/0943055db6ec570bcef9f2c8b41c9e5467c808f9) and [CMU BVH](https://github.com/una-dinosauria/cmu-mocap/tree/09a07f54f3bbb58797325f009282d0b2048a2871) at the linked revisions. The Blender job lists name the required adult folders and animations and the brown and white chicken folders under Assets/Animals. Point ROCKET and CMU at the respective checkouts. Run with Blender 4.3, Node 24 and ImageMagick.

```sh
blender -b --python-exit-code 1 -P tools/life-people.py -- "$ROCKET" "$PWD/exports/life/people"
blender -b --python-exit-code 1 -P tools/life-hens.py -- "$ROCKET" "$PWD/exports/life/people"
node tools/life-motion.mjs "$CMU/data/080/80_34.bvh"
curl -fLsS 'https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/ludwikowice_farmland.jpg' -o exports/life/fields.jpg
convert exports/life/fields.jpg -resize 4096x2048 -strip -quality 85 exports/life/people/fields.webp
node tests/village-life.test.js
```

Use `loadPeople(old)` then `person(parent,id,assets[id])` from `assets/life/people.js`. Each instance owns its rig. Call `update(seconds)` and move walkers along a route at about 1.1 m/s. Use a fresh load or a skeleton clone for additional instances. The hen helper in `assets/life/hens.js` clones the skeleton of each bird. Run `npm run check:life` on the built Lab for the complete media, stale review and geometry checks.

Ground maps use Poly Haven's [Rocky Terrain 02](https://polyhaven.com/a/rocky_terrain_02) and [Cobblestone Floor 01](https://polyhaven.com/a/cobblestone_floor_01) under [CC0](https://polyhaven.com/license). For offline use, put the 1K diffuse JPEGs in `exports/life/soil.jpg` and `exports/life/paving.jpg` before building. The packer checks hashes, also accepts a previous Lab cache and falls back to Poly Haven URLs when inputs are absent.
