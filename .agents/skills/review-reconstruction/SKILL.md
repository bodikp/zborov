---
name: review-reconstruction
description: Use to review a whole asset version or a world for a place and era, compare actual renders or motion to evidence, judge the assembled visit and record accuracy, realism and coverage.
---

# Review a reconstruction

[World building](../world-building/SKILL.md) · [Shared work and releases](../world-building/SKILL.md#resume-or-share-work) · [Site layout](../world-building/references/site-layout.md#adding-content-and-reviewing-it)

Deliver [review.md](assets/review.md) alongside the [brief and implementation](../world-building/references/deliverables.md). Read the brief first. Keep the target, intended use, exclusions and required outputs fixed for the comparison. Identify unseen evidence and resolve contradictory scope before claiming parity.

## What gets a score

- **Asset × version.** Review the entire version as one unit, including a large complex such as a castle. One set of accuracy, realism and coverage levels covers the brief. Use detailed findings for parts, parameters, camera views, actions and outputs to explain that decision. Keep conflicting results visible. A good gate alone cannot establish the quality of the castle.
- **World × era.** Judge the dated assembly in the actual visitor build. The reviewer may group findings and give local levels in prose wherever results vary, for example by street, approach or landscape. State where each conclusion holds and what remains unseen. No predefined areas, boundaries, separate files or manifest fields are needed. Give an overall level only where the evidence supports it for the promised use.
- A [Lab scene](../compose-scene/SKILL.md) lets you exercise assets together. It has no review. Cite its setup in the relevant asset finding. Verify any suspected world issue in the assembled visit.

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
- For a [world](../assemble-world/SKILL.md) use the visit prompt below. A recording can establish visible issues. It cannot establish how controls feel.

### Visit judge v2

> Read the world brief. Visit the specified place and era. Where do you first lose your way, stop believing the view or fail to do what the brief promises? Turn back and describe what changes. Compare the actual visitor output with the selected historical evidence, including relevant inherited camera matches. Which placements, sightlines, contacts, patterns of activity and transitions hold up? Which conflict with evidence or remain unknown? Cite the views and route you inspected. Refer asset defects to their owners without repeating the asset review. Explain accuracy, realism and coverage. Break down the findings where useful and leave unsupported overall levels open. Name one thing to preserve, the most important blocker and what would settle it.

## What the review establishes

Apply [A/R/C levels 1–3](../world-building/SKILL.md#quality-goals) independently, with a reason for each. Use `null` for an unreviewed axis. When an observed failure falls below level 1, state the failure explicitly in the findings and explain why no level applies. Keep prior Pass, Partial, Fail and Unverified judgments per comparison as evidence. They have no automatic numeric conversion. An R2 goal can be met even when visible synthetic detail prevents a photographic pass.

Report the actual place, distance, view, output, interval, parameter range or route. Keep separate findings for WebGL, Cycles and the visitor experience. For each [comparison](../research-evidence/SKILL.md#selection-for-a-version) connect the source and its limits to the observed output and visible agreement or mismatch. Check camera, crop, physical state, light and playback before blaming geometry. Never average scores or carry one subject’s verdict to another. Technical checks can identify defects but cannot grant visual approval.

Preserve the revision, settings, evidence and artifacts behind a verdict. Keep historical reviews linked from the current decision. State what improved, what was rejected or held, what is actually enabled and what would change the conclusion. A changed dependency reopens the affected claim. See [a failed roof trial](../../../places/sk/localities/zborov/landmarks/margaret/versions/2026/reviews/parish-rounds-6-15.md#what-changed-and-why) and [the timed Life review](../../../assets/activities/reviews/pilots.md#timed-playback-and-coverage). For committed review changes use [the shared release](../publish-world/SKILL.md).

### Visit judge v1

Retained for earlier visits. Use [v2](#visit-judge-v2) for new reviews.

> Describe the first point where you lose your way, stop believing the scene or cannot do what the brief promises. Where are you looking, and what did you expect to see or feel? Continue if you can. Turn back and describe what changes. Name one thing to preserve. Which problem blocks this visit, which can wait, and what view or evidence would settle it?
