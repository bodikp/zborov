---
revision: "c8992f6"
achieved:
  accuracy: 1
  realism: 2
  coverage: 1
comparisons: []
---

# Water pail · Review

[Brief](brief.md) · [Evidence](evidence.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/#objects/12/variants) · [Earlier catalogue review](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/assets/objects/household/versions/base/review.md)

**Photo coverage** · 1 assigned · 0 camera-matched · 0 matched pairs inspected.

Bardejov district · Traditional household use, local example undated. Close study and furnished-room use. The furnishing dates and ownership remain separate from the host building’s history.

## Inspection

A Hooped staves (37 × 47 × 30) · B Tapered metal (35 × 44 × 29) · C Low wide pail (45 × 22 × 43). Dimensions give the generated bounds in centimetres, width × height × depth, including projecting parts.

A has three hoops around a tapered wooden body. B catches uneven grey highlights below a rolled lip. C lowers and widens the vessel, with the bail resting forward. In the WebGL view A’s handle turns to the far side with a visible gap at the near lug. `H5-room` places the white pail low against the wall near the iron range.

**Accuracy 1** · BK-022 shows a smaller high-hung banded vessel and another handled vessel below. Its suspension hardware is hard to resolve. EL-04 p. 226 supports the yard well and pump. Neither this nor the HH-13 context establishes these three specific materials and bails for a house.

**Realism 2** · Preserve the separate grip and pivot washers. Their scale, the thickness of the rim and floor contact convince in use, although the repeating grain on A resembles a continuous wrap.

**Coverage 1** · Several vessels illustrate floor use and changing handle angles. A suspended placement is still missing from this inspection. Check a hanging pail on a peg through the full swing against the rim and wall.

## Basis and limits

I inspected the Lab Cycles plates [12A](https://zborov-lab.bodikp.chatgpt.site/cycles/12A.jpg), [12B](https://zborov-lab.bodikp.chatgpt.site/cycles/12B.jpg), [12C](https://zborov-lab.bodikp.chatgpt.site/cycles/12C.jpg) at 800 × 600, seed 107, 26° studio camera, and the named daylight views at 896 × 672 using the [room recipes](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/tools/prepare-cycles.mjs). The a0048ba household and plate inputs match c8992f6. My additional Chromium SwiftShader WebGL still used A with `swing=90` (37 × 32 × 35 cm), same seed, 640 × 480, 30° camera aimed at the centre from direction (-0.55, 0.75, -1), fit factor 1.055, neutral lighting without floor shadows.

I compared the assigned photographs visually. I used [research summaries](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/research/interiors/household.md) for HH-13. The household geometry checks passed 100 sampled designs for 12 (maxima of 36 parts, 5072 triangles). All 72 room layout checks passed. Static samples leave continuous motion, exact surface contact and the visitor experience open.

General judge v1 · Independent Codex reviewer. I had seen the catalogue judgment, source notes and furnished studies and had no role in building this model. This individual review adds a changed view and setting. No change in model quality is claimed.
