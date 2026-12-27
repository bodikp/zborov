---
name: review-reconstruction
description: Use to judge accuracy, realism and coverage of any asset, landmark era, template, scene or world, compare actual renders or motion to evidence, review an assembled visit or record a decision to adopt or hold.
---

# Review a reconstruction

[World building](../world-building/SKILL.md) · [Shared work and releases](../world-building/SKILL.md#resume-or-share-work) · [Site layout](../world-building/references/site-layout.md#adding-content-and-reviewing-it)

Deliver [review.md](assets/review.md) alongside the [brief and implementation](../world-building/references/deliverables.md). Keep the target in the brief and the achieved result in the review. Read the brief first. Restate what counts, what is context, known exclusions, limits, required outputs and any unseen evidence. Resolve a contradictory scope before claiming parity. Keep scope fixed for that comparison.

## Visual judgment

Use the real output at the promised viewing size, then inspect native details. For an independent review supply the brief, actual unannotated outputs and applicable sources, including contradictions and reserved examples. Withhold the builder’s preferred verdict. Record who assessed it, their role and prior exposure. Call self-review self-review. Keep the prompt version. A review-only task leaves the model unchanged.

Use the following shared prompt or the applicable specialist prompt with the same scope and reporting requirements.

### General judge v1

> Read the brief. State the subject, place, era, intended use and limits. Evaluate the output before inspecting references. What first gives away a render or supports realism? Point to a surface, edge, contact, movement or transition and say where or when. Now compare with the selected evidence. Which defining relationships agree, which conflict and which remain unknown? Challenge the conclusion with another view, condition or use. Identify the extent actually examined, gaps and any limits on independence. Review the earlier version last. Report gains, regressions and the most useful next test. Judge accuracy, realism and coverage separately under the agreed scale. Leave unseen claims open. Do not edit the subject.

### Specialist prompts

- [Landmark judge v1](../reconstruct-landmark/references/judge-v1.md) judges photographic realism first and resemblance second for each camera and output. Manually open the actual pairs for designated comparisons, respecting masks. Check fitted and withheld errors separately. A low error can coexist with the wrong building relationship.
- [Template Judge v1](../create-building-template/references/judge-v1.md) adds construction, variation and transfer against examples held out of design.
- [Life judge v1](../create-life/references/judge-v1.md) separates stills, actual playback, appearance and behaviour. Sampled frames leave normal-speed movement unverified.
- [Materials](../create-material/SKILL.md), [components](../create-asset/SKILL.md) and [vegetation](../create-vegetation/SKILL.md) need the promised physical scale, a changed condition and a second use for transfer claims. Compare a shared default and an explicit override.
- For a [scene](../compose-scene/SKILL.md) or [world](../assemble-world/SKILL.md) use the visit prompt below. A recording can establish visible issues. It cannot establish how controls feel.

### Visit judge v1

> Describe the first point where you lose your way, stop believing the scene or cannot do what the brief promises. Where are you looking, and what did you expect to see or feel? Continue if you can. Turn back and describe what changes. Name one thing to preserve. Which problem blocks this visit, which can wait, and what view or evidence would settle it?

## What the review establishes

Apply [A/R/C levels 1–3](../world-building/SKILL.md#quality-goals) independently, with a reason for each. Use `null` for an unreviewed axis. When an observed failure falls below level 1, state the failure explicitly in the findings and explain why no level applies. Keep prior Pass, Partial, Fail and Unverified judgments per comparison as evidence. They have no automatic numeric conversion. An R2 goal can be met even when visible synthetic detail prevents a photographic pass.

Report the actual place, distance, view, output, interval, parameter range or route. Keep separate findings for WebGL, Cycles and the visitor experience. An unobserved area cannot inherit a nearby success. Where results vary, name the limits and give separate scoped judgments. Never average scores. For mismatches check camera, crop, physical state, light and playback before blaming geometry. Retain disagreement and missing data. Technical checks can identify defects but cannot grant visual approval.

Preserve the revision, settings, evidence and artifacts behind a verdict. Keep historical reviews linked from the current decision. State what improved, what was rejected or held, what is actually enabled and what would change the conclusion. A changed dependency reopens the affected claim. See [a failed roof trial](../../../places/sk/localities/zborov/landmarks/margaret/versions/2026/reviews/parish-rounds-6-15.md#what-changed-and-why) and [the timed Life review](../../../assets/activities/reviews/pilots.md#timed-playback-and-coverage). For committed review changes use [the shared release](../publish-world/SKILL.md).
