---
revision: "c8992f6"
achieved:
  accuracy: 2
  realism: 2
  coverage: 2
comparisons: []
---

# Cooking range · Review

[Brief](brief.md) · [Evidence](evidence.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/#objects/10/variants) · [Earlier catalogue review](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/assets/objects/household/versions/base/review.md)

**Photo coverage** · 0 assigned · 0 camera-matched · 0 matched pairs inspected.

Bardejov district · Late 19th to early 20th century spread, local report in 1916. Close study and furnished-room use. The furnishing dates and ownership remain separate from the host building’s history.

## Inspection

A Built-in iron plate (92 × 80 × 81) · B Tiled body (115 × 87 × 109) · C Freestanding iron (103 × 83 × 84). Dimensions give the generated bounds in centimetres, width × height × depth, including projecting parts.

A seats two ring sets on the projecting iron plate. B reveals a grate inside a thick door frame and tiles wrapping the corner. C lifts the body onto four feet. From behind in WebGL the extra rings stay concentric beside the projecting rear outlet. `H4-room` shows two pots level on the tiled range. `H3-home` shows the iron front near the wall.

**Accuracy 2** · HH-11 supplies the range context. IN-01 describes the Podhradie link. IN-08 pp. 224–225 identifies a tiled cooker and separate cast-iron range serving different rooms in Mokroluh, supporting separate uses. Brass trim, tile palette and control layout are proposals.

**Realism 2** · Retain the contrast of softly reflecting iron, recessed grille and rounded tile edges. Identical vent and door spacing across the bodies is conspicuous on comparison.

**Coverage 2** · Built-in, tiled and free-standing examples show the principal alternatives. The H3 automated check verifies duct length against outlet separation and their midpoint against the design axis within 1 mm. Inspect an exposed wall section and an open door after resizing the tiled frame. Combustion and safety are outside this visual finding.

## Basis and limits

I inspected the Lab Cycles plates [10A](https://zborov-lab.bodikp.chatgpt.site/cycles/10A.jpg), [10B](https://zborov-lab.bodikp.chatgpt.site/cycles/10B.jpg), [10C](https://zborov-lab.bodikp.chatgpt.site/cycles/10C.jpg) at 800 × 600, seed 107, 26° studio camera, and the named daylight views at 896 × 672 using the [room recipes](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/tools/prepare-cycles.mjs). The a0048ba household and plate inputs match c8992f6. My additional Chromium SwiftShader WebGL still used C with `rings=6, door=105` (103 × 83 × 107 cm), same seed, 640 × 480, 30° camera aimed at the centre from direction (-0.89, 0.47, -1), fit factor 1.055, neutral lighting without floor shadows.

I used [research summaries](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/research/interiors/household.md) for HH-11, IN-01. The household geometry checks passed 100 sampled designs for 10 (maxima of 154 parts, 22620 triangles). All 72 room layout checks passed. Static samples leave continuous motion, exact surface contact and the visitor experience open.

General judge v1 · Independent Codex reviewer. I had seen the catalogue judgment, source notes and furnished studies and had no role in building this model. This individual review adds a changed view and setting. No change in model quality is claimed.
