---
revision: cast-2
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
---

# Woman · Base

[Brief](brief.md) · [Evidence](evidence.json) · [Recipe](../../../../../docs/cast.md)

Retain for isolated Lab use and fitting. The close photographic goal remains open. No resident, village, era or route has been evaluated. Coverage is selective because only a subset of the combinations and loading conditions received visual inspection.

## Life judge v1

An independent reviewer inspected the first pass before reading its source credits. They examined the sequence of 197 frames at reduced size, selected native frames and the reserved profile. This was a 15 fps contact sheet video with each subject framed in 320 × 320 pixels using the Lab CPU renderer. Shorter sequences hold their final frame. The review included separate Blender portraits for the people.

- **Still realism — Fail.** The first portrait had bright blue-green irises, a hard hairline and rough eyelid edges at 0 s.
- **Motion realism — Unverified.** The skirt creased sharply over the leading knee at 0.33–0.40 s. The ponytail followed the head rigidly at 5.60–5.73 s. Continuous normal-speed viewing and the visual loop seam remain unverified.
- **Appearance accuracy — Pass.** The judgment covers the generic role or species only. The model source establishes the transferred form.
- **Behaviour accuracy — Partial.** The source captures the general gesture. Retargeting changes its weight and reach.

## Second pass

Switched to a brown iris and isolated the eyeball from the eyelid morph. Softened the hand pose. These edits were checked by the builder. The independent verdict above applies to the first pass. The latest version has no independent photographic pass. Inspect the knee and hair silhouette from the side during a bend. Cloth and hair do not have independent dynamics.

The candidate is based on b447887. Its GLB SHA-256 is `e9b3d8a5ff9b0993bbb4c748826ec30621fbdd3f47deccaff4d94d4e570df197`. Reproduce stills and samples using `node tools/check-cast.mjs --capture` after building. The current action order and sample times are in the recipe. CPU rendering does not establish WebGL appearance or device frame rate.
