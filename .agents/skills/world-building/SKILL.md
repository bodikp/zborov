---
name: world-building
description: Start here for Zborov and Slovakia repository work. Add a town, district, era or route, expand an existing world, research a place, improve a shared asset, choose quality goals, find records or coordinate changes across agents, the Lab and the visitor site.
---

# World building

Start with the smallest outcome someone can use or verify. A new locality can start with a single research question. A first world can be a return walk along one street. A single altar can receive closer study than the surrounding town.

[Landmark](../reconstruct-landmark/SKILL.md) · [Village or town](../reconstruct-settlement/SKILL.md) · [Add a town](#add-a-town) · [Add an era](#add-an-era) · [Expand a place](#expand-a-place) · [Improve a part](#improve-a-part) · [Resume or share work](#resume-or-share-work) · [Site layout](#where-work-appears) · [Goals](#quality-goals) · [Specialist skills](#where-a-change-belongs)

## What to deliver

Choose the relevant outcome. Each row can stand on its own. See [exact files and ownership](references/deliverables.md) and [a gate, scene and world](references/examples.md).

| Outcome | Record | How to judge it |
| --- | --- | --- |
| Local knowledge | Indexed place note and links to source IDs. New collections have `sources.json` and `README.md`. | Another researcher can find the observation, date it, see its limits and identify the next decision. |
| Browsable evidence | Optional [Lab listing](../compose-scene/references/towns.md#adding-a-town-to-the-lab) with selected public links. | Places and Photos open the intended records. Only supported actions appear. |
| Asset | `asset.json`, editable implementation and parameters. Includes materials, templates, life and landmarks. | Review the whole asset against its assigned evidence. Test a second use before claiming transfer. |
| Lab study | `scene.json` and a working [composition](../compose-scene/SKILL.md). | Exercise assets together. A scene has no review or score. |
| World × era | `world.json` and a working [visit](../assemble-world/SKILL.md) for that place and era. | Compare the assembled visit to historical evidence. Check spatial relationships, coherence and access in the visitor engine. |

Only **assets** and **worlds for a place and era** have a [brief](assets/brief.md), [assigned evidence](../research-evidence/SKILL.md#selection-for-an-asset-or-world) in `evidence.json` and a [review](../review-reconstruction/SKILL.md) in `review.md`. Select useful photos for [camera matching](../calibrate-camera/SKILL.md). A world inherits all compatible landmark matches and can add views of its own. Record which comparisons a reviewer actually made.

## Add a town

1. **Establish identity.** Search the [Slovakia index](../../../places/sk/README.md), nearby surveys and aliases. Link `places/sk/localities/<key>/README.md` from the index. Use a stable, unique lowercase key. Record Slovak and English names, district, extent, source of identity, verified municipality code with issuing authority and date when available, and the first question. Date aliases, boundary changes, mergers and address renumbering. Distinguish a town from a district of the same name. [Kobyly](../../../places/sk/localities/kobyly/README.md) is a complete research-only start.
2. **Establish what can be placed and when.** Cite existing IDs. Index new [photos, maps, LiDAR, text and film](../research-evidence/SKILL.md) once. Identify local periods, changes, contradictions and gaps. A district photograph may support a fence type while the plot remains unknown. For a public collection, [select the records](../compose-scene/references/towns.md#adding-a-town-to-the-lab) deliberately.
3. **Choose the scale.** Use [landmark reconstruction](../reconstruct-landmark/SKILL.md) for an identified building or complex. Keep its dated records under `places/sk/localities/<key>/landmarks/` when it belongs to that locality. Use [settlement reconstruction](../reconstruct-settlement/SKILL.md) for a village, street, square or district. A place can need both. Share the survey frame, date, material library and assets.
4. **For a Lab study**, check the [automatic asset page](references/site-layout.md#automatic-asset-pages) for the landmark and each registered era. Where the surroundings warrant a separate study, [compose a scene](../compose-scene/SKILL.md) using the same assets. [Košice](../../../scenes/locations/kosice/cathedral-square/2026/README.md) illustrates a bounded block.
5. **When a visit is wanted**, create `worlds/sk/<key>/<era>/`. Choose dated placements, terrain, navigation and entry points. A first world could target A2/R2/C1 at street distance from a square to a bridge. Wire the visitor loader, compare selected historical views and walk both ways. Link the visit and limits from [current visits](../../../worlds/README.md). [Zborov](../../../packages/world) shows an existing integration. Visitor publication requires a request.

## Add an era

Choose a local date or justified interval. Cite what stood, changed, disappeared or remains unknown in the place note. A request for 1950 and evidence from 1955 need an explicit continuity argument. Zborov's dates give no default chronology for another town.

- **One subject.** Keep the site identity. Reuse the same asset ID if the evidence and review apply across eras. When a different structure or layout needs its own judgment, give it a sibling directory and a distinct asset ID, as with the [Makovica states](../../../places/sk/localities/zborov/landmarks/makovica/README.md). A configurable finish or size is a placement parameter. Assign evidence for that state. A modern photo can support a surviving wall while its new roof falls outside comparison. Select only useful views for fitting and reserve independent checks.
- **One block.** Select the compatible states and dated placements. Recheck terrain, roads, boundaries, activity and sightlines. Keep a documented absence distinct from a missing model. Reuse an unchanged scene where supported.
- **Another visit.** Give the new era its own world directory, brief, evidence, manifest and review. For example, a 1955 visit may reuse the bridge from a 1910 scene and omit a demolished building. Preserve the earlier route and test both visits, including switching where offered. Record gaps separately.

A better interpretation of the same physical state is a Git revision. Keep the earlier review attached to the revision it judged.

## Expand a place

Connect an adjacent block on common survey controls. Test the join in both directions, including the return and a view across it. For a shared bridge keep one site identity and one record of the span, for example under `places/sk/areas/<key>/landmarks/<id>/`. Link it from both banks and date each approach. Let areas overlap. Keep one library and one Lab. Load detailed geometry and inventories by area as coverage grows.

## Improve a part

Use the narrowest supported scope, from a national recipe through district and town to an individual placement. Keep observations and overrides in local data. Reusable generators must behave consistently across streets, coordinates and cameras. Try an existing parameter before creating another recipe. Check a contrasting district before widening a regional default. Revisit only affected consumers and decisions.

Keep integral geometry under the registered model ID. Break work down informally. Preserve existing links where parts already have names, as in `landmark.sk.kosice.ke-elisabeth.interior.gallery.west.organ`. Keep the camera, date, language, renderer and current material out of that path. Use a shared ID such as `material.metal.bronze.cast` for the finish. Preserve older links through aliases. Reuse existing part IDs across the mesh, photos and surveys. Working on a detail needs no new record. After building the Lab, run `npm run inspect:asset -- landmark.sk.kosice.ke-elisabeth.interior.gallery` or search the catalogue for that branch to inspect the recorded finishes and fitted or estimated views. Integral parts share the landmark’s overall review.

## Where work appears

Name every study for its subject, scope and applicable era. A street atlas belongs under Zborov in 2026. A close comparison of Duklianska 26–30 has a narrower extent. A regional house sample belongs under its district. A fictional street has its own design scope even when its references come from a real village. Keep project numbers out of titles, navigation, routes and instructions. Preserve stable source IDs in citations.

Follow the [Lab and main site layout](references/site-layout.md) when exposing work. Keep the Lab workspace in the order **Assets, Scenes, Places, Map, Photos, Benchmarks**. Give a town one listing in Places, a landmark its own [page](references/site-layout.md#landmark-and-scene-pages) and a model its state or preset selector. On the main site keep the visit central, with place and era in navigation, stops along a route and optional context in the existing panel. Preserve deep links. Add content inside this structure without adding a global tab or a separate site per place.

## Resume or share work

For repository changes, follow [shared releases](../publish-world/SKILL.md#shared-releases) from the start. Fetch and merge shared main, preserve others’ work and agree on IDs, frames, anchors and ownership at shared boundaries.

Find the [place](../../../places/sk/README.md), [current study](../../../worlds/README.md), latest review and changes since that revision. [Worked examples](references/study-history.md) show how evidence and reviews connect. Inspect the actual evidence and current result before editing. Keep a comparable baseline and an opposing view, second use or independent take. Name the first failure that matters to the goal.

Use [selective checks](../review-reconstruction/SKILL.md#working-checks-and-final-review) while building. Release once at task handoff. Record decisions and review with the change, including what was kept, rejected, enabled or left unverified and what would reopen it. Update a shared skill when the method changes. For repository edits, commit only the task, push and verify the full Lab deployment. A discussion or read-only review needs no release.

## Quality goals

Choose one target on each axis for the declared use. Describe priorities, exceptions and exclusions in prose.

- **Asset.** One review and one set of achieved levels cover the whole asset, even for a castle. Findings can identify a particular wall, room, camera, action or variant. They inform the single decision.
- **World × era.** Review what the assembled world adds. The reviewer can break down findings by street, approach, district or any useful distinction in prose. No predefined review areas are required. Leave overall levels open where the inspection supports only a local conclusion.

| Axis | 1 | 2 | 3 |
| --- | --- | --- | --- |
| Accuracy | Plausible for this subject, place and period. Inference is visible in the record. | Evidence-based. Relevant sources support the defining traits and important uncertainties are explained. | Verified. Direct checks against sufficiently independent evidence support close agreement within scope. |
| Realism | Recognizable at the intended scale, with visible simplifications. | Convincing in a high-quality game. Form, materials, light, contact and motion hold together. | Photorealistic. A reviewer inspecting the actual views or footage struggles to distinguish them from reality. |
| Coverage | Selective. Named features, views, examples or stops. | Representative. Principal characteristics and typical variation across the scope. | Comprehensive. Substantially complete for the declared subject, area and uses, including important exceptions. |

**Viewing** sets the review distance. Use `overview` for a skyline or aerial, `street` for walking or driving at human scale, `close` for detailed inspection or interaction. Specify the actual view, distance, motion or route that matters. A renderer preset only controls cost.

**Geography** sets applicability. Use one or more named IDs for country, region, district, locality, area or site. An individual exception can refer to one asset or placement. Include a boundary, survey frame or route for spatial claims. Regions may overlap or change over time. Record the geography actually inspected separately in the review. A Slovakia-wide material can have a single local trial.

Keep targets fixed during a comparison. [Record achieved levels](../review-reconstruction/SKILL.md) separately with reasons and the inspected extent. An unreviewed axis has no score. Never average scores or inherit an asset rating for a world. A revised brief can narrow the next task while preserving the previous verdict.

## Where a change belongs

| Outcome | Skill |
| --- | --- |
| Sources, inspections, spatial control or a new place | [Research evidence](../research-evidence/SKILL.md) |
| A physical surface or a reusable part, prop or crossing | [Material](../create-material/SKILL.md) or [asset](../create-asset/SKILL.md) |
| Village, street, urban block or district | [Reconstruct a settlement](../reconstruct-settlement/SKILL.md) |
| Repeatable buildings and plots or one identified structure | [Building template](../create-building-template/SKILL.md) or [landmark](../reconstruct-landmark/SKILL.md) |
| Specimens and habitats, actors and actions | [Vegetation](../create-vegetation/SKILL.md) or [life](../create-life/SKILL.md) |
| An aligned photograph or a visual verdict | [Camera](../calibrate-camera/SKILL.md) or [review](../review-reconstruction/SKILL.md) |
| A Lab composition or a visit on the main site | [Scene](../compose-scene/SKILL.md) or [assemble a visitor world](../assemble-world/SKILL.md) |
| Shared main, full Lab build, checks and deployment | [Publish](../publish-world/SKILL.md) |

One owner per fact. A source can support several states. A state changes when physical fabric, use or layout changes. Git tracks refinements to our interpretation. A world selects assets appropriate to its place and era. Keep stable IDs, frame, anchors, period overrides and routes across improvements. Test joins wherever assets meet.

Research and internal decisions are in English. Keep Slovak and English names for places and named landmarks, retaining original credits and historical aliases. Write text shown on the site in both languages. Keep private records, restricted data and third-party reference pixels outside Git and releases.
