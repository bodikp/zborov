---
revision: "c8992f6"
achieved:
  accuracy: 2
  realism: 2
  coverage: 2
comparisons: []
---

# Wooden bed · Review

[Brief](brief.md) · [Evidence](evidence.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/#objects/05/variants) · [Earlier catalogue review](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/assets/objects/household/versions/base/review.md)

**Photo coverage** · 1 assigned · 0 camera-matched · 0 matched pairs inspected.

Bardejov district · 19th century board beds and later examples. Close study and furnished-room use. The furnishing dates and ownership remain separate from the host building’s history.

## Inspection

A Low plain ends (95 × 83 × 190) · B High painted ends (109 × 123 × 204) · C Wide with curved headboard (142 × 114 × 210). Dimensions give the generated bounds in centimetres, width × height × depth, including projecting parts.

A exposes slats inside plain rails. B frames two panels between tall green posts. C adds a third panel below the arched crest. The low WebGL angle reveals a middle support and consistent post sections beneath the wide bed. `H2-room` crops the plain headboard closely. In `H6-room` the red rails hold a broad stack inside the posts.

**Accuracy 2** · HH-06 supplies the board-bed context. IN-13 (p. 101) supports width in Frička. The high green end near the stove in Malcov BK-040 justifies the silhouette of B separately. Its exact height, finials and flowers remain guesses.

**Realism 2** · Keep the rail ends behind the posts, the slat recess and restrained fasteners. Their depth survives at room distance. Identical painted motifs and unworn caps still give the model away.

**Coverage 2** · The 0.80 to 1.27 m frames include low, high and wide ends and show support with and without bedding. Section the head joint at maximum width to confirm the unseen bearing surface.

## Basis and limits

I inspected the Lab Cycles plates [05A](https://zborov-lab.bodikp.chatgpt.site/cycles/05A.jpg), [05B](https://zborov-lab.bodikp.chatgpt.site/cycles/05B.jpg), [05C](https://zborov-lab.bodikp.chatgpt.site/cycles/05C.jpg) at 800 × 600, seed 107, 26° studio camera, and the named daylight views at 896 × 672 using the [room recipes](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/tools/prepare-cycles.mjs). The a0048ba household and plate inputs match c8992f6. My additional Chromium SwiftShader WebGL still used C with `width=1.35` (150 × 114 × 210 cm), same seed, 640 × 480, 30° camera aimed at the centre from direction (-0.62, -0.27, -1), fit factor 1.055, neutral lighting without floor shadows.

I compared the assigned photographs visually. I used [research summaries](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/research/interiors/household.md) for HH-06. The household geometry checks passed 100 sampled designs for 05 (maxima of 139 parts, 33972 triangles). All 72 room layout checks passed. Static samples leave continuous motion, exact surface contact and the visitor experience open.

General judge v1 · Independent Codex reviewer. I had seen the catalogue judgment, source notes and furnished studies and had no role in building this model. This individual review adds a changed view and setting. No change in model quality is claimed.
