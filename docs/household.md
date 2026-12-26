# Domy a zariadenie domácností · Houses and household objects

[Frička](https://zborov-lab.bodikp.chatgpt.site/#houses/H1/cycles-room) · [Richvald](https://zborov-lab.bodikp.chatgpt.site/#houses/H2/variants) · [Podhradie](https://zborov-lab.bodikp.chatgpt.site/#houses/H3/plan) · [Dlhá Lúka](https://zborov-lab.bodikp.chatgpt.site/#houses/H4/exterior) · [Mokroluh](https://zborov-lab.bodikp.chatgpt.site/#houses/H5/variants) · [Stebník](https://zborov-lab.bodikp.chatgpt.site/#houses/H6/walk) · [Stoly / Tables](https://zborov-lab.bodikp.chatgpt.site/#objects/01/variants)

## Slovenčina

V časti **Houses** alebo **Objects** otvorte model a v paneli nastavení zvoľte **SK**. Zmeňte tvar A, B alebo C. V režime **Compare** sa všetky tri modely otáčajú v rovnakej mierke. **Uložiť** vytvorí súbor JSON s hodnotami a počiatočným číslom generátora. **Načítať** ho obnoví. **Odkaz** skopíruje nastavenia do adresy. **Export GLB** uloží zostavu v metroch, aj so strechou, ktorú pôdorys skrýva.

V pôdoryse alebo pri prechádzke vyberte **Domov I** alebo **Domov II**. Rozbaľte zoznam predmetov alebo ťuknite na konkrétny kus. Tlačidlom **Použiť v** prenesiete úpravu do tejto domácnosti. Zmena stola prispôsobí obrus, zmena postele zas bielizeň. Pred načítaním ukážky si vlastný variant uložte.

**Cycles · Vypočítané svetlo** pod názvom domu prepne osvetlenie. Pri všetkých 18 variantoch vidno svetlo z Blenderu aj pri otáčaní, porovnávaní a chôdzi. Mapy obsahujú priame aj odrazené rozptýlené svetlo na konštrukcii domu. Sklo, nábytok, malé detaily a dvor sa osvetľujú v prehliadači. Po zmene rozmerov domu alebo seedu a pri odkrytom pôdoryse sa zapne živé osvetlenie. Tlačidlom **Obnoviť** sa vrátite k pôvodnému variantu. **Dvor** a **Štúdio** menia okolie bez zásahu do exportovaného domu. Dvor, závesy a stolovanie sú ilustračné.

**Cycles** otvorí vopred vypočítané zábery. Posuvníkom porovnáte rovnakú geometriu z rovnakej kamery v prehliadači a v Blenderi. Načítaním variantu v 3D nahradíte jeho lokálne nastavenia. Upravený variant si najprv uložte. Novú vizualizáciu možno vypočítať zo súboru JSON postupom nižšie. Zmena rozmerov v prehliadači nespúšťa Blender.

### Kontrola G1 až G5

- **G1** · [Pramene a otvorené otázky](../research/sk/interiors/household.md) spájajú 26 návrhov s 57 zdrojovými odkazmi. Dátumy charakterizujú doklad alebo tradíciu. Jednotlivé kusy môžu v domácnosti pretrvať. Rozmery sú pracovné návrhy. Fotografie expozície zachytávajú stav v čase fotografovania.
- **G2** · Prázdny priechodný dom H1 a skúšobná zostava s predmetmi 01, 02 a 09. V prehliadači sme zmenili stôl z 1,10 na 1,80 m a zmenu skontrolovali po návrate do domu.
- **G3** · Šesť domov a dvadsať predmetov. Všetkých 78 variantov mení geometriu. Po obnove sa zhodujú rozmery, súradnice, identifikátory dielov a mapovanie povrchov. Všetkých 78 súborov GLB prešlo validáciou.
- **G4** · Všetkých 2 600 skúšok v povolených rozsahoch prešlo. Kontrola dotyku používa obalové kvádre s toleranciou 2,5 mm a osobitné skúšky spojov a pohybov. Nevylučuje každý prienik trojuholníkov. Skontrolovali sme siluety, materiály a spoje podľa dostupných opisov a popisiek. Rozmery v modeloch zatiaľ nie sú kalibrované podľa výkresov ani dobových snímok. Ide o štúdie. Osvetlenie a prenos tepla sú vizuálne návrhy.
- **G5** · [Dvanásť domácností v šiestich domoch](https://zborov-lab.bodikp.chatgpt.site/rooms.html?sk) obsahuje 401 kusov všetkých 20 typov. Pri každom návrhu kontrolujeme šesť veľkostí a nastavení. Ku každému záberu je pripojená fotografia zo skanzenu. Obe štúdie Fričky vychádzajú z domu v expozícii, ostatné používajú analógie z Fričky a Malcova. Presná poloha kamery a rozmery sú odhadom. Fotografie sa načítavajú priamo z Wikimedia Commons.
- **Osvetlenie** · K 18 samostatným domom pribudlo 12 máp svetla so zariadením. Tie zachytávajú aj vplyv predmetov na steny, podlahu a povalu. Po úprave predmetov zostáva svetlo samotného domu. Nový záber s úpravami treba vypočítať v Blenderi.
- **Skúšky** · Valec s priemerom 50 cm a výškou 180 cm musí prejsť od vstupu k určeným miestam. Skúšame podopretie, zavesenie, dymovody, dvierka, veká a zásuvky. Pri otváraní odložíme voľné predmety a nadvihneme obrus. Kontrolujeme uložené zostavy, nie všetky kombinácie používateľských úprav. [Ďalší postup](world-integration.md#slovenčina).

## English

For a new household or placement, start with the [visit goal](world-building.md#choose-a-goal) and [where to keep decisions](../places/sk/README.md#where-artifacts-belong). Keep the furniture study separate from claims about a particular household. Test door clearance, supports and contact in the assembled room.

Choose **Houses** or **Objects**, then a form A, B or C. **Compare** keeps all three at the same scale and angle. Every slider uses the units shown. **Save** writes the active recipe as JSON with its seed. Compare also includes the alternate configurations. **Load** replays it. **Link** copies an address containing that configuration. Local edits persist per variant when browser storage is available. **Export GLB** writes the active model in metres with the full roof even in Plan.

In Plan or Walk choose **Home I** or **Home II**. Open the item list or tap a piece and use **Apply to** to return. An edit belongs to that instance, household and house form. A table refits its cloth and a bed refits its bedding. Walk uses WASD, arrow keys or the touch stick. Select Yard, Hall or Room to move to a starting point. The two Podhradie heaters meet at a hollow duct.

**Cycles · Baked light** switches between baked and live lighting as you move. Exterior, Walk and Compare use a diffuse light map for each of the 18 preset shells. Changing the dimensions or seed, or lifting the roof in Plan, switches that model to live lighting. Reset a preset to restore its bake. The **Farmyard** and **Studio** controls change only the surroundings. The generated plot, curtains, plate and jug are illustrative. The jug and plate follow the table surface when you resize it.

**Cycles** compares a saved reference preset with the Lab at an identical camera. Drag the divider or click either renderer name. The overlay leaves your edits alone until **Load preset in 3D** is pressed. Save edits you want to keep first. An edited model needs a new offline render. There is no remote render service or baked light atlas for arbitrary shapes.

### Review through G5

- **G1** · [Records, comparisons and missing dimensions](../research/interiors/household.md). 88 associations connect 26 studies to 57 distinct links. Dates describe forms or observations. No asset is assigned exclusively to a village year. Every numeric control is a proposal, with its allowed range in Evidence. No external media is bundled for these studies.
- **G2** · H1 works empty and with independent assets 01, 02 and 09. The browser check resized the picked table from 1.10 to 1.80 m, then checked it back in plan and at eye height.
- **G3** · All 78 presets change geometry. Serialized recipes reproduce part names, bounds, vertex positions and UVs. The Khronos validator reported zero errors and warnings for 78 binary exports.
- **G4** · 100 legal inputs per generator, including all presets, minima, maxima, mixed limits and seeded samples. All 2,600 passed. A contact graph checks transformed bounding boxes to 2.5 mm, excluding a deliberately raised pot lid. Additional checks address overlapping solids, real aperture clearances, cart turns, fittings, mechanism travel, supports, and the shared heating ports. These checks cannot rule out every triangle intersection. Textiles are shaped procedurally. Hinges are posed directly. No thermal or electrical behavior is simulated.
- **G5** · [Twelve furnished layouts](https://zborov-lab.bodikp.chatgpt.site/rooms.html) contain 401 keyed instances of all twenty types. Each has a version 2 JSON recipe. Positions follow the shell, support transforms and household layout. Version 1 studies still load. A/B/C, all minima, all maxima and a 10 cm span reduction give 72 tests. The 4 cm flood grid checks a 0.50 m diameter, 1.80 m tall visitor from outside to each named room and camera position. The porch test uses the upper tread as a conservative support at the eaves.
- **Checks** · Test real transformed bounds, mounting surfaces, the opposing duct ports in H3, stove outlets to wall or chimney breast, and both H6 pipes. Sample lids, stove and cabinet doors, bench slides and drawers individually at shut, intermediate and full travel after lifting cloth and moving loose objects on lids. These tests do not simulate simultaneous motion, prove a functioning chimney or validate arbitrary user edits. Door apertures remain open. The added studies make no claim for a particular family. [Proposed next stages](world-integration.md).
- **Visual limits** · The six plans, 78 presets and twelve room views are studies based on published descriptions, captions and regional comparisons. The 1920s houses use the bilingual IN-07 through IN-09 research notes. We could not inspect the full plan sheets in this pass. Dimensions, finish, fittings and surroundings remain proposals. Walk includes selected furnishings. Complete household inventories remain in G5. No physical iPad performance claim is made.

## Reproduction · Reprodukcia

Use the [shared toolchain](architecture.md) and Blender 4.3 with Cycles. Install dependencies with `npm ci`. Source geometry and receipts use Y up, metres. Render output stays under `exports/`.

```sh
npm test
npm run check:household
npm run check:glb
npm run check:rooms
npm run review:household
npm run cycles
npm run build
npm run check:plates
npm run check:daylight
```

The release uses 800 × 600 at 12 samples for objects, 968 × 726 at 16 samples for houses and 896 × 672 at 12 samples for the twelve interior views. The commands below reproduce those sizes in a POSIX shell. The default full batch uses 960 × 720 at 24 samples. Set `WIDTH` and `SAMPLES` for finer work. Standard builds use integrated Open Image Denoise. Headless builds without it can use `OIDN_LIBRARY` pointing at Intel Open Image Denoise 1.x and `PYTHON` pointing to Python 3. The helper uses the linear colour, normal and albedo passes. Without either denoiser the job produces raw Cycles frames.

```sh
npm run prepare:cycles
BAKE_SAMPLES=12 npm run bake:cycles -- $(node -p "require('./exports/cycles/queue.json').filter(x => /^H[1-6][ABC]$/.test(x)).join(' ')")
BAKE_SAMPLES=8 npm run bake:cycles -- room hearth H2-room H2-home H3-room H3-home H4-room H4-home H5-room H5-home H6-room H6-home
WIDTH=800 SAMPLES=12 npm run render:cycles -- $(node -p "require('./exports/cycles/queue.json').filter(x => /^[0-9]/.test(x)).join(' ')")
WIDTH=968 SAMPLES=16 npm run render:cycles -- $(node -p "require('./exports/cycles/queue.json').filter(x => /^H[1-6][ABC]$/.test(x)).join(' ')")
WIDTH=896 SAMPLES=12 npm run render:cycles -- room hearth H2-room H2-home H3-room H3-home H4-room H4-home H5-room H5-home H6-room H6-home
npm run build
npm run check:plates
npm run check:daylight
```

To render a saved JSON locally, change the filename and the ID in this example. `prepare:cycles` accepts either an ID, a single preset, an interior camera name, or an exported file. The web build includes only published presets with matching parameters. Custom renders stay local.

```sh
npm run prepare:cycles -- ./zborov-01-B.json
npm run render:cycles -- custom-01
```

The Node exporter writes indexed mesh buffers, shared surface maps, a camera and a recipe. The Blender importer uses the same triangles, transforms, vertex normals and UVs. Cycles adds fine surface relief, a studio floor, soft lights and indirect illumination. Interior views add two fill lights. Web builds without a render cache still support all parametric edits, comparisons and GLB export. Regenerate the cache before deploying the full gallery.

### Interactive lighting · Osvetlenie v 3D

The geometry exporter assigns each planar face a separate patch in UV channel 1. It creates invisible diffuse receivers 0.8 mm above the original surfaces to avoid self-intersections. Cycles traces direct and indirect diffuse illumination in the complete shell with a sun, sky and room fill. The PNGs store sqrt(linear RGB / 4) in eight bits per channel. The runtime reconstructs linear illumination, retains a small live fill and uses Three.js for specular highlights, glass, curved trim, furnishings and yard. In addition to the 18 shell maps, the 12 furnished reference cameras have separate bakes in which the furnishings cast shadows and contribute to bounce. Edited furniture falls back to the empty shell's light. The fixed interior renders include its actual shadows. The lighting is a visual study, unsuitable for measuring historical daylight.

Both the WebGL material and the software rasterizer address the same maps. The loader checks the complete preset and a fingerprint of the generated face layout, refuses stale maps and ignores abandoned requests. The original UVs and GLB materials stay independent. The daylight check rebuilds all 30 layouts, checks camera manifests and map dimensions, and compares actual pixels with live lighting. Generated frames, maps and test sheets stay outside Git.
