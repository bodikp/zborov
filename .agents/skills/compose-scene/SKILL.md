---
name: compose-scene
description: Use for composing or exposing a Lab street, interior, property, study, town block or route from assets, landmarks and life, including adding a place to the Lab or matching live and offline views.
---

# Compose a Lab scene

[World building](../world-building/SKILL.md) · [Shared work and releases](../world-building/SKILL.md#resume-or-share-work) · [Site layout](../world-building/references/site-layout.md#asset-lab)

Deliver [a working composition](../world-building/references/deliverables.md#files-for-a-lab-scene) for testing or showing assets together. A scene has no quality target, formal review or score. Distinguish a synthetic test, a regional example and an identified location. A house used to check a gate on SNP supplies no evidence for that address.

Use [settlement reconstruction](../reconstruct-settlement/SKILL.md) for the underlying village or street. A [landmark](../reconstruct-landmark/SKILL.md) can stand alone. Compose a separate scene when the relationship between assets matters. Follow the [shared page design](../world-building/references/site-layout.md#landmark-and-scene-pages). Link back to the landmark and reuse its model, evidence and cameras. Keep temporary fixtures and diagnostic views local.

## Composition

In `scene.json` select canonical asset IDs, placements, optional presets, sparse parameters, environment and reproducible views. Use one local frame, datum, scale, stable instance IDs and deterministic seeds. Cite the asset, place or world record for a real setup and identify estimated surroundings. Transfer only supported choices between periods. Reference the reusable generator for a recurring feature and the local record for exceptions.

For repeated placements, cite the deterministic recipe, stable placement IDs and each [model ID](../world-building/references/deliverables.md#asset-identity) it selects. Check the declarations against actual output. For individually surveyed geometry cite the address register and declare only the reusable models actually used.

The scene owns the joins. Use shared stations for walk, curb, drive and gate. Resolve doorstep, threshold, floor, furniture and a hand on a latch against common anchors. Sea, river, bridge and terrain need their own support surfaces. Preserve a useful route with optional planting and actors removed. A new component can improve independently while existing anchors and period overrides remain valid.

The [Lab](../../../apps/asset-lab) owns the inspection UI. Reuse Places, existing catalogues, study actions, controls and deep links where appropriate. Keep studies separate from automatic village selection. Share one resolved model across interactive and offline views. Preserve the order of the first six numeric landmark exports. Use [town integration examples](references/towns.md) for separate inventories, frames, selectors and the Košice block, and [rendering](references/rendering.md) for common camera and output conventions.

## What the scene can test

- Overview covers scale, ground, neighbouring silhouettes, readable limits and period cues. Check opposing approaches and a roof view where useful.
- Street work should hold through the actual approach and return. Inspect loading, collision, wayfinding, sightlines, entrances and optional interactions at eye level. Use a moving view to spot changes hidden by stills.
- Close work uses selected [photo alignments](../calibrate-camera/SKILL.md), reciprocal views and unmarked renders. A camera study does not establish walkability.

Fix setup errors here. [Record asset findings](../review-reconstruction/SKILL.md) with the asset being tested, citing the scene and view. Verify a historical placement or route in the [assembled world](../assemble-world/SKILL.md) before judging that visit. [Publishing a Lab study](../publish-world/SKILL.md) makes no claim about the visitor build.
