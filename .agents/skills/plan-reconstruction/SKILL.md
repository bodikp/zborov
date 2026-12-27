---
name: plan-reconstruction
description: Use when scoping Zborov or Slovakia work, choosing a place, era, viewing distance or quality goal, locating an existing study, or deciding which asset, scene or world owns a change.
---

# Plan a reconstruction

Start with what a visitor should be able to see or do. A whole town can work at street scale while one altar receives close study. A short return trip past recognizable buildings can be a complete first world. Give agents the outcome and how it will be judged. Leave methods, sequence and iteration count open unless the request sets a limit.

Find the [place](../../../places/sk/README.md), [current studies](../../../docs/worlds.md), [historical phase numbers](references/study-history.md), latest applicable review and changes since its revision. Use [deliverables and paths](references/deliverables.md) for the file layout. The short [brief](assets/brief.md) belongs to the physical version, scene or place × era. Keep free prose for what counts, context, exclusions, evidence limits and any special budgets or actions. No exhaustive parts list is required.

## Quality goals

Choose one value on each axis for the declared use. Different combinations are valid.

| Axis | 1 | 2 | 3 |
| --- | --- | --- | --- |
| Accuracy | Plausible for this subject, place and period. Inference is visible in the record. | Evidence-based. Relevant sources support the defining traits and important uncertainties are explained. | Verified. Direct checks against sufficiently independent evidence support close agreement within scope. |
| Realism | Recognizable at the intended scale, with visible simplifications. | Convincing in a high-quality game. Form, materials, light, contact and motion hold together. | Photorealistic. A reviewer inspecting the actual views or footage struggles to distinguish them from reality. |
| Coverage | Selective. Named features, views, examples or stops. | Representative. Principal characteristics and typical variation across the scope. | Comprehensive. Substantially complete for the declared subject, area and uses, including important exceptions. |

**Viewing** sets the review distance. Use `overview` for a skyline or aerial, `street` for walking or driving at human scale, `close` for detailed inspection or interaction. Specify the actual view, distance, motion or route that matters. A renderer preset only controls cost. Assign different goals to subareas or outputs in the brief when needed.

**Geography** sets applicability. Use one or more named IDs for country, region, district, locality, area or site. An individual exception can refer to one asset or placement. Include a boundary, survey frame or route for spatial claims. Regions may overlap or change over time. Record the geography actually inspected separately in the review. A Slovakia-wide material can have a single local trial.

Keep targets fixed during a comparison. [Record achieved levels](../review-reconstruction/SKILL.md) separately with reasons and the inspected extent. An unreviewed axis has no score. Never average axes or inherit a child’s rating for the scene. A revised brief can narrow the next task while preserving the previous verdict.

## Where a change belongs

| Outcome | Skill |
| --- | --- |
| Sources, inspections, spatial control or a new place | [Research evidence](../research-evidence/SKILL.md) |
| A physical surface or a reusable part, prop or crossing | [Material](../create-material/SKILL.md) or [asset](../create-asset/SKILL.md) |
| Repeatable buildings and plots or one identified structure | [Building template](../create-building-template/SKILL.md) or [landmark](../reconstruct-landmark/SKILL.md) |
| Specimens and habitats, actors and actions | [Vegetation](../create-vegetation/SKILL.md) or [life](../create-life/SKILL.md) |
| An aligned photograph or a visual verdict | [Camera](../calibrate-camera/SKILL.md) or [review](../review-reconstruction/SKILL.md) |
| A Lab composition or a visit on the main site | [Scene](../compose-scene/SKILL.md) or [world](../build-world/SKILL.md) |
| Shared main, full Lab build, checks and deployment | [Publish](../publish-world/SKILL.md) |

One owner per fact. A source can support several states. A state changes when physical fabric, use or layout changes. Git tracks refinements to our interpretation. A world selects versions appropriate to its place and era. Keep stable IDs, frame, anchors, period overrides and routes across improvements. For joint work agree on the interfaces and have the scene owner review the joins.

Research and internal decisions are in English. Keep Slovak and English names for places and named landmarks, retaining original credits and historical aliases. Write text shown on the site in both languages. Keep private records, restricted data and third-party reference pixels outside Git and releases.
