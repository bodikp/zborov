---
revision: 1561af3
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
comparisons: []
---

# Dairy cow · Base

**Photo coverage** · 0 assigned · 0 camera-matched · 0 matched pairs inspected. No photographic assignment for this version.

## Reinspection · 1561af3

Life judge v1. I returned as the independent Codex reviewer with prior findings known. I reopened the WebGL stills at the sizes below. Normal-speed movement remains unverified.

The forehead blaze in Watch and white flank band in Walk agree with the packed coat map. That supports a plausible dairy type, A1. Smooth tubular legs give away the profile despite a clear grazing posture, R1. The muzzle nearly leaves the mid Graze close view. C1 covers a single animal and selected angles.

## 1561af3 · Cow · base

Independent Codex reviewer for Life, no authorship. Life judge v1. I saw viewer hints before stills and the earlier review before inspecting playback sheets. Chromium WebGL 2 on Mesa llvmpipe, unmarked Lab canvas, 560 × 440, default studio lighting and level ground. Phase runs from 0 to 1000 on the paused Lab slider. No Cycles or visitor claim.

Keep the undated dairy cow for isolated Lab inspection. A1 for recognizable species features supported by the transferred rig. R1 for the readable stance with conspicuous close details. C1 for selected poses across all three actions. Photographic realism and representative motion coverage remain open. No local identity, period or route is implied.

Reproduce at `#animals/cow/body`. Watch at phase 0 includes body, front, face and reserved side. For Watch, Walk and Graze, inspect the side at 0, 250, 500, 750 and 1000, with the head at mid Walk and mid Graze.

| WebGL clip and local time | Finding |
| --- | --- |
| Watch, 0–5.60 s | At 0 s the straight forelegs end in blunt, nearly undivided dark blocks. The frontal view shows the tapering white blaze, small horns and broad ears. The side separates the udder and narrow hanging tail. |
| Walk, 0–1.53 s | At 0.77 s one foreleg reaches past the other. The barrel stays nearly level in the sampled stances. The far hoof is hard to separate from the near hoof as the legs cross. |
| Graze, 0–6.00 s | At 3.00 s the muzzle meets its shadow ahead of both forefeet. The neck sweeps down in a nearly uniform arc while all four feet appear planted. |

**Still realism — Fail** at close scale. **Appearance accuracy — Partial.** The irregular white midsection and second white patch over the rump match RB-COW. The packed `cow.glb` base colour and geometry are production evidence only. **Behaviour accuracy — Partial** for the three legible actions as posed. No independent gait take was assigned. **Motion realism — Unverified.** The end samples resemble the starts, but these static comparisons cannot establish pacing, release, weight transfer or a seamless repeat.

Separately, I inspected the CPU frame sheets from `node tools/check-cast.mjs --capture`, 320 × 320 at 15 fps in registry order. Chromium replayed the combined reel twice at 1× via `tools/play-life.py`. There were 388/394 callbacks and 6 reported drops. Both passes together covered all 197 frame positions. The white belt stays almost level through the short walk. All four legs remain below the body as the muzzle lowers. I reviewed discrete frames. The cuts between actions do not test individual loop seams.

The GLB matches the cast-2 hash below. The earlier hoof concern persists. Compare front hoof spread and shoulder drop against a walking cow from a low oblique angle. A first-pass comparison under matched lighting was unavailable, so no improvement or regression is claimed.

## Earlier record · cast-2 · A1/R1/C1

[Brief](brief.md) · [Evidence](evidence.json) · [Recipe](../../../../life/cast.md)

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
