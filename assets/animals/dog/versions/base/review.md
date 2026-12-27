---
revision: 1561af3
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
comparisons: []
---

# Beagle · Dog · Base

**Photo coverage** · 0 assigned · 0 camera-matched · 0 matched pairs inspected. No photographic assignment for this version.

## Reinspection · 1561af3

Life judge v1. I returned as the independent Codex reviewer with prior findings known. I reopened the WebGL stills at the sizes below. Normal-speed movement remains unverified.

The tan ears and dark saddle agree with the packed map and suggest the intended beagle, A1. At mid Walk the upright tail has little taper. At mid Sniff the near ear looks like a smooth paddle and the toes separate by thin grooves, R1. C1 covers one coat and selected poses.

## 1561af3 · Dog · base

Independent Codex reviewer for Life, no authorship. Life judge v1. I saw viewer hints before stills and the earlier review before inspecting playback sheets. Chromium WebGL 2 on Mesa llvmpipe, unmarked Lab canvas, 560 × 440, default studio lighting and level ground. Phase runs from 0 to 1000 on the paused Lab slider. No Cycles or visitor claim.

Keep the undated beagle for isolated Lab inspection. A1 for recognizable species features supported by the transferred rig. R1 for the readable stance with conspicuous close details. C1 for selected poses across all three actions. Photographic realism and representative motion coverage remain open. No local identity, period or route is implied.

Reproduce at `#animals/dog/body`. Watch at phase 0 includes body, front, face and reserved side. For Watch, Walk and Sniff, inspect the side at 0, 250, 500, 750 and 1000, with the head at mid Walk and mid Sniff.

| WebGL clip and local time | Finding |
| --- | --- |
| Watch, 0–5.60 s | At 0 s the far ear narrows to a thin strip under the jaw in the head view. From the front both ears are broad. The raised white tail and rounded paws read clearly from the side. |
| Walk, 0–0.93 s | At 0.47 s the forelegs have exchanged positions. The white paw tips merge with the lower legs and show little articulation at the ground. |
| Sniff, 0–6.00 s | At 3.00 s a sliver of space separates nose and shadow. The ears tip forward together while the back and upright tail retain much of the standing outline. |

**Still realism — Fail** at close scale. **Appearance accuracy — Partial.** The white stripe between the eyes, tan shoulder patch and dark saddle agree with RB-DOG. The packed `dog.glb` base colour and geometry are production evidence only. **Behaviour accuracy — Partial** for the three legible actions as posed. No independent gait take was assigned. **Motion realism — Unverified.** The end samples resemble the starts, but these static comparisons cannot establish pacing, release, weight transfer or a seamless repeat.

Separately, I inspected the CPU frame sheets from `node tools/check-cast.mjs --capture`, 320 × 320 at 15 fps in registry order. Chromium replayed the combined reel twice at 1× via `tools/play-life.py`. There were 372/378 callbacks and 4 reported drops. Both passes together covered all 189 frame positions. The head turns in Watch. In Sniff the ears move forward with the head while the tail stays high. I reviewed discrete frames. The cuts between actions do not test individual loop seams.

The GLB matches the cast-2 hash below. The earlier ear concern persists. Follow the far ear and rear paw from a low opposite quarter through the sniff and a full stride beside a real take. A first-pass comparison under matched lighting was unavailable, so no improvement or regression is claimed.

## Earlier record · cast-2 · A1/R1/C1

[Brief](brief.md) · [Evidence](evidence.json) · [Recipe](../../../../life/cast.md)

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
