# Landmark evidence and model decisions

The [landmark guidance](../../.agents/skills/world-building/landmark.md) covers reconstruction and [independent review](../../.agents/skills/world-building/review.md#landmark-judge-v2). Each inventory lists sources and leads. Period files record the decisions and limits for a physical state.

[Visitor walk-through before texture work](landmark-walkthrough.md) · Košice, Prešov and Zborov

[Modern exterior targets and collected photography](exterior-2026/README.md) · 13 further landmarks, including Urbanova veža

## Where to change a model

Each church has one model for its era. Start with its `asset.json`. The Lab and town use the same geometry and finishes. Rebuild to pick up edits. An already published visit needs a new release.

| Church in 2026 | Where to edit the model | Scene controls |
| --- | --- | --- |
| Košice · St Elisabeth | [Cathedral](../../assets/architecture/ke-elisabeth.js) and [surface assignments](../../assets/materials/st-elisabeth.js), including the carved north portal and painted high altar | The visit controls when the interior is visible. |
| Prešov · St Nicholas | [Co-cathedral](../../assets/architecture/po-mikulas.js), [site frame](../../assets/architecture/mikulas-frame.js) and [interior](../../assets/architecture/mikulas-interior.js) | The street opens both sets of south doors. The default photo pose closes them. |
| Zborov · St Margaret | [Parish assembly](../../packages/world/heritage.js) and [fitted coordinates](../../packages/world/parishReconstruction.js), including the annex, vault, figures and hinged doors | The village adds the fence and opens the doors. St Anne’s Chapel keeps its own frame. The 1955 model is separate. |

The [shared materials](../../assets/materials/church.js) use the [licensed altar fields](../../assets/materials/panels/credits.txt). Rebuild the cropped maps with `ART_ROOT=/path/to/originals node tools/pack-church-art.mjs`. The [study exporter](../../tools/church-study.mjs) uses the same models with the original full-resolution sources. The [R2 reviews](church-finishes/README.md) cover the recorded camera renders. Check a change in the visit as well as the study, especially for entrances, collisions and baked lighting. Keep performance settings in the renderer.

After renaming a builder, update its asset and scene references. Run `npm run check:records` to resolve the landmark exports and `npm run build` followed by `npm run check:catalogue` to check the Lab copies.

## Košice · Staré Mesto

| Landmark | Inventory | Present study | Historical comparison |
| --- | --- | --- | --- |
| St Elisabeth Cathedral · Dóm svätej Alžbety | [Structure and interior](localities/kosice/landmarks/ke-elisabeth/evidence.md) | [2026](localities/kosice/landmarks/ke-elisabeth/2026/brief.md) | [Around 1910](localities/kosice/landmarks/ke-elisabeth/1910/brief.md) |
| St Michael’s Chapel · Kaplnka sv. Michala | [Roof, portal and setting](localities/kosice/landmarks/ke-michael/evidence.md) | [2026](localities/kosice/landmarks/ke-michael/2026/brief.md) | — |
| St Urban Tower · Urbanova veža | [Arcade and tower](localities/kosice/landmarks/ke-urban/2026/evidence.json) | [2026 brief](localities/kosice/landmarks/ke-urban/2026/brief.md) · [Target](localities/kosice/landmarks/ke-urban/2026/target.md) | — |
| National Theatre · Národné divadlo Košice | [Both gardens](localities/kosice/landmarks/ke-theatre/2026/evidence.json) | [2026 brief](localities/kosice/landmarks/ke-theatre/2026/brief.md) · [Target](localities/kosice/landmarks/ke-theatre/2026/target.md) | — |

The [cathedral square](localities/kosice/worlds/2026/parts/cathedral-square/README.md) uses the same 2026 cathedral and interior as the standalone Lab. The [Košice survey](localities/kosice/research/cathedral-survey.md) now supports the roof section. [Photo Lab](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice) has 41 fitted and four estimated cameras. See [registration quality](localities/kosice/landmarks/ke-elisabeth/2026/registration.md) and the [current review](localities/kosice/landmarks/ke-elisabeth/2026/review.md). The earlier period remains a research study.

## Prešov · Hlavná

[Street study and measurements](localities/presov/README.md) · [2026 Lab](https://zborov-lab.bodikp.chatgpt.site/presov.html#overview) · [Image sources](localities/presov/evidence/presov/README.md)

| Public exterior | Scope | Registration | Decision |
| --- | --- | --- | --- |
| Konkatedrála sv. Mikuláša | [2026](localities/presov/landmarks/mikulas/2026/brief.md) | [PO-S](localities/presov/landmarks/mikulas/2026/cameras.json) | [Review](localities/presov/landmarks/mikulas/2026/review.md) |
| Rákociho palác | [2026](localities/presov/landmarks/palac/2026/brief.md) | [PO-B](localities/presov/landmarks/palac/2026/cameras.json) | [Review](localities/presov/landmarks/palac/2026/review.md) |
| Evanjelický chrám Svätej Trojice | [2026](localities/presov/landmarks/trojica/2026/brief.md) | [PO-T](localities/presov/landmarks/trojica/2026/cameras.json) | [Review](localities/presov/landmarks/trojica/2026/review.md) |

## Dlhá Lúka

St Anne’s Church · [2026 brief](localities/dlha-luka/landmarks/anna/2026/brief.md) · [Target and photos](localities/dlha-luka/landmarks/anna/2026/target.md)

## Zborov

| Landmark | Inventory | Village models | Isolated study |
| --- | --- | --- | --- |
| St Sophia · Kostol sv. Žofie | [Church and adjoining estate](localities/zborov/landmarks/sophia/evidence.md) | [1955](localities/zborov/landmarks/sophia/1955/brief.md) · [2026](localities/zborov/landmarks/sophia/2026/brief.md) | [1910](localities/zborov/landmarks/sophia/1910/brief.md) |
| Šerédy manor · Kaštieľ Šerédiovcov | [Manor and exhibition](localities/zborov/landmarks/manor/evidence.md) | [1955](localities/zborov/landmarks/manor/1955/brief.md) · [2026](localities/zborov/landmarks/manor/2026/brief.md) | — |
| St Margaret · Kostol sv. Margity Antiochijskej | [Parish church](localities/zborov/landmarks/margaret/evidence.md) | [1955](localities/zborov/landmarks/margaret/1955/brief.md) · [2000+](localities/zborov/landmarks/margaret/2026/brief.md) | — |
| St Anne · Kaplnka sv. Anny | [Chapel](localities/zborov/landmarks/chapel/evidence.md) | [1955](localities/zborov/landmarks/chapel/1955/brief.md) · [2000+](localities/zborov/landmarks/chapel/2026/brief.md) | — |
| Rákóczi manor · Rákociho kaštieľ | [Sources](localities/zborov/landmarks/rakoczi/evidence.md) | — | [1910](localities/zborov/landmarks/rakoczi/1910/brief.md) |
| Timber belfry · Drevená zvonica | [Sources](localities/zborov/landmarks/belfry/evidence.md) | [2026](localities/zborov/landmarks/belfry/2026/brief.md) | — |
| St John of Nepomuk · Sv. Ján Nepomucký | [Sources](localities/zborov/landmarks/nepomuk/evidence.md) | [2026](localities/zborov/landmarks/nepomuk/2026/brief.md) | — |

The [Kamenec footbridge](localities/zborov/landmarks/footbridge/README.md) has separate crossing records for [1955](localities/zborov/landmarks/footbridge/1955/brief.md) and [2026](localities/zborov/landmarks/footbridge/2026/brief.md). Its alignment comes from the two walking routes. Deck details remain provisional.

[Makovica · Zborovský hrad](localities/zborov/landmarks/makovica/README.md) has three separate states for 1680, 1955 and 2026.

## Period coverage

These placements and studies refer to Zborov. The columns identify model slots. St Margaret and St Anne use the modern slot for a **2000+** reconstruction. Their [baseline review](localities/zborov/landmarks/margaret/2026/reviews/parish-judgment.md), [rounds 1–5](localities/zborov/landmarks/margaret/2026/reviews/parish-iterations.md) and [rounds 6–15](localities/zborov/landmarks/margaret/2026/reviews/parish-rounds-6-15.md) identify the observations used for each part and the independent verdicts.

The mid-century village is **1955**. A missing model can mean that the structure was absent, that research remains open, or that a separate exterior still needs building. Keep these cases distinct.

| Landmark | c. 1910 | 1955 | 2026 |
| --- | --- | --- | --- |
| St Sophia | Early exterior with the estate | Provisional village shell | Village |
| Šerédy manor | Establish prewar roof and bays | Provisional village shell | Village |
| St Margaret | Separate the early repairs from later fabric | Provisional village shell | Village |
| St Anne | Check the 1902 to 1924 repair interval | Provisional village shell | Village |
| Rákóczi manor | Intact estate study | Possible ruins. Seek a dated view between R13 and R14 | Cleared |
| Timber belfry | Present cemetery layout postdates this period | Present cemetery layout postdates this period | Village and study |
| St John | Seek a dated bridge view showing the statue | Check survival, bank position and enclosure independently | Provisional village and study |

The [period rationale](../../research/methods/periods.md) and [clearance accounts](../../research/landmarks/rakoczi-manor.md#what-to-show-in-1955) explain the time slices. Neither the date of the statue nor a current geographic pin establishes a historical shelter.

[Heritage camera records](../../.agents/skills/world-building/discovery.md#camera-calibration) · [Photo Lab](../../.agents/skills/world-building/discovery.md#photo-lab)

## Reading the records

The first reviews reconstructed earlier choices from code, camera fits and comparisons. New sources are candidates for verification. Their inclusion does not establish what an earlier modeller saw. The [1910 estate model](localities/zborov/landmarks/rakoczi/1910/brief.md) is an isolated reconstruction. [Košice around 1910](localities/kosice/landmarks/ke-elisabeth/1910/brief.md) remains a research question.
