---
revision: 1561af3
achieved:
  accuracy: 2
  realism: 2
  coverage: 2
comparisons: []
---

# Residential finishes · Povrchy domov · Review

**Photo coverage** · 8 assigned · 0 camera-matched · 0 matched pairs inspected. Count each image or panorama ID once across support, independent checks and direct comparisons.

## Reinspection · General judge v1

Codex, independent reviewer with prior exposure to these views and findings. I checked the unchanged 1561af3 render inputs and revisited the outputs and sources below.

Across `longHouse`, `crossRoof` and `garagePair` in Cycles and WebGL, brick courses remain horizontal and the sheet ribs follow the fall. The live ribs lose contrast at the far rake. BJ-FM-523032 and BJ-FM-200631 support contrasting coverings and gutters, with more irregular colour at the chimney. A2 holds for those finish classes, R2 for street-scale relief and C2 for the principal roof, base, frame and paving combinations. Isolated pigment and repeat-length checks remain open.

## Decision

Keep the shared finishes for Bardejov district street studies. Contrasting roof profiles, window frames, bases, wall grains and hard surfaces retain a plausible physical scale across long and short elevations. Realism holds at normal game distance. The range covers the main uses, with specific products and pigments still inferred.

## Findings

Codex, independent review agent, General judge v1. No role in building the model. I saw the implementation and source descriptions before some captures. I reviewed unmarked output before the external photographs. Source thumbnails support broad relationships only. Lab 1561af3 Cycles plates and fresh 840 × 630 Chromium SwiftShader captures via `tools/render-template-live.mjs`, default daylight and registered poses. These are design studies, without a calibrated parcel or visitor assessment.

I compared `survey/end`, `eave`, `pair` and `lights` with the six `properties` recipes. The 8 × 13 m default end gives way to roughcast, transoms and stone in `property`. Cycles shows a finer shadow under each sill than the live view. WebGL reveals more uniform granular noise across the lit returns. On `longHouse` the dark low band stays level across the 13.6 m elevation. Pale window divisions stand away from the base. On `crossRoof` ribs stay aligned across the long sheet field but approach pixel width in WebGL. In both outputs the block walk turns at `landing` and the paired tracks preserve their grass strip. In `garagePair` brick courses stay level under the rake and the pristine wall contrasts sharply with the door seams. Texture data reported by the renderer reached 27,525,120 bytes for a complete live scene, including garden and context.

I opened BJ-FM-200631, BJ-FM-523032, BJ-FM-24085 and BJ-FM-738364. The sheet seams respect the chimney direction but lack the observed local darkening. The red stepped roof and dark gutter support the garage palette. The brick and boards occur together in the reference shed, separately in the study. Road repairs are less broken at the rendered crossing. I also checked BJ-WM-16899638, BJ-WM-170563189, BJ-WM-173535271 and BJ-WM-41340955 at review size. The worn base contrasts with the uniform model courses. The light frames against dark horizontal bands support contrast more clearly than the exact profile. These support finish classes only. The [register](../../evidence.md) leaves zinc, PVC, coating chemistry and exact courses open.

## Remaining questions

Hold the colour of a single host constant while swapping only its wall and plinth maps. Inspect a raking view across a corner and compare one repeating unit with a measured course. I did not isolate all 37 options, verify historic use or establish a visual regression.

## Earlier record

No claim of measured paint colour. Check corners, stains and repeat distances at the gate.

[Evidence and earlier work](../../evidence.md)

[Brief](brief.md) · [Evidence](evidence.json)


The source comment now points here. Compared all other renderer inputs and the minified bundles for the 32 survey, 12 property and eight Košice cameras against 86e4580. All matched. The three archive indexes were updated to the new source signatures with identical JPEG hashes.
