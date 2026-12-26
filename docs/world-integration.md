# From a street to a furnished house · Z ulice do zariadeného domu

[G6 and G7 results · Výsledky G6 a G7](g7.md)

For the current workflow see [visit goals](world-building.md#choose-a-goal) and [working routes](worlds.md). The [roadmap](#roadmap) and [earlier baseline](#existing-provenance) explain the G numbers and survey history. The proposal below predates the current builds. Its targets and suggested dates belong to that proposal.

**Proposal · Návrh**  |  [G5 rooms / Izby](https://zborov-lab.bodikp.chatgpt.site/rooms.html)  ·  [Street studies / Ulice](street-materials.md)  ·  [Rendering](rendering.md)  ·  [Applications](architecture.md)

## English

**Start on the synthetic SNP street.** Walk from a worn grass path through the gate and across a real threshold into the front room. Inspect the table, turn back to the windows, leave by the same door and walk to the next house. Record this route once and replay it in every build. This tests the hardest join between the two systems and leaves the surveyed map intact.

The existing sites have distinct jobs. The Lab is the place for repeatable experiments. The immersive world owns terrain, routes, collision and dated placements. Keep the first six landmark export IDs stable. Develop the following in an optional Lab scene and promote it by an explicit world release.

### 1. Make one entrance work

Use `streetLayout` and the existing SNP drive interval in `assets/scenes/streets.js`. Replace one generated frontage in the Lab with **H3 Podhradie, household I**. Its porch, two-sided heater, kitchen and pantry exercise both navigation and attachment geometry. The SNP setting is a test fixture. It supplies no evidence for this house at this address.

- Define an entry frame on each shell, with outward normal, sill height, clear width, step surfaces and yard anchor in local metres. Store the matching gate centre, driveway interval and road station on the plot.
- Compute one rigid transform from those frames. Choose valid shell dimensions and roof orientation before placing. Grade a short path from gateway to step. Derive its vertices, fence break, grass exclusion, drainage and collision from the same edges as the road. Reject a poor fit and retain the old frontage. Never stretch a window, a chair or a roof to fill a polygon.
- Transfer the visitor by the inverse transform at the door. Keep position, heading and speed continuous. Reconcile the outdoor 1.65 m and indoor 1.57 m eye settings with one visitor height over the actual support surface. Use the same cut in the wall for visibility and collision. Keep the camera indoors when switching detail.

**Exit test** — Replay the route in both directions. A 0.50 m diameter, 1.80 m tall probe reaches every intended room. Raycast across each material seam and step. Proposed tolerance for unintended gaps is 1 cm. Steps have explicit risers. Require zero buried footings, floating furniture, duplicated walls, intersecting gates and grass in the indoor footprint. Compare fixed cameras at road, gate, sill, kitchen and table in Three.js and Cycles.

### 2. G6, a street of twenty

Build one seeded neighbourhood with all six houses and both household arrangements. Reuse the SNP, Road 545 bend and Duklianska cross sections as stress cases. Include a missing sidewalk on one bank, a verge path, dropped kerbs, gates on a slope, a narrow plot, a mirrored farm and adjoining drives. Generate transitions at shared road stations. Test the joining of two streets separately because the current street studies have no general junction solver.

| What is visible | What to load | What remains stable |
| --- | --- | --- |
| Across the valley | Batched silhouettes and roofs | ID, footprint, height, ridge and year |
| Across the road | Walls, recesses, doors, glazing, yard and fence | Entrances, collision and ground contact |
| Looking through an opening | Room shell, stove, major furniture and diffuse light | Opening geometry and visible silhouettes |
| In the doorway or inside | Full keyed items, cloth, crockery, contacts and fine finishes | Item selections, saved edits and return path |

Use projected size, doorway visibility and arrival time to schedule work. Prefetch before the gate, retain the current and adjacent rooms, and evict the least recently viewed interiors first. Cache by recipe, material revision, light settings and geometry signature. Cancel stale jobs. Keep collision independent of mesh loading. Measure resident bytes, draw calls, triangles, texture uploads, dropped frames and the largest stall at every threshold.

**Exit test** — On the target iPad at 1280 × 720, warm up and run the same route three times. Require the 95th percentile frame interval at or below 33.3 ms on each run. Report cold entry separately. Require a repeat walk without growing live resource counts, visible gaps or decoration popping into an occupied room. Save per-stop screenshots and timings. Desktop results cannot certify the iPad target.

### 3. Fit the surveyed 2026 map

The current audit has 1,718 building features, 244 road features and 13 crossings. Of those, 299 buildings, 83 roads and one crossing need review. A mapped building may be a shed, service building or modern dwelling. Keep unmatched buildings as their existing shells. Prioritize the western footbridge and the uncertain roofs and footprints listed in [the survey notes](rendering.md).

Start with **one verified block**, then a representative 50-building sample, then the village. Index each placement by stable world feature ID and time interval. Store survey geometry separately from the proposed shell, fitting residuals, gate, household version, seed and per-instance edits. Keep the source IDs and confidence for footprint, use, roof, façade and interior separate. Protect measured geometry with a regression diff on every release. Keep the previous representation behind a switch until review passes.

**Exit test** — No displaced road, bridge or neighbouring roof, no speculative replacement of an uncertain feature, no two households assigned by accident, and no change to public route tests. Publish a visible coverage map with independent counts for surveyed shells, plausible typology and furnished studies. Sample every rejected fit and every changed survey outline.

### 4. Add historical layers with evidence

Use **one 1950s block first**, alongside the current 1955 viewer. Treat 1950 as the project reference year and retain 1955 as a distinct dated view. Record evidence for continuity before linking a modern lot to an older building. Follow with 1910, before the wartime rebuilding. Keep 1680 focused on evidence for the castle, manor and settlement. Withhold later house families and electrical items from that layer unless a specific older form has support.

A catalogue entry carries a rough period of availability. A placement has its own construction, repair, reuse and removal history. A chest may outlive a house. An electrical upgrade may be much younger. Model these as separate events with optional dates and alternatives. Use source links in the bilingual register. Keep family names, interviews, personal photographs and private survey packages outside public code.

**Exit test** — Every promoted claim links to evidence in both languages. Show whether the source documents this building, a museum arrangement, a regional comparison or a design choice. Date changes must never silently reuse a modern road or imply that a proposed interior belonged to a particular family.

## Slovenčina

**Začnime na skúšobnej ulici SNP.** Z vyšliapaného chodníka prejdime bránou cez dvor a prah do prednej izby. Prezrime si stôl, otočme sa k oknám, vráťme sa na ulicu a pokračujme k ďalšiemu domu. Tú istú trasu zaznamenajme a opakujme pri každej zostave.

Pokusy patria do samostatnej scény laboratória. Zobrazenie obce naďalej spravuje terén, trasy, kolízie a časové vrstvy. Zachovajme poradie prvých šiestich scén na export. Po kontrole vydajme zmeny v obci samostatne.

### 1. Jeden priechodný vstup

V skúšobnej scéne SNP použime výstup funkcie `streetLayout` a jeden existujúci vjazd. Osadíme **H3 Podhradie s domácnosťou I**. Veranda, prepojené vykurovacie telesá, kuchyňa a komora preveria prechody aj uloženie predmetov. Touto skúškou neurčujeme skutočnú adresu domu.

Ku každému vstupu pridajme polohu, smer von, výšku prahu, svetlú šírku a stupne v miestnych súradniciach. Pozemok určí stred brány, šírku vjazdu a polohu na ulici. Vyberme prípustné rozmery, otočenie hrebeňa a polohu domu. Pri zlej zhode ponechajme pôvodný model. Chodník, otvor v plote, odvodnenie, hranica trávy a kolízie musia vychádzať zo spoločných hrán. Pri prechode zachovajme smer, rýchlosť a výšku návštevníka nad povrchom. Zjednoťme súčasnú výšku očí 1,65 m vonku a 1,57 m vnútri.

**Podmienka prijatia** — Skúšobný valec s priemerom 0,50 m a výškou 1,80 m prejde oboma smermi do každej určenej miestnosti. Lúčmi skontrolujme styky plôch a schody. Navrhovaná tolerancia nechcených medzier je 1 cm. Schody majú vlastné výšky. Vylúčme zapustené základy, plávajúci nábytok, dvojité steny, kolízie brán a trávu v dome. Porovnajme pohľady z cesty, brány, prahu, kuchyne a od stola v Three.js aj Cycles.

### 2. G6, ulica s dvadsiatimi domami

Z pevného semena vytvorme štvrť so šiestimi typmi a oboma domácnosťami. Skúšajme profily ulíc SNP, Duklianska a zákruty cesty 545. Zaraďme breh bez chodníka, chodník v tráve, znížené obrubníky, svah, úzku parcelu, obrátený dvor a susedné vjazdy. Spojenie dvoch ulíc otestujme osobitne. Všeobecné riešenie križovatiek zatiaľ chýba.

Z diaľky stačí silueta a strecha. Z ulice pridajme fasádu, výplne otvorov, dvor a plot. Cez okno musia byť viditeľné steny izby, pec a hlavný nábytok. Pred vstupom načítajme ostatné predmety, textil a svetlo. Podľa viditeľnosti a času príchodu pripravme susedné izby. Uvoľňujme najdlhšie nepoužité modely a rušme neaktuálne požiadavky. Kolízie aj úpravy predmetov zostanú zachované. Sledujme pamäť, počet vykreslení, trojuholníky, prenos textúr a oneskorenia na prahoch.

**Podmienka prijatia** — Na cieľovom iPade pri 1280 × 720 po zahriatí zopakujme trasu trikrát. Pri každom behu musí byť 95. percentil času medzi snímkami najviac 33,3 ms. Prvý vstup merajme osobitne. Pri opakovaní nesmie rásť počet načítaných zdrojov ani sa pred očami objavovať nábytok. Uložme merania a zábery z rovnakých miest. Výsledok na počítači nenahrádza skúšku na iPade.

### 3. Overená mapa obce v roku 2026

Z 1 718 budov, 244 úsekov ciest a 13 premostení treba preveriť 299 budov, 83 úsekov a jedno premostenie. Prednosť má západná lávka a sporné strechy a pôdorysy. Rozlišujme domy, hospodárske stavby aj novostavby. Bez vhodného typu ponechajme existujúcu geometriu.

Začnime jedným overeným úsekom, pokračujme vzorkou 50 stavieb a potom celou obcou. K stálemu identifikátoru a obdobiu uložme typ, odchýlku pôdorysu, bránu, verziu domácnosti, semeno a úpravy jednotlivých kusov. Pre pôdorys, využitie, strechu, fasádu a interiér evidujme zdroj a mieru istoty osobitne.

**Podmienka prijatia** — Zachovajme polohu ciest, mostov a susedných striech aj výsledky kontrol trás. Vyhnime sa dvojitému priradeniu domácnosti a zámene sporných stavieb. Mapa má osobitne ukázať overené obrysy, navrhované typy a zariadené štúdie. Skontrolujme neúspešné osadenia aj každý zmenený obrys. Zachovajme možnosť návratu k predošlej verzii.

### 4. Historické vrstvy podľa dokladov

Najprv spracujme jeden úsek z päťdesiatych rokov. Projektový rok 1950 odlíšme od dnešnej scény roku 1955. Pred spojením parciel v rôznych obdobiach overme ich kontinuitu. Potom pripravme rok 1910 pred vojnovou obnovou. Pre rok 1680 vychádzajme z dokladov o hrade, kaštieli a osídlení. Neskoršie domy ani elektrické vybavenie sem neprenášajme bez dokladu o dobovo primeranej podobe.

Typ má približné obdobie výskytu. Jednotlivý dom alebo predmet má vlastnú históriu stavby, opráv, opätovného použitia a zániku. Truhlica môže prežiť dom. Elektrina môže pribudnúť oveľa neskôr. Uchovajme aj neisté dátumy a alternatívy. V dvojjazyčnom registri ponechajme odkazy. Rodinné údaje, rozhovory, súkromné fotografie a podklady zostanú mimo verejného kódu.

**Podmienka prijatia** — Ku každému prijatému tvrdeniu pripojme prameň a vysvetlenie v oboch jazykoch. Rozlíšme doklad o konkrétnej stavbe, muzeálnu inštaláciu, analógiu z okolia a autorský návrh. Zmena roku nesmie automaticky preniesť dnešnú cestu či pripísať navrhnuté zariadenie konkrétnej rodine.

## Roadmap

This sequence explains the G numbers in earlier briefs and viewers. Choose current work from [visits](worlds.md) and the applicable study. Several experiments coexist with earlier defaults.

The [domestic studies](household.md), [G7 survey](g7.md), [G8 experiment](g8.md) and [G9–G13 street work](duklianska-2026.md) give us reference cases. The [first regional fit](../evidence/survey/README.md#regional-houses-in-practice) implements the shared house workflow in G14–G17. Further work includes migrating custom joinery and documenting individual renovations. A working Lab example is the start of a phase. The last column describes how to demonstrate its result.

| Phase | Work | How to verify it |
| --- | --- | --- |
| **G14 · Identity and provenance** | Give placements, templates, parts and materials distinct, stable IDs. Resolve a dated record with sparse overrides and retain the origin of each choice. | For one house, explain which roof facts came from a source, a template or an inference. Change a default and confirm that only inheriting fields change. |
| **G15 · Shared construction** | Reuse windows, doors, plaster, roof coverings and their connections across ordinary and custom buildings. | Change one shared finish. Check a generated house and a custom landmark in fixed views. Preserve measured openings and period-specific marks. |
| **G16 · Regional house templates** | Expand 1950s and modern families from local examples. Model later renovations independently of the original structure. | Fit varied footprints, including a held-out example from another street. Check entrances, roof direction and dimensions. Document where a template cannot fit. |
| **G17 · Village adoption** | Apply the library across 2026 first, then 1955 using its own evidence. Preserve custom buildings. | Report coverage and exceptions by period. Compare the full feature inventory, footprint audit, walking routes and fixed views on several streets. |
| **G18 · Landscape and infrastructure** | Share regional vegetation, road profiles, verges, gates, drainage, paths and utility components. | Walk from the road to a door on different slopes. Check joins and ground clearance. Approach and retreat from trees without changing specimen. |
| **G19 · Coverage and research tasks** | Extend Review to show geometry, appearance, template use and historical confidence separately by period. Generate tasks from unresolved questions. | Select a gap, follow its sources, resolve one property and regenerate the list. Unrelated uncertainties stay visible. |
| **G20 · Rendering and scale** | Profile the complete world. Compare standard drawing, existing clusters and Three.js meshlets on equivalent inputs. | Replay the same route, assets, lighting, device and resolution. Report frame times, stalls, memory and visual differences. Keep the simplest approach that meets measured needs. |
| **G21–22 · Photo review** | Register imagery and screen it before selecting material, part and template examples. | Open the [build list](../evidence/survey/README.md#survey-ordinary-streets-before-designing-a-family) and follow each proposal to the photographs. |
| **G24 · Library work** | Test the proposed surfaces, assemblies and house forms in local coordinates. | Compare visible features and connections across the selected examples. |
| **G25 · Scene reconstruction** | Bring in G23 camera and map work as needed for each scene. | Fit the same scene across views, verify placement and record uncertainty. |
| **G26–28 · Template evidence** | Screen a district, reserve villages, distinguish a parameter from a missing part and fix the brief. | Follow the [workflow](templates/modelling.md) from each modelling decision to the dated observation. |
| **G29–30 · Construction and review** | Build a family, several variations and a street. Review WebGL and Cycles separately. | Inspect the same openings, joints and material repeats in [registered views](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/row). |
| **G31–32 · Transfer and adoption** | Exercise frozen choices on reserved photographs and decide whether to use the family in the world. | Record failures and unknowns by village and photographer. Preserve individual assignments and the evidence for them. |
| **G33 · First residential library** | Scope six building plans, eight finish classes and a shared garden and street edge. | Trace the [choices and limits](templates/residential/evidence.md) to inventory records. Keep sample counts separate from local prevalence. |
| **G34 · One complete plot** | Build the street gable from the garage and front steps out to the road. | Follow both paths from four views. Compare the corner, court and porch with SNP. |
| **G35 · Reuse across plots** | Exercise the same construction on six plots. | Review [12 matched cameras](templates/residential/review.md) in both outputs. Change one field at a time in the [village renderer](https://zborov-lab.bodikp.chatgpt.site/production.html#property). |
| **G36 · Fit an authored street** | Exercise shared residential parts across [Duklianska](duklianska-2026.md#g36--residential-details-on-the-whole-street). Keep surveyed geometry, room loads and collision unchanged. | Compare the two WebGL editions from identical cameras in the [village engine](https://zborov-lab.bodikp.chatgpt.site/production.html#duklianska). Run `npm run check:street` and review both sides. |

Measure performance throughout. The existing [WebGPU study](duklianska-2026.md#rendering) uses simplified surroundings. Its numbers cannot settle a comparison against the full WebGL village.

## Existing provenance

The following counts describe [the baseline at 7c3bf12](https://github.com/bodikp/zborov/commit/7c3bf12c85966b37965f10d6ea37351768e4bdfb). Use the linked registers for current totals.

| What we already record | Where the evidence lives | What it can establish |
| --- | --- | --- |
| Photo inventory | [English JSON and editing guide](../evidence/images/README.md) · [Photos](https://zborov-lab.bodikp.chatgpt.site/photos.html) | Add links under stable IDs. This is the Zborov register. See the [source rules](../places/sk/README.md#source-records) for other collections. Run `npm run build:images` to check IDs, links and coverage. |
| 1,445 records across nine themes in English and Slovak | [Research index](../research/README.md) and [Slovak index](../research/sk/README.md) | One stable ID joins source type, date, ordered URLs, credits and notes across languages. An indexed lead still needs inspection. |
| 2026 geometry for 1,718 buildings, 244 road sections and 13 crossings | [Map and terrain sources](../packages/world/SOURCES.md), [audit](../packages/world/geo/release/audit.json) and [Review](rendering.md#2026-geometry) | OpenStreetMap, terrain and surface models, and the 2025 orthophoto support different measurements. Edge agreement concerns placement. It says little about use, facade or earlier states. |
| Dated street views, house studies and surface references | [Street register](../research/streets/README.md), [domestic evidence](../assets/household/evidence.js), [materials](../research/materials/README.md) and [G7 decisions](g7.md) | A photograph may identify a particular gate. A regional example can justify a construction technique while its use at that gate remains uncertain. |
| Four landmark inventories, nine period files and 47 decisions | [Landmark index](landmarks/README.md) | The 308 inventory rows refer to 241 distinct source IDs. A source can serve several buildings and play a different role in each period. |
| 115 Photo Lab records | [View register](../assets/scenes/landmark-views.json) and [camera guide](photo-lab.md#coverage) | The baseline had 36 fitted, 36 estimated and 43 unplaced. See the camera guide for current counts. Fit measures agreement at control points. A fit alone cannot establish historical accuracy. |

The visitor model has 1680, 1955 and 2026 views. The [1910 St Sophia study](landmarks/sophia/versions/1910.md) now shares an isolated scene with the manor. The Lab's 1910 and 1950 farmsteads are illustrative. Keep [proposed study dates](../research/methods/periods.md) distinct from released periods and from the dates of individual sources.

**Example from St Margaret.** [M03](landmarks/margaret/evidence.md) supports visible darkening at the tower and nave junction. The [2000+ decision](landmarks/margaret/versions/2026.md#decisions) records the estimated extent. The [generator](../packages/world/heritage.js) attaches the source to the modern mark. The [1955 study](landmarks/margaret/versions/1955.md) excludes it. A [regression test](../tests/mineral.test.js) protects that separation while the plaster technique improves both periods.

The landmark checker validates the records offline. The Lab publishes selected camera references. Automatic provenance for every generated property and a village-wide research queue remain G14 and G19 work.
