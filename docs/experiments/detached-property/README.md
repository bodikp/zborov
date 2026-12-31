# Detached properties across three localities

Can we keep a mapped house, infer a plausible entrance and garden from incomplete evidence, then switch the actual materials without moving anything? Open **Asset Lab → Scenes → Bardejov district → Detached property**. Try Duklianska 26 with all inputs, then with only the footprint. Try Garage court from the front and change the roof, wall and paving. The JSON editor accepts an empty object. Reset restores the example.

Choose **Survey check** to explore all 158 mapped candidates. Use **Above** for the orthographic view and the filters to inspect extra cases, roof wings, uncertain imagery, long approaches, overlapping yards or blocked layouts. The study is a separate composition. It does not replace a property in any visitor world. Addresses identify source footprints. A plausible solution does not establish what was built there.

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

The [adapter](../../../assets/scenes/detached.js) resolves the choices with `bindDetached(plan, overrides)` and builds the same plan with `buildDetached(plan, overrides, library)`. The optional third argument is the shared finish library used by the Lab. The shell uses the surveyed roof and façade components with regional template details. The garage uses the residential builder. Select materials independently for wall, roof, frame, plinth, metal, ground, road and paving from [residentialFinishes](../../../assets/materials/residential.js). A material is a slot key or a key with a numeric sRGB colour. `detachedChoices` lists house detail presets, fence styles, trees and shrubs. `variant` selects a specimen (0 natural, 1 upright, 2 irregular). `canopy` is a boolean. These choices leave the placement and envelope intact.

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
| `ridge` | Optional shared roof profile `[axis,startHip,endHip,offset,profile?]` in percentages of the eaves frame. A zero end inset gives a gable. The optional profile has a transverse `band` and `wings` with `[along0,along1,across0,across1,lowHip,highHip,risePercent]`. See [measured examples](../../../scenes/studies/detached-property/2026/roofs.json). |
| `cover` | `{origin:[x,z],rows:["g?pb",...]}` in 1 m cells. Read right along X and down along Z. Grass, unknown, pale surface and dense vegetation guide planting, paths and ground finish. A pale patch alone cannot establish a gate. |
| `outbuildings` | Array of `{id,kind,ring}` in the house frame. A mapped `garage`, `shed` or `farm_auxiliary` excludes space and adds visible context. Ownership and access remain unknown. |
| `entrySide`, `entryInset` | Use `front`, `left`, `right` or `side` to let the planner choose either side. The optional side door inset is measured back along the wall from the front corner. Side steps descend parallel to the wall. |
| `doorX`, `threshold`, `bays`, `windows` | Front door centre, absolute sill elevation, front opening count including any front door, front window centres in X. |
| `fence`, `fenceHeight`, `gate`, `driveGate` | Boolean or left-to-right fence segment, height, pedestrian and vehicle opening centres in X. A vehicle gate can serve an open drive. |
| `garage`, `tree` | Each accepts true to require one or false to exclude it. Alternatively specify any of `{x,z,width,depth}` for the garage at its door centre, or a tree point. |

For map coordinates call `frontageFrame(ring, nearRoadEdge, optionalWallIndex)` first. It accepts either winding, returns the local `footprint` and `road`, and provides `local(point)` and `map(point)` for other observations and the inverse placement. With no road or wall index it uses the longest eligible wall. Check that choice before claiming an address match.

## What the aerial comparison showed

The [survey adapter](../../../tools/detached-examples.mjs) excludes buildings sharing two mapped vertices. Some remaining buildings may still be attached. The sample covers the available mapped candidates in these extracts. Puškinova is a particularly small slice of Bardejov.

| Sample | Layout fits | No review flags | Gable / hip / flat | With wings | Side entrance | Vehicle approach |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Bardejov](../../../places/sk/localities/bardejov/) · BJ-OSM-01 | 10/10 | 7 | 5 / 5 / 0 | 0 | 0 | 4 |
| [Dlhá Lúka](../../../places/sk/localities/dlha-luka/) · DL-OSM-01 | 100/104 | 53 | 67 / 29 / 4 | 10 | 21 | 29 |
| [Zborov](../../../places/sk/localities/zborov/survey.md) · OSM | 39/44 | 19 | 20 / 17 / 2 | 8 | 5 | 7 |

The counts describe **generated layouts**. I examined all 158 aligned 2025 aerial crops and compared the 149 solved overhead renders with those crops. The same images informed the roof profiles and surface estimates. This is a visual fit check. It cannot independently validate the reconstruction.

- **Roof geometry** was the clearest gain. Street-relative ridges on Puškinova, the wing of Duklianska 26 and the flat and hipped neighbours 1212794836 and 1212794837 in Dlhá Lúka need different geometry. I recorded 113 ridge interpretations and six flat roofs. In the 34 unclear, three unfinished and two absent cases, treat any rendered roof as conjecture. A 2026 footprint may postdate the flight.
- **Ground and access** remain weaker. The [surface estimates](../../../scenes/studies/detached-property/2026/surfaces.json) help distinguish a paved forecourt from a grassy side strip. Shadows, cars and dry grass confuse this estimate. Only two drive positions use a recorded strip centre. Trees, gates, doors, exact fence lines and garden boundaries need independent evidence. The 13 candidate sites near mapped service buildings do not establish who owns them.
- **Neighbour checks** in map space reduced overlapping yard pairs from 22 to six by sharing lateral space along the road. The Lab links both properties for inspection. It also flags 28 inferred gate-to-road gaps above 6.25 m and nine stair flights of ten or more steps. These groups overlap. Duklianska 27 illustrates why a straight walk across a large gap can be misleading. Nine layouts remain blocked by access (4), site fit (3), boundary (1) or footprint (1). An unflagged layout still needs street and parcel evidence before replacement.

### Reproduction and checks

Use [MP-167](../../../research/maps/README.md) Eastern Slovakia 2025 RGB, 15 cm, sheets `BARDEJOV_3-8`, `BARDEJOV_2-5` and `BARDEJOV_2-6` with their TIFF and TFW files in a writable directory outside the repo. Zborov uses the registered survey tiles. The [sampler](../../../tools/sample-detached.mjs) and the Lab use the same `overheadFrame(footprint)` centre, orientation and square extent. The street is towards the bottom, so north varies. The comparison tests position and scale without adjusting each crop by eye. Only derived measurements ship.

```sh
node tools/sample-detached.mjs /tmp/sheets /path/to/exports/site-zborov/media/survey /tmp/surfaces.json
cmp /tmp/surfaces.json scenes/studies/detached-property/2026/surfaces.json
node tests/detached.test.js
npm run check:detached
```

The sampler needs GDAL CLI tools and writes crops under `/tmp/sheets/ortho/`. The test suite checks individual fields, 1,024 compatible input subsets, clearance, reprojection and finite meshes. The [stress test](../../../tools/check-detached.mjs) solved 486 compatible combinations and all 3,888 omissions from those cases. It solved 2,400 of 2,512 distinct real-site input combinations, all 149 mirrored layouts and 29 of 32 additional candidates beyond the original 126. The extra cases received the same aerial inspection.

With observations withheld, the road-based street wall agreed with 9/9 independent Puškinova indices. Footprint alone predicted 90/106 interpreted ridge axes, excluding near-pyramids. Mean absolute peak height error against the seven available estimates was 1.58 m. MP-182/183 provide terrain and height estimates where available. Zborov still assumes level ground here.

**Duklianska 26** has two examples using the same footprint and road. The map alone led to a gable and a front door. The [street notes](../../../packages/world/duklianska.js) associated with [SV-023](../../../research/streets/README.md) describe a pale hip roof, three white-framed windows and a side entrance. The second example keeps the existing estimates of eave and roof rise and uses the plinth height as a threshold estimate. It leaves the choice of side and exact door position open. This is a replay of the recorded interpretation. The photograph was not independently matched.

The Lab also includes a short setback, a raised entrance, a narrow lot, skew street and fence lines, an open driveway, a garage court, an empty input and a deliberate height contradiction. Check the whole plan and front view before judging small details. The planner assumes one main street wall, straight approaches, a planar grade and one primary roof with optional transverse wings. Shared walls, switchbacks, multi-road corners and arbitrary connected roof volumes remain outside the study. The study renders a local ground patch for inspection. A town must reconcile neighbouring parcels, roads and terrain before adopting these placements.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). Orthophoto and terrain sources © ÚGKK SR, GKÚ Bratislava, NLC under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the linked locality records for the datasets and interpretation limits.
