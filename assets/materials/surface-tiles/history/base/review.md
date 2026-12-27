---
revision: 1561af3
achieved:
  accuracy: 1
  realism: 1
  coverage: 2
comparisons: []
---

# Surface tiles · Povrchy · Review

**Photo coverage** · 62 assigned · 0 camera-matched · 0 matched pairs inspected. Count each image or panorama ID once across support, independent checks and direct comparisons.

## Reinspection · General judge v1

Codex, independent reviewer with prior exposure to these views and findings. I checked the unchanged 1561af3 render inputs and expanded the WebGL sample.

I reopened the four WebGL specimens below and rendered fourteen more with the same 1.2 m bed, seed, lighting and cameras. For each I compared dry wear 0 and .65, wetness 1 at wear .65 and the dry oblique detail against the corresponding `photos/materials` analogue. The additions were lattice, flagstone, gravel, repair, track, bank, cracks, handbrick, hewn, peeling, beaver, corrugated, ruts and litter.

Wear reveals dark fissures on `cracks` and exposes long streaks on `peeling`. ML-PEELING shows more isolated flakes. ML-HANDBRICK has broken faces where the model rounds almost every shoulder. The patch seam stays distinct when wet but shares a bright central stripe with the track and roof tiles. Keep A1 for the plausible courses and R1 for the repetitive relief and reflection. Raise coverage to C2 for eighteen specimens across the main processes. The bank detail is obscured by blades and installed blends remain open.

## Previous decision

Keep these shared surfaces as selectable Lab studies. The paving and metal cues are recognizable. Coarse stone relief and uniform wet response prevent a convincing close pass across the group. I have selective evidence for physical response and no basis for a surveyed Slovak material specification.

## Previous findings

Codex, independent review agent, General judge v1. No role in building the model. I saw the implementation and source descriptions before some captures. I reviewed unmarked output before the source comparisons.

I scanned the 59 Lab 136 px previews for range only. I separately examined four lit 1.2 m specimens from `makeTile` and `buildSurface` at 512 px, seed 17, no blend, 126,720 triangles per bed. Chromium WebGL at 800 × 600, 48° looking from (0, .65, 1.18) m to centre, key light (0, 12, −22). Each used .65 wear with wetness 0 and 1, then dry with wear 0 and 1. A 39° view from (.34, .14, .62) toward (0, 0, .22) with light (−20, 10, 13) checked the default dry edge.

* **Pavers.** The 200 × 100 mm bond has recessed joints. The oblique view shows rounded lips. ML-PAVERS has similar stagger but more local colour and boundary cuts. Wet highlights cross several blocks in a regular stripe.
* **Road.** The wet sample gives a broad bright reflection. The packed mean roughness fell from about 192 to 64 on a 255 scale. Changing wear alone barely altered the impression. The broken aggregate at the centre of ML-ROAD is absent. A fresh road should not inherit that particular hole.
* **Fieldstone.** The light catches deep, almost corrugated ledges. In ML-FIELDSTONE flatter angular slabs interlock, with dark gaps and varied thickness. This specimen looks embossed at the grazing angle.
* **Seam.** The centre rib persists through wet and dry changes. Dry wear adds orange flecks while the high-light band follows the light. ML-SEAM confirms regular standing folds on a pitched roof, without validating rust density.

The four photographs were inspected in `photos/materials/{pavers,road,fieldstone,seam}.jpg` from Lab 1561af3. The `survey/ridge.jpg` roof also shows directional seams, but its host recipe and geometry differ from the sample.

## Remaining questions

Repeat on a vertical wall, across a two-tile join and under diffuse light with a measured stone edge. The remaining recipes, full-resolution displacement, blended transitions, the visitor and offline wetness parity were not tested. No earlier paired build was judged.

## Earlier record

The photo register supplies analogues. The tile is procedural and does not reproduce a specific patch of wear.

[Evidence and earlier work](../../evidence.md)

[Brief](brief.md) · [Evidence](evidence.json)
