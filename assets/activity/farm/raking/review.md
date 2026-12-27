---
revision: 1561af3
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
comparisons: []
---

# Raking hay · Review

**Photo coverage** · 0 assigned · 0 camera-matched · 0 matched pairs inspected. No photographic assignment for this version.

## Reinspection · 1561af3

Life judge v1. I returned as the independent Codex reviewer with prior findings known. I reopened the WebGL stills at the sizes below. Normal-speed movement remains unverified.

The f16 close view shows fingers like parallel bars around the shaft, R1. At f76 loose stems cross the left side of the head while the right teeth clear the pile. The draw is plausible, A1. The leaf-raking source cannot establish the effort of lifting hay. C1 covers one worker, one load and selected contacts.

## 1561af3 · Raking · 1950

Independent Codex reviewer for Life, no authorship. Life judge v1. I saw the study descriptions before stills and the earlier pilot findings before playback and additional close views. Chromium WebGL 2 on Mesa llvmpipe, unmarked Lab canvas, 720 × 450, default daylight. Solo and scene use the same rig and clock. Additional views use the same lens with eye and target in scene metres. No Cycles or visitor claim.

Retain the rake and two-handed stance as a fictional harvest-yard demonstration. A1 for a plausible draw adapted from leaf work, R1 for a readable tool with visibly rigid fingers, C1 for one action and selected details at a single load. Local workwear, hay resistance and tool dimensions remain uncertain.

| WebGL output | Finding |
| --- | --- |
| `life.html#1950/farmer/body/0/solo`, side, portrait and back f0 | The side shows bent knees, a forward gaze and reach into the pile. The high hand forms a closed block against the shaft. The wide yard from (.35, 1.30, 4.25) toward (0, .86, .07) keeps both hands clear of the cart behind. |
| Hands, reverse, feet and contact f16 (0.59 s), then yard body and contact | The palm view clarifies the top thumb but the lower fingers merge. Shoes meet their shadows below the cuffs. The broad wooden head is visible against the pile in the full view, but crossed straight stems conceal most teeth from the low camera in both conditions. |
| Solo body f0–55 (0–2.04 s) | In side views the rake head draws back from f16 to f24 as the knees straighten slightly. At f40 the shoulders turn over the rake as it reaches out again. The stance changes less than the reach. |
| Solo body f56–100 (2.07–3.70 s) | At f75 the teeth lift into view and the torso has straightened. By f87 the worker leans forward again. The pile shows no clearly separable carried clump at this scale. |
| Side, hands and contact f76 (2.81 s) | The rightmost teeth are clear above the mound. Loose stems cross the left side of the rake head and the high hand leaves the top of the hands view. `tools/check-life.mjs` counts 132 stems at least 60 mm higher than at both f72 and f84. This establishes displacement, while the load on the worker remains hard to read. |
| Solo body f101–128, repeat at 4.78 s | Shoulders and tool return close to the starting alignment. The endpoint stills do not settle recoil or the repeat seam. |

**Still realism — Fail. Motion realism — Unverified.** Two 129-frame repeats at 27 fps and 288 × 180. I inspected the Chromium 1× playback sheets from `tools/play-life.py` (214/258 callbacks, 18 drops), supplemented by the source clip at f24, missing on both repeats. This covers all cycle indices as images only. Reproduce with `tools/capture-life.py farmer` and `--view body --solo --motion --width 288 --height 180 --mesa`.

**Appearance accuracy — Partial.** RB14’s packed grey shirt and tan trousers agree with the worker. The hat and rake require separate period evidence. **Behaviour accuracy — Partial** for the reach and draw pattern in the CMU80 adaptation. The packed `rake.json` derives from 80_34 leaf raking. No raw take was compared and it cannot settle the weight of hay.

The earlier concern about loaded effort remains open. No matched first-pass comparison establishes a change. Follow the teeth and shoulder from a low side angle at f68–87 beside footage of a loaded draw.

## Earlier record

The last independent Life review recorded Fail for still and motion realism and Partial for appearance and action evidence. See assets/life/reviews.js under farmer for the exact verdict and contact frame.

[Evidence and earlier work](../../../activities/reviews/pilots.md)

[Brief](brief.md) · [Evidence](evidence.json)
