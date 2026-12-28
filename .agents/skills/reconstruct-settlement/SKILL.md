---
name: reconstruct-settlement
description: Reconstruct a village, street, district or town and assemble a visitor world for a place and era. Use for terrain, dated placements, routes, navigation and access.
---

# Reconstruct a settlement

Make the place recognisable in motion. Follow the ground, water and roads. Look down a lane, cross a threshold, turn the corner and return by another route. Consider what becomes visible, how buildings meet their neighbours and where daily life takes place.

Let [local evidence](../research-evidence/SKILL.md) guide the geography and date. Use a common frame and height datum. Distinguish measured placement, plausible infill and documented absence. Choose the extent that serves the visit.

The settlement brings together [shared assets](../create-asset/SKILL.md) and [individual landmarks](../reconstruct-landmark/SKILL.md). Even a unique house can be a local asset built with shared components and finishes. The world preserves dated placements, relationships and exceptions so shared improvements reach compatible uses while observed details remain intact.

## World target

Use `worlds/sk/<place>/<era>/target.md` for the current goal. Describe the geographic boundary, visitor experience and exclusions. Set the intended treatment in prose, using identifiable streets, address ranges or property IDs. The most specific exception wins. A landmark on a custom street keeps its own brief.

- **L3 · Landmark.** Name each dedicated reconstruction and link its era-appropriate asset brief. Specify what the visitor should see in context.
- **L2 · Custom property.** Identify the properties that warrant individual modeling and what should be distinctive. Use custom geometry with shared components and materials.
- **L1 · Template property.** Cover every remaining property inside the boundary with shared templates and JSON parameters. Individually researched parameters still count as L1. A property can combine a house, outbuildings, fences and planting.

Say when a category is empty. Keep the property identity when its treatment changes. These levels describe customization independently of accuracy, realism and coverage. Keep placements and parameters in the implementation and achieved results in `review.md`.

Explain what evidence can test each goal and where it falls short. For example, compare registered roof outlines against dated orthophotos, heights against LiDAR, wider land cover against satellite imagery and street character against ground views. Select evidence appropriate to the era. Give the reviewer enough context to sample ordinary streets as well as named exceptions.

## Asset needs

Keep one `asset-needs.md` beside `target.md` for each place and era. **Evaluate every need against the current `target.md`.** Record a gap only when a missing or inadequate asset prevents the world from meeting a goal for geographic coverage, property treatment (L1/L2/L3), accuracy or realism. Whenever the target changes, reassess every entry and set aside needs that fall outside the new scope.

The assembly agent **must keep the list up to date throughout assembly**, even on a partial pass. Record gaps as you find them. Update existing entries as you gather evidence, encounter more examples or change substitutes. Mark a need resolved only after verifying the fix in the assembled world. Leave the list current at every handoff.

Group recurring needs by the improvement they share. Give each a descriptive heading and cover four points in plain Markdown.

- Which goal in `target.md` is affected and how the available assets fall short. Give representative locations or placement IDs.
- The current asset or substitute, with a link to it or its review. Say if none exists.
- Linked evidence by source ID, including useful views, pages or frames. Explain what is local, regional or inferred.
- What to check in the assembled world to call the need resolved.

For example, [Zborov 2026](../../../worlds/sk/zborov/2026/target.md) calls for gardens that reflect local variety. [Repeated clipped hedges](../../../worlds/sk/zborov/2026/asset-needs.md#garden-boundaries-along-residential-streets) undermine that goal at walking height.

Keep unknown facts and placement errors in `review.md`. If no needs are known, state the extent checked.

## Assembly

The character of the place should hold from a single property to the whole settlement. Where comparable local statistics exist, they can help judge the overall pattern without determining any one address.

A [Lab study](../world-building/references/scenes.md) is optional. For a visitor world, use the existing [world record and loader](references/worlds.md). The loader uses scene instances for placements. Those groups need no public study page. [Assess the visit](../review-reconstruction/SKILL.md#working-checks-and-final-review) in the actual visitor build.

[Village and town examples](references/streets.md) · [Visitor integration](references/integration.md) · [Entrances and routes](references/entrance.md) · [World records](../world-building/references/deliverables.md#what-the-manifest-supplies)
