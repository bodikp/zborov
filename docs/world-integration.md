# From a street to a furnished house · Z ulice do zariadeného domu

[G6 and G7 results · Výsledky G6 a G7](g7.md)

For the current workflow see [visit goals](world-building.md#choose-a-goal) and [working routes](worlds.md). The following proposal records the earlier milestones and their proposed tests.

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
