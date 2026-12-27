---
revision: "c8992f6"
achieved:
  accuracy: 2
  realism: 2
  coverage: 2
comparisons: []
---

# Spinning wheel · Review

[Brief](brief.md) · [Evidence](evidence.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/#objects/19/variants) · [Earlier catalogue review](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/assets/objects/household/versions/base/review.md)

**Photo coverage** · 2 assigned · 0 camera-matched · 0 matched pairs inspected.

Bardejov district · Long use, including 20th century rural examples. Close study and furnished-room use. The furnishing dates and ownership remain separate from the host building’s history.

## Inspection

A Horizontal (98 × 93 × 47) · B Inclined (78 × 79 × 47) · C Upright (45 × 93 × 47). Dimensions give the generated bounds in centimetres, width × height × depth, including projecting parts.

A has a low horizontal band and a tall flax bundle. B raises the bobbin on two diagonal braces. C puts the small pulley above the wheel. Its rear WebGL view at 360° separates the belt from the turned posts. The `hearth` view shows the inclined form beside the bed. At that distance the thin band is hard to distinguish.

**Accuracy 2** · Frička BK-021 and BK-023 confirm the upright fork, wheel and upper assembly in C. The photographed example stands on a much lighter splayed frame with an open triangular base and sits nearer the stove. HH-18 supports the type. The platform and exact linkage are inferred.

**Realism 2** · Preserve the collars near the rim, recessed hub and distinct crank rod. They give a convincing sense of assembly. The identical turned feet and pristine pedal are more conspicuous close up.

**Coverage 2** · The three layouts span low to high drives. I generated all three from 0° to 360° in 5° steps at seed 107. Belt tangency and linkage assertions passed and the lowest pedal mesh stayed about 29 mm above the floor. Test a seated figure’s knee clearance and watch a complete turn in profile before approving motion.

## Basis and limits

I inspected the Lab Cycles plates [19A](https://zborov-lab.bodikp.chatgpt.site/cycles/19A.jpg), [19B](https://zborov-lab.bodikp.chatgpt.site/cycles/19B.jpg), [19C](https://zborov-lab.bodikp.chatgpt.site/cycles/19C.jpg) at 800 × 600, seed 107, 26° studio camera, and the named daylight views at 896 × 672 using the [room recipes](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/tools/prepare-cycles.mjs). The a0048ba household and plate inputs match c8992f6. My additional Chromium SwiftShader WebGL still used C with `turn=360` (45 × 93 × 47 cm), same seed, 640 × 480, 30° camera aimed at the centre from direction (-0.48, 0.18, -1), fit factor 1.055, neutral lighting without floor shadows.

I compared the assigned photographs visually. I used [research summaries](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/research/interiors/household.md) for HH-18. The household geometry checks passed 100 sampled designs for 19 (maxima of 151 parts, 23152 triangles). All 72 room layout checks passed. Static samples leave continuous motion, exact surface contact and the visitor experience open.

General judge v1 · Independent Codex reviewer. I had seen the catalogue judgment, source notes and furnished studies and had no role in building this model. This individual review adds a changed view and setting. No change in model quality is claimed.
