---
revision: cast-2
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
---

# Bay horse · Base

[Brief](brief.md) · [Evidence](evidence.json) · [Recipe](../../../../../docs/cast.md)

Retain for isolated Lab use and fitting. The close photographic goal remains open. No resident, village, era or route has been evaluated. Coverage is selective because only a subset of the combinations and loading conditions received visual inspection.

## Life judge v1

An independent reviewer inspected the first pass before reading its source credits. They examined the sequence of 197 frames at reduced size, selected native frames and the reserved profile. This was a 15 fps contact sheet video with each subject framed in 320 × 320 pixels using the Lab CPU renderer. Shorter sequences hold their final frame. The review included separate Blender portraits for the people.

- **Still realism — Fail.** The tail tip has a solid edge in the first profile.
- **Motion realism — Unverified.** At 0–0.67 s the tail appeared to move as one piece. Hoof loading looked weak at 5.60–6.93 s. Continuous normal-speed viewing and the visual loop seam remain unverified.
- **Appearance accuracy — Pass.** The judgment covers the generic role or species only. The model source establishes the transferred form.
- **Behaviour accuracy — Partial.** The intended action is recognizable. No independent gait footage was used.

## Second pass

Changed phase and amplitude along the tail. Added hip displacement with leg compensation. Sampled grazing muzzle clearance is about 2–3 cm. These edits were checked by the builder. The independent verdict above applies to the first pass. The latest version has no independent photographic pass. Check the shoulder and hoof release in a tracking side view. The coat and mane have no independent hair simulation.

The candidate is based on b447887. Its GLB SHA-256 is `d420f614b4e6339237967b2707906da6fd2af90f73c728faf94ea0eb9133ff83`. Reproduce stills and samples using `node tools/check-cast.mjs --capture` after building. The current action order and sample times are in the recipe. CPU rendering does not establish WebGL appearance or device frame rate.
