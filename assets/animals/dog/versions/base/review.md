---
revision: cast-2
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
---

# Beagle · Dog · Base

[Brief](brief.md) · [Evidence](evidence.json) · [Recipe](../../../../../docs/cast.md)

Retain for isolated Lab use and fitting. The close photographic goal remains open. No resident, village, era or route has been evaluated. Coverage is selective because only a subset of the combinations and loading conditions received visual inspection.

## Life judge v1

An independent reviewer inspected the first pass before reading its source credits. They examined the sequence of 197 frames at reduced size, selected native frames and the reserved profile. This was a 15 fps contact sheet video with each subject framed in 320 × 320 pixels using the Lab CPU renderer. Shorter sequences hold their final frame. The review included separate Blender portraits for the people.

- **Still realism — Fail.** The far ear looked thin in the head view at 0 s.
- **Motion realism — Unverified.** The tail swung independently at 0–0.73 s. Check the rear paw at 5.93 s. Continuous normal-speed viewing and the visual loop seam remain unverified.
- **Appearance accuracy — Pass.** The judgment covers the generic role or species only. The model source establishes the transferred form.
- **Behaviour accuracy — Partial.** The intended action is recognizable. No independent gait footage was used.

## Second pass

Damped the tail, added a vertical weight shift and compensated the stance legs. The snout clears the ground by about 2–3 cm at sampled lowered poses. These edits were checked by the builder. The independent verdict above applies to the first pass. The latest version has no independent photographic pass. Check ear hang and paw loading from the other side during the sniff.

The candidate is based on b447887. Its GLB SHA-256 is `d3e84b636b52212becb41c3ada5a653dfe9f85819a50195de66c5db0aa8ec70d`. Reproduce stills and samples using `node tools/check-cast.mjs --capture` after building. The current action order and sample times are in the recipe. CPU rendering does not establish WebGL appearance or device frame rate.
