---
revision: "c8992f6"
achieved:
  accuracy: 2
  realism: 2
  coverage: 2
comparisons: []
---

# Kerosene lamp · Review

[Brief](brief.md) · [Evidence](evidence.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/#objects/17/variants) · [Earlier catalogue review](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/assets/objects/household/versions/base/review.md)

**Photo coverage** · 1 assigned · 0 camera-matched · 0 matched pairs inspected.

Bardejov district · Second half of the 19th century onward. Close study and furnished-room use. The furnishing dates and ownership remain separate from the host building’s history.

## Inspection

A Portable (20 × 40 × 13) · B Hanging with flat shade (50 × 51 × 43) · C Hanging with domed shade (45 × 55 × 38). Dimensions give the generated bounds in centimetres, width × height × depth, including projecting parts.

A’s lit wick rises from a vented burner beside an adjustment wheel. B leaves the wick dark below a flat green-edged shade. On C the flame sits below a domed shade. With C extinguished the low WebGL view shows the wire frame curving to the foot on both sides. In `room` and `H2-home` the suspension ring reaches a beam above the table.

**Accuracy 2** · BK-024 shows a distinct flared glass chimney, flatter painted shade and dark squat reservoir above the Frička table. YR-15 p. 174 cites the 1935 account and discusses local glass components for kerosene lamps. That and HH-16 support the type. The photograph alone cannot establish its fuel.

**Realism 2** · Keep the distinct brass and dark metal highlights, wick alignment and rim under the shade. The almost invisible glass over the fuel makes the burner appear to float in WebGL. The room silhouette survives better.

**Coverage 2** · Portable and suspended forms, two shades and both lighting states cover the main uses. Section the reservoir neck, burner joint and chimney wall. Compare the two lighting states in one dark room before judging light output.

## Basis and limits

I inspected the Lab Cycles plates [17A](https://zborov-lab.bodikp.chatgpt.site/cycles/17A.jpg), [17B](https://zborov-lab.bodikp.chatgpt.site/cycles/17B.jpg), [17C](https://zborov-lab.bodikp.chatgpt.site/cycles/17C.jpg) at 800 × 600, seed 107, 26° studio camera, and the named daylight views at 896 × 672 using the [room recipes](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/tools/prepare-cycles.mjs). The a0048ba household and plate inputs match c8992f6. My additional Chromium SwiftShader WebGL still used C with `lit=0` (45 × 55 × 38 cm), same seed, 640 × 480, 30° camera aimed at the centre from direction (-0.46, -0.22, -1), fit factor 1.055, neutral lighting without floor shadows.

I compared the assigned photographs visually. I used [research summaries](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/research/interiors/household.md) for HH-16. The household geometry checks passed 100 sampled designs for 17 (maxima of 39 parts, 14332 triangles). All 72 room layout checks passed. Static samples leave continuous motion, exact surface contact and the visitor experience open.

General judge v1 · Independent Codex reviewer. I had seen the catalogue judgment, source notes and furnished studies and had no role in building this model. This individual review adds a changed view and setting. No change in model quality is claimed.
