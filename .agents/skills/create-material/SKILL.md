---
name: create-material
description: Use for physical surface research, textures, UVs, PBR maps, material recipes and bindings, plaster, edges, moisture, repairs or weathering across assets and renderers.
---

# Create or improve a material

[World building](../world-building/SKILL.md) · [Shared work and releases](../world-building/SKILL.md#resume-or-share-work)

A material describes a process and its response to light. A particular repair, colour or stain belongs to the dated surface that carries it. Deliver [the asset files](../world-building/references/deliverables.md) for a new recipe, or update the owning recipe and its consumers for a refinement. Record its reference IDs, real dimensions, controls, bindings and fallback.

## Choose the right change

Inspect the [Materials Lab](https://zborov-lab.bodikp.chatgpt.site/materials.html), [catalogue](../../../assets/materials/catalog.js), [architectural bindings](../../../assets/materials/architecture.js) and actual mesh. If an edge loses its outline or cast shadow, check the return, opening depth or drip geometry. Check UVs, lighting and contact before altering pigment. Reuse an appropriate finish, expose a parameter when its response varies, and add a shared family when the construction or surface physics differ. The [recipe reference](references/recipes.md) maps modules, physical units, packed channels and memory costs.

Keep the construction scale, pigment, relief, roughness, wetness, wear and seed independently controllable when meaningful. Separate sRGB colour from linear data and baked illumination. Preserve directional grain, roofing seams and real joint widths. Reuse maps and dispose resources with their scene. Rebuild affected light maps and offline views.

For mineral surfaces, maintain a continuous coat origin across subdivisions and reveals. Anchor splash to the ground and runoff to actual sills. Use exposure and shelter. Record position, extent, era and confidence for a persistent mark. Keep camera effects, shadows and site damage out of shared tiles. See [the four-building trial](../../../assets/materials/architectural-finishes/history/base/surface-review.md) and [residential evidence](../../../assets/materials/residential/evidence.md).

## Test a surface in use

Try a local sample on a representative edge, return or joint before propagating the finish. Compare diffuse and raking light or vary roughness while holding the colour fixed. Check both close up and at street distance. If a defect follows the silhouette, investigate geometry. If it moves with the light, inspect normals, roughness, shadows and reflections. Use [selective working checks](../review-reconstruction/SKILL.md#working-checks-and-final-review). A material experiment needs no new library entry or Lab controls.

## What earns the rating

- Accuracy concerns the supported material process, units, grain, condition and location. A plausible plaster analogy leaves the exact church pigment unknown.
- Realism at overview distance depends on characteristic colour, scale and highlights. At street distance look for repetition, seams, contact and believable aging. For a close study inspect a junction and broad surface in direct, diffuse or raking light. Check edges in silhouette and at oblique angles.
- Coverage describes the supported uses and conditions. Compare a shared recipe on a second shape and preserve a local override and an unaffected state. A swatch alone cannot establish transfer to a street.

Use matched cameras, scale cue and seed for before/after comparisons. [Record](../review-reconstruction/SKILL.md) the first visible defect, reference, actual outputs, range tested, cost and where propagation ends. Include affected consumer and renderer checks in the [shared release](../publish-world/SKILL.md).
