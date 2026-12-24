# Domy a zariadenie domácností · Houses and household objects

[Frička](https://zborov-asset-lab.bodikp.chatgpt.site/#houses/H1/cycles-room) · [Richvald](https://zborov-asset-lab.bodikp.chatgpt.site/#houses/H2/variants) · [Podhradie](https://zborov-asset-lab.bodikp.chatgpt.site/#houses/H3/plan) · [Stoly / Tables](https://zborov-asset-lab.bodikp.chatgpt.site/#objects/01/variants)

## Slovenčina

V časti **Houses** alebo **Objects** otvorte model a v paneli nastavení zvoľte **SK**. Zmeňte tvar A, B alebo C. V režime **Compare** sa všetky tri modely otáčajú v rovnakej mierke. **Uložiť** vytvorí súbor JSON s hodnotami a počiatočným číslom generátora. **Načítať** ho obnoví. **Odkaz** skopíruje nastavenia do adresy. **Export GLB** uloží zostavu v metroch, aj so strechou, ktorú pôdorys skrýva.

Vo Fričke zvoľte **Stôl, lavica a pec** a v pôdoryse ťuknite na stôl. Po úprave dĺžky sa vráťte tlačidlom **Zobraziť vo Fričke**. V režime **Walk** sa môžete postaviť pred vchod, do siene alebo do izby. V Podhradí skúste prepojenie pece a sporáka cez stenu. Táto dvojica používa vyhotovenie C oboch predmetov.

**Cycles** otvorí vopred vypočítané zábery. Posuvníkom porovnáte rovnakú geometriu z rovnakej kamery v prehliadači a v Blenderi. Načítaním variantu v 3D nahradíte jeho lokálne nastavenia. Upravený variant si najprv uložte. Novú vizualizáciu možno vypočítať zo súboru JSON postupom nižšie. Zmena rozmerov v prehliadači nespúšťa Blender.

### Kontrola G1 až G4

- **G1** · [Pramene a otvorené otázky](../research/sk/interiors/household.md) spájajú 23 návrhov s 51 zdrojovými odkazmi. Dátumy charakterizujú doklad alebo tradíciu. Jednotlivé kusy môžu v domácnosti pretrvať. Rozmery sú pracovné návrhy. Fotografie expozície zachytávajú stav v čase fotografovania.
- **G2** · Prázdny priechodný dom H1 a skúšobná zostava s predmetmi 01, 02 a 09. V prehliadači sme zmenili stôl z 1,10 na 1,80 m a zmenu skontrolovali po návrate do domu.
- **G3** · Tri domy a dvadsať predmetov. Všetkých 69 variantov mení geometriu. Po obnove sa zhodujú rozmery, súradnice, identifikátory dielov a mapovanie povrchov. Všetkých 69 súborov GLB prešlo validáciou.
- **G4** · Všetkých 2 300 skúšok v povolených rozsahoch prešlo. Kontrola dotyku používa obalové kvádre s toleranciou 2,5 mm a osobitné skúšky spojov a pohybov. Nevylučuje každý prienik trojuholníkov. Skontrolovali sme siluety, materiály a spoje podľa dostupných opisov a popisiek. Chýbajú zamerané výkresy a kalibrácia historických záberov. Ide o štúdie. Osvetlenie a prenos tepla sú vizuálne návrhy. Šesť plne zariadených domácností patrí do G5.

## English

Choose **Houses** or **Objects**, then a form A, B or C. **Compare** keeps all three at the same scale and angle. Every slider uses the units shown. **Save** writes the active recipe as JSON with its seed. Compare also includes the alternate configurations. **Load** replays it. **Link** copies an address containing that configuration. Local edits persist per variant when browser storage is available. **Export GLB** writes the active model in metres with the full roof even in Plan.

In Frička enable **Table, bench & oven**, tap an object in Plan or Walk and return after editing. Walk uses WASD, arrow keys or the touch stick. Choose Yard, Hall or Room for a fresh starting point. In Podhradie turn on **Oven & range**. Both appliances use their port-equipped C forms. The separate geometries meet a hollow duct through the partition.

**Cycles** compares a saved reference preset with the Lab at an identical camera. Drag the divider or click either renderer name. The overlay leaves your edits alone until **Load preset in 3D** is pressed. Save edits you want to keep first. An edited model needs a new offline render. There is no remote render service or baked light atlas for arbitrary shapes.

### Review through G4

- **G1** · [Records, comparisons and missing dimensions](../research/interiors/household.md). 79 associations connect 23 studies to 51 distinct links. Dates describe forms or observations. No asset is assigned exclusively to a village year. Every numeric control is a proposal, with its allowed range in Evidence. No external media is bundled for these studies.
- **G2** · H1 works empty and with independent assets 01, 02 and 09. The browser check resized the picked table from 1.10 to 1.80 m, then checked it back in plan and at eye height.
- **G3** · All 69 presets change geometry. Serialized recipes reproduce part names, bounds, vertex positions and UVs. The Khronos validator reported zero errors and warnings for 69 binary exports.
- **G4** · 100 legal inputs per generator, including all presets, minima, maxima, mixed limits and seeded samples. All 2,300 passed. A contact graph checks transformed bounding boxes to 2.5 mm, excluding a deliberately raised pot lid. Additional checks address overlapping solids, real aperture clearances, cart turns, fittings, mechanism travel, supports, and the shared heating ports. These checks cannot rule out every triangle intersection. Textiles are shaped procedurally. Hinges are posed directly. No thermal or electrical behavior is simulated.
- **Visual limits** · The three house plans, 69 individual configurations and two room views are studies. Comparison with the sources uses available descriptions, captions and regional views. The two renderers share a camera. The historical photographs lack a calibrated camera and a measured scale. Close views still need work on wear, wood joints, bedding and the exterior context. Browser testing used the CPU fallback. Physical iPad and WebGL performance remain unmeasured. The six furnished households are G5.

## Reproduction · Reprodukcia

Use Node.js 22+ and Blender 4.3 with Cycles. Install dependencies with `npm ci`. Source geometry and receipts use Y up, metres. Render output stays under `exports/`.

```sh
npm test
npm run check:household
npm run check:glb
npm run review:household
npm run cycles
npm run build
npm run check:plates
```

The release uses 848 × 636 pixels at 12 samples for each isolated preset and 1136 × 852 at 24 samples for the two interior views. The commands below reproduce those sizes in a POSIX shell. The default full batch uses 960 × 720 at 24 samples. Set `WIDTH` and `SAMPLES` for finer work. Standard builds use integrated Open Image Denoise. Headless builds without it can use `OIDN_LIBRARY` pointing at Intel Open Image Denoise 1.x and `PYTHON` pointing to Python 3. The helper uses the linear colour, normal and albedo passes. Without either denoiser the job produces raw Cycles frames.

```sh
npm run prepare:cycles
WIDTH=848 SAMPLES=12 npm run render:cycles -- $(node -p "require('./exports/cycles/queue.json').filter(x => !['room','hearth'].includes(x)).join(' ')")
WIDTH=1136 SAMPLES=24 npm run render:cycles -- room hearth
npm run build
npm run check:plates
```

To render a saved JSON locally, change the filename and the ID in this example. `prepare:cycles` accepts either an ID, a single preset, an interior camera name, or an exported file. The web build includes only published presets with matching parameters. Custom renders stay local.

```sh
npm run prepare:cycles -- ./zborov-01-B.json
npm run render:cycles -- custom-01
```

The Node exporter writes indexed mesh buffers, shared surface maps, a camera and a recipe. The Blender importer uses the same triangles, transforms, vertex normals and UVs. Cycles adds fine surface relief, a studio floor, soft lights and indirect illumination. Interior views add two fill lights. Web builds without a render cache still support all parametric edits, comparisons and GLB export. Regenerate the cache before deploying the full gallery.
