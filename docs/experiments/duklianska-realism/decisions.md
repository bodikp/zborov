# Decisions

**E07 update.** [The visitor comparison](street-progress.md) took the road paint correction, aligned paving and planted margins into the world. The largest remaining gap in this sample is the lack of separation between adjacent properties. Resolve one pair from cross-street evidence before extending that treatment. Keep the earlier decisions below as the record of the first trials.

## E00–E06

The question was where the next hour would make the most visible difference in the visitor. The [evidence and pictures](results.md) support the following order.

| Priority | Decision | What could change it |
| --- | --- | --- |
| 1 · Shared rendering | Address the toothed centre and edge lines in motion. Preserve the actual lane widths, dash phase and worn paint. Check the same shader on a second road before shipping. | Repeat [the road test](results.md#road-paint) on a hardware GPU and a tablet, including angled approaches. A driver-specific defect may need a narrower fix. |
| 2 · L2 property assembly | Keep the corrected gate centres. Verify the long turn from the pedestrian gate to the steps and the screening across the road. The four flared, lowered mouths are plausible sketches. | A registered orthophoto plus a second dated ground view should locate the fence breaks, parking end, planting and paths. Use the same outline for paving, clearances, traffic and plant exclusions before adoption. |
| 3 · Shared paving | Keep gate-aligned courses and a softer normal as candidates. Use the generated concrete as a visual reference. Hold the actual maps and the dense mesh. | Check the paving under the gate, derive a consistent normal from height and repeat the return walk on a contrasting property. Establish the local material independently. |
| 4 · Lighting and vegetation | Retain adaptive foliage. Use Cycles to inspect light under the eaves and contact below the lip. Keep real-time lighting as the primary test. | Compare a specific improvement to near-contact shadow or moving reflections with matched inputs. Extra leaf geometry alone did not win a blind comparison. |

The experiment changes no shared material, town placement or runtime renderer. Its optional [Cycles export setting](../../../packages/renderer/cycles-scene.js) improves sampling of nearby terrain for close inspection. Existing callers retain their previous default. The [world's asset needs](../../../places/sk/localities/zborov/worlds/2026/asset-needs.md) track the reusable problem.
