---
revision: cast-2
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
---

# Dairy cow · Base

[Brief](brief.md) · [Evidence](evidence.json) · [Recipe](../../../../../docs/cast.md)

Retain for isolated Lab use and fitting. The close photographic goal remains open. No resident, village, era or route has been evaluated. Coverage is selective because only a subset of the combinations and loading conditions received visual inspection.

## Life judge v1

An independent reviewer inspected the first pass before reading its source credits. They examined the sequence of 197 frames at reduced size, selected native frames and the reserved profile. This was a 15 fps contact sheet video with each subject framed in 320 × 320 pixels using the Lab CPU renderer. Shorter sequences hold their final frame. The review included separate Blender portraits for the people.

- **Still realism — Fail.** The blunt hooves and straight forelegs weaken the impression of mass at 0 s.
- **Motion realism — Unverified.** The body transmitted little load to the legs at 5.60–6.93 s. Continuous normal-speed viewing and the visual loop seam remain unverified.
- **Appearance accuracy — Pass.** The judgment covers the generic role or species only. The model source establishes the transferred form.
- **Behaviour accuracy — Partial.** The intended action is recognizable. No independent gait footage was used.

## Second pass

Added supported vertical motion at the hips and decoupled the forelegs from neck pitch. Sampled grazing poses put the muzzle within about 1.5 cm of the floor. These edits were checked by the builder. The independent verdict above applies to the first pass. The latest version has no independent photographic pass. Check the neck silhouette from behind and compare hoof placement with a real four-beat walk.

The candidate is based on b447887. Its GLB SHA-256 is `9cecd6dd0d0879ff78afc3f7fdab959c7a8b894678324a90cf9ab1fdab50e2b4`. Reproduce stills and samples using `node tools/check-cast.mjs --capture` after building. The current action order and sample times are in the recipe. CPU rendering does not establish WebGL appearance or device frame rate.
