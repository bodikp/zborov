---
revision: 1561af3
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
comparisons: []
---

# Woman · Base

**Photo coverage** · 0 assigned · 0 camera-matched · 0 matched pairs inspected. No photographic assignment for this version.

## Reinspection · 1561af3

Life judge v1. I returned as the independent Codex reviewer with prior findings known. I reopened the WebGL stills at the sizes below. Normal-speed movement remains unverified.

A1 for a plausible adult in fitted clothes. At mid Laugh the teeth read as one strip. At mid Stretch the blouse stripes zigzag across the torso, even though the pattern reads clearly in the map. Those close details keep realism at R1. C1 covers selected combinations, including the overlapping shoes in the Walk profile.

## 1561af3 · Woman · base

Independent Codex reviewer for Life, no authorship. Life judge v1. I saw viewer hints in setup and prior findings before finishing the variant and playback comparisons. Chromium WebGL 2 on Mesa llvmpipe, unmarked Lab canvas, 560 × 440, default studio lighting and level ground. Phase runs from 0 to 1000 on the paused Lab slider. No Cycles or visitor claim.

Keep the undated woman as an isolated fitting study. A1 for a plausible generic figure, R1 for readable poses with synthetic skin and hair boundaries, C1 for four selected combinations. No local identity, period or navigation claim. A photographic pass and broader coverage remain open.

Reproduce from `#people/woman/body`. For each successive action below, use the corresponding zero-based index 0–3 for each selector in [asset.json](asset.json), wrapping each short list at its end. I inspected body at 0, 250, 500, 750 and 1000. Face and detail use 0 for Walk, 500 for the others. The reserved side uses the default Walk at 0. Changing the settings together makes it difficult to isolate the effect of one parameter.

| WebGL clip and local time | Finding |
| --- | --- |
| Walk, 0–1.17 s | The first portrait has brown irises, a sharp hairline and an almost fixed forward stare. The side view reveals the ponytail and overlapping black shoes. The striped blouse forms angular bends over the chest and the skirt hem has a central notch. |
| Wave, 0–2.57 s | At 1.28 s the chestnut bob masks one eye and crosses the nose. The T-shirt sleeve ends and upturned palms stay distinct. |
| Laugh, 0–5.73 s | At 2.87 s the dark hair frames an upturned chin. A dark shape projects against the blue shirt above the spread fingers. Its origin is unclear from the front. |
| Stretch, 0–2.40 s | At 1.20 s a light triangular patch appears at the centre of the skirt hem. The striped sleeves bend sharply at the armpits. |

**Still realism — Fail. Appearance accuracy — Partial.** Compared MH-BODY’s packed rig and MH-FIT clothing maps in `woman.glb` with those views. The narrow stripes, blue graphic shirt and denim agree with the packed maps. **Behaviour accuracy — Partial** for the transferred action types only. The body tracks correspond to CMU-143_32, CMU-143_25, CMU-79_70 and CMU-143_30 in table order. I checked the packed clips and source assignments, without raw BVH comparison or independent face and hand performance.

**Motion realism — Unverified.** As a separate CPU check, I inspected frame sheets from two 1× Chromium plays of the default 320 × 320 sequence at 15 fps, generated with `node tools/check-cast.mjs --capture` and replayed as one repeated reel via `tools/play-life.py`. 333/360 callbacks, 15 drops. Together the repeats exposed all 180 source positions. The leading knee pulls the hem obliquely during the first step. The full-body CPU view hides finer eyelid detail. The cuts join different actions. No uninterrupted visual appraisal of cadence or individual loop seams.

The GLB matches the cast-2 hash below. The brown iris agrees with the recorded revision. Recheck the skirt opening side-on during Walk at 0.33–0.40 s and Stretch at 1.20 s to distinguish a fold from a fit defect. No aligned first-pass pair supports a regression claim.

## Earlier record · cast-2 · A1/R1/C1

[Brief](brief.md) · [Evidence](evidence.json) · [Recipe](../../../../life/cast.md)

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
