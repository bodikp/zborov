---
revision: 1561af3
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
comparisons: []
---

# Child · Base

**Photo coverage** · 0 assigned · 0 camera-matched · 0 matched pairs inspected. No photographic assignment for this version.

## Reinspection · 1561af3

Life judge v1. I returned as the independent Codex reviewer with prior findings known. I reopened the WebGL stills at the sizes below. Normal-speed movement remains unverified.

The scale of head to body suggests a child, though the squared brow and shoulders at mid Wave make age hard to place, A1. The bib straps are clear at mid Laugh but the fringe hides an eye and the fingers look flat against the chest, R1. C1 covers a few coupled changes of clothes, hair and pose.

## 1561af3 · Child · base

Independent Codex reviewer for Life, no authorship. Life judge v1. I saw viewer hints in setup and prior findings before finishing the variant and playback comparisons. Chromium WebGL 2 on Mesa llvmpipe, unmarked Lab canvas, 560 × 440, default studio lighting and level ground. Phase runs from 0 to 1000 on the paused Lab slider. No Cycles or visitor claim.

Keep the undated child as an isolated fitting study. A1 for a plausible generic figure, R1 for readable poses with synthetic skin and hair boundaries, C1 for four selected combinations. No local identity, period or navigation claim. A photographic pass and broader coverage remain open.

Reproduce from `#people/child/body`. For each successive action below, use the corresponding zero-based index 0–3 for each selector in [asset.json](asset.json), wrapping each short list at its end. I inspected body at 0, 250, 500, 750 and 1000. Face and detail use 0 for Walk, 500 for the others. The reserved side uses the default Walk at 0. Changing the settings together makes it difficult to isolate the effect of one parameter.

| WebGL clip and local time | Finding |
| --- | --- |
| Walk, 0–1.01 s | At 0 s the broad brow and solid fringe frame wide forward-facing eyes. The shirt collar and belt read clearly, but the square shoulders make age ambiguous. In profile the sneakers almost overlap as one heel lifts. |
| Wave, 0–2.21 s | At 1.11 s both open hands rise well above the crown. The long blue sleeves form sharply bent elbows, and the short side part has a cutout edge. |
| Laugh, 0–4.94 s | At 2.47 s the black bob obscures one eye even with the head tipped back. Spread fingers overlap the bib and the straps stay flat. |
| Stretch, 0–2.07 s | At 1.03 s the striped collar tilts with the neck. The sleeves keep long continuous stripes along the extended arms. |

**Still realism — Fail. Appearance accuracy — Partial.** Compared MH-BODY’s packed rig and MH-FIT clothing maps in `child.glb` with those views. The blue jersey emblem and overalls agree with the maps. The apparent age is uncertain. The 1.16× adult retarget supplies no child gait reference. **Behaviour accuracy — Partial** for the transferred action types only. The body tracks correspond to CMU-143_32, CMU-143_25, CMU-79_70 and CMU-143_30 in table order. I checked the packed clips and source assignments, without raw BVH comparison or independent face and hand performance.

**Motion realism — Unverified.** As a separate CPU check, I inspected frame sheets from two 1× Chromium plays of the default 320 × 320 sequence at 15 fps, generated with `node tools/check-cast.mjs --capture` and replayed as one repeated reel via `tools/play-life.py`. 292/314 callbacks, seven drops. Between repeats all 157 source positions were visible. The forward lean in Walk and the deep bend and rebound in Laugh resemble the adult poses. The cuts join different actions. No uninterrupted visual appraisal of cadence or individual loop seams.

The GLB matches the cast-2 hash below. The cap-like fringe persists. Compare heel release and shoulder motion at a third of the first stride with an age-appropriate side take. No aligned first-pass pair supports a regression claim.

## Earlier record · cast-2 · A1/R1/C1

[Brief](brief.md) · [Evidence](evidence.json) · [Recipe](../../../../life/cast.md)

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
