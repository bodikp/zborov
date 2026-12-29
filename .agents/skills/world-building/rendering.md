# Rendering standard

[World building](SKILL.md) · [Asset studies](#asset-studies) · [Tooling and formats](#tooling-and-formats) · [Lighting](#lighting-for-a-moving-viewer) · [Browser benchmarks](#manual-browser-benchmarks)

**Build the subject once. Choose how to render it at the point of use.** Someone should be able to model a window in Blender, fit it into a procedural house, place that house on a street, walk past it in Three.js and film the same walk in Cycles. Improve the window once and every use should benefit when rebuilt.

## Core principles

- **Independent assets.** A builder should be able to develop and judge an asset in isolation and in reusable scenes without loading a particular world. The renderer should be testable the same way.
- **One reconstruction.** All outputs derive from the same assets, composition and action. Changing quality, renderer or device can change how a tree is drawn. It must never select a different tree.
- **Shared rendering by default.** Use the same real-time renderer for a visit and its Lab comparison. A town may own a specialized adapter when its target requires one. Keep that code local. Never import another town’s adapter. Give Three.js and Cycles the same scene, material definitions, cameras and lighting intent through shared adapters. Keep application UI, place names and local exceptions out of the rendering code.
- **Separate surface from light.** Model what determines shape, contact and response to light. Derive illumination from the setting. A scene should hold up from another angle, in different light and in motion.
- **Prefer established tools and open standards.** Extend a common adapter when something is lost between tools. Introduce a specialized technique when a visible or measured limitation warrants it. Keep it reusable across places and prove the benefit on another subject.
- **Judge the promised experience.** Choose the output and viewing conditions in the [brief or target](layout.md#goals). A quality preset controls cost. [Realism](SKILL.md#quality-goals) describes the result a viewer actually sees.

Use `packages/renderer/view.js` for display and motion, `lighting.js` for daylight and `street-view.js` with `streetPlanting` from `packages/world/landscape.js` for street visits. Supply survey orientation, grade, entrances and observations from the place. Reuse `assets/ground/settlement.js` for planted yards and banks, `assets/materials/ground-visibility.js` for fixed ground occlusion and `assets/vegetation/avenue.js` for street crowns where applicable. Test changes in existing Lab studies and at fixed world cameras, including an ordinary approach. Check transfer in a second place before claiming a shared improvement.

## Asset studies

**Make the asset the unit of improvement.** Inspect its shape, materials and actions at the intended scale. Judge realism first on unmarked views or motion. Check accuracy separately against the asset’s [selected evidence](assets.md#evidence-and-comparison-views), including fitted photographs where appropriate. A convincing tree can still have the wrong branching habit for its species.

**Give every asset family one or more reusable [study scenes](assembly.md#scenes-and-placements).** A builder should be able to substitute a compatible asset or preset and replay the same views and actions. Make light, weather, camera paths and quality settings selectable independently of the subject. A change from overcast to low sun should work across the whole collection. One scene can serve several families.

| Family | Example setting | What the setting reveals |
| --- | --- | --- |
| Vegetation | An open verge leading into a mixed grove. Walk towards a specimen and past it in sun, shade and wind. | Crown depth, backlit leaves, repetition, root contact and changes in detail. |
| Vehicles | A parking bay and a bend passing from open sky into building shade. Inspect a parked vehicle and drive the route. | Tyre contact, glazing, moving reflections, suspension and wheel motion. |
| Buildings, materials and infrastructure | A short row of plots on a slope with steps, fences, gates and paving. | Scale, tiling, joins, drainage, window depth and shared shadows. |
| Interiors, people and objects | A furnished room opening to a yard. Move through the doorway and sit at a table. | Exposure changes, visibility, clearances, pose and contact with furniture. |

**Change one thing to find the cause.** Hold the scene, seed, camera, light, exposure and time fixed to compare asset revisions. Freeze the assets to compare renderer revisions. Replay under another light or from another direction to check that the improvement holds. For example, if several vehicles lose their reflections at the same turn, inspect the shared lighting before editing each windscreen.

Keep a reproducible baseline and reserve a view or condition for independent checks. Cite useful findings in the [asset review](review.md#asset-review-record). A study needs no separate score or public page. Use a specific world to judge local placement, historical fit, access and performance across the whole visit. Bring recurring problems back into a small study so other places benefit from the fix.

## From editable source to final image

```text
Editable assets and materials + dated placements and environment
                              + optional simulation or replay
                              ↓
       One resolved scene, camera or route, and timeline
          ├── Three.js → fast preview or real-time visit
          ├── Cycles   → reusable lighting for compatible real-time views
          └── Cycles   → reference stills or finished film
```

An isolated asset with studio lighting is the simplest scene. A whole town should use the same path. Produce the outputs the work calls for.

**Keep simulation independent of rendering.** Traffic and pedestrians can run separately or interact at a crossing. A static scene needs neither. Each simulation should be able to supply its state at a given time to any renderer, live or through a recorded replay. Changing frame rate, visibility or quality must leave the action and its outcome unchanged.

| Output | What should hold up |
| --- | --- |
| Fast preview | Editing and tests stay responsive. Dimensions, pivots, contact, material assignments, framing and timing remain trustworthy with cheaper lighting and less detail. |
| Real-time visit or animation | The actual visitor sees convincing light, surfaces and movement throughout the route on the intended devices. Adapt cost within the frame and memory budget. |
| Offline still or film | Spend more time per frame on light transport, fine detail and sampling. Preserve the same composition, lens and action. A film should hold together at playback speed. |

### Where an improvement belongs

| Owner | Responsibility | Window example |
| --- | --- | --- |
| [Asset and material](assets.md#reuse-and-ownership) | Reusable construction, dimensions, attachments, supported movements and physical surface properties. | The frame has depth, the sash turns on its hinge and the pane has tint, roughness and transmission. |
| [Scene or world](assembly.md#scenes-and-placements) | Dated choices, placement, joins, local condition, neighbours, time and weather. | The window faces the street, a curtain hangs behind it and the house opposite stands in the right place. |
| Simulation, when present | Behaviour, interactions and state over time. | A person opens the sash and leaves it ajar. It stays open after the viewer looks away. |
| Shared renderer | Visibility, level of detail, shading, light transport, reflections, shadows, sampling and display. | As the viewer walks past, the reflection of the opposite house shifts across the glass independently of the curtain. The recess darkens where the frame blocks the sky. |

Make visitor lighting and display settings available in the Lab. Fix a reflection error for every pane that exhibits it. Keep a documented broken pane specific to its address and date.

## Tooling and formats

| Purpose | Preferred choice | What must survive |
| --- | --- | --- |
| Authoring | Blender and editable `.blend` sources for modelled detail, procedural builders for families and variation, or a combination of both. | The ability to edit and regenerate the asset, with access to modifiers, rigs, controls and [licensed inputs](layout.md#publication-boundaries). |
| Composition | The shared [asset, scene, world and camera records](layout.md#what-the-manifest-supplies) and their builders. | Stable IDs, child relationships, parameters, seeds, evidence, transforms, material bindings and supported actions. |
| Portable 3D exchange | glTF 2.0, preferably binary GLB. Use Blender’s glTF tools, Three.js loaders and exporters, and the Khronos validator. | Evaluated geometry, normals, UVs, material slots, hierarchy, pivots, skins and clips as applicable. Verify extensions at both ends. |
| Interactive rendering | Three.js with a broadly supported WebGL 2 path. Use WebGPU capabilities where they measurably help. | A usable view and the same subject on supported devices, including when an optional capability is absent. |
| Offline rendering and baking | Blender with Cycles. Use a shared scene adapter for data that needs more than a portable mesh. | The resolved scene, physical materials, environment, camera and action at the requested time. |
| Image and film delivery | Lossless maps and review frames, scene-linear OpenEXR for further grading, colour-managed stills or an encoded sequence with tools such as FFmpeg. | Reproducible framing, colour, frame rate and timing. Keep the original frames when assessing processing or compression. |

**Keep the editable source authoritative.** A GLB can carry a door’s motion while losing its constraints and editable modifiers. Export evaluated motion or surface maps when a procedural feature cannot travel directly. Make generated files reproducible from the source and settings. Avoid a second hand-built version for another renderer or a new scene format for each asset family.

**Resolve the scene before optimizing it.** Both renderers should be able to build from the same decisions, including objects behind the camera that cast shadows or appear in reflections. Export a film from the full composition. A browser may have hidden, simplified or unloaded some of it.

**Preserve space and time.** Use metres, Y up and named local origins and attachment points in the shared scene. Convert axes and units once at each tool boundary. Preserve the [camera projection](discovery.md#camera-calibration), aspect, crop, lens shift and roll. Share a time base for the camera, rigs, wind and actions. At the same instant the door should be open by the same amount. Verify a transferred model in the receiving tool, including a second angle and a moving joint where applicable.

## Materials and colour

Aim for the same physical response under the same light. Define each [finish](assets.md#materials) once at its real scale and orientation. Let shared adapters map its physical properties to Three.js standard or physical materials and Blender’s Principled BSDF. Keep shader code specific to an engine in its adapter. Explain visible approximations, especially for glass, wet surfaces, cloth and leaves.

- Use geometry where silhouette, parallax or contact matters. Derive normal, roughness and height detail from the same underlying construction. Check [generated maps under changing light](photorealism.md#judge-the-render). Keep sun, cast shadows and reflections out of base colour.
- Vary broad areas at several scales. Stochastic tiling suits soil and grass. On roofs, vary tile tone and wear while preserving courses, seams and grain. Let grade, use, shelter and drainage explain wear.
- Treat base colour textures as sRGB and numerical maps such as normals, roughness and metalness as linear data. Translate channel meanings explicitly. For example, glTF reads blue in its metallic-roughness texture as metalness. Repack a source that stores height there.
- Calculate lighting in linear space. Keep exposure, white balance and the display transform explicit. Apply the display transform once. Account for differences such as ACES and AgX before changing a material to match a reference.

## Lighting for a moving viewer

Use a consistent sun, sky and environment for direct light, shadows, reflections and atmosphere. Aim for readable shadowed surfaces, grounded objects and highlights that move with the eye. Let real openings admit light. A dark patch under a step cannot repair a gap beneath it.

**Precompute what stays valid.** Cycles can produce a finished image for one camera or bake illumination that Three.js reuses from many cameras. Keep that light separate from the surface finish. Choose what to bake according to what can change.

| Condition | Preferred approach |
| --- | --- |
| Fixed room and lighting | Bake direct and indirect diffuse light into a separate light map where useful. Keep view-dependent reflections and highlights live. Count each contribution once. |
| Changing daylight or lamps | Keep moving direct light and shadows live. Reuse sky visibility, indirect light samples or separately weighted contributions that remain valid as conditions change. |
| Moving objects and opening doors | Sample light from the surroundings and update contact and shadows. A moving object should leave no shadow behind. Check both sides of a threshold. |

If neighbours influence the light, compute it from the assembled setting. Keep that bake with the placement. Track the geometry, materials, surroundings and lighting each map or probe depends on so changes invalidate only affected results. Fall back to live light and flag missing or stale data in diagnostics. Verify which surfaces receive the light by toggling it at fixed exposure, including a sheltered surface and the edge of the lit area.

## Real-time rendering at scale

Choose techniques by the problem they solve. Preserve a full-detail reference for comparison. The following are options to evaluate against it.

- **Visibility and loading.** Use spatial streaming, instancing, frustum and occlusion culling. Room and portal visibility can defer loading hidden interiors. Have furnishings ready by the first sightline through glass or an open door. Preserve objects needed for reflections, shadows and interaction.
- **Geometry.** Select detail by projected error. Where geometry dominates cost, compare Three.js meshlets with conventional draws on the same input. Derive reduced representations from the same model. Retain silhouette, seams and anchors without switches tied to a particular street.
- **Memory and transfer.** Share meshes and textures across instances. Consider mesh compression and KTX2 textures with Basis Universal transcoded to a supported GPU format. Verify decode cost, texture quality and memory after repeated visits.
- **Vegetation.** Preserve the specimen, branching, crown volume, wind and ground shadow. Keep depth where the viewer sees parallax. If distant views help, generate them from that tree. Check leaf coverage through mip levels, backlighting and the cost of overlapping transparent layers.
- **Light and stability.** Consider stable cascaded sun shadows, filtered environment lighting, local reflection probes and short-range contact shading. Filter fine detail in motion. Check wires, foliage and highlights during a turn for shimmer, ghosting and sudden changes. A stationary view can refine further.

## Manual browser benchmarks

Let the viewer choose a study and a named rendering profile in the Lab, start a run and compare the results side by side on their own device. Use the same real-time renderer as the visitor. A short camera path through a reusable scene should work without loading a town or running a simulation.

A profile controls rendering cost through settings such as pixel count, shadow resolution and geometry detail. Keep it independent of the subject and the action. The same car should take the same turn under every profile.

- **Repeat the workload.** Keep the scene, camera path, lighting and any recorded action fixed. Lock the chosen profile for each run. Separate startup from warmed-up playback. Flag interrupted runs or unexpected fallbacks.
- **Show what ran.** Include the build, browser, rendering backend, viewport, actual render resolution and effective quality settings. Make it clear when two profiles produce the same settings.
- **Report performance.** Show frames per second, median and p95 frame intervals, stalls and available memory estimates alongside the visible motion. Distinguish browser frame intervals from GPU execution time. Label runs that include live simulation work.

Keep [comparisons](publishing.md#benchmarks) reproducible on the intended hardware, including tablet and desktop where promised. Adopt a technique when the visible gain justifies the cost or it preserves the result at lower cost. A study can establish the cost of rendering a grove. A performance claim about a visitor route needs a measurement on that route.

## Film and verification

For a film, render the chosen timeline with a reproducible camera path, frame rate and shutter. Check noise, flicker, motion blur and denoising on a moving interval before committing to a long sequence. Preserve the raw comparison when grading or compositing. Bring any correction to the physical subject back to its source so the next visit benefits too.

**Show that a change transfers.** Compare the same state, camera, light and instant. Check silhouette, contact and motion before attributing a difference to shading. Inspect an additional use or condition. A Cycles reference can isolate a rendering limitation. Use real evidence to judge the reconstruction.

Keep findings in the existing [asset or world review](review.md#what-gets-a-score). Identify the revision, actual renderer, settings, fallbacks, unsupported features and first visible failure. Reserve [asset needs](assembly.md#asset-needs) for gaps in models or materials. A photorealistic walk has to earn R3 in the moving visitor view.
