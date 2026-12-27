---
revision: "c8992f6"
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
comparisons: []
---

# Bedding · Review

[Brief](brief.md) · [Evidence](evidence.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/#objects/06/variants) · [Earlier catalogue review](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/assets/objects/household/versions/base/review.md)

**Photo coverage** · 1 assigned · 0 camera-matched · 0 matched pairs inspected.

Bardejov district · 19th–20th century domestic and display settings. Close study and furnished-room use. The furnishing dates and ownership remain separate from the host building’s history.

## Inspection

A Flat everyday (78 × 25 × 174) · B Folded back (92 × 32 × 188) · C Stacked for display (125 × 52 × 194). Dimensions give the generated bounds in centimetres, width × height × depth, including projecting parts.

A reads as two flat pads above the mattress. B introduces dimples and a pale return across the red cover. C stacks near-identical rounded rectangles. From the other end in WebGL three pillows line up with almost equal gaps. `H2-room` and `H6-room` show the layers inside the rails but even the top pillow holds a rigid profile.

**Accuracy 1** · HH-06 and HH-07 identify the bed and quilt context. IN-18 pp. 67–68 distinguishes festive covers and shows a much higher, looser pile over patterned skirts in Jakubany in 1979. The ordered stack is plausible, but the thin uniform layers and almost entirely plain covers miss defining differences of bulk and fabric.

**Realism 1** · Keep the piping and slight dimples. Flat ends, constant corner radius and very little compression under the upper layers make the quilts look like mattresses even in the room.

**Coverage 1** · The three arrangements illustrate use and display within one narrow treatment of fabric. Test the same quilt on narrow and wide frames with a side view of the return, rail contact and sag under the pillows.

## Basis and limits

I inspected the Lab Cycles plates [06A](https://zborov-lab.bodikp.chatgpt.site/cycles/06A.jpg), [06B](https://zborov-lab.bodikp.chatgpt.site/cycles/06B.jpg), [06C](https://zborov-lab.bodikp.chatgpt.site/cycles/06C.jpg) at 800 × 600, seed 107, 26° studio camera, and the named daylight views at 896 × 672 using the [room recipes](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/tools/prepare-cycles.mjs). The a0048ba household and plate inputs match c8992f6. My additional Chromium SwiftShader WebGL still used C with `width=1.35` (133 × 52 × 194 cm), same seed, 640 × 480, 30° camera aimed at the centre from direction (-0.62, 0.36, -1), fit factor 1.055, neutral lighting without floor shadows.

I compared the assigned photographs visually. I used [research summaries](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/research/interiors/household.md) for HH-07, HH-06. The household geometry checks passed 100 sampled designs for 06 (maxima of 70 parts, 57344 triangles). All 72 room layout checks passed. Static samples leave continuous motion, exact surface contact and the visitor experience open.

General judge v1 · Independent Codex reviewer. I had seen the catalogue judgment, source notes and furnished studies and had no role in building this model. This individual review adds a changed view and setting. No change in model quality is claimed.
