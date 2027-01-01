# Zborov · ordinary streets and regional houses

[World building](../../../../../../../.agents/skills/world-building/SKILL.md) · [Village periods](../../../research/periods.md) · [Photo inventory](../../zborov/README.md) · [District transfer](../../../../../districts/bardejov/evidence/bardejov-district/README.md) · [Template workflow](../../../../../../../.agents/skills/world-building/assets.md#building-templates-and-plots)

The first village fit, later photographic screening and optional property studies use different samples. Follow the relevant record below. Keep the original survey choices reproducible. For current street experiments see [Duklianska · Residential details](../../../worlds/2026/parts/duklianska/README.md) and its [review](../../../../../../../assets/buildings/residential-plot/history/2026/reviews/history.md#duklianska).

## Regional houses in practice

Follow [Building templates](../../../../../../../.agents/skills/world-building/assets.md#building-templates-and-plots) for district sampling, family briefs, shared construction, matched renders, independent review and release. Start with [the Bardejov street gable](../../../../../../../assets/building/modern/house/gable-front/evidence.md). Use the district inventory for new regional analogues and exclude Google Street View and derivatives from this survey. The following local studies include older sources.

The [regional fitting examples](https://github.com/bodikp/zborov/blob/74e151dc2a5952c25253ab8ff8c67ee4ebb03f78/.agents/skills/create-asset/references/houses.md#fitting-the-existing-regional-studies) describe the resolver, local observations and overrides.

### First village fit

| Period | Accepted placements | Inferred homes | Service buildings | Other placements |
| --- | ---: | ---: | ---: | --- |
| 2026 | 1,714 | 653 | 577 | 69 individual designs, 20 recorded fronts, 395 other uses or unsuitable fits |
| 1955 | 210 | 171 | 28 | 11 unsuitable fits |

These counts refer to the settlement builder. The geometry audit also includes four landmarks in 2026. Of 32 families, 30 currently have examples in the village. Two flat-roof studies stay in the Lab while their match to mapped roof shapes is uncertain. The 115 inferred planting groups use [three shrub forms](../../../../../../../assets/vegetation/shrubs.js) supported by the recorded Street View notes. Species, exact locations and flower colours remain uncertain. These are exterior studies. Detailed interiors, evidence for individual houses, gate access and path connections require separate checks.

## Survey ordinary streets before designing a family

Use [Photos](https://zborov-lab.bodikp.chatgpt.site/photos.html?use=Form) for the full review and the [2026 design studies](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build) for the parts, evidence and known gaps. `npm run build:images` produces both `dist/images.json` and `dist/survey.json` offline. The latter maps the [class vocabulary](../../../../../../../tools/discovery/classes.mjs) to reviewed IDs and contains the selected examples and checks. The earlier field survey remains reproducible with `npm run discover`. It includes older Street View studies and address estimates. Keep them outside this design sample.

The earlier [street register](../../../../../../../research/streets/README.md) retains 24 distinct reviewed side positions on six streets and six reserved positions. Its 24 road views and 21 local photographs overlap the inventory. Keep heading, pitch, field of view and original camera labels with those records. Look for independent, permitted side views on Podhradie, Zákutie and Krátky rad. The six footprint groups are search filters across all building uses. The 2025 roof tones describe colour alone.

**Survey sample.** The first pass screened thumbnails, photographs and cited pages for utility to the modern village. The inventory has 2,164 records outside Google Street View. Of these, 2,142 could be inspected. Twelve gallery indexes link to collections. The ten cited records from *Monument revue* 1/2014 were unavailable. Keep those ten out of the analysis until the pages can be inspected. Exclude all 78 Street View links, including derived crops, from the new work.

| Use in the first pass | Records | Interpretation |
| --- | ---: | --- |
| House form | 72 | 36 groups of related shots, sometimes showing several buildings. No verified household count. |
| Detail | 105 | Parts, finishes, joins and planting, including some civic structures. |
| Setting | 64 | Street edges, approaches, landscape and the relation between them. |
| Historical | 78 | Separate dated, undated and regional precedents. Check the scope of each note. |
| Comparison | 105 | Material, farm and tree examples. A comparison cannot establish the local product or species. |
| Other context | 1,718 | Events, castle views, other interiors, distant approaches and similar subjects screened without a detailed feature claim. |

[Observation files and survey checks](../../../../../../../.agents/skills/world-building/discovery.md#existing-inventories)

- The main Panoramax pass on 24 August 2024 contributed 42 form views in 22 groups, 56 details and 45 settings. Another 132 approach views were screened as context. Municipal frames MUN-6600 through MUN-6613 show the same end wall. Flood views may support opening arrangements while the ground is hidden. Never count a photo as one draw from the village.
- The [requirements](../../../../../../../tools/discovery/requirements.mjs) are separate from the observations. Some of the 19 modern house presets rely on older Street View studies. Their names alone provide no evidence for selection.

**Reusable parts on several buildings.** The [five house studies](../../../../../../../assets/architecture/catalog.js) share [openings and roof parts](../../../../../../../assets/architecture/components.js), [metric finishes](../../../../../../../assets/materials/architecture.js) and [frontages](../../../../../../../assets/scenes/exterior.js). They cover the gable end, long eaves, low hip and projecting room. The fifth, a full upper floor, is provisional. Use the [house controls](https://zborov-lab.bodikp.chatgpt.site/houses.html#g24-end) to vary width, depth, covering, frame and openings. A house needs only a template ID, width and depth. `resolveHouse` accepts dated, sourced changes. The sampler skips these studies. No village distribution or individual address follows from their example dimensions.

- The [review](../../../../../../../tools/discovery/review.mjs) compares the five houses, eight surface groups and eight assemblies with 61 selected references. It names what carries across and where a feature is missing, hidden or inferred. There are also 12 checks from other groups in the same inventory. These groups were screened earlier. Independent street coverage remains open.
- The paving study uses an open-grid pattern, a shared unit paver, two tints of court blocks and a ceramic threshold. Repeat estimates use ratios. Dimensions, wear, gloss and colours are provisional. No textures were cut from the listing photos.
- The step, gate opening, drain and road edge share the path geometry. Repeated views of one porch cannot establish prevalence. Local views of paired loft lights, separately clad gables, single wide dormers and obscured ground floors remain gaps. Details from neighbouring Šariš villages are regional comparisons.

**One property in three views.** The first [SNP study](https://zborov-lab.bodikp.chatgpt.site/discovery.html#snp) uses G7-01, G7-01-2 and G7-01-3. The listing identifies SNP. The parcel remains unresolved. [One local model](../../../../../../../assets/scenes/snp.js) supplies the street, yard and porch. The short end is at X = 0, the street wall at Z = 0 and the courtyard on +Z. Door and eye heights set an approximate scale. A joint perspective fit used roof corners, the fence turn, wall feet, posts and the garage door. The two eaves can differ in height. Cameras and layout are estimates. [Tests](../../../../../../../tests/studies.test.js) check framing against 16 annotated points in the 1024 × 768 images. This checks internal consistency only. Confirm the parcel independently before adding a map position. The render uses simplified surrounding masses, planting and lighting. Open the publisher links in the Lab for the source images and rights.

[Rendering and verification](https://github.com/bodikp/zborov/blob/74e151dc2a5952c25253ab8ff8c67ee4ebb03f78/.agents/skills/create-asset/references/houses.md#reproduce-a-review)

**Complete residential plots.** Use the [existing survey viewer](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/property) to compare complete plots, inspect a reference and adjust the design in the village renderer. These are removable Lab studies. They have no place on the survey map. [Residential plot review and rendering](https://github.com/bodikp/zborov/blob/74e151dc2a5952c25253ab8ff8c67ee4ebb03f78/.agents/skills/create-asset/references/houses.md#residential-plots) covers the 12 additional cameras.

**Village expansion.** The first sample favours the main road and cannot set village-wide weights. [Sampling and transfer](../../../../../../../.agents/skills/world-building/assets.md#evidence-for-a-family) cover inferred houses and held-out streets.
