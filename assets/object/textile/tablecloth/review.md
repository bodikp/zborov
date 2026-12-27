---
revision: "c8992f6"
achieved:
  accuracy: 2
  realism: 2
  coverage: 2
comparisons: []
---

# Tablecloth · Review

[Brief](brief.md) · [Evidence](evidence.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/#objects/04/variants) · [Earlier catalogue review](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/assets/objects/household/versions/base/review.md)

**Photo coverage** · 2 assigned · 0 camera-matched · 0 matched pairs inspected.

Bardejov district · Occasional use earlier, everyday use spreads around mid-20th century. Close study and furnished-room use. The furnishing dates and ownership remain separate from the host building’s history.

## Inspection

A Short plain (115 × 12 × 79) · B Striped (153 × 21 × 90) · C Long festive hem (191 × 37 × 107). Dimensions give the generated bounds in centimetres, width × height × depth, including projecting parts.

A barely drops below the top. B carries the red bands down the end. C takes its checks around a much deeper corner. In the low WebGL view the border continues underneath, with a conspicuously sharp triangular point. Compare `H3-room` on splayed supports and `H2-home` over a larger green frame. The dishes appear seated and the cloth clears the chairs.

**Accuracy 2** · BK-020 and BK-024 show a light stripe on a red ground and a long uneven fall in Frička. C captures that colour and scale, while its grid differs from the fine parallel bands and central seam. HH-05 limits claims about everyday use.

**Realism 2** · The side ripples, woven surface and unbroken stripe direction across the edge hold up in the dining views. The tabletop is unnaturally smooth close up.

**Coverage 2** · Short and deep drops and plain, banded and checked settings cover the main uses. Compare stripe pitch on two measured tops with the same cloth and deepen the corner folds against BK-024.

## Basis and limits

I inspected the Lab Cycles plates [04A](https://zborov-lab.bodikp.chatgpt.site/cycles/04A.jpg), [04B](https://zborov-lab.bodikp.chatgpt.site/cycles/04B.jpg), [04C](https://zborov-lab.bodikp.chatgpt.site/cycles/04C.jpg) at 800 × 600, seed 107, 26° studio camera, and the named daylight views at 896 × 672 using the [room recipes](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/tools/prepare-cycles.mjs). The a0048ba household and plate inputs match c8992f6. My additional Chromium SwiftShader WebGL still used C with `drop=30` (191 × 40 × 109 cm), same seed, 640 × 480, 30° camera aimed at the centre from direction (-0.85, -0.32, -1), fit factor 1.055, neutral lighting without floor shadows.

I compared the assigned photographs visually. I used [research summaries](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/research/interiors/household.md) for HH-05. The household geometry checks passed 100 sampled designs for 04 (maxima of 165 parts, 33280 triangles). All 72 room layout checks passed. Static samples leave continuous motion, exact surface contact and the visitor experience open.

General judge v1 · Independent Codex reviewer. I had seen the catalogue judgment, source notes and furnished studies and had no role in building this model. This individual review adds a changed view and setting. No change in model quality is claimed.
