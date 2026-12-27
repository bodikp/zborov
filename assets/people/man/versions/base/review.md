---
revision: cast-2
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
---

# Man · Base

[Brief](brief.md) · [Evidence](evidence.json) · [Recipe](../../../../../docs/cast.md)

Retain for isolated Lab use and fitting. The close photographic goal remains open. No resident, village, era or route has been evaluated. Coverage is selective because only a subset of the combinations and loading conditions received visual inspection.

## Life judge v1

An independent reviewer inspected the first pass before reading its source credits. They examined the sequence of 197 frames at reduced size, selected native frames and the reserved profile. This was a 15 fps contact sheet video with each subject framed in 320 × 320 pixels using the Lab CPU renderer. Shorter sequences hold their final frame. The review included separate Blender portraits for the people.

- **Still realism — Fail.** The sharp hairline and smooth cheeks show in the portrait at 0 s.
- **Motion realism — Unverified.** The spread fingers passing the pelvis at 0.27–0.40 s read as a fixed hand. Continuous normal-speed viewing and the visual loop seam remain unverified.
- **Appearance accuracy — Pass.** The judgment covers the generic role or species only. The model source establishes the transferred form.
- **Behaviour accuracy — Partial.** The source captures the general gesture. Retargeting changes its weight and reach.

## Second pass

Reduced finger spacing and added knuckle flexion. The head now looks ahead while walking. These edits were checked by the builder. The independent verdict above applies to the first pass. The latest version has no independent photographic pass. Check palm clearance from behind at the bottom of the arm swing.

The candidate is based on b447887. Its GLB SHA-256 is `b4be6d72c11fdae51008f679a36d219b6c46a6338428126b9a8ccaf87aa2b44c`. Reproduce stills and samples using `node tools/check-cast.mjs --capture` after building. The current action order and sample times are in the recipe. CPU rendering does not establish WebGL appearance or device frame rate.
