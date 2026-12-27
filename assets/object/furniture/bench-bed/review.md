---
revision: "c8992f6"
achieved:
  accuracy: 2
  realism: 2
  coverage: 1
comparisons: []
---

# Bench and pull-out bed · Review

[Brief](brief.md) · [Evidence](evidence.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/#objects/02/variants) · [Earlier catalogue review](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/assets/objects/household/versions/base/review.md)

**Photo coverage** · 1 assigned · 0 camera-matched · 0 matched pairs inspected.

Bardejov district · 19th–20th century comparisons. Close study and furnished-room use. The furnishing dates and ownership remain separate from the host building’s history.

## Inspection

A Backless (135 × 43 × 38) · B Pierced backrest (170 × 94 × 43) · C Pull-out sleeping bench (196 × 101 × 80). Dimensions give the generated bounds in centimetres, width × height × depth, including projecting parts.

A shows pinned apron ends and a low stretcher. Daylight passes through B’s cutouts. On C the paler and darker boards alternate above a second set of legs. WebGL shows a wider bed at full extension with a convincing front bearer. `H2-home` seats A and B at adjacent walls, clear of the window openings.

**Accuracy 2** · IN-13 (p. 101) identifies sleeping benches along the walls in Frička. HH-03 gives the wider type. BK-025 shows a shaped crest over many narrow pierced uprights. Preserve that distinction from the three broad hearts on B. The photograph cannot identify C’s linkage.

**Realism 2** · The cut edges have depth, and the sliding section reads as supported even when open. The immaculate repeated back panels betray construction by repetition.

**Coverage 1** · Dining and sleeping forms are present, but the room views show ordinary seats. Test a full pull and return beside a doorway, watching slat overlap, leg clearance and the door swing.

## Basis and limits

I inspected the Lab Cycles plates [02A](https://zborov-lab.bodikp.chatgpt.site/cycles/02A.jpg), [02B](https://zborov-lab.bodikp.chatgpt.site/cycles/02B.jpg), [02C](https://zborov-lab.bodikp.chatgpt.site/cycles/02C.jpg) at 800 × 600, seed 107, 26° studio camera, and the named daylight views at 896 × 672 using the [room recipes](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/tools/prepare-cycles.mjs). The a0048ba household and plate inputs match c8992f6. My additional Chromium SwiftShader WebGL still used C with `extension=100` (196 × 101 × 87 cm), same seed, 640 × 480, 30° camera aimed at the centre from direction (-0.9, 0.26, 1), fit factor 1.055, neutral lighting without floor shadows.

I compared the assigned photographs visually. I used [research summaries](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/research/interiors/household.md) for HH-03. The household geometry checks passed 100 sampled designs for 02 (maxima of 107 parts, 27468 triangles). All 72 room layout checks passed. Static samples leave continuous motion, exact surface contact and the visitor experience open.

General judge v1 · Independent Codex reviewer. I had seen the catalogue judgment, source notes and furnished studies and had no role in building this model. This individual review adds a changed view and setting. No change in model quality is claimed.
