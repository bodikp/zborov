---
name: compose-scene
description: Use for composing or exposing a Lab street, interior, property, study, town block or route from assets, landmarks and life, including adding a place to the Lab or matching live and offline views.
---

# Compose a Lab scene

[World building](../world-building/SKILL.md) · [Shared work and releases](../world-building/SKILL.md#resume-or-share-work) · [Site layout](../world-building/references/site-layout.md#asset-lab)

Deliver [a scene version](../world-building/references/deliverables.md) that people can inspect as a whole. State the intended use, period, extent, viewing scale and goals. Distinguish a synthetic test, a regional example and an identified location. A house used to check a gate on SNP supplies no evidence for that address.

## Composition

In `scene.json` select asset IDs and physical versions, placements, sparse overrides, environment and reproducible views. Use one local frame, datum, scale, stable instance IDs and deterministic seeds. Give the placement its own [evidence](../research-evidence/SKILL.md) and identify estimated surroundings. Transfer only supported choices between periods. Reference the reusable generator for a recurring feature and the local record for exceptions.

The scene owns the joins. Use shared stations for walk, curb, drive and gate. Resolve doorstep, threshold, floor, furniture and a hand on a latch against common anchors. Sea, river, bridge and terrain need their own support surfaces. Preserve a useful route with optional planting and actors removed. A new component can improve independently while existing anchors and period overrides remain valid.

The [Lab](../../../apps/asset-lab) owns the inspection UI. Reuse Places, existing catalogues, study actions, controls and deep links where appropriate. Keep studies separate from automatic village selection. Share one resolved model across interactive and offline views. Preserve the order of the first six numeric landmark exports. Use [town integration examples](references/towns.md) for separate inventories, frames, selectors and the Košice block, and [rendering](references/rendering.md) for common camera and output conventions.

## Review the experience

- Overview covers scale, ground, neighbouring silhouettes, readable limits and period cues. Check opposing approaches and a roof view where useful.
- Street work should hold through the actual approach and return. Inspect loading, collision, wayfinding, sightlines, entrances and optional interactions at eye level. Use a moving view to spot changes hidden by stills.
- Close work uses selected [photo alignments](../calibrate-camera/SKILL.md), reciprocal views and unmarked renders. A camera study does not establish walkability.

[Record](../review-reconstruction/SKILL.md) what was actually seen, the first break, what to keep, reviewed extent and remaining limits. A convincing component can fail in context. Name the asset, placement, light or connection responsible where known. Check affected neighbours and other consumers. [Publishing a Lab study](../publish-world/SKILL.md) and [adopting it in a world](../assemble-world/SKILL.md) are separate decisions.
