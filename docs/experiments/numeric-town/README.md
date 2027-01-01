# Three settlements from numbers alone

Can we reconstruct a plausible street using only public geometry and laser heights? This experiment builds three separate L1 layouts. It leaves the existing worlds, scene manifests, visitor and Lab untouched.

[Current street comparisons](verges.jpg) · [Previous street comparisons](streets-2.jpg) · [First pass at street level](street.jpg) · [First pass from above](above.jpg) · [Elevation sources and checks](../../../research/maps/property-lidar.md)

## Current result · street access and verges

**27 of 36 development approaches now match. On five additional aerial sections, the generator found 14 of 20 visible access strips and crossed 5 of 19 marked grass intervals.** These additional checks are small, manually selected examples. They include misses and false positives. Never use the marks to place a gate.

| Survey | Original 36, first → previous → current | Fresh access hits, first → previous → current | Fresh grass crossings, first → previous → current | Current unresolved fronts |
| --- | ---: | ---: | ---: | ---: |
| Bardejov | 4 → 5 → 6 of 6 | 2 → 1 → 2 of 2 | 0 → 0 → 0 of 2 | 17 |
| Dlhá Lúka | 12 → 14 → 15 of 21 | 3 → 6 → 6 of 10 | 5 → 2 → 2 of 9 | 70 |
| Zborov | 2 → 6 → 6 of 9 | 3 → 7 → 6 of 8 | 3 → 3 → 3 of 8 | 72 |

The [first pass](https://github.com/bodikp/zborov/tree/16413a54/docs/experiments/numeric-town) and [previous revision](https://github.com/bodikp/zborov/tree/6400f52a/docs/experiments/numeric-town) used the same three modern survey extracts. The new rule searches side clearances in finer steps and favours a short walk from the house to a side lane over occupying the lawn with a forecourt. Several alternatives were compared using the original 36 marks. Two reached 27. The retained version preserved the lane width. The fresh test was scored after choosing it. Its total is unchanged from the previous pass. **The model still chooses the wrong side of some homes.** Door positions and access rights remain unknown.

All 3,006 footprints survive. The 159 unresolved fronts include 65 attached candidates. The other buildings include 152 tentative rear walks. There are still six other cross-property contacts, three in each village. Neither water nor another building intersects an access strip in the checks, and the fence checks pass. The new close vegetation uses shared grass species and the actual terrain triangles. Its ground grain stays in local metres across camera moves. The sparse context near the survey edge still exposes missing buildings and makes some high returns look like trees.

| Survey | High green probes without a nearby tree, first → current | Estimated hard surface on visible green, first → current | Green fraction of sampled hard surface, first → current |
| --- | ---: | ---: | ---: |
| Bardejov | 435 → 203 of 981 | 437 → 267 m² | 16.1% → 14.3% |
| Dlhá Lúka | 8,344 → 3,993 of 13,188 | 9,893 → 5,935 m² | 35.5% → 36.6% |
| Zborov | 9,711 → 4,604 of 16,493 | 17,620 → 11,153 m² | 43.7% → 45.2% |

The first-to-current improvements reflect fewer invented sidewalks, more permeable wheel tracks and better canopy continuity. The remaining hard surface is slightly more likely to overlap green in both villages. Some streets are still too bare. In particular, a model can miss a sidewalk without incurring a grass crossing. The checks do not establish photorealism.

### Recheck a fresh section

The [new intervals](../../../tests/fixtures/town-verges.json) use [MP-167](../../../research/maps/README.md) imagery © GKÚ Bratislava, NLC, CC BY 4.0. Each pair of endpoints is in the same 800 × 640 frame as the camera register below, measured from its upper left. Each pixel is 0.12 m. Project the 15 cm aerial as described in [the existing sampler](../../../tools/sample-detached.mjs) with a north-up 96 m span. Use the centre in the fixture. The road ID labels the view, with no role in generation.

Run `python3 tools/check-town-verges.py exports/numeric-town --maps /tmp/verges` to reproduce the counts and five SVG plans without a photo download. Supply earlier output directories first to compare revisions. Black lines show generated walks and drives. A centreline within 0.75 m of an entrance mark can match once (green). Orange shows a miss. A centreline through a visibly closed interval turns it red. Blue shows a clear interval. Unmarked ground is unknown. This is a test of assigned access locations, not a measurement of total driveway precision.

Additional perspective poses use the same centre and directions below. The main walking controls are independent of these review views.

| Place | Map way | Centre | Street direction |
| --- | --- | --- | --- |
| bardejov | 483642615 | -66, 500 | 0.994, 0.1 |
| bardejov | 814520474 | 5.055, 531.935 | -0.070205, -0.997533 |
| zborov | 57744251 | 270.54, 567.785 | 0.556753, 0.830678 |
| zborov | 785890979 | -58.995, -205.33 | 0.999779, 0.021008 |
| dlha-luka | 57744269 | -92.565, -429.525 | -0.511124, -0.859507 |
| dlha-luka | 57744238 | 213.55, -238.26 | -0.478359, -0.878164 |

## Aerial review at 6400f52a

**The strongest gain is in the layout of public space and canopy. Property access remains uncertain.** All measurements below compare the same three surveys against [the first generator](https://github.com/bodikp/zborov/tree/16413a54/docs/experiments/numeric-town). Neither generator reads photographs or masks. The 2025 imagery was used for review during development, including visual checks of nine registered areas in three towns. No address-specific corrections enter the generator.

| Public survey | Approach marks before → now | Main buildings with no assigned front | High green samples without a tree within 5 m | Inferred hard surface over green, m² |
| --- | ---: | ---: | ---: | ---: |
| Bardejov centre and southern walk | 4 → 5 of 6 | 23 → 17 | 435 → 202 of 981 | 437 → 270 |
| Dlhá Lúka | 12 → 14 of 21 | 149 → 70 | 8,344 → 3,993 of 13,188 | 9,893 → 5,922 |
| Zborov | 2 → 6 of 9 | 176 → 72 | 9,711 → 4,604 of 16,493 | 17,620 → 11,321 |

The stretch goals were 27 of 36 approaches, at most 174 unresolved fronts, fewer omitted crowns and less inferred pavement over green in every survey. **25/36 approaches still falls short.** All 3,006 rings survived, including seven context buildings. Two independent builds produced byte-identical plans. The geometric checks found no approach through water or another footprint and no fence centreline crossing another fence, a building or an access strip. Six pairs of routes from different properties still touch after excluding same-building and explicitly linked routes, up from four. These need inspection, particularly adjacent gates. A route is never evidence of ownership or a public right of way.

### What the images changed

- **Bardejov** had front gardens and grass in a paved square. Closed networks of stone streets sharing a square name now form a plaza. Adjacent fronts lose suburban fences, and measured low and high roof returns inform eaves and window spacing. The two sides of the square read better. The roofs still repeat, the trees and planting beds are incomplete, and the civic architecture and walls by the southern junction are missing.
- **Dlhá Lúka** lost much of its tree canopy because a peak above the stream was rejected as a trunk in water. The generator now searches nearby high returns for an unobstructed root and fills continuous rough canopy. The tree line now frames the road. Gaps remain, especially by yards, and inferred stream width is unreliable. Short return clusters can be bushes, vehicles or unmapped structures.
- **Zborov** showed disconnected rear buildings, invented side parking and too much sidewalk. The solver tests both sides, estimates passability using the 1 m height field and considers a short forecourt or wheel tracks. Blocked fronts can use an offset gate or a shared drive. The southern footbridge approach still lacks the hard-packed yard and several structures visible in the aerial. The primary road still has incorrect gate positions.

The [rear access search](../../../packages/generator/access.py) uses a local 1 m grid, penalises clutter, rejects steep search edges, checks the resulting strip against buffered geometry and joins existing routes where possible. It adds 150 tentative dirt paths. These explain much of the numerical improvement. The 159 buildings without a front still include 65 probable attached wings. The search does not prove the position of a door, the final grade of every simplified bend or whether a fence exists.

### Reproduce the aerial checks

Use the run commands below for both revisions in separate output directories. The [aerial checker](../../../tools/check-town-aerial.py) reads the 2025 [MP-167 orthophoto](../../../research/maps/README.md) © GKÚ Bratislava, NLC, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Supply the BARDEJOV 3-8, 2-5 and 2-6 TIFFs with world files and the registered Zborov WebP tiles (13 × 15, 1,024 px, 0.15 m, top left at −988, −868). These are aerial photos, separate from the 2022 LiDAR.

```sh
python3 tools/check-town-aerial.py /tmp/sheets /tmp/village exports/previous exports/numeric-town --grids /tmp/lls-output
```

- Canopy probes use a fixed 4 m lattice with 4–32 m above-ground returns, at least 3 m from mapped roofs, and a green pixel in 2025. This combines LiDAR and imagery. A 5 m hit measures proximity, not tree count, crown size or species. The reverse test matters too. The share of lit proposed tree sites with nearby green changed from 35.1% to 33.7% in Bardejov, 39.1% to 41.6% in Dlhá Lúka and 58.9% to 56.6% in Zborov. Dense canopy can hide ground, winter returns include structures and the survey edges omit buildings.
- Hard surface samples use a 25 cm grid over the union of approaches and inferred sidewalks, counting only the two compacted strips of a track. Trails, mapped roads and plazas are excluded. Multiplying green hits by 0.0625 gives m². Green uses the same threshold as the previous aerial screen. Unlit samples are excluded. This measures a conflict signal, not actual errors. Less paving reduced total overlap, but the green fraction went from 16.1% to 14.6% in Bardejov, 35.5% to 36.4% in Dlhá Lúka and 43.7% to 45.5% in Zborov. Reducing coverage alone can make the area look better.
- The 36 approach marks are a small development sample. A hit means at least one path crosses an accepted interval. It does not penalise an extra driveway. The next independent benchmark should mark visible entrances **and** clearly uninterrupted verges on new streets, excluding shadows, trees and changes between surveys.

### Camera register

The paired renders used a viewport of 800 × 640. Each row specifies the local centre and street direction in east/south metres. Use the same pose with `span: 96` for the north-up 96 × 76.8 m orthographic comparison. The survey windows are from outside the initial four street cameras. They were selected for dense or unresolved frontage before this pass. They are review examples, not a random population sample.

| Place | Map way | Centre | Street direction |
| --- | --- | --- | --- |
| bardejov | 71907222 | 76.085, 68.765 | 0.093438, -0.995625 |
| bardejov | 368753492 | 25.215, -15.555 | 0.075026, 0.997182 |
| bardejov | 387713931 | 46.595, 282.7 | -0.807917, 0.589296 |
| zborov | 514619990 | -83.64, 937.95 | -0.824395, -0.566015 |
| zborov | 60335230 | 9.535, 553.445 | -0.560334, 0.828267 |
| zborov | 60335230 | 106.165, 371.465 | -0.189692, 0.981844 |
| dlha-luka | 57744259 | 280.835, 204.485 | 0.933029, -0.359802 |
| dlha-luka | 57744252 | 349.8, 524.86 | -0.439942, -0.898026 |
| dlha-luka | 57744261 | 135.765, -56.235 | -0.039334, -0.999226 |

In the offline page console, substitute one row for the example values below. Omit the span for the perspective street view.

```js
const [x,z,dx,dz]=[76.085,68.765,.093438,-.995625];
review.poses[8]={center:[x,z],eye:[x,1.68,z],target:[x+dx*18,z+dz*18],span:96};
review.show(8);
```

## Run

From the repository root, use Node 24 with the locked dependencies, Python 3 with NumPy, SciPy, Shapely 2, pyproj and Pillow with libtiff. Use the paired NPZs from the public [LiDAR extractor](../../../tools/extract-property-lidar.py), or supply their ZIP in place of the grid directory.

```sh
python3 tools/extract-property-lidar.py /tmp/lls-cache /tmp/lls-output
python3 tools/generate-town.py /tmp/lls-output exports/numeric-town
python3 tools/check-town-layout.py exports/numeric-town
node tools/check-town-approaches.mjs exports/numeric-town
```

The first command can be skipped with cached grids. Generation and the layout check accept `--town dlha-luka`, `--town bardejov` or `--town zborov`. The approach comparison expects all three. Use `--plan-only` to skip visualization. Run `node tools/town-preview.mjs exports/numeric-town` to rebuild just the pages. Each HTML file includes its own compressed plan and Three.js review code. Open it in a modern browser with WebGL2 and DecompressionStream. Map shows the whole extent. Tap a location to move to a nearby line in the mapped network. The street camera is free to move and has no collision or public-route checks.

## What the layout contains

The [reader](../../../packages/generator/survey.py) takes original building rings, selected map tags and centre lines from each survey, per-building LiDAR estimates and the paired 1 m grids. It also retains road surface tags and uses street names for closed stone squares. It excludes authored houses, inferred plots, roof colours, image masks, landmarks and visitor placements. No visual input, model calls or manual exceptions enter the solve. Survey boundaries and source selection still matter.

The [planner](../../../packages/generator/plan.py) emits one gzipped JSON layout per survey in local east/south metres. A building retains its way ID and exact source ring, optional shared-wall links and inferred parent, roof estimate type, seed, street and front wall where resolved. Heights are metres above ground. The terrain record stores a smoothed 2 m grid of signed little-endian centimetres relative to its Bpv datum. Sample from the top left at (x,z) in increasing column and row order. Outside the grid evidence, the preview extends the edge. Tree candidates come from above-ground peaks screened against mapped buildings and corridors. These are uncertain crown centres.

The [frontage solver](../../../packages/generator/frontages.py) groups buildings by road and side, splits frontage intervals between neighbours and tries to fit a vehicle strip beside a building. It reserves the footprints, road edges, water and access before cutting fence segments. A side parking strip is a hypothesis. No ownership boundaries are implied. The [preview](../../../packages/generator/preview.js) uses shared surveyed roofs, façade components, materials, fences and vegetation. Window spacing, entry steps, trim and distant vegetation are illustrative. The map simplifies geometry for speed.

## First generator at 16413a54

1. The initial geometry pass produced a continuous lawn, floating tree crowns, 15 vehicle approaches and road surfaces interrupted by terrain on the Zborov slope. The revised renderer projects the street surfaces onto one terrain mesh. Nearby trees use shared specimens.
2. The street pass added side parking, front fences, services, gardens and candidate pavements. Rejecting an entire pavement at the first intersection left almost no usable runs. Splitting the line around conflicts produced 236 inferred runs across the three surveys.
3. Street checks found seven approaches through water, paths cutting back through the originating building, and overlapping fence ends. The planner now tests alternate walls, turns after a perpendicular landing and clips side returns after primary boundaries. A tight corner in Dlhá Lúka exposed a door above asphalt. The solver now tries other sides before using a flush entrance. Close views trim assumed road widths against walls.
4. Bridge inspection showed a draped path under a raised deck. The detail view now interrupts the ground paint beneath the crossing. The bridge camera compares candidate viewing directions against measured canopy peaks.

### First generator results

| Extent | Rings | Walks | Vehicle strips | Fence runs | Main buildings without front | Approach marks hit |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Bardejov centre and southern walk | 250 + 7 context | 183 | 26 | 256 | 23 | 4/6 |
| Dlhá Lúka | 1,031 | 476 | 340 | 1,104 | 149 | 12/21 |
| Zborov | 1,718 | 780 | 482 | 1,674 | 176 | 2/9 |

Two runs produced identical compressed plans. Every ring was retained. The plan check found no fence centreline crossing another fence, a building or a full-width approach. It found no approach through water or another footprint. Thirty-seven approach strips touch another strip. Some may be shared. The check does not verify access rights, real entrances, surface grading, post thickness, wall openings or structural bridge clearances.

The [36 hand-read cross sections](../../../tests/fixtures/detached-crossings.js) are used only after generation. Any walk or drive centreline through an accepted interval within 0.75 m counts once. Eighteen matches compare with 12 for the earlier numeric detached study. The sample is small, previously seen and selected for legibility. More candidate strips can raise that score even if some are spurious. Of 848 vehicle strips, 17 start at mapped garages and 831 are inferred side parking. Do not use 18/36 as a measure of all property accuracy.

### Problems recorded at 16413a54

- The 348 unresolved main frontages need review by type. Generic tags include rear buildings and attached wings. A nearest-parent link within 8 m can cross a true boundary. The next comparison should count false driveways as well as missed ones on new street sections.
- Roof and opening repetition, empty setbacks and abrupt transitions to simplified trees remain visible. This experiment makes no claim to detailed urban architecture or photorealism. The old town needs distinct row, shop and civic models. A missing OSM building stays missing.
- Streams are painted bands with heuristic widths. The 39 potential spans mix tagged bridges and geometric crossings, including possible culverts and fords. Water, grades and public connectivity need independent evidence. Bardejov's retained lines lack the bridge attributes and stream layer needed to infer its gate crossing.
- Only the three modern surveys are supported. Scope clipping, city streaming, collision navigation, historical reconstruction and world migration are outside this experiment.

Data © OpenStreetMap contributors under [ODbL](https://www.openstreetmap.org/copyright), DMR 5.0 and DMP 1.0 © ÚGKK SR under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The linked survey note records the source cuts and transformations.
