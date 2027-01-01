---
name: world-building
description: Reconstruct Slovakia across places and eras in the Zborov repo. Use for discovery, evidence and camera fitting, targets, shared assets and landmarks, scene and world assembly, rendering in Three.js or Blender, Lab and visitor site work, visual review, repository architecture and reuse audits, builds and publication.
---

# Build Slovakia

Make a real place recognisable at a particular time. Decide what someone should be able to see and do there. Keep each claim traceable from the evidence through the model or placement to what a visitor actually sees.

## Where to start

Start at any goal. A research note, an improved material, a camera fit or a critique can stand alone. Keep useful work by other contributors. Choose the approach, order, sample and number of iterations that suit the request. The brief or target, record formats, evidence limits and review criteria define success. Recipes illustrate ways to get there.

**Judge the whole result at the intended distance.** A useful starting point is to check overall form, proportions and relationships alongside the largest visible discrepancy. If a measurement improves but the same defect dominates the view, reconsider the evidence, model or rendering technique.

**Start with the existing tools.** Reuse the applicable reader, solver, renderer, Lab view and checks. When a capability is missing, extend the common tool or add a specialized tool that reads or writes the same records. Explain the gap and verify an existing example alongside the new one. A new subject should need no separate viewer for an existing interaction.

| Goal | Complete when |
| --- | --- |
| [Discover a place or era](discovery.md) | The locality findings and indexed sources establish what can be reconstructed, what remains uncertain and a feasible scope for a requested visit. |
| [Define a target](layout.md#goals) | The asset brief, landmark target or place × era target makes scope, exclusions, quality and validation evidence specific enough for someone else to judge. |
| [Build an asset](assets.md) or [vehicle](assets.md#vehicles) | The intended state and controls work in the Lab, decisions trace to selected evidence and the promised use can be inspected. |
| [Reconstruct a landmark](landmark.md) | Choose any modelling order. Independent final review confirms that one shared model meets the agreed ARC targets for its physical state, required cameras and feature instances. |
| [Improve material realism](photorealism.md) | The finish holds up on the intended asset as the light, distance and viewing angle change. |
| [Match a photo](discovery.md#camera-calibration) | The exact source and model state can be compared again, discrepancies are measured and the applicable Lab view works. |
| [Assemble a scene or visit](assembly.md) | The composition demonstrates the intended relationships. A world supports the experience in its target and has current, evidence-linked asset needs. |
| [Render a preview, live view or film](rendering.md) | Each requested output preserves the same model and action. Its appearance and performance hold up under the promised viewing conditions. |
| [Review an asset or visit](review.md) | A reader can reproduce the findings and distinguish demonstrated results, gaps and untested claims. |
| [Review architecture and reuse across towns](review.md#repository-architecture-reviewer-v1) | A read-only report shows where implementation drifts from the skill or targets, what could be shared and what should stay local. |
| [Expose work in the Lab or visitor site](layout.md#asset-lab) | The item is discoverable in scope. Its actions, links and return paths work. |
| [Integrate changes](publishing.md#repository-handoff) | Applicable checks pass and the changes are on shared main. |
| [Publish a site](publishing.md) | The requested site's live revision and affected features are verified. |

A partial pass can end with open goals. State what the evidence supports, what falls short and what would settle the remaining questions. Never lower the target to match the result.

## What owns a decision

- **Evidence** describes what a source can establish. A **place** brings together geographic identity, findings and changes across eras. See [where records belong](layout.md#locations-and-deliverables).
- An **asset** is an independently selectable model. A **landmark** is an asset for a particular site. Keep reusable construction and materials shared. Put local measurements, condition and exceptions with the dated use.
- A **scene** belongs only to the Lab. It exercises assets or rendering in a repeatable setting. Reuse [study scenes](rendering.md#asset-studies) across asset families. Scenes have no separate target, formal review or score.
- A **world** composes a place in an era for a visit. **Discovery → target → assembly → review** connects available evidence to the intended visit, its implementation and the result. The [dated world](assembly.md#visitor-worlds) owns its routes, placement groups and entry points. Render it in the visitor site. The Lab can link to it and run bounded tests against its data. Adding a visit requires no scene or Lab build.
- **Assembly** selects assets, parameters and placements from local data. The **renderer** controls how much detail to draw while preserving those choices.
- **Towns are independent.** Custom assembly or rendering can stay local when the target warrants it. Never import another town’s implementation or data, directly or through a shared helper. When a second town needs the behaviour, extract a place-independent component and have both towns use it. Keep local facts with each town.
- Keep facts in their owning records. Generate the catalogue, usage and summaries from those records and the actual builders. [Layout](layout.md) defines the deliverables and links to the [schemas](schemas/).

## Quality goals

Choose a level independently on each axis for the intended use of an asset or a world. Write priorities and exceptions in prose. `A2/R3/C1` can describe a small, well-supported reconstruction intended to look photographic from the selected views.

| Axis | 1 | 2 | 3 |
| --- | --- | --- | --- |
| Accuracy | Plausible for the subject, place and period. Identify inference. | Evidence supports the defining traits. Explain important uncertainties. | Direct checks against sufficiently independent evidence verify close agreement within scope. |
| Realism | Recognisable at the intended scale, with visible simplifications. | Convincing in a high-quality game. Form, materials, light, contact and motion hold together. | Photorealistic. A reviewer struggles to distinguish the actual views or footage from reality. |
| Coverage | Selective. Named features, examples, views or stops. | Representative. Principal characteristics and typical variation across the scope. | Comprehensive. Substantially complete within the declared subject, area and uses, including important exceptions. |

**Viewing** sets the scale. Use `overview` for a skyline or aerial, `street` for walking or driving at human scale and `close` for detail or interaction. Specify the relevant distance, motion or route. A render quality setting controls cost.

**Geography** sets applicability. Name the supported country, region, district, locality, area or site. Use a boundary, survey frame or route for spatial claims. Specify local exceptions. The review records the actual extent inspected.

**[Property treatment](assembly.md#property-treatment)** describes customization in a world. L1 uses templates, L2 uses custom properties and L3 uses dedicated landmarks. Any treatment can aim for any realism level. A photorealistic template can still have the wrong roof for a particular address.

Keep goals fixed during a comparison. Record achieved levels separately, with reasons. Leave unsupported levels open. Never average scores or transfer them between subjects. Review one asset as a whole, even a castle. A world reviewer can describe differences by street or approach without defining review zones.

## Shared conventions

Write research once in English. Keep Slovak and English place names, dated historical aliases and original credits. Provide both languages for published interface text. Respect source rights and the [public repository boundary](layout.md#publication-boundaries).

For changes, fetch and integrate shared main before editing. Follow the [applicable checks](publishing.md#checks-by-change) for the work in scope.
