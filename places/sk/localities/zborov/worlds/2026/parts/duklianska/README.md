# Zborov · Duklianska · 2026

[Whole street](https://zborov-lab.bodikp.chatgpt.site/inspection.html#duklianska) · [Nos. 26–30](https://zborov-lab.bodikp.chatgpt.site/inspection.html?pilot#duklianska) · [SV-028](https://zborov-lab.bodikp.chatgpt.site/inspection.html?sv=28#duklianska) · [Production and Cycles](https://zborov-lab.bodikp.chatgpt.site/validation.html?production#duklianska)

Pick any building in the camera menu, for example [No. 10](https://zborov-lab.bodikp.chatgpt.site/inspection.html?building=51103593#duklianska) or [No. 28](https://zborov-lab.bodikp.chatgpt.site/inspection.html?building=51103392#duklianska). Walk the raised pavement between stations 7 and 678 m. The five-house comparison spans stations 183–303 m. The Lab and the visitor source share the same 2026 settlement. The edition buttons control street detail around the same buildings.

## Scope and evidence

[Street assembly](../../../../../../../../packages/world/duklianska2026.js) covers every way assigned to Duklianska in the [survey](../../../../survey.md). OSM supplies the rings, including seven pairs sharing an edge. The 2025 orthophoto supplies roof colour for all 30. Reviewing the registered tiles alongside the rings informed plan selection and approximate corrections to principal spans. The survey contains 15 height estimates. The remaining 15 use inferred heights. No new Street View observations were used.

| Existing family | Houses | Interpretation |
| --- | ---: | --- |
| Garden hip | 16 | Six pairs share a ridge and keep individual roof finishes. Four houses are detached. |
| Eaves front | 7 | Broad fronts and joined rows |
| Street gable | 4 | Deeper plans including 21, 22 and the principal volume at 26 |
| Cross wing | 2 | Approximate projections at 28 and 36 |

Dom smútku uses the mapped polygon and shared façade components. Three shallow covers approximate the front, side and central roofs. No. 4 follows the angled cut beside the pavement. The rear of No. 6 and the narrower map outlines at 21–22 understate the visible roof extent. Annexes and sheds remain incomplete. Aerial colour does not identify the covering. Wall finishes, entries, windows, storey counts and the detailed gardens remain interpretations. The district examples inform plausible choices without imposing a frequency quota on one street.

The [paths](../../../../../../../../packages/world/streetAccess.js) reach all 29 residential stair aprons and the hall entrance from its paved forecourt. The rear plots at 3 and 33 use inferred side approaches. Ten walks share an edge with the adjacent drive. No. 28 has a paved link between its gates. Fence spans, shrubs and tree roots respect the space occupied by paths. The [street audit](../../../../../../../../tools/audit-street.mjs) checks paving slope and clearance against the rendered terrain triangles and samples the actual fence colliders along each connection. These checks do not verify legal boundaries, gate positions or façade accuracy.

## Two visual checks

Run `node tools/review-duklianska.mjs exports/site-zborov/media/survey exports/roofs.html` with the licensed visitor tiles available locally. The sheet projects the actual roof faces over all 30 registered crops, north up at one scale. Check outline, orientation, extensions, shared walls and placement against the surrounding road. The projected principal roofs at 6 and 23 follow the visible extent closely. No. 26 includes the side return. Nos. 4, 27 and 29 have revised positions. Secondary roof edges and projections at the hall, 21 and 36 remain approximate. These observations are qualitative. The compressed tiles cannot replace the full-resolution edge audit.

Use ground-level views for visual plausibility, material scale, contact with terrain and walkability. Without a corresponding dated photograph those views cannot verify the façade.

## Rendering

The village batches the replacement buildings with the other regional templates and uses their new envelopes for collision. Street panels and foliage retain separate detail controls. The panel counters exclude the regional batches, which use ordinary spatial draws. The old building code supplies archived lighting slots, the frozen comparison studies and the audit reference. The [atlas check](../../../../../../../../packages/world/checks/atlas26.mjs) reproduces the scanned reference and checks the replacement geometry separately. Earlier edge scores and [historical review](../../../../../../../../assets/buildings/residential-plot/history/2026/reviews/history.md#duklianska) describe the prior geometry only.

| Mode | What it measures |
| --- | --- |
| WebGL adaptive | Cluster culling and two nested rings with pinned panel boundaries, plus clustered leaf detail |
| WebGL full | The final ring and full blades of visible nearby trees |
| WebGPU standard | Indexed full geometry on the WebGPU backend |
| WebGPU native meshlets | Three.js MeshletDrawingPipeline with DAG refinement, occlusion culling and a pixel error target |

WebGL is the default. Enable WebGPU on a compatible browser to try the native path. A failed adapter or device returns to WebGL. These are Three.js meshlets and the project's own cluster renderer. Neither uses Unreal Engine binaries.

The visitor route is `#2026/duklianska`. Add query parameters before the hash. Use `?sv=28` for a camera, `?pilot` for the first five houses, `?draw=meshlets` for native drawing or `?street=off` to disable the detail layer.

[Measurement and regression reference](../../../../../../../../.agents/skills/world-building/publishing.md#benchmarks)
