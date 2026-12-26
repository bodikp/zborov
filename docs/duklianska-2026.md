# Duklianska 2026 · G9–G13 and G36

[Whole street](https://zborov-lab.bodikp.chatgpt.site/production.html#duklianska) · [Nos. 26–30](https://zborov-lab.bodikp.chatgpt.site/production.html?pilot#duklianska) · [SV-028](https://zborov-lab.bodikp.chatgpt.site/production.html?sv=28#duklianska) · [Production and Cycles](https://zborov-lab.bodikp.chatgpt.site/validation.html?production#duklianska)

Select **Original**, **G13** or **G36** for a fixed-camera comparison. In the Lab, the G36 study opens at the gates of No. 28. Select a panorama, move the sidewalk slider or take over with Walk and Fly. The two direction buttons look across the road from the same line. Changing the extent resets the camera to a registered view. On narrow screens open **Settings**.

## Scope and evidence

The Lab runs this study in the visitor engine’s 2026 scene. G36 remains an optional comparison. See the [independent review and subsequent edits](templates/residential/review.md#g36--duklianska). The source remains the village survey and [30 individually modelled buildings](../packages/world/duklianska.js), including Dom smútku. The pedestrian route follows the raised pavement from station 7 to 678 m. The road guide continues across the approaches for 851 m. The pilot uses 183–303 m. Other mapped buildings retain their existing geometry. The 34 May 2026 camera controls come from the [street register](../research/streets/README.md). SV-024 dates from 2012. Registered camera heights are 2.55 m above terrain, while walking uses 1.62 m above support.

The authored façades, roof details, species and planting are reconstructions. Positions come from the filtered village tree register. See [the asset brief](../assets/needed.md) for gaps, particularly Nos. 14, 17, 21 and 22. The G8 study remains independently reproducible. Its Cycles view of No. 28 shares the review camera with the production comparison. G8 and the production world use different terrain, neighbouring buildings, lighting and planting.

## Rendering

* **G9** moves the builds to Three.js r188. The painter tags quads before batching. Filtered sector indices replace the marked faces just once, leaving original parent buffers available for flight, collision and light charts. The materials, planting and lighting controls isolate individual changes in the upgraded mode.
* **G10** uses metric surface maps from the G8 recipes. A packed linear texture supplies asphalt, grass and grit. The terrain shader blends three offset samples over a triangular grid with explicit gradients and variance correction. Large-scale wear varies independently. Aligned finishes retain their course direction and use separate panel and weathering variation.
* **G11** shares the Lab's growth, bark, blade and clustered leaf code. Nearby trees are evaluated by distance to the root and projected leaf size. The foliage budget starts at twice the architecture error. Distant trees use crossed projections derived from the same specimen. The distance transition has hysteresis and can still be visible. The shoulder has curved blades. Public builds use the repository sky along this street when archive textures are absent.
* **G12** offers four paths below. Compare the two WebGPU modes against each other. The GPU study uses a simplified landscape, tree projections and conventional draws for context. Its meshlet counters cover architecture, including fences and paving. Geometry submitted to native meshlets has stable indices, explicit normals and TSL colour attributes. The statistics are asynchronous and include padding to 64 triangles.
* **G13** extends the close, snapped sun shadow pass to the active street on hardware profiles that support cascades. The full route is available on both builds. Software rendering disables the shadow cascade and other expensive image effects.

| Mode | What it measures |
| --- | --- |
| WebGL adaptive | Cluster culling and two nested rings with pinned panel boundaries, plus clustered leaf detail |
| WebGL full | The final ring and full blades of visible nearby trees |
| WebGPU standard | Indexed full geometry on the WebGPU backend |
| WebGPU native meshlets | Three.js MeshletDrawingPipeline with DAG refinement, occlusion culling and a pixel error target |

WebGL is the default. Enable WebGPU on a compatible browser to try the native path. A failed adapter or device returns to WebGL. These are Three.js meshlets and the project's own cluster renderer. Neither uses Unreal Engine binaries.

The visitor route is `#2026/duklianska`. Add query parameters before the hash. Use `?sv=28` for a camera, `?pilot` for the first five houses, `?draw=meshlets` for native drawing or `?street=off` for the original scene.

### Gates and steps

Open the [visitor view of No. 28](https://zborov.bodikp.chatgpt.site/?view=entry#2026/duklianska) or [the same view in the Lab](https://zborov-lab.bodikp.chatgpt.site/production?view=entry#duklianska). The elevated camera is for inspecting the paving. The street upgrade is active by default when walking or flying near Duklianska in 2026.

The paths use the positions of five gate openings at Nos. 27–29 and ten more on upper Duklianska. The edge of the road or raised sidewalk, both gate posts and the exposed stair treads define the connections. The intermediate paths and the link between both entrances at No. 28 are inferred. The earlier receiver strips remain in the original comparison and baked lighting layout. The upgraded draw list excludes them from both WebGL and WebGPU.

## G36 · Residential details on the whole street

[Lower houses](https://zborov-lab.bodikp.chatgpt.site/production.html?station=180#duklianska) · [No. 28](https://zborov-lab.bodikp.chatgpt.site/production.html?view=entry#duklianska) · [No. 23](https://zborov-lab.bodikp.chatgpt.site/production.html?station=449#duklianska) · [Joined pair](https://zborov-lab.bodikp.chatgpt.site/production.html?station=517&side=right#duklianska) · [Upper end](https://zborov-lab.bodikp.chatgpt.site/production.html?station=654&side=right#duklianska)

The Lab runs the village engine with the same terrain, lighting controls, movement, buildings and road. Use the camera menu for named stops. The sidewalk runs for 671 m. The 29 residential buildings use shared components. Dom smútku retains its hall and glazing. The 30 buildings form the individually authored Duklianska register. A nearby barn, house on a cross street or building in the background stays in the underlying village. The visitor defaults and automatic template selector stay at their existing versions.

### Fitting rules

1. Tag each component in the original painter, including its oriented frame and ID. Preserve the survey geometry, index order, collision bodies, baked receivers and appearance in other periods. Freeze the explicit opening widths, colours and window divisions. Selecting an edition changes the visible index list and fitted batches together.
2. Group by building ID and test clear span, outward direction, plinth and coplanarity within 12 mm. Cut 193 openings on 87 wall faces with the [shared residential façade](../assets/architecture/components.js). A further 26 openings stay on their own planes with shallow reveals. These include dormers, setbacks and low doors. The full inventory comprises 205 windows and 14 doors. Walls behind curtain linings are closed. There are no additional room loads.
3. Reuse metric finishes for plaster, plinths, tiles, zinc, joinery, metalwork, paving and grass blocks. The survey supplies pigment. Tile choice, wear, curtains, gate fittings and planting are interpretations. Use the existing broad weathering field over the fine wall grain. Project courses from a shared origin. Keep the G13 road field and aligned paving, including both connections to the steps of No. 28.
4. Fit gate hardware at the 15 existing openings. Mark inferred closed wire bays at driveway crossings separately. Preserve the existing walks, collision and gate status. Close the ends of unsupported fence spans and seat the guard and returns on the recorded balcony slab. Reuse the [garden builder](../assets/vegetation/garden.js) for 112 individual plants along the existing hedges, beds and screens. Leave the taller trees outside the shrub envelope alone. Both editions share one tree register and the same crown selection per extent.
5. Stream the remaining panels and leaf clusters with the existing WebGL controller. Group added components by finish in 64 m sections for frustum culling. Share decoded maps across editions. These added components use ordinary indexed geometry. Selecting either WebGPU mode explicitly returns to the G13 study. Its simplified world makes it unsuitable for the G36 village comparison.

No new photographic observation enters the inventory. [Review and limits](templates/residential/review.md#g36--duklianska) apply to this experiment. The G35 property studies and their Cycles cameras remain separate.

### Measuring the street

**Compare G13 & G36** measures 12 identical stations looking left and right in each edition, reversing the order on the return. It excludes setup, reports browser frame intervals, and restores the camera on completion or cancellation. Turn on **Live stats** to see the current device profile. Use **Benchmark walk** for continuous motion, including the startup pass. These tests address different questions. A jump of 61 m exercises loading quite differently from taking a step.

After a Lab build, `npm run render:street` captures the village engine offline using Chromium and SwiftShader. Add `-- --shadows` for the second visual check with sun shadows, finish detail and reflections. Add `-- --measure` for 24 matched views per edition at 640 × 400 with default software effects. It forces each WebGL draw to complete by reading one pixel. JPEG encoding is outside the measurement. Chromium and Playwright are optional render worker dependencies. The output lives under `exports/street-live` and `exports/street-sun`.

## Checks and deployment

Run `npm run build`, then `npm run check:street`, `npm run check:world` and `npm test`. Terrain and street views come from the public Lab build. Follow [visit checks](worlds.md#run-the-checks) for changes shared with the visitor engine. The street check exercises both extents, both walking directions, year changes and Three.js meshlet construction on the CPU. It does not validate GPU throughput. To reuse a release's complete G7 images, set `ZBOROV_G7_CACHE` to its absolute world directory. The packer checks the register, pair identities and image dimensions. Regenerate changed source material or cameras before publishing.

**Benchmark walk** samples identical positions on the way out and back, with a first pass and three warm passes. The report includes buffer size, p95 frame interval, worst interval and stalls over 50 ms. Panel memory estimates cover the parent and dynamic buffers, a 6 MiB child-page budget including pending work, and decoded finish maps. They exclude the rest of the village, browser overhead and GPU driver allocations. Compare only matching modes, buffer sizes and hardware. A 33.3 ms p95 on each warm pass at 1280 × 720 on the target iPad remains a device test.
