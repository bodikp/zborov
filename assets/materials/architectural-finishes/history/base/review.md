---
revision: 1561af3
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
comparisons: []
---

# Architectural finishes · Review

**Photo coverage** · 5 assigned · 0 camera-matched · 0 matched pairs inspected. Count each image or panorama ID once across support, independent checks and direct comparisons.

## Reinspection · General judge v1

Codex, independent reviewer with prior exposure to these views and findings. I checked the unchanged 1561af3 render inputs and revisited the outputs and sources below.

The side view of the modern manor keeps a shallow shadow below the band. The roof hip turns abruptly without the visibly overlapping tips of ML-BEAVER. The earlier thin standing joints nearly disappear in the same light. At St Sophia the hard light boundary by the cross overwhelms any plaster relief. Keep A1 for plausible finish classes and R1 for the simplified junctions. C1 reflects selected walls and a readable manor roof. The high St Sophia view still misses the sheet joint.

## Decision

Retain the metric recipes and separate period bindings for the Zborov manor and St Sophia. The broad material classes and changing pigments are plausible. The selected walls and roof junctions still show synthetic edges and lack close evidence for masonry relief or historic colour.

## Findings

Codex, independent review agent, General judge v1. No role in building the model. I saw the implementation and source descriptions before some captures. I reviewed unmarked output before the source comparisons.

I used isolated `landmarks` groups 0 and 1 from `packages/world/heritage.js` and `applyLandmarkFinish` with the matching 2026 and 1955 state, without baked light. WebGL, Chromium SwiftShader, 800 × 600, 42°, daylight from (23, 27, 21). Centre each bounding box horizontally with its base at zero. With X and Z the half extents and H the height, the near cameras are (2, 1.8, Z+5) toward (0, 2.5, Z−2) and (X+5, 2, −1) toward (X−1, 3, 2). The upper oblique is (X+4, .65H, .68Z) toward (0, .52H, 0). Modern draws reached 39,228 and 56,452 triangles respectively.

In the modern manor, fine warm mottling carries across the wall under the sill. Closely repeated red courses turn sharply at the hip with almost no edge thickness. The earlier state's pale roof has thin folds that lose contrast on the lit slope. St Sophia's broad pale wall is quieter. At the cross beside the entry a hard rectangular change appears at the return above the exposed threshold. It could be a mesh or lighting boundary. The 1955 opening and pale trim differ under the same sun. The 1955 metal override uses seed 55. Comparing periods cannot establish a software regression.

I opened the Lab `photos/materials/` analogues ML-LIMEWASH, ML-SMOOTH, ML-SANDSTONE, ML-BEAVER and ML-SEAM. The rounded overlapping units and parallel folds support the broad process. The analogues have stronger edge irregularity, particularly on rough stone and near the blue window return. They supply no building-specific pigment or measured joint depth. Prior S21/S22 and R38 observations in the linked study remain relevant to the roof and caps.

## Remaining questions

Recheck the threshold and a stone return with raking light and a dimensioned close-up. Inspect the church sheet joint from above, which the upper camera misses. I did not rerun the registered landmark pairs, Cycles lighting, CPU fallback or visitor scene.

## Earlier record

[Shared comparison](surface-review.md) records the actual camera comparisons and remaining surface defects. The two consumers do not establish national coverage.

[Brief](brief.md) · [Evidence](evidence.json)
