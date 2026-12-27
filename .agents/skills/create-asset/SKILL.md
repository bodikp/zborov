---
name: create-asset
description: Use when creating or revising reusable objects, domestic furnishings, structural components, gates, roads, bridges or other parameterized infrastructure for the Lab and visitor worlds.
---

# Create a reusable asset

[World building](../world-building/SKILL.md) · [Shared work and releases](../world-building/SKILL.md#resume-or-share-work)

Deliver an editable object whose behaviour survives placement in a different scene. Use the [asset files and location](../world-building/references/deliverables.md) for each physical state. Put the controls, units, valid combinations, dependencies and defaults in `asset.json`. Keep the [assigned sources](../research-evidence/SKILL.md) and known limits in the same asset directory. An individual gate or surveyed bridge uses a reusable construction plus a local placement. A unique historic crossing can have its own [landmark](../reconstruct-landmark/SKILL.md) brief.

An integral detail can be explored within its parent. Try its profile, joints and shadow in isolation and in place before repeating it. Use [working checks](../review-reconstruction/SKILL.md#working-checks-and-final-review). Promote a part to a separate asset only when it warrants independent selection and review.

## Engineering expectations

- Use metres, Y up, a known origin, named attachment axes and anchors. A fence has endpoints and openings. A bridge has approach elevations, deck edges, supports and clearance. A prop has a base, support or grip. Geometry, collision and interaction should agree at the same resolved dimensions.
- Stable instance and part IDs make seeded variation repeatable. Keep user overrides sparse. Preserve explicit absence, unknowns and measured exceptions. A new hinge should leave the rest of the layout unchanged. Surface impossible combinations and explicitly migrate renamed anchors.
- Resolve geometry once for the actual consumers. Preserve indexing, normals, UVs, tints and material groups where required. Split opaque, cutout and transparent surfaces. Detail levels can reduce cost while preserving identity, orientation, contacts and collision. Use [shared finishes](../create-material/SKILL.md) and real geometry where parallax, occlusion or shadow matters.
- For [domestic studies](../../../assets/objects/household/evidence.md) retain the catalogue IDs, editable presets, plan and walk views, save/load and GLB dimensions. Fitted linens should follow the selected table or bed. For a street keep gate, drive, dropped curb, grass exclusion and walking elevation on common stations. See [the street study](../../../assets/materials/surface-tiles/evidence.md) and [asset needs](../../../places/sk/localities/zborov/asset-needs.md).

## Review in use

At overview distance check scale and silhouette. At street scale inspect the approach, joins, motion and intervening obstructions. At close range inspect edge thickness, fastening, grain, wear and load-bearing contact. A short strip with a corner and an opening viewed from 2, 8 and 25 m is a useful street test when those distances match the brief.

Exercise a default, an override, a relevant boundary case and an additional consumer for shared changes. A fitted span must connect both banks. A reusable furnishing should remain credible across supported sizes and from its less flattering side. Compare any applicable [matched views](../calibrate-camera/SKILL.md). Describe visual and technical failures separately. Record the seed, tested range, consumers, costs and adoption limits in [review.md](../review-reconstruction/SKILL.md).

The [household rendering reference](references/household.md) covers presets, construction checks, GLB, Cycles and baked light. Use the [specialist skill index](../world-building/SKILL.md#where-a-change-belongs) for templates, life and vegetation. [Release repository changes](../publish-world/SKILL.md).
