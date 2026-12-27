---
revision: "c8992f6"
achieved:
  accuracy: 2
  realism: 2
  coverage: 2
comparisons: []
---

# Pendant bulb · Review

[Brief](brief.md) · [Evidence](evidence.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/#objects/18/variants) · [Earlier catalogue review](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/assets/objects/household/versions/base/review.md)

**Photo coverage** · 1 assigned · 0 camera-matched · 0 matched pairs inspected.

Bardejov district · 20th century, conditional on a connection. Close study and furnished-room use. The furnishing dates and ownership remain separate from the host building’s history.

## Inspection

A Short bare (9 × 43 × 9) · B Long cord over table (11 × 106 × 11) · C Shallow shade (32 × 78 × 32). Dimensions give the generated bounds in centimetres, width × height × depth, including projecting parts.

A shows a bright filament below a white socket. The long braid on B remains distinct down to the unlit bulb. Looking below C in WebGL reveals the filament and dark edge hidden from above in Cycles. `H5-home` shows A seated against the beam. `H3-home` shows the shallow shade over a table, with the top fixing cropped.

**Accuracy 2** · The short drop and single globe beneath a beam agree broadly with the undated Nižný Tvarožec image IN-11, fig. 4. The globe looks larger there and the shade is speculative. HH-17 supplies lighting context. EL-04 p. 226 and the EL-03 record for Poliakovce place local connections in 1956. Treat each installation, especially in a 1955 layout, as conditional on separate evidence of power at that address.

**Realism 2** · Keep the taper into the socket and cord, and the blue rolled edge. The threads are unusually exposed. The clear envelope almost disappears under bright studio light.

**Coverage 2** · Short, long and shaded fittings illustrate several distinct installations. At seed 107 all three had identical mesh names, vertex positions, indices and world matrices with lit set to 0 and 1. Confirm the ceiling route above the shade and compare the filament in a dim room.

## Basis and limits

I inspected the Lab Cycles plates [18A](https://zborov-lab.bodikp.chatgpt.site/cycles/18A.jpg), [18B](https://zborov-lab.bodikp.chatgpt.site/cycles/18B.jpg), [18C](https://zborov-lab.bodikp.chatgpt.site/cycles/18C.jpg) at 800 × 600, seed 107, 26° studio camera, and the named daylight views at 896 × 672 using the [room recipes](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/tools/prepare-cycles.mjs). The a0048ba household and plate inputs match c8992f6. My additional Chromium SwiftShader WebGL still used C with `lit=0` (32 × 78 × 32 cm), same seed, 640 × 480, 30° camera aimed at the centre from direction (-0.52, -0.44, -1), fit factor 1.055, neutral lighting without floor shadows.

I compared the assigned photographs visually. I used [research summaries](https://github.com/bodikp/zborov/blob/c8992f65bb11d423dd7a45c9502be08a369f3e69/research/interiors/household.md) for EL-03, HH-17. The household geometry checks passed 100 sampled designs for 18 (maxima of 16 parts, 12160 triangles). All 72 room layout checks passed. Static samples leave continuous motion, exact surface contact and the visitor experience open.

General judge v1 · Independent Codex reviewer. I had seen the catalogue judgment, source notes and furnished studies and had no role in building this model. This individual review adds a changed view and setting. No change in model quality is claimed.
