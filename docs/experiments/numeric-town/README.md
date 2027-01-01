# Three settlements from numbers alone

Can we reconstruct a plausible street using only public geometry and laser heights? This experiment builds three separate L1 layouts. It leaves the existing worlds, scene manifests, visitor and Lab untouched.

[Compare the street views](street.jpg) · [Compare the elevated views](above.jpg) · [Elevation sources and checks](../../../research/maps/property-lidar.md)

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

The [reader](../../../packages/generator/survey.py) takes original building rings, selected map tags and centre lines from each survey, per-building LiDAR estimates and the paired 1 m grids. It excludes authored houses, inferred plots, roof colours, image masks, landmarks and visitor placements. No visual input, model calls or manual exceptions enter the solve. Survey boundaries and source selection still matter.

The [planner](../../../packages/generator/plan.py) emits one gzipped JSON layout per survey in local east/south metres. A building retains its way ID and exact source ring, optional shared-wall links and inferred parent, roof estimate type, seed, street and front wall where resolved. Heights are metres above ground. The terrain record stores a smoothed 2 m grid of signed little-endian centimetres relative to its Bpv datum. Sample from the top left at (x,z) in increasing column and row order. Outside the grid evidence, the preview extends the edge. Tree candidates come from above-ground peaks screened against mapped buildings and corridors. These are uncertain crown centres.

The [frontage solver](../../../packages/generator/frontages.py) groups buildings by road and side, splits frontage intervals between neighbours and tries to fit a vehicle strip beside a building. It reserves the footprints, road edges, water and access before cutting fence segments. A side parking strip is a hypothesis. No ownership boundaries are implied. The [preview](../../../packages/generator/preview.js) uses shared surveyed roofs, façade components, materials, fences and vegetation. Window spacing, entry steps, trim and distant vegetation are illustrative. The map simplifies geometry for speed.

## What changed after looking

1. The initial geometry pass produced a continuous lawn, floating tree crowns, 15 vehicle approaches and road surfaces interrupted by terrain on the Zborov slope. The revised renderer projects the street surfaces onto one terrain mesh. Nearby trees use shared specimens.
2. The street pass added side parking, front fences, services, gardens and candidate pavements. Rejecting an entire pavement at the first intersection left almost no usable runs. Splitting the line around conflicts produced 236 inferred runs across the three surveys.
3. Street checks found seven approaches through water, paths cutting back through the originating building, and overlapping fence ends. The planner now tests alternate walls, turns after a perpendicular landing and clips side returns after primary boundaries. A tight corner in Dlhá Lúka exposed a door above asphalt. The solver now tries other sides before using a flush entrance. Close views trim assumed road widths against walls.
4. Bridge inspection showed a draped path under a raised deck. The detail view now interrupts the ground paint beneath the crossing. The bridge camera compares candidate viewing directions against measured canopy peaks.

## Observed results

| Extent | Rings | Walks | Vehicle strips | Fence runs | Main buildings without front | Approach marks hit |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Bardejov centre and southern walk | 250 + 7 context | 183 | 26 | 256 | 23 | 4/6 |
| Dlhá Lúka | 1,031 | 476 | 340 | 1,104 | 149 | 12/21 |
| Zborov | 1,718 | 780 | 482 | 1,674 | 176 | 2/9 |

Two runs produced identical compressed plans. Every ring was retained. The plan check found no fence centreline crossing another fence, a building or a full-width approach. It found no approach through water or another footprint. Thirty-seven approach strips touch another strip. Some may be shared. The check does not verify access rights, real entrances, surface grading, post thickness, wall openings or structural bridge clearances.

The [36 hand-read cross sections](../../../tests/fixtures/detached-crossings.js) are used only after generation. Any walk or drive centreline through an accepted interval within 0.75 m counts once. Eighteen matches compare with 12 for the earlier numeric detached study. The sample is small, previously seen and selected for legibility. More candidate strips can raise that score even if some are spurious. Of 848 vehicle strips, 17 start at mapped garages and 831 are inferred side parking. Do not use 18/36 as a measure of all property accuracy.

## Remaining problems

- The 348 unresolved main frontages need review by type. Generic tags include rear buildings and attached wings. A nearest-parent link within 8 m can cross a true boundary. The next comparison should count false driveways as well as missed ones on new street sections.
- Roof and opening repetition, empty setbacks and abrupt transitions to simplified trees remain visible. This experiment makes no claim to detailed urban architecture or photorealism. The old town needs distinct row, shop and civic models. A missing OSM building stays missing.
- Streams are painted bands with heuristic widths. The 39 potential spans mix tagged bridges and geometric crossings, including possible culverts and fords. Water, grades and public connectivity need independent evidence. Bardejov's retained lines lack the bridge attributes and stream layer needed to infer its gate crossing.
- Only the three modern surveys are supported. Scope clipping, city streaming, collision navigation, historical reconstruction and world migration are outside this experiment.

Data © OpenStreetMap contributors under [ODbL](https://www.openstreetmap.org/copyright), DMR 5.0 and DMP 1.0 © ÚGKK SR under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The linked survey note records the source cuts and transformations.
