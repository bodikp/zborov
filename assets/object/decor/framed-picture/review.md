---
revision: "c8992f6"
achieved:
  accuracy: 1
  realism: 2
  coverage: 2
comparisons: []
---

# Framed picture · Review

[Brief](brief.md) · [Evidence](evidence.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/#objects/20/variants) · [Earlier catalogue review](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/assets/objects/household/versions/base/review.md)

**Photo coverage** · 3 assigned · 0 camera-matched · 0 matched pairs inspected.

Bardejov district · 19th–20th century, medium varies. Close study and furnished-room use. The furnishing dates and ownership remain separate from the host building’s history.

## Inspection

A Slim portrait (29 × 44 × 4) · B Wide landscape (55 × 32 × 5) · C Deep glazed frame (34 × 39 × 9). Dimensions give the generated bounds in centimetres, width × height × depth, including projecting parts.

A has a narrow gilt line around the cross. B widens for a landscape with the mitres still closed. In C the inner edge casts a broad shadow onto the floral panel. The deeper WebGL example shows the backboard and two wire anchors. In `room` and `H2-home` the pictures clear the openings and mix orientations.

**Accuracy 1** · BK-020 and IN-11 fig. 4 show a dense upper row of inclined devotional images above dishes. BK-039 shows separate large and small pictures around the windows. The model follows that looser placement. Its flat-facing frames, spare geometric motifs and muted landscape convey little of the documented devotional group. HH-19 gives broad context only.

**Realism 2** · Keep the directional grain along each rail and the visible depth of the moulding. On C, haze across the glass and the repeated flower design weaken the apparent detail of the print.

**Coverage 2** · The studies cover narrow, wide and deep cases and two wall settings. Check the same motif at two aspect ratios and view the hanging wire against the wall in section. Try the high angled arrangement with an original period-informed image.

## Basis and limits

I inspected the Lab Cycles plates [20A](https://zborov-lab.bodikp.chatgpt.site/cycles/20A.jpg), [20B](https://zborov-lab.bodikp.chatgpt.site/cycles/20B.jpg), [20C](https://zborov-lab.bodikp.chatgpt.site/cycles/20C.jpg) at 800 × 600, seed 107, 26° studio camera, and the named daylight views at 896 × 672 using the [room recipes](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/tools/prepare-cycles.mjs). The a0048ba household and plate inputs match c8992f6. My additional Chromium SwiftShader WebGL still used C with `depth=9` (34 × 39 × 10 cm), same seed, 640 × 480, 30° camera aimed at the centre from direction (-0.52, 0.28, -1), fit factor 1.055, neutral lighting without floor shadows.

I compared the assigned photographs visually. I used [research summaries](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/research/interiors/household.md) for HH-19. The household geometry checks passed 100 sampled designs for 20 (maxima of 77 parts, 23012 triangles). All 72 room layout checks passed. Static samples leave continuous motion, exact surface contact and the visitor experience open.

General judge v1 · Independent Codex reviewer. I had seen the catalogue judgment, source notes and furnished studies and had no role in building this model. This individual review adds a changed view and setting. No change in model quality is claimed.
