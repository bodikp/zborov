---
revision: 1561af3
achieved:
  accuracy: 2
  realism: 2
  coverage: 2
comparisons: []
---

# Household objects · Predmety domácnosti · Review

**Photo coverage** · 14 assigned · 0 camera-matched · 0 matched pairs inspected. Count each image or panorama ID once across support, independent checks and direct comparisons.

## Reinspection · General judge v1

Codex, independent reviewer with prior exposure to these views and findings. I checked the unchanged 1561af3 render inputs and revisited the outputs and sources below.

I compared Cycles A–C for the tables, bedding, pots, jugs and frames with `room`, `hearth` and H4-room. The open drawer on 01C has visible depth, and both handles on 11B meet the body cleanly. The nearer loop is visible on the stove in H4-room. The stacked bedding in 06C looks rigid beside the softer cover in BK-040. BK-020 and BK-039 support the table and bed arrangements. Keep A2 for the types, R2 for close joins and weight and C2 across the catalogue and room sample. The display does not establish simultaneous use.

## Decision

Keep the shared Bardejov district catalogue for furnished room studies. The three presets across all twenty object types cover storage, textile, heating, cooking, lighting and work equipment. Supports, recesses and thickness generally stand up at close game scale. Identifiable regional types have documentary support. Specific mechanisms and a single period inventory remain uncertain.

## Findings

Codex, independent review agent, General judge v1. No role in building the model. I saw the implementation and source descriptions before some captures. I reviewed unmarked output before the external photographs. Source thumbnails support broad relationships only. I inspected the Lab 1561af3 Cycles JPEGs in `cycles/`, using contact sheets for the set and full-size plates for selected details. The studio presets use seed 107 and the release cameras in `tools/prepare-cycles.mjs`. The [household register](../../../../../research/interiors/household.md) and `assets/household/evidence.js` supply source summaries. I reopened three museum views as thumbnails. Other catalogue observations rely on the notes. No blind transfer test, fresh WebGL session for these interiors or matched historical build comparison.

I inspected `01A` through `20C` (800 × 600), `room`, `hearth`, and the two furnished cameras per H2–H6 (896 × 672). In the studio the storage base of 01A changes to a stretcher and legs in B and C. The slatted 02C seat and open drawer of 08C expose real depth. In 10B the thickness of the open stove door, rack and upper rings hold together. The repeated decorative flowers on 13 and rigidly even folds of 04C give away the set. The hanging 07A/B variants have no ceiling in the studio view.

At native size in `room`, the jug and plate appear seated on the cloth and the bench clears the table apron. In `hearth` the cradle hangs from a beam in front of the bedding. The side view cannot establish swing clearance. In `H6-room` the runner cradle sits on the boards close to the bed instead. The stove in `H4-room` supports two vessels. Their shadows read more clearly than the underside of the wall rack.

BK-020 and BK-039 show a window table with red cloth in shadow. The model retains that relationship, while the benches and cloth folds look substantially more regular. BK-040 places a dark cooking vessel against a pale stove without resolving the finish. HH-02 supports the northeast storage table. IN-13 and the BK-025 notes support sleeping benches and a pierced back, leaving the heart cut and pull-out travel inferred. IN-01 supports a linked range without fixing the hotplate diameter. The props have separate sources from the houses. A display layout does not establish ownership or daily use.

## Remaining questions

Inspect 02C at full extension beside a larger table and view the suspended cradle from behind the bed. The current `node tools/check-household.mjs` rerun passed 100 designs per type, peaking at 134,228 triangles for type 13. The `node tools/check-rooms.mjs` rerun passed all 72 furnished layouts, including maximum settings and a 10 cm reduction in span. Repeat after changing the linen fit. Static open poses do not verify motion, user editing, GLB round trips or the visitor experience.

## Earlier record

Individual observations, camera checks and limitations are recorded by ID in assets/household/evidence.js. A museum arrangement is an analogy for daily use.

[Evidence and earlier work](../../evidence.md)

[Brief](brief.md) · [Evidence](evidence.json)
