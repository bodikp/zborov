---
name: review-reconstruction
description: Inspect a component, material or view during development, review a complete asset or dated visit, and record evidence, accuracy, realism and coverage.
---

# Review a reconstruction

[World building](../world-building/SKILL.md) · [Shared work and releases](../world-building/SKILL.md#resume-or-share-work) · [Site layout](../world-building/references/site-layout.md#adding-content-and-reviewing-it)

Read the [brief](../world-building/references/deliverables.md) first. Keep the target, intended use, exclusions and required outputs fixed. Local inspection can be much narrower. Identify unseen evidence and resolve contradictory scope before claiming parity.

## Working checks and final review

**During development**, let the builder choose a useful scale and inspect selectively after a meaningful batch. A swatch on a corner, a single assembly or two crops may settle the question. Quick self-checks need no formal handoff, report, scoring or deployment. Seek a focused critique when it will guide further work. If it repeats an old finding, reconsider the method or evidence before spending another round confirming it.

**For a review worth retaining**, keep one short Markdown note per substantive round under the owner's `reviews/`, or a dated section in an existing round log. Use ordinary prose. Identify what was inspected, the build and conditions, the reference and output, where they differ, any regression and what would resolve the uncertainty. Include a way to reproduce the result. Follow significant open findings across rounds. Avoid copying the same diagnosis into every view.

**At final handoff**, freeze the candidate and review all evidence and outputs required by the brief. Record what was actually seen and any gaps. Reserve exhaustive comparisons for this package or a requested audit. If inputs change, reopen affected claims. Reuse a prior comparison only when its relevant inputs and output are verified unchanged.

Keep [review.md](assets/review.md) as the current decision. Summarize what holds, what fails and the most consequential open questions. Link detailed round evidence and earlier decisions. Label newer local observations separately from the last whole review. Do not move a score to an unjudged revision.

## What gets a score

- **Asset.** Review the entire asset as one unit, including a large complex such as a castle. One set of accuracy, realism and coverage levels covers the brief. Use detailed findings for parts, parameters, camera views, actions and outputs to explain that decision. Keep conflicting results visible. A good gate alone cannot establish the quality of the castle.
- **World × era.** Judge the dated assembly in the actual visitor build. The reviewer may group findings and give local levels in prose wherever results vary, for example by street, approach or landscape. State where each conclusion holds and what remains unseen. No predefined areas, boundaries, separate files or manifest fields are needed. Give an overall level only where the evidence supports it for the promised use.
- A [Lab scene](../compose-scene/SKILL.md) lets you exercise assets together. It has no review. Cite its setup in the relevant asset finding. Verify any suspected world issue in the assembled visit.

## Asset review record

These rules apply to a scored decision. A working check can stand on its own without refreshing the scorecard.

One reviewer owns the decision for each [asset](../world-building/references/deliverables.md#asset-identity). Check that the selected implementation and evidence identify that model. Record presets sampled. When splitting a catalogue, retain its old judgment as history and assess each model separately. Leave scores null until inspection. Keep current scores in the existing YAML frontmatter of a single `review.md` beside `asset.json`. Explain the decision and link supporting details in its body. Do not create a second score file.

```yaml
---
revision: "1561af3"
achieved:
  accuracy: 2
  realism: 1
  coverage: 2
comparisons:
  - {camera: M02, renderer: webgl, accuracy: 1, realism: 1}
  - {camera: M02, renderer: cycles, accuracy: 1, realism: 2}
---
```

- Name the reviewed build in `revision` as a string. Use a null revision only for an unscored draft. `achieved` covers the whole asset. Each level is an integer 1–3 or `null`. Keep targets in the brief.
- Give each designated fitted camera one row per applicable output. Use its local `cameras.json` ID and a stable lowercase renderer ID. Identify the photograph through its `compare` assignment in `evidence.json`. Several cameras may reference one source. Keep estimated views, historical outputs, unmapped photos and non-photo evidence in the prose. Use `comparisons: []` when there are no matches. Worlds keep their own place-and-era decision without asset comparison rows.
- Open each source beside the actual render. Score realism at the intended size and accuracy against the visible, in-scope features using the [same levels](../world-building/SKILL.md#quality-goals). Give reasons per view and output in Markdown. Coverage applies only to the whole asset. If a pair is unavailable, record the row with both scores null and explain the gap. Reuse prior renders only after verifying the relevant inputs still match.
- Derive counts from the linked records. Count assigned photographic IDs once across support, independent checks and comparisons. Count matched photos by distinct assigned source IDs with fits. Count fully scored photos once per renderer by source ID, retaining any missing camera rows as gaps. Keep the numbers of sources, cameras and outputs distinct. Never infer review from a camera fit alone.

Run `npm run check:reviews -- assets/vegetation/tree/oak/review.md` with the relevant path or paths. Run `npm run check:reviews` for all assets. The [checker](../../../tools/check-reviews.mjs) verifies fields, levels, duplicate rows and local camera assignments. It cannot verify inspection or visual quality.

After changing a brief, evidence selection, camera assignment or asset review, regenerate the [asset summary](../../../asset-reviews.md) with `npm run review:summary`. Use `npm run review:summary -- --check` to check freshness without writing. The Markdown and [Lab summary](https://zborov-lab.bodikp.chatgpt.site/reviews.html) share the same record reader. Publish only the selected summary fields. Keep scores and targets in separate columns. Keep the decision and main reasons in the asset’s own `review.md`. Link supporting comparisons there.

## Visual judgment

Use the real output at the promised viewing size, then inspect native details. For an independent review supply the brief, actual unannotated outputs and applicable sources, including contradictions. Protect reserved examples until the independent test. Once a source informs a change, disclose that use before claiming independence again. Withhold the builder’s preferred verdict. Record who assessed it, their role and prior exposure. Call self-review self-review. Keep the prompt version. A review-only task leaves the model unchanged.

Score only what the inspection supports. Thumbnails help choose views. Inspect the actual output at the promised scale, including decisive close details, variation and context where relevant. Compare with the assigned evidence and challenge the first impression under another condition. A limited inspection constrains coverage and may leave accuracy or realism open. Never lower a quality score solely because evidence or views were unavailable.

Use the following shared prompt or the applicable specialist prompt with the same scope and reporting requirements.

### General judge v1

> Read the brief. State the subject, place, era, intended use and limits. Evaluate the output before inspecting references. What first gives away a render or supports realism? Point to a surface, edge, contact, movement or transition and say where or when. Now compare with the selected evidence. Which defining relationships agree, which conflict and which remain unknown? Challenge the conclusion with another view, condition or use. Identify the extent actually examined, gaps and any limits on independence. Review the previous render last. Report gains, regressions and the most useful next test. Judge accuracy, realism and coverage separately under the agreed scale. Leave unseen claims open. Do not edit the subject.

### Specialist prompts

- [Landmark judge v2](../reconstruct-landmark/references/judge-v2.md) separates a focused critique from final review. Inspect unmarked output for realism, then compare actual evidence for resemblance. Keep fitted and withheld errors separate.
- [Template Judge v1](../create-building-template/references/judge-v1.md) adds construction, variation and transfer against examples held out of design.
- [Life judge v1](../create-life/references/judge-v1.md) separates stills, actual playback, appearance and behaviour. Sampled frames leave normal-speed movement unverified.
- [Materials](../create-material/SKILL.md), [components](../create-asset/SKILL.md) and [vegetation](../create-vegetation/SKILL.md) need the promised physical scale, a changed condition and a second use for transfer claims. Compare a shared default and an explicit override.
- For a [world](../assemble-world/SKILL.md) use the visit prompt below. A recording can establish visible issues. It cannot establish how controls feel.

### Visit judge v2

> Read the world brief. Visit the specified place and era. Where do you first lose your way, stop believing the view or fail to do what the brief promises? Turn back and describe what changes. Compare the actual visitor output with the selected historical evidence, including relevant inherited camera matches. Which placements, sightlines, contacts, patterns of activity and transitions hold up? Which conflict with evidence or remain unknown? Cite the views and route you inspected. Refer asset defects to their owners without repeating the asset review. Explain accuracy, realism and coverage. Break down the findings where useful and leave unsupported overall levels open. Name one thing to preserve, the most important blocker and what would settle it.

## What the review establishes

Apply [A/R/C levels 1–3](../world-building/SKILL.md#quality-goals) independently, with a reason for each. Use `null` for an unreviewed axis. When an observed failure falls below level 1, state the failure explicitly in the findings and explain why no level applies. Keep prior Pass, Partial, Fail and Unverified judgments per comparison as evidence. They have no automatic numeric conversion. An R2 goal can be met even when visible synthetic detail prevents a photographic pass.

Report the actual place, distance, view, output, interval, parameter range or route. Keep separate findings for WebGL, Cycles and the visitor experience. For each [comparison](../research-evidence/SKILL.md#selection-for-an-asset-or-world) connect the source and its limits to the observed output and visible agreement or mismatch. Check camera, crop, physical state, light and playback before blaming geometry. Never average scores or carry one subject’s verdict to another. Technical checks can identify defects but cannot grant visual approval.

Preserve the revision, settings, evidence and artifacts behind a verdict. Keep historical reviews linked from the current decision. State what improved, what was rejected or held, what is actually enabled and what would change the conclusion. A changed dependency reopens the affected claim. See [a failed roof trial](../../../places/sk/localities/zborov/landmarks/margaret/2026/reviews/parish-rounds-6-15.md#what-changed-and-why) and [the timed Life review](../../../assets/activities/reviews/pilots.md#timed-playback-and-coverage). For committed review changes use [the shared release](../publish-world/SKILL.md).

### Visit judge v1

Retained for earlier visits. Use [v2](#visit-judge-v2) for new reviews.

> Describe the first point where you lose your way, stop believing the scene or cannot do what the brief promises. Where are you looking, and what did you expect to see or feel? Continue if you can. Turn back and describe what changes. Name one thing to preserve. Which problem blocks this visit, which can wait, and what view or evidence would settle it?
