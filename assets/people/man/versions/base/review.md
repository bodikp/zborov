---
revision: 1561af3
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
comparisons: []
---

# Man · Base

**Photo coverage** · 0 assigned · 0 camera-matched · 0 matched pairs inspected. No photographic assignment for this version.

## Reinspection · 1561af3

Life judge v1. I returned as the independent Codex reviewer with prior findings known. I reopened the WebGL stills at the sizes below. Normal-speed movement remains unverified.

A1 for the plausible adult proportions in the Walk profile. The raised heel and open hands at mid Wave read clearly, but the red stripes turn through sharp corners at the elbows and the hairline breaks into teeth in portrait, R1. C1 covers selected poses and outfits. The packed cloth map confirms the pattern only.

## 1561af3 · Man · base

Independent Codex reviewer for Life, no authorship. Life judge v1. I saw the viewer’s inspection hints before stills and the prior review before inspecting playback sheets. Chromium WebGL 2 on Mesa llvmpipe, unmarked Lab canvas, 560 × 440, default studio lighting and level ground. Phase runs from 0 to 1000 on the paused Lab slider. No Cycles or visitor claim.

Keep the undated man as an isolated fitting study. A1 for a plausible generic figure, R1 for readable poses with synthetic skin and hair boundaries, C1 for four selected combinations. No local identity, period or navigation claim. A photographic pass and broader coverage remain open.

Reproduce from `#people/man/body`. For each successive action below, use the corresponding zero-based index 0–3 for each selector in [asset.json](asset.json), wrapping each short list at its end. I inspected body at 0, 250, 500, 750 and 1000. Face and detail use 0 for Walk, 500 for the others. The reserved side uses the default Walk at 0. Changing the settings together makes it difficult to isolate the effect of one parameter.

| WebGL clip and local time | Finding |
| --- | --- |
| Walk, 0–1.17 s | The first portrait shows a saw-edged hairline and dark blocky eyebrows above a forward gaze. The open striped collar and field jacket pockets read well. In profile one heel is raised, with the extended shoe meeting the shadow near the heel. |
| Wave, 0–2.57 s | The angular face tilts below a short chestnut crop. At 1.28 s stripes turn sharply around the elbows and the hands fan out overhead. |
| Laugh, 0–5.73 s | At 2.87 s the chin lifts and teeth show. The fingers spread over the bib while the overalls straps remain flat. |
| Stretch, 0–2.40 s | The striped tie stays centred as the head tilts at 1.20 s. The sleeves taper to tight tubes below the elbows. |

**Still realism — Fail. Appearance accuracy — Partial.** Compared MH-BODY’s packed rig and MH-FIT clothing maps in `man.glb` with those views. The layered stripes, blue bib and striped tie agree with the fitted maps. **Behaviour accuracy — Partial** for the transferred action types only. The body tracks correspond to CMU-143_32, CMU-143_25, CMU-79_70 and CMU-143_30 in table order. I checked the packed clips and source assignments, without raw BVH comparison or independent face and hand performance.

**Motion realism — Unverified.** As a separate CPU check, I inspected frame sheets from two 1× Chromium plays of the default 320 × 320 sequence at 15 fps, generated with `node tools/check-cast.mjs --capture` and replayed as one repeated reel via `tools/play-life.py`. 337/360 callbacks, 19 dropped frames. All 180 positions were inspected, including missing index 50 directly from the CPU capture. In the opening walk the hand passes close to the jacket hem, then both hands rise above the head in the wave. The cuts join different actions. No uninterrupted visual appraisal of cadence or individual loop seams.

The GLB matches the cast-2 hash below. The sharp hairline remains. Follow finger clearance from behind the hip at 0.27–0.40 s, then compare the same collar on a second pose. No aligned first-pass pair supports a regression claim.

## Earlier record · cast-2 · A1/R1/C1

[Brief](brief.md) · [Evidence](evidence.json) · [Recipe](../../../../life/cast.md)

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
