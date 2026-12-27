---
revision: "c8992f6"
achieved:
  accuracy: 2
  realism: 2
  coverage: 2
comparisons: []
---

# Storage chest · Review

[Brief](brief.md) · [Evidence](evidence.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/#objects/08/variants) · [Earlier catalogue review](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/assets/objects/household/versions/base/review.md)

**Photo coverage** · 1 assigned · 0 camera-matched · 0 matched pairs inspected.

Bardejov district · 19th–20th century, different uses. Close study and furnished-room use. The furnishing dates and ownership remain separate from the host building’s history.

## Inspection

A Divided food bin (120 × 108 × 56) · B Flat clothes chest (89 × 51 × 48) · C Chest with base drawer (104 × 75 × 71). Dimensions give the generated bounds in centimetres, width × height × depth, including projecting parts.

A exposes three cavities and separate lid panels. B has an overhang, central clasp and ring at the side. C reveals wood inside the painted drawer. From behind in WebGL, two straps remain at the back edge with the lid nearly upright. `H5-room` shows a partial open bin beside the table. In `H2-room` the painted chest supports small objects on the closed lid.

**Accuracy 2** · Compare A directly with BK-042. The low block feet and multiple openings agree, but the worn wide Malcov bin has partly independent covers and a much rougher front. HH-09 and HH-10 support distinguishing clothing storage. The contrasting paint and base drawer are study choices.

**Realism 2** · Keep the depth behind the rim and the visible drawer cheeks. The hinges and ring read as separate metal against the boards. Knots repeat conspicuously on successive planks.

**Coverage 2** · Divided and open storage, decorated and plain fronts and two opening systems are represented. Check the hinge axes through the sweep against a wall and test the bin covers independently.

## Basis and limits

I inspected the Lab Cycles plates [08A](https://zborov-lab.bodikp.chatgpt.site/cycles/08A.jpg), [08B](https://zborov-lab.bodikp.chatgpt.site/cycles/08B.jpg), [08C](https://zborov-lab.bodikp.chatgpt.site/cycles/08C.jpg) at 800 × 600, seed 107, 26° studio camera, and the named daylight views at 896 × 672 using the [room recipes](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/tools/prepare-cycles.mjs). The a0048ba household and plate inputs match c8992f6. My additional Chromium SwiftShader WebGL still used C with `lid=88, drawer=100` (104 × 114 × 95 cm), same seed, 640 × 480, 30° camera aimed at the centre from direction (-0.86, 0.55, -1), fit factor 1.055, neutral lighting without floor shadows.

I compared the assigned photographs visually. I used [research summaries](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/research/interiors/household.md) for HH-09, HH-10. The household geometry checks passed 100 sampled designs for 08 (maxima of 100 parts, 21104 triangles). All 72 room layout checks passed. Static samples leave continuous motion, exact surface contact and the visitor experience open.

General judge v1 · Independent Codex reviewer. I had seen the catalogue judgment, source notes and furnished studies and had no role in building this model. This individual review adds a changed view and setting. No change in model quality is claimed.
