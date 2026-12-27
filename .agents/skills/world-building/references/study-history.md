# Earlier studies and provenance

The [furnished street proposal](../../assemble-world/references/entrance.md) describes one early experiment. The G numbers below identify earlier work and its acceptance criteria. See [reconstruction goals](../SKILL.md#quality-goals) for current work.

## Roadmap

This sequence explains the G numbers in earlier briefs and viewers. Choose current work from [visits](../../../../docs/worlds.md) and the applicable study. Several experiments coexist with earlier defaults.

The [domestic studies](../../../../docs/household.md), [G7 survey](../../../../docs/g7.md), [G8 experiment](../../../../docs/g8.md) and [G9–G13 street work](../../../../docs/duklianska-2026.md) give us reference cases. The [first regional fit](../../../../evidence/survey/README.md#regional-houses-in-practice) implements the shared house workflow in G14–G17. Further work includes migrating custom joinery and documenting individual renovations. A working Lab example is the start of a phase. The last column describes how to demonstrate its result.

| Phase | Work | How to verify it |
| --- | --- | --- |
| **G14 · Identity and provenance** | Give placements, templates, parts and materials distinct, stable IDs. Resolve a dated record with sparse overrides and retain the origin of each choice. | For one house, explain which roof facts came from a source, a template or an inference. Change a default and confirm that only inheriting fields change. |
| **G15 · Shared construction** | Reuse windows, doors, plaster, roof coverings and their connections across ordinary and custom buildings. | Change one shared finish. Check a generated house and a custom landmark in fixed views. Preserve measured openings and period-specific marks. |
| **G16 · Regional house templates** | Expand 1950s and modern families from local examples. Model later renovations independently of the original structure. | Fit varied footprints, including a held-out example from another street. Check entrances, roof direction and dimensions. Document where a template cannot fit. |
| **G17 · Village adoption** | Apply the library across 2026 first, then 1955 using its own evidence. Preserve custom buildings. | Report coverage and exceptions by period. Compare the full feature inventory, footprint audit, walking routes and fixed views on several streets. |
| **G18 · Landscape and infrastructure** | Share regional vegetation, road profiles, verges, gates, drainage, paths and utility components. | Walk from the road to a door on different slopes. Check joins and ground clearance. Approach and retreat from trees without changing specimen. |
| **G19 · Coverage and research tasks** | Extend Review to show geometry, appearance, template use and historical confidence separately by period. Generate tasks from unresolved questions. | Select a gap, follow its sources, resolve one property and regenerate the list. Unrelated uncertainties stay visible. |
| **G20 · Rendering and scale** | Profile the complete world. Compare standard drawing, existing clusters and Three.js meshlets on equivalent inputs. | Replay the same route, assets, lighting, device and resolution. Report frame times, stalls, memory and visual differences. Keep the simplest approach that meets measured needs. |
| **G21–22 · Photo review** | Register imagery and screen it before selecting material, part and template examples. | Open the [build list](../../../../evidence/survey/README.md#survey-ordinary-streets-before-designing-a-family) and follow each proposal to the photographs. |
| **G24 · Library work** | Test the proposed surfaces, assemblies and house forms in local coordinates. | Compare visible features and connections across the selected examples. |
| **G25 · Scene reconstruction** | Bring in G23 camera and map work as needed for each scene. | Fit the same scene across views, verify placement and record uncertainty. |
| **G26–28 · Template evidence** | Screen a district, reserve villages, distinguish a parameter from a missing part and fix the brief. | Follow the [workflow](../../create-building-template/SKILL.md) from each modelling decision to the dated observation. |
| **G29–30 · Construction and review** | Build a family, several variations and a street. Review WebGL and Cycles separately. | Inspect the same openings, joints and material repeats in [registered views](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/row). |
| **G31–32 · Transfer and adoption** | Exercise frozen choices on reserved photographs and decide whether to use the family in the world. | Record failures and unknowns by village and photographer. Preserve individual assignments and the evidence for them. |
| **G33 · First residential library** | Scope six building plans, eight finish classes and a shared garden and street edge. | Trace the [choices and limits](../../../../docs/templates/residential/evidence.md) to inventory records. Keep sample counts separate from local prevalence. |
| **G34 · One complete plot** | Build the street gable from the garage and front steps out to the road. | Follow both paths from four views. Compare the corner, court and porch with SNP. |
| **G35 · Reuse across plots** | Exercise the same construction on six plots. | Review [12 matched cameras](../../../../docs/templates/residential/review.md) in both outputs. Change one field at a time in the [village renderer](https://zborov-lab.bodikp.chatgpt.site/production.html#property). |
| **G36 · Fit an authored street** | Exercise shared residential parts across [Duklianska](../../../../docs/duklianska-2026.md#g36--residential-details-on-the-whole-street). Keep surveyed geometry, room loads and collision unchanged. | Compare the two WebGL editions from identical cameras in the [village engine](https://zborov-lab.bodikp.chatgpt.site/production.html#duklianska). Run `npm run check:street` and review both sides. |

Measure performance throughout. The existing [WebGPU study](../../../../docs/duklianska-2026.md#rendering) uses simplified surroundings. Its numbers cannot settle a comparison against the full WebGL village.

## Existing provenance

The following counts describe [the baseline at 7c3bf12](https://github.com/bodikp/zborov/commit/7c3bf12c85966b37965f10d6ea37351768e4bdfb). Use the linked registers for current totals.

| What we already record | Where the evidence lives | What it can establish |
| --- | --- | --- |
| Photo inventory | [English JSON and editing guide](../../../../evidence/images/README.md) · [Photos](https://zborov-lab.bodikp.chatgpt.site/photos.html) | Add links under stable IDs. This is the Zborov register. See the [source rules](../../research-evidence/SKILL.md#source-collection) for other collections. Run `npm run build:images` to check IDs, links and coverage. |
| 1,445 records across nine themes in English and Slovak | [Research index](../../../../research/README.md) and [Slovak index](../../../../research/sk/README.md) | One stable ID joins source type, date, ordered URLs, credits and notes across languages. An indexed lead still needs inspection. |
| 2026 geometry for 1,718 buildings, 244 road sections and 13 crossings | [Map and terrain sources](../../../../packages/world/SOURCES.md), [audit](../../../../packages/world/geo/release/audit.json) and [Review](../../compose-scene/references/rendering.md#2026-geometry) | OpenStreetMap, terrain and surface models, and the 2025 orthophoto support different measurements. Edge agreement concerns placement. It says little about use, facade or earlier states. |
| Dated street views, house studies and surface references | [Street register](../../../../research/streets/README.md), [domestic evidence](../../../../assets/household/evidence.js), [materials](../../../../research/materials/README.md) and [G7 decisions](../../../../docs/g7.md) | A photograph may identify a particular gate. A regional example can justify a construction technique while its use at that gate remains uncertain. |
| Four landmark inventories, nine period files and 47 decisions | [Landmark index](../../../../docs/landmarks/README.md) | The 308 inventory rows refer to 241 distinct source IDs. A source can serve several buildings and play a different role in each period. |
| 115 Photo Lab records | [View register](../../../../assets/scenes/landmark-views.json) and [camera guide](../../calibrate-camera/references/photo-lab.md#coverage) | The baseline had 36 fitted, 36 estimated and 43 unplaced. See the camera guide for current counts. Fit measures agreement at control points. A fit alone cannot establish historical accuracy. |

The visitor model has 1680, 1955 and 2026 views. The [1910 St Sophia study](../../../../docs/landmarks/sophia/versions/1910.md) now shares an isolated scene with the manor. The Lab's 1910 and 1950 farmsteads are illustrative. Keep [proposed study dates](../../../../research/methods/periods.md) distinct from released periods and from the dates of individual sources.

**Example from St Margaret.** [M03](../../../../docs/landmarks/margaret/evidence.md) supports visible darkening at the tower and nave junction. The [2000+ decision](../../../../docs/landmarks/margaret/versions/2026.md#decisions) records the estimated extent. The [generator](../../../../packages/world/heritage.js) attaches the source to the modern mark. The [1955 study](../../../../docs/landmarks/margaret/versions/1955.md) excludes it. A [regression test](../../../../tests/mineral.test.js) protects that separation while the plaster technique improves both periods.

The landmark checker validates the records offline. The Lab publishes selected camera references. Automatic provenance for every generated property and a village-wide research queue remain G14 and G19 work.
