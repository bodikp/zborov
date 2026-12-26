# Building templates

[World building](../world-building.md) · [Bardejov district](../../bardejov/evidence/README.md) · [First family](gable-house/evidence.md) · [2026 decisions](gable-house/versions/2026.md) · [Review](gable-house/review.md) · [Residential plots](residential/evidence.md)

A family is a repeatable way to construct a building. Judge it by the range of credible houses it can produce, including houses that nobody used to design it. A landmark has an identified subject and often a fitted camera. A district photograph can support one part of a family without identifying a house, measuring a dimension or establishing how common it is.

Keep one directory for the family, a file for each evidenced physical state and a running review. Keep placements in the world data. A family improvement should reach compatible placements on rebuild. An exceptional building can use the same windows and roofs in an individual assembly.

Choose the [visit and goal](../world-building.md#choose-a-goal) before selecting a family. Reuse an existing assignment for a first walk. Record which gates or entrances must function and where a shell suffices. A placement edit checks the affected property, neighbouring joins and route. Changing the family or broadening automatic use still requires the design, review and transfer work below. Keep the placement decision separate from the family verdict.

## G26 · Survey

1. Define the geography, period, question and **reserved villages before design**. Keep every view of the same property, development and visit together. When uncertain, group the whole village. Record repeated photographers, shared drives and prior exposure. To test a new photographer or district, reserve those separately.
2. Screen the entire candidate pool or document the search, sampling interval and gaps. Inspect the actual frames at useful size. Put every used image in the [inventory](../../bardejov/inventory.mjs) with stable ID, place, visible region, date precision, credit, rights, original and review links. Exclude Google Street View and derivatives. Keep third-party pixels and private data outside Git and releases. For the district survey register each modelling claim in [both languages](../../research/README.md#add-a-source). For other inventories use their [source rules](../../places/sk/README.md#source-records).
3. Distinguish **Form** (legible mass or elevation), **Detail** (a construction claim) and **Setting** (relationships). Record obstructions. Count photos, visits, villages and identified buildings separately. Use aggregate census tables to find sampling gaps. Derive no individual wall structure, construction year or prevalence from a surface photograph. Never infer a 1955 state from an old-looking house.

## G27 · Decide what varies

Describe the visible footprint and roof topology, storeys, orientation, openings, projection, entry, wall and base, covering, joins, repair state, boundary, yard and street separately. One image can show several buildings. Test a specific visible part. A gable tag alone can describe a wing or a barn. Keep missing observations unknown.

Try the current [catalogue](../../assets/architecture/catalog.js) in this order.

| Outcome | Decision |
| --- | --- |
| Default | Existing geometry and finish choices suffice for the observation. |
| Parameter | A supported dimension, arrangement or material changes. Show the sparse override. |
| Component | A shared part is missing, such as a recessed balcony. Keep the family. |
| Family | The mass, roof connections or circulation require a different generator. Seek recurrence in independent places before adding it. |
| Unknown | State what is concealed, ambiguous or outside scope. |

Start with repeated examples across villages. Include awkward cases and counterexamples. Keep unusual details local until supported elsewhere. Give each template one stable ID. Resolve only dated, compatible overrides with provenance per field. Use metres, a named seed per part and a shared coordinate frame. Never select an asset by street name, region-specific code or camera distance.

## G28 · Fix the brief before building

Copy [the gable example](gable-house/versions/2026.md) for the next family. Record target, judged parts, context, exclusions and evidence limits. In evidence.md give each source a locator and an observation. Classify each ID for each physical state following the [landmark source rules](../landmarks/modelling.md#evidence-and-scope). Use **Support** for a precedent, **Context** for surroundings, **Exclude** for contrary or inapplicable evidence and **Pending** for unresolved sources. Keep **Test** evidence sealed until the candidate is frozen. Reserve **Compare** and **Partial** for identified buildings with calibrated cameras and stated masks. Never optimise a generic family against pixel residuals from different houses.

For each decision separate observation, interpretation, artistic choice and uncertainty. List bounds, dependencies, source IDs, checks and the missing evidence that could change it. Use Git history for revisions in one state.

## G29 · Build once

Use the [resolver](../../assets/architecture/resolve.js), [house builder](../../assets/architecture/house.js), shared [components](../../assets/architecture/components.js) and [material procedure](../materials.md). Inspect existing recipes before making another finish. Keep relief, seams, grain direction and weathering in physical units. Use geometry for visible depth, contact, parallax and shadows. Separate tint from texture. Inspect a return, an opening, the base and a broad repeat under different lighting. Test the smallest and largest supported forms, overrides, a second family and an older state. Keep gates, walks and steps on common anchors.

## G30 · Render and review

Capture the working base. Register front, oblique, rear or side, roof, junction, contrasting variants and a repeated street. Use one resolved scene per study and identical camera, crop and geometry in WebGL and Cycles. Keep the reviewer separate from the builder. Supply the following text unchanged, a fixed brief, rendered views by output, photos with scope, frozen examples and previous results **in that order**. Record which inputs were seen. Preserve failures, prioritise up to three defects, rerender and check an opposing view. Record the seed, renderer, revision, camera, cost and limitations. Technical checks alone never grant visual approval.

### Template Judge v1

> Disclose prior exposure. Judge each rendered view by itself first at viewing size, then inspect details. Give separate **realism** and **construction** verdicts per view and output. Identify the strongest visible clue and where it occurs. Check contacts, opening depth, weathering, joints and repetition. Now inspect the applicable evidence. Give a separate **regional resemblance** verdict for the stated visible features. Distinguish an unknown from a contradiction. No credit for matching irrelevant camera effects. Compare the variants and street for **variation** without rewarding random decoration. Check the frozen choices against reserved observations for **generalization**. A partial view can only test what it shows. Compare earlier outputs last. Report regressions and up to three priority fixes with a second viewing angle for each. Do not edit the model or change the brief.

**Pass** requires convincing, visible support throughout the judged scope. **Partial** needs specific agreements and defects. **Fail** means a conspicuous synthetic cue at viewing size, broken construction or a contradiction in the corresponding category. **Unverified** means missing or insufficient evidence. Never average verdicts across axes, cameras or outputs. Variation belongs to the set and generalization to the reserved test. A missing live view remains unverified even when Cycles passes.

## G31 · Test transfer

Freeze code, defaults, allowable settings, group membership and the brief. Open unused frames in reserved villages. Record default, parameter, component, family or unknown per observation with an ID and visible limit. Exercise each claimed fit through the real builder. Report all tested cases including failures, by village and photographer. A shared author limits independence. If a test changes the design, move the exposed examples to the development set for a future round and reserve new ones. Do not publish an accuracy percentage from a convenience sample.

## G32 · Promotion and release

Require accepted visual reviews for both outputs, construction and variation checks, independent transfer evidence, compatible surveyed geometry and local support for any assignment. Report the decision even when it is **hold**. Keep studies excluded from automatic selection until approved. Preserve measured roofs, footprints, collision, dated overrides, individual designs and unresolved fields. Use a versioned, locally evaluated distribution only for unresolved choices. Test held-out streets and performance separately. A Lab comparison never places an address or deploys the visitor site.

Run the [shared checks and release](../world-building.md#shared-releases), plus `npm run check:templates`. Regenerate the survey plates with `npm run render:survey` when inputs change. Check existing deep links, camera reset and the previous plate sets. Link reviews through Houses, Photos and the existing survey viewer.

## Reproduce a review

1. Run `npm run check:templates` for the offline inventory, group boundaries, source links, resolver limits, measured joins and transfer examples. The tag table reports overlapping counts. The per-case window counts describe generated geometry, including defaults for obscured parts.
2. Use `SURVEY_OUTPUT=exports/trial npm run render:survey -- end row` for the two scenes in this family. Review individual cameras by their registered keys. For release, render the complete set using [the survey instructions](../../evidence/survey/README.md#survey-ordinary-streets-before-designing-a-family). The build compares its input and image hashes.
3. On a QA machine with Playwright and Chromium available, use `npm run render:templates:live`. Set `CHROMIUM` if the executable is elsewhere than `/usr/bin/chromium`. The offline fixture uses Three.js from the lockfile and checks the camera after reset. It writes unannotated JPEGs to `exports/template-live` and reports triangles, calls, source texture bytes and JPEG size. Software WebGL is useful for camera and surface checks. Record device performance separately.
4. Keep generated frames outside Git. Record the working base and survey input signature alongside the decisions, prior exposure and fixed scope. Refer to the shared [review example](gable-house/review.md) for the table and ordering. A new reviewer can open the published views or reproduce the captures without any private photographs.

## Residential plots · G33–35

Use the [brief](residential/versions/2026.md), [evidence](residential/evidence.md) and [review](residential/review.md) together. Keep a new option in the shared house, [finish](finishes.md), [garden](garden.md) or frontage system. Explain why the available choices cannot cover it. Use existing inventory IDs for the feature and keep the limitations in the caption. Run the same G26–32 checks and judge the complete property in addition to its parts.

1. Add a parameterised recipe to [the property studies](../../assets/scenes/property-studies.js) with a stable plot ID. Bind each camera to the recipe and its [comparison notes](../../tools/discovery/properties.mjs). Keep location, display name and camera separate from the seed.
2. Run `npm run check:templates`. Inspect the common anchors, drain level, gate posts, planting exclusions and both ends of every route. A failed constraint means the proposed plot needs a different layout.
3. To iterate use `SURVEY_OUTPUT=exports/property-trial npm run render:properties -- cottage` and `npm run render:templates:live -- property track landing plot`. For the complete assessment use `npm run render:properties` and `npm run render:templates:live -- --properties`. The latter requires the same QA dependencies as the gable study. Compare both outputs at 840 × 630.
4. Keep the 12 property images and their own input signature in `exports/properties`. Never substitute a partial render during a release. Rebuild affected survey and Košice sets after shared component changes. The gallery, production controls and source links belong in the existing Houses and survey views.
5. A review can approve a study for inspection while holding adoption. Require new independent transfer observations, street-scale performance and surveyed boundary checks before changing the village selector.

## G36 · Testing a street in the village renderer

For a street with individually modelled houses, follow [the fitted street workflow](../duklianska-2026.md#g36--residential-details-on-the-whole-street). Preserve the source solids and register. Test each opening against its own wall before using shared construction. Record the cases left on their original planes and distinguish inferred closures from mapped gates. Exercise every camera and the return walk with `npm run check:street`. Compare both editions with the same device, effects, resolution and poses. Keep promotion separate from the decision to publish a Lab comparison. See the [G36 review](residential/review.md#g36--duklianska) for how to distinguish reviewed changes from later edits. Reopen those edits first when resuming.
