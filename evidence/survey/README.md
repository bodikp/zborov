# Zborov · ordinary streets and regional houses

[World building](../../.agents/skills/plan-reconstruction/SKILL.md) · [Village periods](../README.md) · [Photo inventory](../images/README.md) · [District transfer](../../bardejov/evidence/README.md) · [Template workflow](../../.agents/skills/create-building-template/SKILL.md)

The first village fit, later photographic screening and optional property studies use different samples. Follow the relevant record below. Keep the original survey choices reproducible. For current street experiments see [Duklianska G36](../../docs/duklianska-2026.md) and its [review](../../docs/templates/residential/review.md#g36--duklianska).

## Regional houses in practice

Follow [Building templates · G26–G36](../../.agents/skills/create-building-template/SKILL.md) for district sampling, family briefs, shared construction, matched renders, independent review and release. Start with [the Bardejov street gable](../../docs/templates/gable-house/evidence.md). Use the district inventory for new regional analogues and exclude Google Street View and derivatives from this survey. The following local studies include older sources.

The [regional fitting examples](../../.agents/skills/create-building-template/references/houses.md#fitting-the-existing-regional-studies) describe the resolver, local observations and overrides.

### First village fit

| Period | Accepted placements | Inferred homes | Service buildings | Other placements |
| --- | ---: | ---: | ---: | --- |
| 2026 | 1,714 | 653 | 577 | 69 individual designs, 20 recorded fronts, 395 other uses or unsuitable fits |
| 1955 | 210 | 171 | 28 | 11 unsuitable fits |

These counts refer to the settlement builder. The geometry audit also includes four landmarks in 2026. Of 32 families, 30 currently have examples in the village. Two flat-roof studies stay in the Lab while their match to mapped roof shapes is uncertain. The 115 inferred planting groups use [three shrub forms](../../assets/vegetation/shrubs.js) supported by the recorded Street View notes. Species, exact locations and flower colours remain uncertain. These are exterior studies. Detailed interiors, evidence for individual houses, gate access and path connections require separate checks.

## Survey ordinary streets before designing a family

Use [Photos](https://zborov-lab.bodikp.chatgpt.site/photos.html?use=Form) for the full review and the [2026 design studies](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build) for the parts, evidence and known gaps. `npm run build:images` produces both `dist/images.json` and `dist/survey.json` offline. The latter maps the [class vocabulary](../../tools/discovery/classes.mjs) to reviewed IDs and contains the selected examples and checks. The earlier field survey remains reproducible with `npm run discover`. It includes older Street View studies and address estimates. Keep them outside this design sample.

The earlier [street register](../../research/streets/README.md) retains 24 distinct reviewed side positions on six streets and six reserved positions. Its 24 road views and 21 local photographs overlap the inventory. Keep heading, pitch, field of view and original camera labels with those records. Look for independent, permitted side views on Podhradie, Zákutie and Krátky rad. The six footprint groups are search filters across all building uses. The 2025 roof tones describe colour alone.

**G22 · Screen, then describe what matters.** The first pass screened thumbnails, photographs and cited pages for utility to the modern village. The inventory has 2,164 records outside Google Street View. Of these, 2,142 could be inspected. Twelve gallery indexes link to collections. The ten cited records from *Monument revue* 1/2014 were unavailable. Keep those ten out of the analysis until the pages can be inspected. Exclude all 78 Street View links, including derived crops, from the new work.

| Use in the first pass | Records | Interpretation |
| --- | ---: | --- |
| House form | 72 | 36 groups of related shots, sometimes showing several buildings. No verified household count. |
| Detail | 105 | Parts, finishes, joins and planting, including some civic structures. |
| Setting | 64 | Street edges, approaches, landscape and the relation between them. |
| Historical | 78 | Separate dated, undated and regional precedents. Check the scope of each note. |
| Comparison | 105 | Material, farm and tree examples. A comparison cannot establish the local product or species. |
| Other context | 1,718 | Events, castle views, other interiors, distant approaches and similar subjects screened without a detailed feature claim. |

- Add observations in [local.json](local.json) or [road.json](road.json). Keys are canonical IDs. Space-separated IDs can share one note when the same feature is visible. Reuse existing ZS, tree and material references through the [compiler](../../tools/discovery/survey.mjs). Use `group` to keep repeated or nearby views together for evaluation. A group is never a parcel ID.
- Keep IDs inspected only for context in [screening.json](screening.json). Move their IDs when adding detailed notes. Unseen additions are pending. Never infer inspection from a filename or collection. Record historical applicability with `periods`. An empty array leaves applicability open. Modern references default to the 2026 study, even when the source date is earlier or unknown. A 2011 roof cannot confirm its survival in 2026.
- The main Panoramax pass on 24 August 2024 contributed 42 form views in 22 groups, 56 details and 45 settings. Another 132 approach views were screened as context. Municipal frames MUN-6600 through MUN-6613 show the same end wall. Flood views may support opening arrangements while the ground is hidden. Never count a photo as one draw from the village.
- Maintain [requirements](../../tools/discovery/requirements.mjs) separately from observations. For each proposal give visible examples from at least two view groups, parameters and a check. The 19 modern house presets are possible implementation starting points. Several rely on older Street View studies. Re-establish relevant visual choices from the new evidence before adopting them. A template name carries no evidence.

**G24 · Test reusable parts on several buildings.** The [five house studies](../../assets/architecture/catalog.js) share [openings and roof parts](../../assets/architecture/components.js), [metric finishes](../../assets/materials/architecture.js) and [frontages](../../assets/scenes/exterior.js). They cover the gable end, long eaves, low hip and projecting room. The fifth, a full upper floor, is provisional. Use the [house controls](https://zborov-lab.bodikp.chatgpt.site/houses.html#g24-end) to vary width, depth, covering, frame and openings. A house needs only a template ID, width and depth. Pass dated, sourced changes through `resolveHouse`. The sampler skips these studies. No village distribution or individual address follows from their example dimensions.

- The [review](../../tools/discovery/review.mjs) compares the five houses, eight surface groups and eight assemblies with 61 selected references. It names what carries across and where a feature is missing, hidden or inferred. There are also 12 checks from other groups in the same inventory. These groups were screened earlier. Reserve new streets for an independent evaluation.
- Distinguish a surface family from a finish recipe. For instance, the paving study uses an open-grid pattern, a shared unit paver, two tints of court blocks and a ceramic threshold. Use ratios to estimate repeats. Dimensions, wear, gloss and colours are provisional. No textures were cut from the listing photos.
- Test a change at several footprints and from both ends of a joined path. Keep the step, gate opening, drain and road edge on the same geometry. Keep distinctive details optional. Repeated views of one porch provide no evidence for using that porch across the village.
- Seek new local views first for paired loft lights, separately clad gables, single wide dormers and obscured ground floors. If a nearby Šariš village supplies a useful detail, register the source, locality and date as a regional comparison. Keep its frequency and address out of the Zborov sample.

**G25 · Reconstruct one scene across views.** The first [SNP study](https://zborov-lab.bodikp.chatgpt.site/discovery.html#snp) uses G7-01, G7-01-2 and G7-01-3. The listing identifies SNP. The parcel remains unresolved. [One local model](../../assets/scenes/snp.js) supplies the street, yard and porch. The short end is at X = 0, the street wall at Z = 0 and the courtyard on +Z. Door and eye heights set an approximate scale. A joint perspective fit used roof corners, the fence turn, wall feet, posts and the garage door. The two eaves can differ in height. Cameras and layout are estimates. [Tests](../../tests/studies.test.js) check framing against 16 annotated points in the 1024 × 768 images. This checks internal consistency only. Confirm the parcel independently before adding a map position. The render uses simplified surrounding masses, planting and lighting. Open the publisher links in the Lab for the source images and rights.

[Rendering and verification](../../.agents/skills/create-building-template/references/houses.md#reproduce-a-review)

**G33–35 · Complete residential plots.** Use the [existing survey viewer](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/property) to compare complete plots, inspect a reference and adjust the design in the village renderer. These are removable Lab studies. They have no place on the survey map. Follow the [same workflow](../../.agents/skills/create-building-template/references/houses.md#residential-plots--g3335) for evidence, approval and review. Run `npm run render:properties` for the 12 additional cameras and verify `exports/properties/index.json` separately.

**Village expansion.** Preserve mapped geometry, fitted roof data, custom buildings and individually supported choices. For partial evidence, sample only unresolved features. First establish distinct residential frontages across several streets and check missing coverage. Hold out complete streets. For unobserved houses sample a compatible combination of form, openings, roof, boundary and planting conditioned on footprint proportions, height, use, setback and period where known. Pool sparse groups and compare predictions on the held-out streets. Use a stable seed per building and period, retain the distribution version and mark sampled choices as inferred. Replace each inferred value as evidence arrives. The first sample favours the main road and cannot set village-wide weights.

Run `node --test tests/images.test.js tests/discovery.test.js tests/survey.test.js` and `node research/find.mjs --check` when extending the survey.
