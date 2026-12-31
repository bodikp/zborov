# One detached property

Can we keep a mapped house, infer a plausible entrance and garden from incomplete evidence, then switch the actual materials without moving anything? Open **Asset Lab → Scenes → Bardejov district → Detached property**. Try Duklianska 26 with all inputs, then with only the footprint. Try Garage court from the front and change the roof, wall and paving. The JSON editor accepts an empty object. Reset restores the example.

The study is a separate composition. It does not replace a property in any visitor world. Addresses identify source footprints. A plausible solution does not establish what was built there.

## Reuse

```js
import {layoutDetached} from './assets/architecture/detached-layout.js'
import {buildDetached} from './assets/scenes/detached.js'

const plan = layoutDetached({
  width: 9.2, depth: 12, plotWidth: 21, slope: -0.03,
  pitch: 31, threshold: 0.54, garage: {x: 7.6, z: -4.2}, driveGate: 7.1
})
if (!plan.ok) throw Error([plan.problem, ...plan.fields].join(' · '))

const {group} = buildDetached(plan, {
  finishes: {wall: 'brick', roof: {key: 'standing', color: 0x875944}, paving: 'stone'},
  garageFinishes: {roof: 'ribbed'},
  tree: 'pear', variant: 2, fence: 'wire'
})
```

The [planner](../../../assets/architecture/detached-layout.js) uses metre geometry alone. Keep the serializable plan, including its supplied field list (`observed`), source references, house envelope, window openings by wall, stair dimensions, pedestrian and vehicle paths, optional garage, tree and planting positions. The `observed` list includes supplied estimates. Consult `sources` before treating a value as measured.

The [adapter](../../../assets/scenes/detached.js) resolves the choices with `bindDetached(plan, overrides)` and builds the same plan with `buildDetached(plan, overrides, library)`. The optional third argument is the shared finish library used by the Lab. The shell uses the surveyed roof and façade components with regional template details. The garage uses the residential builder. Select materials independently for wall, roof, frame, plinth, metal, ground, road and paving from [residentialFinishes](../../../assets/materials/residential.js). A material is a slot key or a key with a numeric sRGB colour. `detachedChoices` lists house detail presets, fence styles, trees and shrubs. `variant` selects tree 1–5. `canopy` is a boolean. These choices leave the placement and envelope intact.

## Optional inputs

Use metres relative to the middle of the street wall. X increases to the right as seen from the street, Z towards the road, Y upwards from the ground at the origin. Each point is `[x,z]`. Omit unknown fields. A contradiction returns `{ok:false, problem, fields}`. No conflicting observation is silently dropped to get a render.

| Inputs | Meaning |
| --- | --- |
| `id`, `sources` | Stable string for component variation and optional field-to-evidence strings. |
| `footprint`, `width`, `depth` | Simple clockwise ring without repeated closing point, starting with the street wall from left to right at Z = 0. Width is the street wall length. Depth is the distance to the rearmost point. Without a footprint these describe a rectangle. |
| `parcel`, `plotWidth`, `plotDepth`, `plotCenter`, `obstacles` | Boundary ring or plot dimensions, lateral centre and nearby exclusion rings. Missing boundaries are estimates. |
| `road`, `roadWidth`, `setback` | Near carriageway edge as a left-to-right segment, road depth along Z, and distance from the house to the front boundary at X = 0. |
| `slope`, `crossfall` | Ground rises by `slope*z + crossfall*x`. Use 0.04 for 4%. |
| `height`, `eave`, `pitch`, `roof`, `axis`, `levels` | Roof top and eaves above datum, pitch in degrees, gable/hip/flat, ridge parallel to x or z, one or two floors. |
| `entrySide`, `entryInset` | Use `front`, `left`, `right` or `side` to let the planner choose either side. The optional side door inset is measured back along the wall from the front corner. Side steps descend parallel to the wall. |
| `doorX`, `threshold`, `bays`, `windows` | Front door centre, absolute sill elevation, front opening count including any front door, front window centres in X. |
| `fence`, `fenceHeight`, `gate`, `driveGate` | Boolean or left-to-right fence segment, height, pedestrian and vehicle opening centres in X. A vehicle gate can serve an open drive. |
| `garage`, `tree` | Each accepts true to require one or false to exclude it. Alternatively specify any of `{x,z,width,depth}` for the garage at its door centre, or a tree point. |

For map coordinates call `frontageFrame(ring, nearRoadEdge, optionalWallIndex)` first. It accepts either winding, returns the local `footprint` and `road`, and provides `local(point)` and `map(point)` for other observations and the inverse placement. With no road or wall index it uses the longest eligible wall. Check that choice before claiming an address match.

## Checks and limits

Run `node tests/detached.test.js` from the repository root. The [survey adapter](../../../tools/detached-examples.mjs) excludes footprints sharing two mapped vertices with another building. This heuristic cannot prove detachment. The test also runs each supported input alone and all 1,024 subsets of ten mutually compatible fields. It checks ground contact, path widths, clearance, source geometry, re-projection, finite mesh positions and unchanged layouts after finish overrides.

| Candidate group | Footprint alone | With streets, obstacles and available evidence |
| --- | ---: | ---: |
| [Bardejov](../../../places/sk/localities/bardejov/) · Puškinova, BJ-OSM-01 and MP-167 | 9/9 | 9/9 |
| [Dlhá Lúka](../../../places/sk/localities/dlha-luka/) · inferred frontages, DL-OSM-01, MP-182 and MP-183 | 75/75 | 70/75 |
| [Zborov](../../../places/sk/localities/zborov/survey.md) · mapped detached buildings, flat ground assumption | 42/42 | 37/42 |

The road-based wall selection agreed with all nine Puškinova wall indices when those indices were withheld. The full-input run reported eight access conflicts, one incompatible front boundary and one site conflict. The test prints the exact source IDs. The 116 solutions include 109 outside the seven mapped Lab examples. These numbers measure geometric feasibility. Door positions, roof details, yard limits and surface choices still need independent photo checks.

**Duklianska 26** has two examples using the same footprint and road. The map alone led to a gable and a front door. The [street notes](../../../packages/world/duklianska.js) associated with [SV-023](../../../research/streets/README.md) describe a pale hip roof, three white-framed windows and a side entrance. The second example keeps the existing estimates of eave and roof rise and uses the plinth height as a threshold estimate. It leaves the choice of side and exact door position open. This is a replay of the recorded interpretation. The photograph was not independently matched.

The Lab also includes a short setback, a raised entrance, a narrow lot, skew street and fence lines, an open driveway, a garage court, an empty input and a deliberate height contradiction. Check the whole plan and front view before judging small details. The planner currently assumes one main street wall, straight approaches, a planar grade and one primary roof. It cannot solve a shared wall, switchback, multi-road corner or complex roof assembly. The study renders a local ground patch for inspection. A town must reconcile neighbouring parcels, roads and terrain before adopting these placements.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). Orthophoto and terrain sources © ÚGKK SR, GKÚ Bratislava, NLC under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the linked locality records for the datasets and interpretation limits.
