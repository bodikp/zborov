# Vegetation in motion

[Visit goals](../../world-building/SKILL.md#quality-goals) · [Garden evidence](../../../../assets/vegetation/garden/evidence.md) · [Vegetation catalogue](../../../../README.md#vegetation-catalog)

For a named place, record the observed footprint, season and any species evidence in the [local study](../../world-building/references/deliverables.md). Keep growth and rendering reusable. Revisit the same approach and retreat in the assembled scene to check what changed in motion.

## One tree from the far gate to the leaf

Use the [orchard walk](https://zborov-lab.bodikp.chatgpt.site/#canopy) for three six-second passes. The path, planting, ground cover, weather, camera and resolution stay fixed. Wind is off. Watch the low apple branch near the bend, gaps in the crowns against the sky and the grass at the wheel ruts. Use **Copy results** for timings, whole-tree swaps, block changes and the fraction of full leaf triangles submitted.

| Pass | Tree rendering |
| --- | --- |
| A · Classic | Original nearest mesh, sliced crowns and distant atlas images |
| B · Cluster | Every planted leaf keeps its original attachment, orientation and colour. Blade vertices move continuously as detail changes. |
| C · Reference | The same visible blocks with the original high-resolution blade geometry at every distance |

The [garden](https://zborov-lab.bodikp.chatgpt.site/#scenes/garden/walk) and [orchard](https://zborov-lab.bodikp.chatgpt.site/#scenes/orchard/walk) also support free movement. Turn off wind to compare the same pose manually. A 2D canvas fallback uses reduced fixed foliage when WebGL 2 is unavailable. The three-pass comparison requires WebGL 2.

### What the renderer changes

- Each distinct tree form grows once in a worker. Instances reuse its wood, fruit, material maps and an RGBA32F texture containing the original leaf transforms. Only the active site stays resident.
- Spatial sorting groups nearby attachments into blocks of 64. A second level groups 16 blocks for view culling. The current camera always controls visibility. WebGPU computes the conservative blade detail where available. If a result is late by over 40 cm of camera travel or the projection scale changes, JavaScript computes the same choices immediately. Three.js draws through WebGL 2.
- Each blade moves from 14 to 30 triangles between 5 and 11 projected pixels and towards the original mesh between 24 and 45 pixels. Each transition interpolates position, normal and UV. When a block changes topology, collapsed triangles have zero area and the remaining endpoints agree. The simplified shapes preserve the original frontal area. Individual tree models, textures and attachment points never switch in B and C.
- Grass, shrubs, dirt, garden vegetables and the backdrop keep their geometry in all three passes. Distant woodland is separate scenery excluded from the count of individually modelled trees. B and C share a cached, simplified rest-pose shadow. Sun and planting changes refresh it. Flutter does not animate the shadow. Reference measures the cost of full visible leaf geometry with those same shadows.

### Geometry audit

After `npm ci` and `npm run build`, run `node tools/audit-canopy.mjs`. It tests 181 camera positions per site at 1280 × 720, compares every visible block ID against Reference and checks the overview count. Submitted triangles include the zero-sized padding in the last block of each form. The percentages compare leaf geometry only. Device frame times depend on lighting, other geometry, pixel cost, memory bandwidth and GPU scheduling.

| Plot | Planted trees | Individual leaves | Tree triangles at full detail | Leaf blocks | Cluster share of full leaf triangles |
| --- | ---: | ---: | ---: | ---: | ---: |
| Garden | 5 | 156,099 | 18,259,088 | 2,441 | 28.5% |
| Orchard | 50 | 1,468,955 | 169,938,372 | 22,980 | 13.5% |

This experiment applies some of the ideas behind Nanite to foliage. Geometry is resident. There is no virtualized mesh streaming, occlusion hierarchy or GPU-driven indirect drawing. Larger landscapes retain the atlas renderer. The next scale test should compare fixed, fully modelled near trees with streamed branch groups, keeping placement and coverage constant. The two older tests below still use their original regular layout to preserve comparability.

Use the [device benchmark](https://zborov-lab.bodikp.chatgpt.site/#benchmark) to find stalls and the [orchard comparison](https://zborov-lab.bodikp.chatgpt.site/#lod) to find visible changes. A stable frame rate can still show an entire crown changing shape in a single frame.

## Replay one change at a time

Each orchard pass follows the same 4.8 second arc and holds the final view for 1.2 seconds. All use the same 50 placements, lighting and still air. The first pass gives the nearby tree extra preparation time. Later passes reuse the scene and start with fresh switching decisions. Look at the nearby pear toward the end, the outlines of the second row and the grass along the lane.

| Pass | What changes relative to A | What it isolates |
| --- | --- | --- |
| A | Regular adaptive rendering | Reference |
| B | Keep each tree at its initial detail level | Single image, four slices and 3D tree swaps |
| C | Retain each tree’s initial view image while allowing detail changes | Front and side image switches as the camera turns |
| D | Retain the starting grass layout | Synchronized changes in width, density and shape |

Locks are independent controls for short paths. A frozen view can become edge-on. Frozen grass can leave bare areas on a longer path. Check that the 3D pear appeared in A, C and D by looking at mesh frames in the copied report. For an actual speed comparison, use the standard seven passes.

The counters compare the same tree in two successive camera frusta. Entering or leaving the view does not count. A simultaneous level and view change counts once under level. The large-tree count uses a height estimate of at least 10% of the view. It ignores occlusion. Grass switches count populated 2 m tiles moving between detail bands across the whole streamed neighbourhood. A rebuild can also resize clumps without changing their band. None of these counts measure how many changes a viewer noticed.

## Baseline

A fixed 60 Hz replay of the standard 1280 × 720 paths with geometry ready on demand produced these counts. Device timing and the arrival of a worker result can change them.

| Scene | Tree detail switches | Crown image switches | Combined switches on large trees | Grass band switches |
| --- | ---: | ---: | ---: | ---: |
| Orchard | 3 | 14 | 13 | 129 |
| Forest | 20 | 197 | 74 | 0 |
| Valley | 0 | 5,620 | 0 | 0 |

The orchard grass was rebuilt 15 times and the largest one-frame change was 834 blades across the streamed area. The forest had 37 rebuilds, all within the far band. Prioritize what fills the screen over raw event totals.

Run `node tools/check-crowns.mjs` after `npm ci`. It projects the resized medium tree and its actual large counterpart into a shared 192 × 192 frame. The score divides the area both masks cover by the area either covers. A perfect match scores 100%. These are orthographic masks using the atlas generator, so they isolate shape differences before perspective, lighting and filtering.

| Large form | Front overlap | Side overlap |
| --- | ---: | ---: |
| Pear C | 61.7% | 65.0% |
| Beech C | 67.9% | 47.5% |

## Experiments in priority order

1. **Preserve the tree.** Start with the pear and beech. Generate nearby proxies from the same species, size, seed and branch hierarchy as the full tree. Keep the root, physical bounds, colour, shading and wind phase aligned. Compare silhouette overlap and trunk displacement at identical camera poses. Keep the distant atlas compact by loading higher fidelity proxies only near the camera. [SpeedTree’s geometry approach](https://docs.unity.com/en-us/speedtree-runtime-sdk/10/geometry-overview) also passes per-vertex transition data to shaders.
2. **Change view continuously.** For larger crowns, test two neighbouring azimuth samples against an 8-angle bake. Compare against one sample for tiny distant trees. Test a depth-assisted impostor if image blending doubles branches. [Epic’s impostor baker](https://dev.epicgames.com/documentation/en-us/unreal-engine/impostor-baker-plugin-in-unreal-engine) describes nearest-view blending and the mobile cost tradeoff.
3. **Change detail gradually.** Select by projected height. Try separate entry and exit thresholds 10% apart, then test a short complementary dithered transition over 150–250 ms. These are initial tuning values. Limit simultaneous fades and check stippling, holes and added pixel cost on WebGL 2. [Unity’s LOD examples](https://docs.unity3d.com/6000.0/Documentation/Manual/class-LODGroup.html) cover screen fractions and transition zones. [NVIDIA’s SpeedTree chapter](https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-4-next-generation-speedtree-rendering) covers disappearing trunks and coverage.
4. **Keep grass rooted.** Retain deterministic clump positions and coarse streaming tiles. Evaluate distance per clump each frame in the vertex shader using the unsnapped camera. Thin blades in stable order, slightly widen survivors and taper extras to zero before recycling a tile. Compare coverage against the full patch. See [AMD’s grass example](https://gpuopen.com/learn/mesh_shaders/mesh_shaders-procedural_grass_rendering/) and [Epic’s foliage culling advice](https://dev.epicgames.com/documentation/unreal-engine/foliage-mode-in-unreal-engine). Only the sampling and fading ideas are needed for WebGL.

For each candidate, repeat the same approach, retreat, sideways pan and small oscillation across a boundary. Start with no wind, then retest with wind. At fixed poses compare outlines, trunk position, average brightness and grass coverage against the more detailed representation. Inspect the worst transitions at normal speed. On the same device, alternate baseline and candidate three times, recording p95, maximum frame time, frames over 50 ms, mesh frames, draw calls and memory. Require the intended detail to appear, no repeated switching while stationary and no new stalls. Check the 50,000-tree overview as a regression test before changing the default.
