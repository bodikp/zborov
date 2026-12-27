---
revision: "c8992f6"
achieved:
  accuracy: 2
  realism: 2
  coverage: 2
comparisons: []
---

# Dish rack · Review

[Brief](brief.md) · [Evidence](evidence.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/#objects/13/variants) · [Earlier catalogue review](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/assets/objects/household/versions/base/review.md)

**Photo coverage** · 2 assigned · 0 camera-matched · 0 matched pairs inspected.

Bardejov district · Late 19th to 20th century comparisons. Close study and furnished-room use. The furnishing dates and ownership remain separate from the host building’s history.

## Inspection

A Low shelf (90 × 33 × 21) · B Double plate rail (125 × 70 × 15) · C Tiered rack with pegs (158 × 123 × 27). Dimensions give the generated bounds in centimetres, width × height × depth, including projecting parts.

Empty A reveals the groove, separator pins and back rail. B has two rows of four behind retaining rods. C has two rows of five and a low peg strip. Increasing diameter in WebGL reduces each row to four with space at the ends. In `room` the green rack fits between openings, while `hearth` shows the blue one beside a window.

**Accuracy 2** · IN-13 (p. 101) places small kitchenware in a rack. BK-023 and the end view in BK-024 show a wall-mounted wooden frame above a separate bench. It carries fewer, darker vessels, with a partial cupboard at one side. The regular display rows and pegs are alternatives in the HH-13 study.

**Realism 2** · Keep the gaps between dishes and retaining rods and the shadow under each shelf. Repeated bright flower faces make the loaded display look excessively coordinated.

**Coverage 2** · One and two rows, pegs, different sizes and placement by windows cover the main open forms. The dishes here are sizing gauges. Test an actual 15 plate in section for groove and rail contact and check the cost of repeating a loaded rack.

## Basis and limits

I inspected the Lab Cycles plates [13A](https://zborov-lab.bodikp.chatgpt.site/cycles/13A.jpg), [13B](https://zborov-lab.bodikp.chatgpt.site/cycles/13B.jpg), [13C](https://zborov-lab.bodikp.chatgpt.site/cycles/13C.jpg) at 800 × 600, seed 107, 26° studio camera, and the named daylight views at 896 × 672 using the [room recipes](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/tools/prepare-cycles.mjs). The a0048ba household and plate inputs match c8992f6. My additional Chromium SwiftShader WebGL still used C with `diameter=31` (158 × 123 × 27 cm), same seed, 640 × 480, 30° camera aimed at the centre from direction (-0.72, 0.32, 1), fit factor 1.055, neutral lighting without floor shadows.

I compared the assigned photographs visually. I used [research summaries](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/research/interiors/household.md) for HH-13. The household geometry checks passed 100 sampled designs for 13 (maxima of 252 parts, 134228 triangles). All 72 room layout checks passed. Static samples leave continuous motion, exact surface contact and the visitor experience open.

General judge v1 · Independent Codex reviewer. I had seen the catalogue judgment, source notes and furnished studies and had no role in building this model. This individual review adds a changed view and setting. No change in model quality is claimed.
