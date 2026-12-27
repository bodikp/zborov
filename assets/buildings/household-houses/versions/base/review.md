---
revision: 1561af3
achieved:
  accuracy: 2
  realism: 2
  coverage: 2
comparisons: []
---

# Furnished village homes · Zariadené vidiecke domy · Review

**Photo coverage** · 8 assigned · 0 camera-matched · 0 matched pairs inspected. Count each image or panorama ID once across support, independent checks and direct comparisons.

## Reinspection · Template Judge v1

Codex, independent reviewer with prior exposure to these views and findings. I checked the unchanged 1561af3 render inputs and revisited the outputs and sources below.

I rechecked all eighteen Cycles exteriors and a furnished view of each house. The turn and open side bay in H2B agree broadly with BK-052, but the small opening up the photographed roof is missing. In `hearth` the suspension runs up to the ceiling rail. H6-room instead shows runners bearing on the boards. These contacts and the lived-in corner arrangement in BK-020 support R2 and A2 at room scale despite repeated floor grain. The range of plans and room views earns C2. Door clearances at both wings remain open.

## Decision

Keep all six Bardejov district house studies available in the Lab. The catalogue represents a range of joined living and working spaces and documented changes. Distinct roof intersections, openings and room contacts support a game-scale visit to these studies. The evidence supports typology and selected relationships, with dates for the structures separate from their contents.

## Findings

Codex, independent review agent, Template Judge v1. No role in building the model. I saw the implementation and source descriptions before some captures. I reviewed unmarked output before the external photographs. Source thumbnails support broad relationships only. I inspected the Lab 1561af3 Cycles JPEGs in `cycles/`, using contact sheets for the set and full-size plates for selected details. The studio presets use seed 107 and the release cameras in `tools/prepare-cycles.mjs`. The [household register](../../../../../research/interiors/household.md) and `assets/household/evidence.js` supply source summaries. I checked BK-006, BK-013, BK-016, BK-020, BK-052 and BK-061 as thumbnails. The original plan sheets were unseen. No blind transfer test, fresh WebGL session for these interiors or matched historical build comparison.

I inspected H1A–H6C at 968 × 726 source resolution, plus `room`, `hearth` and both `-room` and `-home` for H2–H6 at 896 × 672. Construction and realism findings for the Cycles groups follow.

| Group | Realism | Construction |
| --- | --- | --- |
| H1 | Partial. Alternating log ends and the deep hall read well. The bright window panes flatten the seated view. | Paired windows frame the corner table. Cradle ropes meet a projecting overhead rail in hearth. |
| H2 | Partial. The turn from log dwelling to boards reads clearly. Roof courses look uniformly spaced across both wings. | The inside roof angle and open vehicle bay connect in B. C reverses the return. The valley flashing is unresolved. |
| H3 | Partial. The shaded porch has depth but rails repeat at exact intervals. | Posts reach the deck and the timber service end stays distinct on either side. Heating passages are hidden. |
| H4, H5 | Partial. Small hoods, shutters and stacked wood help distinguish the entries, while ceiling beams and fresh floor patterns recur. | The H4 chair stands clear of the range. The H5 stove pipe meets the ceiling block. Hidden flues remain open. |
| H6 | Partial. The open wagon bay in A and narrower entrance in B and C give substantially different shadows. | A broad sill changes to a small step beside a new window. Two stacks remain distinct. |

**Resemblance and variation.** Partial. IN-13 supports H1's two windows and shared spaces. HH-01 supports the joined farmstead in H2. IN-01 and YR-10 support the porch and service use of H3. IN-09 distinguishes the postwar infill in H6. BK-006 shows a low hipped roof, exposed logs and a more weathered eave than H1B. BK-020 places the clothed table between windows in a much darker room. BK-052 shows the H2 return, with a small upper roof door absent from the tested B view. BK-061 shows a restoration interior, insufficient to place the displayed furniture. The exact valley, service dimensions, roofing dates and ornament are unresolved. The range includes genuine plan changes as well as palette choices. `node tools/check-household.mjs` passed 100 designs for each house, with the highest observed house count at 90,078 triangles. The separate `node tools/check-rooms.mjs` check passed 72 layouts including minimum and maximum settings, both household styles and a 10 cm reduction in span. Technical contacts do not date furnishings.

## Remaining questions

Compare measured jambs on both sides of the Richvald turn and inspect the H6 passage from the court. Recheck at eye height with the alternate furnished layout. Whole-building transfer and changes from earlier revisions remain Unverified.

## Earlier record

Individual observations, camera checks and limitations are recorded by ID in assets/household/evidence.js. A museum arrangement is an analogy for daily use.

[Evidence and earlier work](../../../../objects/household/evidence.md)

[Brief](brief.md) · [Evidence](evidence.json)
