---
revision: 1561af3
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
comparisons: []
---

# Bay horse · Base

**Photo coverage** · 0 assigned · 0 camera-matched · 0 matched pairs inspected. No photographic assignment for this version.

## Reinspection · 1561af3

Life judge v1. I returned as the independent Codex reviewer with prior findings known. I reopened the WebGL stills at the sizes below. Normal-speed movement remains unverified.

The bay body and dark mane are plausible and agree with the source coat map, A1. At mid Graze the curve of the neck reads well. In the Walk profile the stiff thin tail and rodlike forelegs break the impression, R1. C1 covers one animal with selected head and full-body views.

## 1561af3 · Horse · base

Independent Codex reviewer for Life, no authorship. Life judge v1. I saw viewer hints before stills and the earlier review before inspecting playback sheets. Chromium WebGL 2 on Mesa llvmpipe, unmarked Lab canvas, 560 × 440, default studio lighting and level ground. Phase runs from 0 to 1000 on the paused Lab slider. No Cycles or visitor claim.

Keep the undated bay horse for isolated Lab inspection. A1 for recognizable species features supported by the transferred rig. R1 for the readable stance with conspicuous close details. C1 for selected poses across all three actions. Photographic realism and representative motion coverage remain open. No local identity, period or route is implied.

Reproduce at `#animals/horse/body`. Watch at phase 0 includes body, front, face and reserved side. For Watch, Walk and Graze, inspect the side at 0, 250, 500, 750 and 1000, with the head at mid Walk and mid Graze.

| WebGL clip and local time | Finding |
| --- | --- |
| Watch, 0–5.60 s | At 0 s the profile shows an almost constant-width tail ending in a flat cut. The tapering ears and dark nostrils read well from the front. The mane merges into a smooth dark band. |
| Walk, 0–1.27 s | At 0.63 s one forehoof projects well ahead of the other. The narrow hooves and smooth fetlocks give little visual indication of compression. |
| Graze, 0–6.00 s | The muzzle approaches the floor by 3.00 s, with a narrow gap above its shadow. The neck pinches sharply behind the poll, much clearer in profile than in the head crop. |

**Still realism — Fail** at close scale. **Appearance accuracy — Partial.** The mottled brown flank, dark points and black mane agree with RB-HORSE. The packed `horse.glb` base colour and geometry are production evidence only. **Behaviour accuracy — Partial** for the three legible actions as posed. No independent gait take was assigned. **Motion realism — Unverified.** The end samples resemble the starts, but these static comparisons cannot establish pacing, release, weight transfer or a seamless repeat.

Separately, I inspected the CPU frame sheets from `node tools/check-cast.mjs --capture`, 320 × 320 at 15 fps in registry order. Chromium replayed the combined reel twice at 1× via `tools/play-life.py`. There were 376/386 callbacks and 10 reported drops. Both passes together covered all 193 frame positions. The tail changes angle during Watch but retains a single solid outline. The neck folds down sharply during Graze. I reviewed discrete frames. The cuts between actions do not test individual loop seams.

The GLB matches the cast-2 hash below. The earlier solid tail tip persists. Track the shoulder and fetlock in profile and compare the tail from behind against an independent walk. A first-pass comparison under matched lighting was unavailable, so no improvement or regression is claimed.

## Earlier record · cast-2 · A1/R1/C1

[Brief](brief.md) · [Evidence](evidence.json) · [Recipe](../../../../life/cast.md)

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
