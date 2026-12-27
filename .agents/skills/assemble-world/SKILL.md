---
name: assemble-world
description: Use for an end-to-end visitor world for a place and era, a walkable route or historical layer, geographic placements, terrain and collision, or integrating Lab work into the main site.
---

# Assemble a visitor world for a place and era

[World building](../world-building/SKILL.md) · [Shared work and releases](../world-building/SKILL.md#resume-or-share-work) · [Site layout](../world-building/references/site-layout.md#main-visitor-site)

Deliver [a world record](../world-building/references/deliverables.md) under `worlds/sk/<place>/<era>/` and the working visitor experience it describes. Choose a concrete use such as a return walk from the manor past St Sophia to Kamenec. Keep simple surroundings and a few close studies if they meet the [brief](../world-building/SKILL.md#quality-goals). See [current visits](../../../worlds/README.md). Avoid promising an entire settlement based on one block.

## Place and time

Use `world.json` for spatial extent, terrain, frame, local defaults, routes, entry points and limits. The [record reader](../../../tools/reconstruction.mjs) resolves the assets on the map through versioned scene placements. Scenes carry no ratings. Retain source feature IDs and overrides. Resolve properties independently from shared recipe, regional and period evidence, locality, block and dated instance. Direct measurements take precedence over estimates. Unknowns, confirmed absence and conflicting accounts need different treatment. Use stable inferred variation only for unresolved properties. Preserve neighbouring boundaries, surveyed roofs, footprints, crossings, entrances, terrain supports and collision.

A world chooses the compatible asset version for its era. Keep acquisition dates separate. Check continuity before carrying anything between eras. Include historically appropriate roads, water, trees and activities only to the extent supported. A released 1955 world and an illustrative 1950 performance are different claims. A cleared estate, a possible ruin and a missing reconstruction are different states. Keep [period evidence](../../../places/sk/localities/zborov/periods.md) and [survey constraints](../research-evidence/references/ground-surveys.md) traceable.

## Evidence in the final world

Assign [evidence](../research-evidence/SKILL.md#selection-for-a-version) for this place and era. Use a map to check street alignment, a dated account to check an activity or an oblique photograph to check how buildings overlap. Explain which claims each source can support.

[Transfer all compatible landmark matches](../calibrate-camera/SKILL.md#transfer-a-landmark-camera-to-a-world) through the actual placements. Fit additional world photos where useful. Select comparisons that test the assembly. For example, the parish brief already covers the chapel overlap in M02. In the world, check whether the approach, terrain and neighbouring objects preserve that view. Link the asset finding if the same flaw persists.

## Integration and acceptance

Keep scene definitions shared with the [Lab](../compose-scene/SKILL.md). In Zborov, [valley assembly](../../../packages/world/valley.js) selects dated placements, the [district builder](../../../packages/world/geo/district.js) handles general modern stock and [the visitor app](../../../apps/visitor) owns its interface. Keep application dependencies out of the shared renderer. Preserve stable URLs, numeric presets, accessible controls and bilingual visitor text. See [module boundaries and visit checks](references/integration.md).

Inspect the promised use in the intended engine. Walk both directions without jumping between cameras. Check footing, barriers, access, loading, contact, destination cues, resets and period changes where offered. Test adjoining blocks, returns, ordinary views and representative device performance. The [furnished entrance example](references/entrance.md) illustrates one bounded study. Its numerical targets only apply where adopted in a brief.

[Review the assembled world](../review-reconstruction/SKILL.md#visit-judge-v2) for this place and era. Record route, actual build, platform, first failure, coverage, unresolved assumptions and where each choice is enabled. The reviewer can describe and rate different stretches in prose as needed. Leave unvisited places open. A blocked crossing fails a promised walk even if the bridge asset meets its own goal. Reopen only affected decisions when components improve.

Use the [shared release skill](../publish-world/SKILL.md) for the Lab. Publish to the separate visitor site only when requested, preserving its authorized archive and audience.
