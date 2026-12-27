---
name: create-vegetation
description: Use for vegetation assets, species and cultivars, tree or grass generation, orchard and garden planting, habitat recipes and visual continuity when vegetation detail changes.
---

# Create vegetation

[World building](../world-building/SKILL.md) · [Shared work and releases](../world-building/SKILL.md#resume-or-share-work)

Deliver a reusable [specimen or habitat recipe](../world-building/references/deliverables.md) under `assets/vegetation/`, retaining existing [tree](../../../assets/vegetation/catalog.js) and [ground](../../../assets/ground/catalog.js) implementations where applicable. Put the observed position, date, season, exclusions and local species choice in the placement. Keep the ecosystem, individual tree and rendering method independently editable.

## Evidence and controls

Separate suitability for a region from observed abundance and a specific planting. Use [botanical sources](../../../apps/asset-lab/photos/CREDITS.md) and [selected evidence](../research-evidence/SKILL.md) for habit, age, bark, leaf arrangement, branching and seasonal state. A crown on an orthophoto can support location and approximate size while leaving the species open. Record variants and counterexamples.

Expose meaningful ranges for dimensions, habit, seed, density, cut height or moisture. Preserve roots, crown envelope, scaffold and seed across viewing distances. Keep near and far representations tied to the same specimen. Share [surface recipes](../create-material/SKILL.md) where suitable, preserving wind deformation, cutout and shadow behaviour. Anchor plants to terrain and respect paths, gates, crops, walls and drainage. See [garden observations](../../../assets/vegetation/garden/evidence.md).

## Review

At overview scale check landscape pattern and silhouettes. Walk toward, away from and across near trees. Watch for moving roots, changing branch identity, flashing leaves, ground gaps, repetition and sudden changes in shadow. At close range compare branching, bark scale, leaf direction, translucency and contact in wind. Judge coverage across the claimed size, season and habitat range. Compare to a separate specimen or site before generalizing.

Use the [catalogue and API](references/specimens.md) for generation and disposal and the [orchard replay](references/vegetation-lod.md) for detail transitions. Record the actual paths, device, mode, first visible discontinuity and unchanged comparison in [review.md](../review-reconstruction/SKILL.md). Geometry counts and CPU replays cannot establish visual continuity or device performance. [Release repository changes](../publish-world/SKILL.md).

## Tree identity

Each species owns its [asset version and review](../../../assets/vegetation/trees/README.md). For example, `tree-oak@base` lists the nine stable preset IDs under `variants` in [asset.json](../../../assets/vegetation/tree-oak/versions/base/asset.json). Resolve a preset such as `oak-medium-b` by its catalogue ID. Retain that ID for the Lab and GLB export. Cite inspected presets in the species review. A planting has a separate instance ID. Group generated placements by species in the scene and preserve the placement recipe. Leave generic canopy textures without a species claim.
