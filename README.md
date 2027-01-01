# Zborov

**2026 review sheets** · [Zborov](places/sk/localities/zborov/worlds/2026/review.md) · [Dlhá Lúka](places/sk/localities/dlha-luka/worlds/2026/review.md) · [Regenerate and verify](docs/world-reviews.md)

[Explore Zborov](https://zborov.bodikp.chatgpt.site/) · [1955 village](https://zborov.bodikp.chatgpt.site/#1955/village-3) · [Asset Lab](https://zborov-lab.bodikp.chatgpt.site/)

**[World building](.agents/skills/world-building/SKILL.md)** · [Discovery](.agents/skills/world-building/discovery.md) · [Target](.agents/skills/world-building/layout.md#world-target) · [Assembly](.agents/skills/world-building/assembly.md) · [Review](.agents/skills/world-building/review.md)

[Assets and landmarks](.agents/skills/world-building/assets.md) · [Rendering](.agents/skills/world-building/rendering.md) · [Add a town](.agents/skills/world-building/discovery.md#add-a-town) · [Add an era](.agents/skills/world-building/discovery.md#add-an-era)

[Site layout](.agents/skills/world-building/layout.md#asset-lab) · [Files and scope](.agents/skills/world-building/layout.md) · [Record schemas](.agents/skills/world-building/schemas/) · [Slovakia](places/sk/README.md) · [Current visits](places/sk/visits.md) · [Build and publish](.agents/skills/world-building/publishing.md)

[Evidence collections](evidence/README.md) · [Places](places/sk/README.md) · [Shared assets](assets/README.md) · [Asset reviews](asset-reviews.md) ([Lab](https://zborov-lab.bodikp.chatgpt.site/reviews.html)) · [Vehicle realism retrospective](docs/retrospectives/vehicle-retrospective.md) · [Vehicle realism v2](docs/experiments/vehicle-realism-v2/README.md) · [Duklianska realism](docs/experiments/duklianska-realism/README.md) · [Lab scenes](scenes/README.md) · [Visitor worlds](places/sk/visits.md)

[Zborov evidence](places/sk/localities/zborov/research/periods.md) · [Košice Old Town](places/sk/localities/kosice/evidence/kosice/README.md) · [Visitor integration and module boundaries](.agents/skills/world-building/assembly.md#visitor-integration)

[Open the public Asset Lab](https://zborov-lab.bodikp.chatgpt.site/) to inspect procedural 3D assets, compare them with photographs and explore outdoor scenes. Use the workspace tabs to find the following studies.

| Tab | What to open |
| --- | --- |
| Places | [Shared studies and town evidence](https://zborov-lab.bodikp.chatgpt.site/places.html) for Zborov and Košice. |
| Photos | [Zborov](https://zborov-lab.bodikp.chatgpt.site/photos.html), [Bardejov district](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov) or [Košice](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=kosice). Search the selected inventory by ID, period or subject. |
| Assets | [Landmarks](https://zborov-lab.bodikp.chatgpt.site/#landmarks/sophia/orbit), houses, objects, vegetation, ground and materials. Search by English or Slovak name. Use the filters for camera registrations, photo references and baked lighting. |
| Scenes | [Košice · Cathedral square](https://zborov-lab.bodikp.chatgpt.site/square.html#square) with [street and landmark evidence](places/sk/localities/kosice/worlds/2026/parts/cathedral-square/README.md). [Village locations](https://zborov-lab.bodikp.chatgpt.site/world/?scene#sophia), castle, streets, construction bays, farmsteads, landscapes and integration tests. Filter by scope and era. [Zborov street studies](places/sk/localities/zborov/README.md) cover the street atlas, the whole of Duklianska and a five-house comparison. Fictional walks are separate. |
| Map | [North-up plan](https://zborov-lab.bodikp.chatgpt.site/world/), 3D and [Review](https://zborov-lab.bodikp.chatgpt.site/world/#review/sophia/R38). Search by location, survey feature ID, street address or registered camera. The plan and review work without WebGL 2. |
| Benchmarks | [Choose a test](https://zborov-lab.bodikp.chatgpt.site/#benchmarks). Device baseline, orchard detail and canopy walk have dedicated plans. The current-view test uses Live stats. The street entries lead to their original tools. |

In the [asset catalogue](https://zborov-lab.bodikp.chatgpt.site/reviews.html), open a row to trace a model to its references and placements. Try the [single garage](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=building.modern.garage.single), change its roof, or inspect [a Zborov footprint](https://zborov-lab.bodikp.chatgpt.site/reviews.html?q=50952066). The [authoring guide](.agents/skills/world-building/layout.md#look-up-a-model) covers IDs, presets, child objects and lookup from the command line.

Search from Assets or Scenes across the whole Lab. Try `R37`, `S22`, `Šarišská 29`, `SV-023`, `H1A` or `oak bark`. A selected filter narrows search to the current category. Press Enter to open the top match. The street studies distinguish local models from surveyed locations and fictional walks.

The study bar below the tabs offers **3D**, **Photo Lab**, **Rendering**, **Evidence** and **Related tests** wherever available. Rendering carries the free camera and vertical field of view between Geometry and Production for the same scene and period. Production retains its daylight and quality settings on the return trip. A fixed comparison has a separate camera. Select **Resume** to return to the free view. Use **Related tests** to inspect a comparison or choose a measurement before running it.

Open St Sophia, Šerédy manor, St Margaret or St Anne in Assets, Scenes or Map and choose **Photo Lab**. The inspected model is isolated in Assets and surrounded by the village in Scenes. The links share one camera register. **Back** returns to the previous selection, filters and viewpoint. A camera on the plan shows the registered station. The dashed line connects it to the subject. The on-screen register includes photographs that still need placement.

Use the [visitor site](https://zborov.bodikp.chatgpt.site/) to walk or fly through a world. The [placement study](https://zborov-lab.bodikp.chatgpt.site/inspection.html#sophia) provides camera, geometry and finish comparisons. [Lab scenes](scenes/README.md) are independent experiments.

## Village and castle · Obec a hrad

[Landmark evidence and decisions by period](places/sk/landmarks.md) · [2026 landmark image index and modelling notes](places/sk/localities/zborov/evidence/zborov/cameras.md) · [Photo Lab guide and camera register](.agents/skills/world-building/discovery.md#photo-lab)

The [Asset Lab](apps/asset-lab) and [visitor](apps/visitor) share the [renderer](packages/renderer) across Zborov, Košice, Prešov and Dlhá Lúka. [Shared views and daylight checks](research/rendering/g41.md) · [Local build](.agents/skills/world-building/publishing.md#run-the-lab) · [Device comparisons](.agents/skills/world-building/publishing.md#benchmarks). Open **Map** for the 2026 plan. In **Scenes**, choose the 1955 village reconstruction or Makovica Castle in 1680 or 2026. The 1910 and 1950 farmsteads are illustrative compositions. **Open Zborov** goes to the separate visitor site.

[Rendering and performance](.agents/skills/world-building/publishing.md#rendering-and-performance) · [Geometry and terrain sources](places/sk/localities/zborov/survey.md)

**Review** shows edge agreement between surveyed 2026 features and the 2025 aerial imagery. The legend is calculated from the audit. An edge score applies only to a footprint or road section. It cannot establish building use, historical appearance or accuracy of a camera fit. Select a feature to see its source ID and available links. The same road way can appear as several sections. Suffixes such as `-2` distinguish these in the Lab.

Legacy `/world/#sophia`, `/world/#castle-1680` and numeric presets still open 3D when supported. New links can also record the view and selection, for example `/world/#plan/building-51103392` or `/world/#review/sophia/R38`. Keep the URL fragments on shared copies.

Model obce obsahuje 1 718 budov, 244 úsekov ciest a 13 mostov či lávok. Na leteckých snímkach z roku 2025 zostáva neistá poloha 383 objektov. Na mape ich zvýrazní tlačidlo **Review**.

## Domestic studies · Domy a predmety

[Six houses](https://zborov-lab.bodikp.chatgpt.site/#houses/H4/exterior) · [Stebník walk](https://zborov-lab.bodikp.chatgpt.site/#houses/H6/walk) · [Frička in Cycles](https://zborov-lab.bodikp.chatgpt.site/#houses/H1/cycles-room) · [Three table forms](https://zborov-lab.bodikp.chatgpt.site/#objects/01/variants) · [Household study / Štúdia domácností](assets/objects/household/evidence.md)

Six editable houses and twenty objects share the same catalogue, cameras and geometry with the offline Blender renderer. Open **Evidence** for the records and unresolved details. All 18 house presets have Cycles daylight in the moving Three.js view. Tap **Cycles · Baked light** to compare with live lighting. **Cycles** opens the fixed views, including furnished rooms.

Šesť domov a dvadsať predmetov majú meniteľné rozmery. V nastaveniach prepnite na **SK**. Karta **Pramene** obsahuje odkazy a otvorené otázky. Všetkých 18 variantov domov používa pri otáčaní aj prechádzke osvetlenie z Cycles. Ťuknutím na označenie svetla ho môžete vypnúť. Tlačidlo **Cycles** otvorí samostatné zábery aj so zariadenými izbami.

[Compare 12 rooms with museum photographs](https://zborov-lab.bodikp.chatgpt.site/rooms.html) · [Porovnať 12 izieb s fotografiami zo skanzenu](https://zborov-lab.bodikp.chatgpt.site/rooms.html?sk) · [World integration proposal / Návrh začlenenia do obce](https://github.com/bodikp/zborov/blob/74e151dc2a5952c25253ab8ff8c67ee4ebb03f78/.agents/skills/assembly/references/entrance.md)

## Finding a reconstruction

Start at the [place index](places/sk/README.md). A locality owns evidence, research, landmarks and one world folder per era. For example, [Zborov 2026](places/sk/localities/zborov/worlds/2026/target.md) keeps its target, evidence selection, generated property plans, routes, placements and review together. Shared models stay in [assets](assets/README.md). The [visitor list](apps/visitor/places.json) selects which worlds are available on the main site. Each site can be built and released independently.

## Lab materials · Povrchy

Open `/materials.html` in the Lab build to browse 59 procedural surfaces side by side with photographs. Choose **Compare in 3D**, then close the photo and select **Inspect built detail** on any new surface. Eight bays show the construction from roof to ground. In **Scenes**, open **Gazdovstvo** and switch between 1910 and 1950 at a fixed viewpoint. Both farmsteads are experimental exterior studies.

[Review and evidence](research/materials/study.md) · [Photo credits](research/materials/README.md) · [Kontrola a pramene](research/sk/materials/study.md) · [Autori fotografií](research/sk/materials/README.md)

## Research

[Prehľad prameňov v slovenčine](research/sk/README.md) obsahuje dobové fotografie, pôdorysy, mapy, videá a technické podklady. Začnite [bývaním okolo roku 1955](research/sk/interiors/README.md) alebo [hradom Makovica](research/sk/castle/README.md).

[Browse the source index in English](research/README.md) for historical images, house plans, maps, videos and technical references. Start with [homes around 1955](research/interiors/README.md) or [Makovica Castle](research/castle/README.md).

## Vegetation catalog

[108 tree presets](assets/vegetation/trees/README.md) = 12 species assets × small, medium and large × natural, upright and irregular. The original specimen URLs select the natural form. The table reports measured natural-form heights in metres and individual leaf or needle counts for the large tree.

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

## People and animals · Ľudia a zvieratá

Open **Assets → People** or **Assets → Animals**. Each subject has one viewer. Choose a face, hairstyle, hair colour, outfit and movement for a person, or a movement for an animal. Pause, scrub and export an animated GLB. See the [asset recipes and reviews](assets/life/cast.md).

## Village life · Život v obci

Open **Scenes → Café terrace** ([2026](https://zborov-lab.bodikp.chatgpt.site/life.html#2026)) or **Harvest yard** ([1950](https://zborov-lab.bodikp.chatgpt.site/life.html#1950)). The default view is animated 3D. Choose [Farmer](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/farmer), [Hen](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/hen) or [Café guest](https://zborov-lab.bodikp.chatgpt.site/life.html#2026/guest) on the same page. Each has fixed cameras, isolation, a playhead, quarter speed and frame stepping. Pause to share the camera preset and frame. **Review** shows [independent findings](assets/activities/reviews/pilots.md), jumps to contact, saves a clean frame or compares a local image. The scene menu retains the host close-ups. Concept shows an independent AI-generated illustration.

The people, clothes, locations and activities are interpretive. The farmer uses CMU 80_34 hand, shoulder and hip motion with a constrained rake. The guests and walkers use Rocketbox clips. The two Rocketbox chicken rigs use a hand-animated peck. The horse and cart are static. The visitor site has no new placements. [Sources and licenses](assets/life/credits.txt).
