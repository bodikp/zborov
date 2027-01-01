# Detached properties across three localities

Can we keep a mapped house, infer a plausible entrance and garden from incomplete evidence, then switch the actual materials without moving anything? Open **Asset Lab → Scenes → Bardejov district → Detached property**. Try Duklianska 26 with all inputs, then with only the footprint. Try Garage court from the front and change the roof, wall and paving. The JSON editor accepts an empty object. Reset restores the example.

Choose **Survey check** to explore all 158 mapped candidates. Use **Above** for the orthographic view and the filters to inspect extra cases, roof wings, uncertain imagery, long approaches, fitted neighbours or blocked layouts. The study is a separate composition. It does not replace a property in any visitor world. Addresses identify source footprints. A plausible solution does not establish what was built there.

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
| `trees` | An exact list of tree points, including an empty list. Use either `tree` or `trees`. The plan returns all positions in `trees` and the first or null in `tree`. The separate appearance option `tree` selects the species. |

For map coordinates call `frontageFrame(ring, nearRoadEdge, optionalWallIndex)` first. It accepts either winding, returns the local `footprint` and `road`, and provides `local(point)` and `map(point)` for other observations and the inverse placement. With no road or wall index it uses the longest eligible wall. Check that choice before claiming an address match.

## What the aerial comparison showed

The [survey adapter](../../../tools/detached-examples.mjs) excludes buildings sharing two mapped vertices. Some remaining buildings may still be attached. The sample covers the available mapped candidates in these extracts. Puškinova is a particularly small slice of Bardejov.

| Sample | Layout fits | No review flags | Gable / hip / flat | With wings | Side entrance | Vehicle approach |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Bardejov](../../../places/sk/localities/bardejov/) · BJ-OSM-01 | 10/10 | 7 | 5 / 5 / 0 | 0 | 4 | 5 |
| [Dlhá Lúka](../../../places/sk/localities/dlha-luka/) · DL-OSM-01 | 100/104 | 55 | 67 / 29 / 4 | 10 | 30 | 31 |
| [Zborov](../../../places/sk/localities/zborov/survey.md) · OSM | 40/44 | 20 | 21 / 17 / 2 | 8 | 16 | 7 |

The counts describe **generated layouts**. The comparison uses 158 aligned 2025 aerial crops, 149 solved overhead renders from the first pass (`92f4814a`) and 150 from the revised planner. The same images informed the roof profiles and surface estimates. This is a visual fit check. It cannot independently validate the reconstruction.

- **Roof geometry** was the clearest gain. Street-relative ridges on Puškinova, the wing of Duklianska 26 and the flat and hipped neighbours 1212794836 and 1212794837 in Dlhá Lúka need different geometry. I recorded 113 ridge interpretations and six flat roofs. In the 34 unclear, three unfinished and two absent cases, treat any rendered roof as conjecture. A 2026 footprint may postdate the flight.
- **Ground and access** remain weaker. The [surface estimates](../../../scenes/studies/detached-property/2026/surfaces.json) help distinguish a paved forecourt from a grassy side strip. Shadows, cars and dry grass confuse this estimate. Only two drive positions use a recorded strip centre. Trees, gates, doors, exact fence lines and garden boundaries need independent evidence. The 13 candidate sites near mapped service buildings do not establish who owns them.
- **Neighbour checks** found no remaining overlaps among solved survey layouts after fitting together. The Lab flags 28 inferred gate-to-road gaps above 6.25 m and ten stair flights of ten or more steps. These groups overlap. Duklianska 27 illustrates why a straight walk across a large gap can be misleading. Eight layouts remain blocked by access (4), site fit (2), boundary (1) or footprint (1). An unflagged layout still needs street and parcel evidence before replacement.

### Access and planting comparison

For each of [36 visible approaches](../../../tests/fixtures/detached-crossings.js), mark one cross section by hand in metres in the street-wall frame. Count a match when a walk or drive centreline crosses one of the visible intervals within 0.75 m, allowing for the metre grid and uncertain edges. The generator never receives these marks. Cases with a supplied drive position are excluded. A match says nothing about the rest of the route, its use or the actual entrance.

| Locality | First pass | Revised |
| --- | ---: | ---: |
| Bardejov | 3/6 | 6/6 |
| Dlhá Lúka | 13/21 | 15/21 |
| Zborov | 3/9 | 6/9 |
| Total | 19/36 | 27/36 |

The original sample improved from 14/25 to 21/25. On the additional sample, all 11 marked cases are in Dlhá Lúka and only one more matched (5/11 to 6/11). The sample favours legible strips. These fractions cannot estimate accuracy across a town.

- **Routing.** Narrow pale strips and wider aprons can pull a gate away from the door normal. Walking and parking share one opening on nine inferred aprons (`walk.shared`). Explicit gates and garages keep separate routes. Compare Puškinova 5, 7 and 8, Dlhá Lúka 70825321 and Hlavná 28. At 70825318 and 70825181 the estimated lateral boundary leaves little room for the apparent side approach. Hlavná 40 still misses the right strip. Reconcile neighbouring lots before tuning individual doors.
- **Grounds.** With a cover grid, clusters of dense vegetation guide up to three inferred trees and 24 shrubs. Open lawn stays open. There are trees on 45 sites (previously 23), including multiple trees on 17. Shrub positions fell from 806 to 339. These counts describe variation. The aerial cannot distinguish a shrub from a small tree reliably.
- **Street evidence.** Nine matching Duklianska records supply existing height and colour estimates when available. The survey also combines the notes for number 26 with its aerial roof profile. These estimates are distinct from measured heights. At Osloboditeľov 1 a skewed road now permits a smaller verge without moving the road.

### Fitting neighbours together

In **Survey check**, filter to **Fitted neighbours** and select **Plan**. The control beneath the drawing switches between **Neighbours · before fitting** and **Neighbours · fitted together**. The selected house is green. The other houses are ochre. The drawing uses the mapped street centreline and shows up to two nearby examples plus any other affected properties. Partial inputs and JSON edits use the individual planner because the derived boundaries only apply to the original observations.

The [street planner](../../../assets/architecture/detached-street.js) accepts one metric map frame at a time. Each record needs a unique stable key, ordinary detached inputs and the rigid local-to-map function returned by `frontageFrame`. Supply the other mapped buildings in `inputs.obstacles` even when they are outside the study. The result preserves input order. Only the derived limits need to be saved to replay a joint fit. They are separate from observations.

```js
import {layoutStreet} from './assets/architecture/detached-street.js'

const results = layoutStreet(sites.map(({key, inputs, map}) => ({key, inputs, map})))
for (const {key, plan, limits, adjusted, neighbours} of results) {
  if (!plan.ok || neighbours.length) console.log(key, plan.problem, neighbours)
  // adjusted lists joint fits. Rebuild with layoutDetached(inputs, limits).
}
```

A spatial index finds candidate pairs. The planner tries a common divider, replans both yards, then checks the full width of the paths and drives up to the road. It may bend a pedestrian approach beyond the gate to clear another property. Supplied lot boundaries stay fixed. An incompatible pair remains visible for review. A second pass reports any remaining conflicts. This is a local fit, so the order of unrelated input rows does not matter, but alternative solutions may exist. Concave surveyed lots can produce conservative conflict reports.

| 2026 survey | Independent | Fitted together |
| --- | ---: | ---: |
| Feasible layouts | 150/158 | 150/158 |
| Intersecting pairs | 8 | 0 |
| Overlapping yard area | 143.2 m² | 0 m² |
| Overlap including access to the kerb | 165.7 m² | 0 m² |
| Marked strip matches | 27/36 | 27/36 |

Independent means the layout with no neighbour limits. The earlier 10 cm tolerance reported six pairs. Two more had small intersections of 0.19 and 0.16 m². A separate GDAL/GEOS check projected each parcel and both route edges onto the map, unioned each property's polygons and summed pairwise intersection areas within each locality. Sixteen properties took part in the fit. The only changed access points were in the staggered Dlhá Lúka pair below. The 2025 aerials do not establish ownership, surveyed fences, legal access or the position of every gate.

- **Dlhá Lúka 70825480 and 756875676.** The earlier rear walk crossed the front driveway. The first alternative crossed a small roof missing from the map. The [aerial interpretations](../../../scenes/studies/detached-property/2026/roofs.json) now include that approximate obstruction in the rear house frame, from MP-167 sheet BARDEJOV_2-6. The revised walk passes to its left and the front house has a single opening. Verify both on the ground. The extra obstacle blocks one more sparse-input trial. The full layout remains feasible.
- **Zborov.** The shared divider clears the overlap between Duklianska 27 and 28. The path for 27 still misses the diagonal light strip. At Hlavná 40 the right approach also needs work. A collision-free plan can still be a poor photo match.
- **Bardejov.** Puškinova 5 and 7 are a comparison pair with no conflict. The independent routes remain intact.
- **Stress checks.** Sixteen ten-house strips vary spacing, rotation, road data and house depth. Three unresolved pairs in the tightest strip have overlapping footprints. A separate 1,000-house synthetic row (14 m spacing, alternating ±0.035 rad, staggered fronts) retained all houses, had zero conflicts and gave identical results in reverse order. These exercises do not test an entire settlement's terrain, material choices or continuous road mesh. The visitor worlds still use their existing assemblies.

### Reproduction and checks

Use [MP-167](../../../research/maps/README.md) Eastern Slovakia 2025 RGB, 15 cm, sheets `BARDEJOV_3-8`, `BARDEJOV_2-5` and `BARDEJOV_2-6` with their TIFF and TFW files in a writable directory outside the repo. Zborov uses the registered survey tiles. The [sampler](../../../tools/sample-detached.mjs) and the Lab use the same `overheadFrame(footprint)` centre, orientation and square extent. The street is towards the bottom, so north varies. The comparison tests position and scale without adjusting each crop by eye. Only derived measurements ship.

```sh
node tools/sample-detached.mjs /tmp/sheets /path/to/exports/site-zborov/media/survey /tmp/surfaces.json
cmp /tmp/surfaces.json scenes/studies/detached-property/2026/surfaces.json
node --test tests/detached.test.js tests/detached-street.test.js
npm run check:detached
```

The sampler needs GDAL CLI tools and writes crops under `/tmp/sheets/ortho/`. The test suite checks individual fields, 1,024 compatible input subsets, clearance, reprojection and finite meshes. The [stress test](../../../tools/check-detached.mjs) solved 486 compatible combinations and all 3,888 omissions from those cases. It solved 2,410 of 2,512 distinct real-site input combinations, all 150 mirrored layouts and 29 of 32 additional candidates beyond the original 126. The extra cases received the same aerial inspection.

With observations withheld, the road-based street wall agreed with 9/9 independent Puškinova indices. Footprint alone predicted 90/106 interpreted ridge axes, excluding near-pyramids. Mean absolute peak height error against the seven available estimates was 1.58 m. MP-182/183 provide terrain and height estimates where available. Zborov still assumes level ground here.

**Duklianska 26** has two examples using the same footprint and road. The map alone led to a gable and a front door. The [street notes](../../../packages/world/duklianska.js) associated with [SV-023](../../../research/streets/README.md) describe a pale hip roof, three white-framed windows and a side entrance. The second example keeps the existing estimates of eave and roof rise and uses the plinth height as a threshold estimate. It leaves the choice of side and exact door position open. This is a replay of the recorded interpretation. The photograph was not independently matched.

The Lab also includes a short setback, a raised entrance, a narrow lot, skew street and fence lines, an open driveway, a garage court, an empty input and a deliberate height contradiction. Check the whole plan and front view before judging small details. The planner assumes one main street wall, straight approaches, a planar grade and one primary roof with optional transverse wings. Shared walls, switchbacks, multi-road corners and arbitrary connected roof volumes remain outside the study. The study renders a local ground patch for inspection. A town must reconcile neighbouring parcels, roads and terrain before adopting these placements.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). Orthophoto and terrain sources © ÚGKK SR, GKÚ Bratislava, NLC under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the linked locality records for the datasets and interpretation limits.
