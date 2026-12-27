---
revision: 1561af3
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
comparisons: []
---

# Table conversation · Review

**Photo coverage** · 0 assigned · 0 camera-matched · 0 matched pairs inspected. No photographic assignment for this version.

## Reinspection · 1561af3

Life judge v1. I returned as the independent Codex reviewer with prior findings known. I reopened the WebGL stills at the sizes below. Normal-speed movement remains unverified.

At f165 the reverse view weakens the impression of support on the table and the raised fingers clear the chin. The open palm at f278 reads as a plausible gesture, A1, though the checked cuff pinches into a stiff ridge, R1. C1 covers one take and selected paired views. The sampled sequence leaves the timing of the response open.

## 1561af3 · Conversation · 2026

Independent Codex reviewer for Life, no authorship. Life judge v1. I saw the earlier pilot summary before judging the café and its detailed verdict before the additional gesture checks. Chromium WebGL 2 on Mesa llvmpipe, unmarked Lab canvas, 720 × 450, default daylight. Solo and scene use the same rig and clock. Additional views use the same lens with eye and target in scene metres. No Cycles or visitor claim.

Retain the seated exchange as a fictional café study. A1 for a plausible guest and listening pose, R1 for the legible lean with synthetic hair and hands, C1 for one exchange with selective paired views. The outfit and conversation do not document a particular locality or event.

| WebGL output | Finding |
| --- | --- |
| `life.html#2026/guest/body/0/solo`, side, portrait and back f0 | The hands appear stacked in the lap and the overlapping shoes sit close to the table foot. The bob ends abruptly behind the jaw. The checked fabric and blue denim remain distinct. |
| Wide scene f27 (0.90 s), eye (−.12, 1.16, 3.03) toward (0, .81, 0) | The pair face one another. The guest’s fingertips approach the table rim with empty space between them and the cup. The host appears to listen with hands clasped. |
| Solo hands and exchange f54 (1.80 s), portrait f116 (3.87 s) | The right fingers lift toward the chin while the other hand remains low. The head tips down and a dark jagged seam crosses the crown at f116. |
| Solo hands, reverse, seat and feet f165 (5.50 s), then café body, seat and exchange | The guest leans forward and the pad dips under the front of the thighs. The toes and heel shadows stay close to the paving. The raised fingertips stop short of the chin. From behind the far hand is hard to separate from the sleeve, but the lower camera shows a gap to the table edge. |
| Solo exchange and hands f278 (9.27 s), reverse f349 (11.63 s), hands and exchange f389 (12.97 s) | The open palm reads clearly against the cup. At the wrist the sleeve pinches into an angular ridge. The low hand passes very close to the rim in projection at f349. At f389 the hands stack above the lap and the guest sits upright. The host keeps his hands clasped in all three paired samples at f54, 278 and 389. |
| Solo body f0–483, repeat at 16.13 s | The lean persists through f240. The palm turns out and remains open at f306. The shoulders rise by f349, then the upright rest occupies most of the final three seconds. The f483 and f484 silhouettes look alike. |

**Still realism — Fail. Motion realism — Unverified.** I inspected sheets from Chromium 1× replay via `tools/play-life.py` of two 484-frame cycles at 30 fps and 288 × 180. There were 890/968 callbacks and 47 reported drops. I checked f13, 15, 149, 180 and 183 directly from the clip to complete the frame sequence. These images cannot establish continuous gaze, lip timing or weight carried on the arm. Reproduce with `tools/capture-life.py guest --view body --solo --motion --width 288 --height 180 --mesa`. The separate `tools/check-life.mjs` test records about 2.1 mm minimum guest clearance above the tabletop. At f389 it also measures a 14.4 mm gap between hand and lap despite the apparent rest pose. These probes cannot establish pressure.

**Appearance accuracy — Partial.** The short dark bob, checked jacket and denim agree with RB05 as packed in `guest.glb`. **Behaviour accuracy — Partial** for the transferred seated gesture. The rig and authored facial animation supply no independent record of a two-person exchange.

The published earlier verdict remains attached to its timed review. No new matched baseline supports a regression claim. Compare two uninterrupted views of the exchange with independently recorded hand, chin and tabletop contact.

## Earlier record

The last independent Life review recorded Fail for still and motion realism and Partial for appearance and action evidence. See assets/life/reviews.js under guest for the exact verdict and contact frame.

[Evidence and earlier work](../../../activities/reviews/pilots.md)

[Brief](brief.md) · [Evidence](evidence.json)
