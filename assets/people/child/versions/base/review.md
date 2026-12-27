---
revision: cast-2
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
---

# Child · Base

[Brief](brief.md) · [Evidence](evidence.json) · [Recipe](../../../../../docs/cast.md)

Retain for isolated Lab use and fitting. The close photographic goal remains open. No resident, village, era or route has been evaluated. Coverage is selective because only a subset of the combinations and loading conditions received visual inspection.

## Life judge v1

An independent reviewer inspected the first pass before reading its source credits. They examined the sequence of 197 frames at reduced size, selected native frames and the reserved profile. This was a 15 fps contact sheet video with each subject framed in 320 × 320 pixels using the Lab CPU renderer. Shorter sequences hold their final frame. The review included separate Blender portraits for the people.

- **Still realism — Fail.** The shoulders looked broad and the haircut resembled a solid cap at 0 s.
- **Motion realism — Unverified.** At 0.33 s the gait still resembled the two adult performances. Continuous normal-speed viewing and the visual loop seam remain unverified.
- **Appearance accuracy — Partial.** The judgment covers the generic role or species only. The apparent age is uncertain.
- **Behaviour accuracy — Partial.** The source captures the general gesture. Retargeting changes its weight and reach.

## Second pass

Narrowed the shoulders, softened the brow and adjusted head proportions. Reduced the finger spread. These edits were checked by the builder. The independent verdict above applies to the first pass. The latest version has no independent photographic pass. Inspect step timing and rear-foot release against a real age-appropriate reference. An adult performance at 1.16× remains an approximation.

The candidate is based on b447887. Its GLB SHA-256 is `dfb77fc0d1b8125fb86e3e2771e84c375b9f77861ffb22ed2885b210ffc15858`. Reproduce stills and samples using `node tools/check-cast.mjs --capture` after building. The current action order and sample times are in the recipe. CPU rendering does not establish WebGL appearance or device frame rate.
