# Review

[World building](SKILL.md) · [Architecture and reuse](#repository-architecture-reviewer-v1) · [Quality levels](SKILL.md#quality-goals) · [Asset record](#asset-review-record) · [Judge prompts](#judge-prompts)

## Repository architecture reviewer v1

**Read only. Return recommendations in the conversation.** Leave code, records, scores and generated files untouched. Do not implement fixes, commit, push or publish. This review stands apart from the visual judges below.

Would the next town or era benefit from the work already done? Compare the implementation with the [division of responsibilities](SKILL.md#what-owns-a-decision) and each world's current [target](layout.md#world-target). Cover all shared code and every place and era by default, including local implementations inside shared directories, studies, tools and apps. Use history to distinguish recent drift, long-standing exceptions and progress towards reuse.

- **Local choices.** Trace ordinary properties and exceptions from evidence and placement through the actual builders. Compare promised and actual [L1, L2 and L3 treatment](assembly.md#property-treatment). A researched width fits L1. A hand-built wing at one L1 address deserves explanation. Preserve distinctive L2 geometry and check that L3 uses a dedicated, reviewed asset for the right era. Consult existing reviews and [asset needs](assembly.md#asset-needs) for known compromises.
- **Town independence.** Follow each town’s imports through shared helpers, re-exports, generated inputs and dynamic loads. Flag every dependency on another town’s assembly, rendering, placements or private data, even when the result looks good. Cite the chain from consumer to owner and identify what to extract and what stays local. Verify that the shared part can run without either town. A justified local implementation is allowed. Shared assets, regional sources and a catalogue listing independent worlds are legitimate.
- **Shared construction.** Look for repeated models, materials, behaviours and assembly rules across places and eras. Check for town assumptions in shared defaults and templates accumulating options for one address. Which consumers inherit a change automatically, which opt in and which bypass it?
- **Discovery and dependencies.** Follow direct imports, nested components and generated populations. Can you find the selected [asset and its controls](layout.md#asset-identity) in the [Lab](layout.md#automatic-asset-pages) and trace its use back to the same world? Check both directions. An empty usage list cannot establish that a change is isolated.
- **Ownership.** Trace a world from its locality and era to its sources, placements, route, visitor entry and actual imports. Flag any runtime or build dependency on Lab scenes or Lab output, duplicated playable towns in the Lab, town data owned by another locality and release coupling. Distinguish bounded experiments, fixed photo comparisons and links to the visitor from a second visit. A world needs no Lab scene. A scene needs no visitor release.
- **Outputs.** Check for custom viewers duplicating existing studies or camera tools. Look for forks between the Lab, visitor and offline outputs, including local substitutes for [shared rendering](rendering.md#core-principles) that change the subject with distance or device.

**Generalize only what transfers.** Name a second use or a common physical rule. Separate reusable behaviour from dated measurements and exceptions. Consider an existing preset, a small component or a separate template before adding more controls. Leave experiments local while the benefit is uncertain. Reserve independent asset IDs for selectable subjects.

**Report** the revision, comparison baseline if available, coverage by subsystem and place × era, and anything sampled or unverified. Lead with the most consequential drift. For each finding cite the relevant rule or target and concrete code locations, explain the effect on actual consumers and suggest the smallest change, where it belongs and how to verify it. Distinguish confirmed mismatches, unfinished work and reuse opportunities. Include examples worth preserving. State when no drift was found.

## Visual reviews

A reader should be able to reproduce the view or interval, understand the first visible discrepancy and see which claim it affects. Use the current brief or target and leave the implementation unchanged in a review-only task.

## What gets a score

- **Asset.** One reviewer owns the decision on one asset and its applicable physical state. Judge the entire subject, even a castle. Parts, actions, presets, views and outputs inform a single set of achieved levels. When splitting a collection, retain the earlier judgment as history and inspect each model separately.
- **World × era.** Judge relationships, placement, continuous access, context, activity and period in the actual visitor build. Cite existing asset findings when relevant. Group findings and local levels by street, approach or other useful distinctions in prose. No predefined review zones are required.
- **Scene.** Use a scene to exercise assets together. Fix setup errors there and cite the study in asset findings. Verify a suspected world issue in the visitor build. Scenes receive no formal review or scores.

## Independent review

During construction, inspect selectively after meaningful changes. A focused critique can be a few sentences naming the discrepancy, where it occurs, the build, the evidence and a discriminating test. It gives no whole-subject scores. Link useful experiments from the owner's records.

For a final assessment, freeze the candidate and use an independent reviewer. Supply the scope, brief or target, revision, intended distance and unmarked outputs, followed by applicable sources and previous outputs. Include contrary evidence, known conditions and limits. Withhold the builder's preferred verdict. Identify the reviewer, role, prior exposure and exact prompt version. Describe self-review or a returning reviewer accurately.

1. Inspect unmarked output at intended size first. What gives away a render or makes it credible? Check decisive details at native resolution. For motion, watch normal-speed playback before slow inspection.
2. Open the actual sources beside the render. Check the correct state, crop, lens, masks, door and light. Cover all required photographs, supporting references and reserved evidence within their limits. Preserve independent examples until testing. Disclose any that influenced tuning. A thumbnail, fitted pose or successful script cannot establish visual parity.
3. Challenge the conclusion under another condition or from another angle. Compare previous output last. Distinguish changed framing or lighting from improved construction. Keep WebGL, Cycles and visitor results separate.
4. Record the inspected extent and defend accuracy, realism and coverage individually. State what to keep, hold or reject, where it is enabled, gains, regressions and what evidence could change the decision. Link prior findings and distinguish changes since the inspected revision. Reopen affected claims when dependencies change.

Use `null` for an unsupported level. Explain an observed failure below level 1 separately from an uninspected claim. Missing evidence can limit coverage or leave accuracy open. It cannot by itself prove low realism. Never average scores, convert verdicts mechanically or inherit a score from another asset or world.

## Asset review record

Keep one current `review.md` beside `asset.json`. Put only the following fields in its YAML frontmatter. Link the brief, selection, scenes used and prior rounds in the body. Record the actual revision as a string, with the base and exact changes for an uncommitted candidate. A null revision is only for an unscored draft.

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

- Keep targets in the brief. Each level is 1–3 or `null`. Each designated fitted camera has one row per applicable renderer, using its local ID from `cameras.json` and a stable lowercase renderer ID. Resolve the photo through the `compare` assignment in `evidence.json`. Several cameras may use one source.
- Inspect every required pair directly. Give reasons for accuracy and realism per row in Markdown with the view, source, first clue, agreement, mismatch and uncertainties. Include control and reserved errors separately. For an unavailable pair keep both scores null and explain why. Verify unchanged inputs before reusing an older render.
- Coverage applies to the whole asset. Use `comparisons: []` when there are no matches. Discuss estimates, other photos, non-photo sources, seed, presets, tested range and conditions in prose. Provide links or reproduction details for actual outputs. Explain how the evidence supports the overall decision.
- Count distinct `image`, `photo` and `panorama` IDs per asset. **Assigned** includes `compare`, `support` and `independent-check`. **Matched** counts assigned photos with designated camera fits. **Scored** requires both scores in at least one renderer for each designated camera of that photo. Also identify missing outputs per renderer. Keep camera, photo and output counts distinct. Leave context, pending and excluded sources out of these counts.

Use `npm run check:reviews -- assets/vegetation/tree/oak/review.md` with the relevant paths, or `npm run check:reviews` for all. The checker in `tools/check-reviews.mjs` verifies shape and assignments. The reviewer establishes visual quality. After changing asset briefs, selections, camera assignments or reviews, regenerate `asset-reviews.md` with `npm run review:summary`. Use `npm run review:summary -- --check` to verify it. The Lab and Markdown summaries share `tools/review-summary.mjs`.

## World review record

Before accepting a world, check each category against the [shared assets and templates](assembly.md#property-treatment). Trace representative placements from local data to the assets actually drawn, including ordinary properties away from featured views. Flag duplicated construction, missing shared assets and performance shortcuts in world code. Report local stand-ins as gaps in L1 coverage. Check that each instance retains its identity as viewing distance changes.

Use `review.md` beside `target.md` with `revision` and `achieved` as above, omitting `comparisons`. Identify the place and era, views or route, build, platform, settings, reviewer, actual visitor output and evidence. Explain what was tested, where it works, the first failure and what remains unvisited. Leave unsupported overall levels open.

Compare a useful selection of [transferred landmark cameras](assembly.md#landmark-cameras-in-the-world) and additional world views with the full setting visible. State the source, placement, camera and result. Test L1 coverage beyond named exceptions. A recording can establish visible issues. It cannot establish how the controls feel. Separate asset defects, placement mistakes and evidence gaps. Flag changes needed in `asset-needs.md` for the assembly agent.

## Judge prompts

Use the applicable prompt with the scope and reporting rules above. Identify the biggest remaining discrepancy in the whole subject and whether it warrants changing the overall form or rendering before refining details. For shared materials, components and vegetation test physical scale, a changed condition and a second use for transfer claims. Check a shared default and a local override. Keep specific visual observations even when a quality target is met.

### Visual verdicts

| Verdict | Realism | Resemblance |
| --- | --- | --- |
| Pass | Credible at viewing size and on inspection of visible detail | In-scope visible features agree with the applicable evidence |
| Partial | Convincing at viewing size with identifiable synthetic details on inspection | Some features agree, with specific visible differences |
| Fail | Clearly synthetic at viewing size, including a toy-like or graphic appearance | A defining feature, placement or physical state contradicts the evidence |
| Unverified | Resolution or missing output prevents judgment | Missing, ambiguous or unsuitable evidence prevents judgment |

A level 2 game goal can be met while photographic realism remains out of reach. Explain both judgments.

### General judge v1

> Read the brief. State the subject, place, era, intended use and limits. Evaluate the output before inspecting references. What first gives away a render or supports realism? Point to a surface, edge, contact, movement or transition and say where or when. Now compare with the selected evidence. Which defining relationships agree, which conflict and which remain unknown? Challenge the conclusion with another view, condition or use. Identify the extent actually examined, gaps and any limits on independence. Review the previous render last. Report gains, regressions and the most useful next test. Judge accuracy, realism and coverage separately under the agreed scale. Leave unseen claims open. Do not edit the subject.

### Landmark judge v2

Read the brief and [landmark target](landmark.md#give-every-requirement-a-visible-test) first. Keep the requested era, viewing distance and scope. Identify any contradiction that prevents a decision. Do not edit the model.

- **Focused.** Inspect the question at the scale supplied, from a material sample or joint to a façade or room. Use the relevant subset of views. Say exactly what you tested and which larger conclusions remain open. Give no whole-asset scores.
- **Final.** Inspect the entire brief at the frozen revision. Check every required photograph, including partial, support and reserved evidence within its limits. For a brief requiring the full inventory, account for every candidate. Open each required camera and output pair. An estimated view can inform a finding. Keep it out of fitted-camera scores. Identify missing, inaccessible or obscured evidence and what it prevents you judging.

For a landmark with a camera and feature register, use **one independent review per camera**. Render the full matched view once per required output. Supply the unmarked view, original photograph and assigned feature list together. Overlays, native crops and residuals support that same review. Keep all features and repeated instances for a camera in one assignment.

- **During development**, choose any subset of cameras for feedback, such as views showing the change and likely regressions. Score those cameras and their assigned features as needed. Record the revision and scope. Leave unreviewed views open.
- **For final acceptance**, freeze the shared model and camera poses. Render and independently review every camera required by the agreed target, including reserved checks at their scheduled release. Require fresh scores at this revision. Development scores cannot fill gaps. Record missing, estimated or unreviewable required matches as open and block acceptance until resolved.

Return one overall camera assessment and one explicit ARC score per assigned feature in that view. A camera with ten assigned features gets ten feature scores in the same report. Identify the instances covered by each shared verdict and record exceptions individually with evidence, severity and score or reason left open. An unseen instance stays open. A missing required element fails. A group cannot pass while a required instance fails or remains open. Defer R during accuracy-only work. Reconcile repeated features across cameras before independent whole-model approval. Keep camera and instance coverage findings in the review body or a linked table. The [asset review header](#asset-review-record) records overall coverage. Leave deferred realism scores `null`.

When **realism** is in scope, assess it first on unmarked output at intended size, then inspect decisive native details. Where does it first look synthetic, or what makes it credible? Distinguish shape and workmanship, surface scale and condition, illumination and rendering. Look for contact, thickness, repetition, shadows, reflections and transmission where relevant. Test another light, distance or side when it can separate causes.

Assess **resemblance** against the actual sources. Check date, crop, state and masks. Look at silhouettes and negative spaces, counts and exceptions, relative levels, depth and joins. Compare a feature away from camera controls. Distinguish a framing error from a wrong structure and a hidden feature from a missing one. Use another angle when possible. Check the two sides of a shared threshold. Keep fit and withheld errors separate.

Compare earlier outputs last. Report observable gains, regressions and unresolved findings, including changes caused by lighting or framing alone. Retain each renderer's result separately. Do not substitute postprocessing, screening objects or reference pixels for reconstruction.

**Return**

Lead with the discrepancies that most affect the brief. Locate each one in a view. State what is visible in the model and the evidence, the size or direction of the difference when defensible, and a check that would distinguish possible causes. Tell the builder what needs explaining and what to preserve. Leave the implementation open.

For example, “In WM-192132 the lower window next to Matthias tower has two lights. The model shows three. The adjacent bay really does have three. Compare both in WM-25282218 before changing the shared window.”

A focused critique can be a few sentences. For a final review use the [existing verdict meanings](#visual-verdicts) for resemblance and, when in scope, realism per view and renderer. Keep reasons, evidence IDs and explicit gaps traceable. Group supporting observations when the same finding applies. Explain the [overall and camera levels](#asset-review-record) separately. No averaging, automatic conversion or promotion of a local result.

### Template Judge v1

> Disclose prior exposure. Judge each rendered view by itself first at viewing size, then inspect details. Give separate **realism** and **construction** verdicts per view and output. Identify the strongest visible clue and where it occurs. Check contacts, opening depth, weathering, joints and repetition. Now inspect the applicable evidence. Give a separate **regional resemblance** verdict for the stated visible features. Distinguish an unknown from a contradiction. No credit for matching irrelevant camera effects. Compare the variants and street for **variation** without rewarding random decoration. Check the frozen choices against reserved observations for **generalization**. A partial view can only test what it shows. Compare earlier outputs last. Report regressions and up to three priority fixes with a second viewing angle for each. Do not edit the model or change the brief.

**Pass** requires convincing, visible support throughout the judged scope. **Partial** needs specific agreements and defects. **Fail** means a conspicuous synthetic cue at viewing size, broken construction or a contradiction in the corresponding category. **Unverified** means missing or insufficient evidence. Never average verdicts across axes, cameras or outputs. Variation belongs to the set and generalization to the reserved test. A missing live view remains unverified even when Cycles passes.

### Life judge v1

> Restate the intended subjects, periods, distances, exclusions and unknowns. Flag gaps. Do not change the assets or fit.
>
> 1. Inspect the current stills at viewing size and native resolution. Would the subject pass for a photograph? Name the first giveaway or strongest support, including a face or head, material boundary and load-bearing contact.
> 2. Watch the normal-speed clips before scrubbing. Would the action pass for real footage? Identify the first revealing timestamp, weight transfer, contact, release and loop boundary. Separate authored motion from playback issues. Mark motion realism Unverified if you cannot watch the performance. Describe any sampled frames as such.
> 3. Judge appearance against the specified role, species, time and place. Separately judge behaviour, load, timing and tool use against available sources. Identify unknowns. Asset previews establish transfer only.
> 4. Inspect the reserved angle. Read the baseline and diagnostics last. Give one row per output or interval, with the first clue, regression, and up to three fixes with second views or times that could disprove them. Never infer realism from passing tests.

Use **Pass** for convincing appearance or direct agreement within scope, **Partial** for credible details with visible defects or limited agreement, **Fail** for a visible giveaway at viewing size or a defining contradiction, **Unverified** for missing output or insufficient support. Keep four independent verdicts. No averaging.

### Visit judge v2

> Read the world’s `target.md`. Visit the specified place and era. Check the promised extent, [property treatments](assembly.md#property-treatment) and [asset reuse](#world-review-record) against actual placements. Identify missing properties and template substitutes for promised custom work. Sample ordinary L1 areas beyond the named L2 streets and L3 landmarks where applicable. Use the validation evidence in the target and distinguish what you inspected from what you inferred. Score accuracy, realism and coverage independently of customization. Where do you first lose your way, stop believing the view or fail to do what the target promises? Turn back and describe what changes. Compare the actual visitor output with the selected historical evidence, including relevant inherited camera matches. Which placements, sightlines, contacts, patterns of activity and transitions hold up? Which conflict with evidence or remain unknown? Cite the views and any route you inspected. Flag missing or resolved [asset needs](assembly.md#asset-needs) for the assembly agent without repeating the asset review. Explain accuracy, realism and coverage. Break down the findings where useful and leave unsupported overall levels open. Name one thing to preserve, the most important blocker and what would settle it.
