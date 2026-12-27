---
revision: "c8992f6"
achieved:
  accuracy: 1
  realism: 2
  coverage: 1
comparisons: []
---

# Chair · Review

[Brief](brief.md) · [Evidence](evidence.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/#objects/03/variants) · [Earlier catalogue review](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/assets/objects/household/versions/base/review.md)

**Photo coverage** · 0 assigned · 0 camera-matched · 0 matched pairs inspected.

Bardejov district · Rural adoption during the 19th century. Close study and furnished-room use. The furnishing dates and ownership remain separate from the host building’s history.

## Inspection

A Board back (40 × 84 × 40) · B Two rails (43 × 92 × 39) · C Pierced upper board (46 × 98 × 42). Dimensions give the generated bounds in centimetres, width × height × depth, including projecting parts.

The narrow board seams and pegged back on A survive at chair scale. B opens the back into two rails. C retains a light edge within its pierced heart. The low WebGL view shows the lower stretchers still joining the splayed legs. In `H3-room` the front feet sit squarely beside the table, and `H2-home` shows the paired dark chairs from behind.

**Accuracy 1** · HH-04 and HH-13 give a rural seating and kitchen context. The three cuts, common seat frame and painted heart are specific interpretations. The bent hoop chair in neighbouring study BK-020 illustrates why the decoration and framing cannot identify a Frička chair.

**Realism 2** · Keep the plank ends and broad stance. The convincing load path through apron and stretchers offsets the unusually crisp and unworn feet.

**Coverage 1** · Backs vary usefully but every sample shares a similar square timber seat and base. Check a measured local chair and slide the splayed version under the table past its stretcher.

## Basis and limits

I inspected the Lab Cycles plates [03A](https://zborov-lab.bodikp.chatgpt.site/cycles/03A.jpg), [03B](https://zborov-lab.bodikp.chatgpt.site/cycles/03B.jpg), [03C](https://zborov-lab.bodikp.chatgpt.site/cycles/03C.jpg) at 800 × 600, seed 107, 26° studio camera, and the named daylight views at 896 × 672 using the [room recipes](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/tools/prepare-cycles.mjs). The a0048ba household and plate inputs match c8992f6. My additional Chromium SwiftShader WebGL still used C with `splay=6` (52 × 98 × 48 cm), same seed, 640 × 480, 30° camera aimed at the centre from direction (-0.7, -0.25, -1), fit factor 1.055, neutral lighting without floor shadows.

I used [research summaries](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/research/interiors/household.md) for HH-04, HH-13. The household geometry checks passed 100 sampled designs for 03 (maxima of 27 parts, 5764 triangles). All 72 room layout checks passed. Static samples leave continuous motion, exact surface contact and the visitor experience open.

General judge v1 · Independent Codex reviewer. I had seen the catalogue judgment, source notes and furnished studies and had no role in building this model. This individual review adds a changed view and setting. No change in model quality is claimed.
