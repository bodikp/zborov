---
name: world-building
description: Start here for the Slovakia reconstruction. Find records, choose a skill, add places or eras, and share assets across towns, the Lab and visitor worlds.
---

# Build Slovakia

Let someone recognise a real place at a particular time. Decide what they should be able to see and do there. Start with the subject they care about. Each kind of work can stand on its own.

## Places and eras

For a [new town, existing study, wider area or another era](references/places.md), use the work already available for that place and date.

- **[Discovery](../discovery/SKILL.md)** establishes what can be reconstructed and checked. Link findings and uncertainties from the locality README.
- **[Target](#world-target)** defines the intended visit and how to judge it in one `target.md` per place and era.
- **[Assembly](../assembly/SKILL.md)** builds the visit, selects evidence and keeps [asset needs](../assembly/SKILL.md#asset-needs) current.
- **[Review](../review/SKILL.md)** compares the actual visit with the target. Record achieved quality, uneven coverage and remaining gaps in `review.md`.

## What to deliver

| Task | Who owns the result |
| --- | --- |
| Establish what existed, where and when | [Discovery](../discovery/SKILL.md) holds sources and findings. |
| Make something useful across towns | [Reusable assets](../create-asset/SKILL.md) include surfaces, building families, vegetation and life. |
| Reconstruct a particular site | A [landmark](../reconstruct-landmark/SKILL.md) is an asset with local evidence and a dated state. |
| Test assets together | An optional [Lab scene](references/scenes.md) exercises a relationship. Report findings with their owners. |
| Reconstruct a street, village or city | [Assembly](../assembly/SKILL.md) brings dated placements and terrain together for a visit. |

Use the [layout and schemas](references/deliverables.md) when saving records. Keep each fact in one place. Reuse existing identities, materials and models. Research can stand alone. The Lab [generates a page](references/site-layout.md#automatic-asset-pages) for each registered asset. A local experiment needs no entry or score.

## Quality goals

Use [brief.md](assets/brief.md) for an asset and [target.md](#world-target) for a place and era. Set [accuracy, realism and coverage goals](references/quality.md#quality-goals) for the intended viewing distance. Inspect selectively during construction. Review a complete asset or dated world when making a quality claim.

## World target

Use `worlds/sk/<place>/<era>/target.md` for the current goal. Describe the geographic boundary, visitor experience, viewing distance, exclusions and [quality goals](references/quality.md#quality-goals). Explain why the selected areas and landmarks matter. Set the intended treatment in prose, using identifiable streets, address ranges or property IDs. The most specific exception wins. A landmark on a custom street keeps its own brief.

- **L3 · Landmark.** Name each dedicated reconstruction and link its era-appropriate asset brief when available. Specify what the visitor should see in context.
- **L2 · Custom property.** Identify the properties that warrant individual modeling and what should be distinctive. Use custom geometry with shared components and materials.
- **L1 · Template property.** Cover every remaining property inside the boundary with shared templates and JSON parameters. Individually researched parameters still count as L1. A property can combine a house, outbuildings, fences and planting.

Say when a category is empty. Keep the property identity when its treatment changes. These levels describe customization independently of accuracy, realism and coverage. Keep placements and parameters in the implementation and achieved results in `review.md`.

Explain what evidence can test each goal and where it falls short. For example, compare registered roof outlines against dated orthophotos, heights against LiDAR, wider land cover against satellite imagery and street character against ground views. Select evidence appropriate to the era. Give the reviewer enough context to sample ordinary streets as well as named exceptions.

A proposed `target.md` can stand alone. For a discovery and proposal request, present it for adjustment and stop there. When asked to assemble, proceed within the scope the user supplied or delegated. When proposing changes to an existing visit, keep the current target intact until the change is agreed.

## Resume or share work

Read the relevant place notes, sources and current decision. Preserve others’ work. Research in English, keep historical names and original credits, and publish interface text in Slovak and English. Keep private and restricted material out of Git and public builds.

For repository changes fetch and integrate shared main before editing. Follow [publication](../publish-world/SKILL.md) once at handoff. Discussion alone needs no release.

[Places and eras](references/places.md) · [Lab and visitor site](references/site-layout.md) · [Examples](references/examples.md) · [Slovakia index](../../../places/sk/README.md)
