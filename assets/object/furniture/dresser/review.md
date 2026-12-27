---
revision: "c8992f6"
achieved:
  accuracy: 1
  realism: 2
  coverage: 2
comparisons: []
---

# Kitchen dresser · Review

[Brief](brief.md) · [Evidence](evidence.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/#objects/14/variants) · [Earlier catalogue review](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/assets/objects/household/versions/base/review.md)

**Photo coverage** · 0 assigned · 0 camera-matched · 0 matched pairs inspected.

Bardejov district · Early 20th century onward, matched sets later. Close study and furnished-room use. The furnishing dates and ownership remain separate from the host building’s history.

## Inspection

A Open upper shelves (103 × 177 × 60) · B Two glazed doors (120 × 195 × 57) · C Three bays with drawers (160 × 207 × 78). Dimensions give the generated bounds in centimetres, width × height × depth, including projecting parts.

A leaves the shelving visible above its recessed doors. B reveals soft horizontal bands behind two glass panels. C widens to three bays with separate drawers. In the WebGL open state each drawer exposes side boards and the upper frames swing clear of the shelf faces. `H3-home` shows a deep blue side in grazing light. `H5-home` places the green version under the ceiling trim.

**Accuracy 1** · HH-13 and HH-10 support kitchen storage context. The open shelves over a lower cupboard in the later regional example IN-18 p. 67 are closer to A. The photograph shows crowded, unequal compartments and a cloth cover. Coordinated glazing, brass knobs and painted panels are plausible design choices.

**Realism 2** · Preserve the set-back upper body, worktop edge and visible drawer boxes. The contrasting depth and light through glass carry the piece in the room, though the shelves are conspicuously empty.

**Coverage 2** · The principal open and glazed arrangements and two and three bay widths are represented. Obtain a dated local elevation and sweep the leaves beside another cabinet while drawers are out.

## Basis and limits

I inspected the Lab Cycles plates [14A](https://zborov-lab.bodikp.chatgpt.site/cycles/14A.jpg), [14B](https://zborov-lab.bodikp.chatgpt.site/cycles/14B.jpg), [14C](https://zborov-lab.bodikp.chatgpt.site/cycles/14C.jpg) at 800 × 600, seed 107, 26° studio camera, and the named daylight views at 896 × 672 using the [room recipes](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/tools/prepare-cycles.mjs). The a0048ba household and plate inputs match c8992f6. My additional Chromium SwiftShader WebGL still used C with `door=88, drawer=100` (160 × 207 × 102 cm), same seed, 640 × 480, 30° camera aimed at the centre from direction (-0.84, 0.23, 1), fit factor 1.055, neutral lighting without floor shadows.

I used [research summaries](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/research/interiors/household.md) for HH-13, HH-10. The household geometry checks passed 100 sampled designs for 14 (maxima of 226 parts, 42340 triangles). All 72 room layout checks passed. Static samples leave continuous motion, exact surface contact and the visitor experience open.

General judge v1 · Independent Codex reviewer. I had seen the catalogue judgment, source notes and furnished studies and had no role in building this model. This individual review adds a changed view and setting. No change in model quality is claimed.
