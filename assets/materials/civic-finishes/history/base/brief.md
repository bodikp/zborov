---
id: civic-finishes
version: base
era: "shared"
scope: sk
viewing: street
target:
  accuracy: 2
  realism: 2
  coverage: 1
---

# Civic finishes · Mestské povrchy

Generate physically scaled surfaces for urban stonework, patinated metal, paving and tiled roofs. Use the same finish definitions for interactive and offline output.

[Selection](evidence.json) · [Implementation](https://github.com/bodikp/zborov/blob/e35d78e/assets/materials/civic-finishes/versions/base/asset.json) · [Review](review.md)

## Cast bronze

The `castBronze` binding has the stable ID `material.metal.bronze.cast`. A 1.2 m field combines small pits, irregular surface colour, an oxidation pattern and roughness variation. Use the same cached maps for both bells. Reserve moulded lips, inscriptions, profile and damage for the individual casting. Tint the sheltered inner flare and raised bands separately. The procedural values are provisional. On untextured draws the mesh keeps its vertex colour.

The 256² colour, normal and packed maps occupy 0.75 MiB of RGBA8 before mipmaps. The 2026 Košice evidence constrains the contrast across the pair and the rim in two exposures. Recheck the field on another casting in raking light before treating the colour as measured.
