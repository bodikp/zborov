---
revision: 1561af3
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
comparisons: []
---

# Pecking grain · Review

**Photo coverage** · 0 assigned · 0 camera-matched · 0 matched pairs inspected. No photographic assignment for this version.

## Reinspection · 1561af3

Life judge v1. I returned as the independent Codex reviewer with prior findings known. I reopened the WebGL stills at the sizes below. Normal-speed movement remains unverified.

I checked the body frame sheet against the close views. The bill straddles a grain at f30. Its tips meet just above the second kernel at f53. A1 for a plausible pair of dips with the grip unresolved. The toes stay sharply splayed and flat as the weight moves forward, R1. C1 covers one bird in one repeated take.

## 1561af3 · Pecking · 1950

Independent Codex reviewer for Life, no authorship. Life judge v1. I saw the study descriptions before stills and the earlier pilot conclusions before playback and additional close views. Chromium WebGL 2 on Mesa llvmpipe, unmarked Lab canvas, 720 × 450, default daylight. Solo and scene use the same rig and clock. Additional views use the same lens with eye and target in scene metres. No Cycles or visitor claim.

Keep this two-peck cycle as a fictional yard example. A1 for a plausible domestic hen reaching for grain, R1 for legible contacts with visibly simplified anatomy, C1 for one bird and one repeated take with selective close views. No dated local breed or agricultural claim.

| WebGL output | Finding |
| --- | --- |
| `life.html#1950/hen/body/0/solo`, side, portrait and back f0, then yard wide | The reddish comb and bright bill separate well. Identical blade ends along the tail and the flat wing root give the render away immediately. In the wide yard from (.35, 1.30, 4.25) toward (0, .86, .07), the active bird is small beside the rake. The back preset is the available reverse and hides the bill. |
| Body f0–35, feet and contact f30 (1.00 s), solo and yard | The neck gathers and the breast pitches over the toes. At the first dip the open bill brackets a kernel. The leg emerges from a sharply pointed thigh and the toes show little spread under the forward load. |
| Body f36–63, feet f51, contact f51 and 53 (1.70–1.77 s) | A partial lift separates the dips. At f51 the open bill meets a kernel and both feet remain flat. At f53 the tips come together as the head rises, with a kernel just below. The side poses at f23 and f60 are nearly identical. The distinct contacts at f30 and f51 in `tools/check-life.mjs` agree with the two dips. The images leave the grip on the second kernel unclear. |
| Body f64–113, repeat at 3.80 s | The neck rises, then the head scans above a nearly stationary body. The first and last poses look compatible. The browser missed callbacks on both sides of the first repeat, including indices 113 and 114. |

**Still realism — Fail. Motion realism — Unverified.** Captured the solo body at 288 × 180, 114 frames at 30 fps, twice in one 7.60 s clip. Chromium 1× replay via `tools/play-life.py` yielded 207/228 callbacks and 14 reported drops. I inspected the callback sheets, covering all 114 different frame positions between repeats. That is frame analysis, with no continuous visual judgment of cadence or seam. Reproduce with `tools/capture-life.py hen` and `--view body --motion --solo --width 288 --height 180 --mesa` on the built Lab.

**Appearance accuracy — Partial.** RB-B’s rusty wing, dark toes and red cheek agree with the packed `hen-brown.glb` base map. **Behaviour accuracy — Unverified.** The pecks and seed response are authored. RB-B supplies no independent strike timing, load or feeding reference.

The historical motion finding below stands for its own playback. No matched prior clip establishes a regression here. Compare both strikes against ground-level footage, especially toe loading at f30 and bill closure around f51.

## Earlier record

The last independent Life review recorded Fail for still and motion realism and Partial for appearance and action evidence. See assets/life/reviews.js under hen for the exact verdict and contact frame.

[Evidence and earlier work](../../../activities/reviews/pilots.md)

[Brief](brief.md) · [Evidence](evidence.json)
