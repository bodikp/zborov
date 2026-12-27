---
name: create-building-template
description: Use when surveying ordinary buildings, designing parameterized house or frontage families, fitting plots, judging regional transfer, or deciding whether a family can enter automatic selection.
---

# Create a building template

[World building](../world-building/SKILL.md) · [Shared work and releases](../world-building/SKILL.md#resume-or-share-work)

A family generates credible related buildings across a specified area and era. Deliver the [asset files](../world-building/references/deliverables.md) under `assets/building/`, a range of parameters supported by evidence and a [Lab study](../compose-scene/SKILL.md) showing how the family fits a plot or street. The actual address, measured shell and period choices belong to the placement.

Give each independently selectable building one [asset ID](../world-building/references/deliverables.md#asset-identity) and a fixed `entry.key`. A cart barn, stable and garage each need their own brief, selection and judgment even when one function builds all three. Keep width, roof finish and named presets on that asset. Link the Lab route to that model or a representative address. Update the [catalogue check](../../../tools/check-assets.mjs) when introducing a builder. Check that the current scene recipes select their declared model IDs.

## Evidence for a family

Identify geography and period. Explain selection, gaps, repeated photographers and what remains independent. Group the same property, visit or development together. Counts of photographs, visits, buildings and villages answer different questions. The [Bardejov sample](../../../evidence/collections/bardejov-district/README.md) and [survey studies](../../../evidence/surveys/zborov/README.md) distinguish observed form, construction detail and setting. Keep the district sample free of Google Street View imagery and derivatives.

Assign [supporting and reserved evidence](../research-evidence/SKILL.md#selection-for-an-asset-or-world). A regional precedent rarely establishes a particular address. Use pixel matches only for the same identified building and state with [calibrated views](../calibrate-camera/SKILL.md). Keep roof topology, footprint, orientation, circulation and opening pattern distinct from repairs and surface colour.

### Extending a sample

Stratify a district by contrasting construction types, streets, slopes and renovations. Check sampling against census aggregates and contemporary boundaries. A census of survivors cannot establish historical stock, an individual address or combinations of traits that were never cross-tabulated. Rendered walls can hide different structural materials. Reserve whole streets or villages, ideally from different photographers.

Preserve surveyed footprints, roofs and known exceptions. For unresolved features try compatible combinations of form, openings, roof, boundary and planting conditional on footprint, height, use, setback and period. Pool sparse groups. Keep a stable building and period seed, the distribution version and each inferred value. Replace estimates with observations as they arrive. Check joined paths in both directions and compare predictions against reserved streets before adopting a wider default.

## Design choices

Try the existing [catalogue](../../../assets/architecture/catalog.js) against the observation. Record whether the default fits, a parameter can change, a reusable component is missing, another family is needed or the case remains unknown. A distinct recurring roof connection or plan can justify a family. A paint change usually needs a parameter. Require evidence of recurrence before broadening a default.

Use the [resolver](../../../assets/architecture/resolve.js), [house builder](../../../assets/architecture/house.js), [components](../../../assets/architecture/components.js) and [materials](../create-material/SKILL.md). Preserve measured outlines, named parts and stable seeds. Resolve each property separately, allowing specific supported overrides. Share anchors across gates, stairs, drainage, walks, planting exclusions and entrances. See [a worked override and fitted plots](references/houses.md).

## Review and adoption

Assess construction at boundary sizes, contrasting variants and the repeated street. Inspect openings, relief, ageing, grain, seams and connected paths. Compare the same scene geometry and framing across required outputs. Give an independent reviewer the brief, unmarked renders, references, frozen cases and prior results in that order with [Template Judge v1](references/judge-v1.md). Keep realism, construction, regional resemblance, variation and transfer separate in [the review](../review-reconstruction/SKILL.md).

Accuracy at the highest level needs independent observations. For regional transfer, reserve whole villages or other independent groups appropriate to the claim. Freeze settings and group membership before looking. Exercise claimed fits through the builder, retain failures and report results by place and photographer. Used examples become development evidence. Avoid prevalence claims from a convenience sample.

Record where the family is enabled. A study may be useful while automatic selection remains on hold. Widen selection only with local placement support, transfer evidence, adequate visual review in intended outputs, compatible survey boundaries and street performance. Protect existing exceptions and earlier states. See [the residential results](../../../assets/buildings/residential-plot/history/2026/reviews/history.md), [review commands](references/houses.md#reproduce-a-review) and [release checks](../publish-world/SKILL.md).
