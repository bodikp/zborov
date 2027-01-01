# Assets and landmarks

[World building](SKILL.md) · [Asset identity and controls](layout.md#asset-identity) · [Vehicles](#vehicles) · [Landmarks](landmark.md) · [Rendering](rendering.md) · [Judging the result](review.md)

An asset should work in the hands of a second builder. A garage should fit a plot at the resolved dimensions, a finish should hold across a return, and a person carrying a load should keep their grip throughout the action. Define success at the scale in the [brief](layout.md#asset-brief).

## Reuse and ownership

Search the catalogue, current consumers and local studies before adding a model. Try a preset, a parameter or an improvement to the shared component. Keep one identity for a selectable model across supported parameters and rendering methods. Give a barn, stable and garage different IDs even if they share a builder. Give a distinct physical state its own evidence and review when the earlier claim no longer applies.

Keep the editable source. Express scale in metres with a known origin, Y up, named attachment axes and anchors. Generate geometry, collision, interaction, exports and material assignments from the same resolved values. Preserve local IDs, seeded variation and sparse overrides. Report impossible combinations and migrate renamed parts explicitly. Changing a hinge should leave the rest of a property stable.

Reuse child assets by ID. Keep integral details within the parent. A castle can use reviewed gate and masonry assets while its wards, circulation and overall appearance remain one design and one judgment. Give repeated construction methods a shared implementation. Keep local repairs and measurements with their dated use.

## Evidence and comparison views

Each asset or distinct state owns a [selection](discovery.md#selection-for-an-asset-or-world) in `evidence.json`. Choose the applicable photos, video, plans, measurements, text and other sources. Group views of the same physical subject and state. Identify which features transfer from another specimen, variant or era and which differ. Explain what each constrains and what remains inferred. Cite the source and locator behind important choices, conflicting interpretations and the observation that could change the decision. Explain missing angles or lack of imagery.

**Photo matching applies to every family.** Where the same subject, configuration and enough stable features are visible, fit a useful subset that could reveal an error. A car's wheel hubs can constrain a camera while its pillars test the result. A façade can be checked against its openings. For a tree grown from a seed, a different specimen can inform habit without providing a pixel target. Explain important omitted matches. There is no quota.

- Assign relevant sources even if they cannot be aligned. A shared shape, finish or regional analogy can still be useful.
- For direct photo comparisons, link each `compare` source ID to its camera in `cameras.json`. Apply the [calibration and held-out checks](discovery.md#camera-calibration) to the actual state. Preserve partial masks, exact crop and any video frame time. Keep useful independent views out of fitting and tuning.
- **Manually compare the real source and actual render.** Inspect an unmarked view for realism, then compare framing, shape, count, depth, contact and surface response side by side. Check the whole silhouette and major openings in a clean full frame before judging crops. A close fit at camera controls can still leave the overall shape wrong. Try a different angle or light to isolate the cause. Check changes at the same pose and settings. Preserve a baseline and describe unresolved discrepancies.
- Use the relevant subset for iteration. Supply every required source and matched output for [independent review](review.md#independent-review). The reviewer scores the asset as a unit and records separate findings per camera and renderer.

## Materials

A shared finish describes how a surface is made and responds to light. A particular stain, repair, faded paint or patch of missing plaster belongs to the dated surface carrying it. Inspect the Materials Lab, the actual component binding, UVs, light and contact first. For image-generated finishes, see [generating and testing aligned material maps](photorealism.md).

| If you see | Check |
| --- | --- |
| Flat openings, painted edges, missing cast shadows | Reveal depth, returns, sill, drip, joint and bevel geometry. Use geometry for silhouette, parallax and occlusion. |
| Wrong material under changing light | Physical scale, pigment, normals, relief, roughness, metalness, transmission, reflections and missing or stale bakes. |
| Visible tiling, uniform distress or sparkle | Real dimensions, grain direction, seam spacing, seed, filtering, repetition and transitions across distance. |
| Abrupt weathering across panels | One coat origin over a wall and its returns. Derive runoff from real ledges, pipes and sills, splash from grade and shelter from geometry. |

Reuse a finish when the process matches. Parameterize meaningful differences independently. Add a shared material when the construction or physical response differs. Record source IDs, bilingual names, dimensions, bounded controls, seed, intended bindings and fallback. Check texture rights before use. Keep colour in sRGB, data maps linear and baked illumination separate. Keep shadows and site damage out of shared tiles.

- For catalogue tiles in `assets/materials/catalog.js` use millimetres at 1,200 mm per tile. Specialist recipes keep their own repeats. The tile generator and map adapter keep height in the packed blue channel and metalness separate.
- Bind by component in `assets/materials/architecture.js`, `assets/materials/mineral.js`, `assets/materials/residential.js` or `assets/materials/civic.js`. Preserve actual roof direction, joints and contact. Give a documented mark a position, extent, date, confidence and source.
- Test a joint, return and broad plane in diffuse and raking light, then at the intended distance in motion. Check a second consumer, an explicit override and an unaffected state before changing defaults. Rebuild affected bakes and offline views. Reuse maps and dispose resources with their scene.

## Building templates and plots

A family should produce credible related buildings across its stated geography and period. Keep repeatable construction in `assets/architecture/house.js`, components and materials. Keep measured shells, plot access, renovation dates and local evidence with the placement. For example, a district sample may support local gable forms while leaving the eaves at a particular address unknown.

### Evidence for a family

Distinguish photographs, visits, properties, villages and photographers. Sample contrasting plans, street types, renovations and slopes. Group the same development or visit together. Reserve independent streets or villages where possible. The Bardejov sample excludes Google Street View imagery and derivatives.

Use census aggregates to test sampling bias. A census of survivors cannot establish historical stock, an individual building or unreported combinations of traits. A rendered façade can conceal the underlying structure. Keep observed form, construction detail and setting distinct. A repeated plan or roof connection may justify a family. Paint usually calls for a parameter.

### Fitting a property

Resolve each property independently. Preserve survey outlines, ridge direction, entrance geometry, circulation and known exceptions. Apply supported local overrides by part and date. For gaps select compatible combinations conditional on footprint, height, use, setback and period. Preserve the seed, distribution revision and inferred choices. Keep a poor fit on its previous representation and explain the mismatch. Check complete plots including garden, fences, outbuildings, approach and drainage.

### Review and adoption

Try defaults, boundary sizes, contrasting variants, a repeated street and another consumer. Inspect openings, thickness, joins, contact, ageing and variation while moving. Freeze the choices before testing reserved groups. Record failures by place and photographer. Previously used cases become development evidence. Avoid prevalence claims from a convenience sample.

Use [Template Judge v1](review.md#template-judge-v1). Record where selection is enabled or held. Wider adoption needs local applicability, transfer evidence, visual review in the intended outputs, survey compatibility and street performance. A useful Lab study may remain outside automatic selection.

## Landmarks

Use the [landmark goals and proposed techniques](landmark.md) to define what the model must demonstrate. Start from its history and defining relationships. Look for departures from repetition, traces of alteration and elements that no longer survive. Shared craft can support very different buildings.

### Scope and decisions

Read the [landmark target](landmark.md#give-every-requirement-a-visible-test), brief, inventory, assignments, camera records and prior decisions for each affected state. Specify exterior, interior, access, fixed fittings, surroundings, light and stop conditions. Separate included features, context, exclusions and concealed areas. Dates refer to the physical state. A restoration, lost wing or changed plan may need a sibling reconstruction. Preserve compatible states and keep earlier decisions tied to their revisions.

For example, at St Margaret the tower crosses, wall crucifix and St Anne's exterior matter. The roadside crucifix and fence are context. A photographer's flash and temporary decorations fall outside the daylight goal. A view that establishes the tower may still disprove the chapel overlap. State exactly which object and surface each view can test.

### Exterior and interior

- Compare the surveyed footprint, roof breaks, silhouette and negative spaces. Check opening counts, exceptions, cornice levels and plinth heights. Use separated stations and check a feature away from camera controls. Separate projecting planes before rectifying a façade.
- Inspect the return and look back through the entrance. One real opening should connect both faces of the same wall. Reconcile thickness, reveals, sill, glass, door swing, steps and floor. Check adjacent roofs, stairs, backs of arches and buttresses from the less familiar side.
- For an interior, use [independent reverse views](discovery.md#interior-checks). Test pier spacing, arch springing, vaults, gallery height, sightlines, furnishings and the exterior through the openings. Do not infer a vault depth from airborne roof height.
- Trace distinctive profiles and how ribs intersect, supports bear weight and openings admit light. Check ornament and relief from the side as well as the front. Repeat only what evidence shows repeating. Use shared finishes at physical scale. Let the same aperture and glazing explain transmission, coloured light and shadows.

### Render matched views

Keep framing, aspect, crop, resolution, exposure, door state, visible context and lens fixed between changes unless testing one of them. Revisit the fit after changing a survey anchor. Hold the camera still while diagnosing geometry. Compare both the complete setting and the isolated model. Name any missing bake or unsupported view. Keep WebGL and Cycles results separate.

When a surface looks painted, compare neutral geometry, unlit colour, normals, direct and indirect light, reflection and transmission. Test an alternate sun angle or diffuse sky. Inspect the junction with the ground, a bright opening and lit and shaded returns. Judge the final result in ordinary light. Avoid hiding defects with copied image pixels, obstructions or postprocessing.

| Study | Reproduce a comparison from the repository root |
| --- | --- |
| Zborov | `npm run build:photo-lab`, then `npm run render:landmark -- LM-153 M02` for selected parish views. Check whether the live view uses WebGL or a fallback. The original four daylight studies bake open portals. Rebuild stale maps with `npm run bake:landmarks`. |
| Košice | `npm run render:square -- --registered KE-WM-192132 KE-WM-25282218` for comparisons. `npm run render:square -- south nave` uses design views. |
| Prešov | `npm run render:presov -- PO-B attic` to contrast a fitted and an estimated view. Check the local register. |

Iterate on the most consequential visible differences. Verify gains from a second viewpoint, check for regressions and change approach when results stall. Use [Landmark judge v2](review.md#landmark-judge-v2) for a focused critique or independent final assessment.

### Existing landmark tables

Some landmark records use a curated inventory and period tables read by `tools/landmark-evidence.mjs`. Preserve site keys, headings, columns and links. New landmarks can use the common asset records and the landmark target without adopting these tables.

- Give every curated ID an observation and a disposition for every affected state. This obligation applies to the curated set, not the entire source archive. Group IDs only when limits agree. Distinguish absent camera records from unplaced entries.
- Preserve **Compare**, **Partial**, **Support**, **Context**, **Exclude** and **Pending**. For Partial explicitly say “Ignore …” or “Exclude …” in Limits and mask the excluded regions. Cite only Compare, Partial or Support in Decisions. Distinguish visible, inferred and artistic choices. Include confidence and contradictory evidence.
- For video keep one parent and a row per useful shot. Include a positive time range in Feature or Limits, visibility and the frame chosen for a fit. Use `npm run check:evidence` to inspect. Use `-- --write` only when intentionally refreshing generated links, dates and camera labels. Inspect the diff.

## Vehicles

Start with the intended view and action. A vehicle parked across a square, a close inspection of its lamps and an open door seen from the pavement expose different problems. The [V5 retrospective](../../../docs/retrospectives/vehicle-geometry-v5.md) explains the examples below. The [Blender experiment](../../../tools/vehicle-v5/README.md) provides optional tools. Its pixel targets belong to that experiment.

**Identify the exact vehicle.** Record generation, body style, facelift, trim, market, wheel design, load and steering state where visible. Prefer a walkaround of one vehicle. Look for changes in fuel door, lamps, glass, mirrors, rims and plate mounts. A second car can constrain shared bodywork. List which pieces differ before combining observations. Keep a reflected image’s original side and crop transform so asymmetric features stay on the correct side.

**Test the cameras before reshaping the car.** Use known dimensions, wheel centres, ground contacts and glass corners distributed across the visible depth. Reserve other features to test the solve. A lamp corner traced onto a surface from a photo measures construction accuracy in that photo. Test its depth from another direction. If several parts miss together, recheck focal length, crop, roll, landmark identity and variant. For repeated physical points, [pair_bounds.py](../../../tools/vehicle-v5/pair_bounds.py) can expose incompatible fixed cameras and clicks. Silhouette tangencies move with the camera. Keep the original measurements beside any revised solve. Once a check image changes a modelling decision, reserve a fresh view for independent review.

**Review the body before detailing it.** Compare the whole car in neutral clay from matched and unfamiliar views, including low corners and above the roof. Sweep reflection bands across the bonnet, pillars, shoulder and quarters to find dents or abrupt curvature. Inspect cross sections through glass, wheel arches, bumpers and lamp seats. Count repeated features such as spokes and measure their gaps. A correct outer box can hide an entirely wrong interior. Check visible boundaries with occlusion and inspect the hidden returns in 3D. Use generated clay, depth or normals as hypotheses and verify against original photos.

**Keep the vehicle usable.** Cut moving leaves and fixed surrounds from the same editable skin where practical. Preserve the cut lines, gaps, jambs, hinge axes, glass and attached trim through export. Centre tyres and hubs on the rolling axle. Check steering pivots separately, including their offsets. Inspect the actual scene export at rest, during individual and combined opening sweeps, and under steering, reversing and braking. Check tread clearance, ground contact, load, seating, access and any cargo or cabin geometry visible through openings. Distinguish shared seams and mounting contacts from penetration. A sampled sweep can miss collisions between poses.

**Decide whether to keep an edit.** Compare the same cameras before and after. Pair the largest remaining error with a crop and inspect the whole vehicle again. If a local score improves while the main defect persists, test a different camera, evidence set or construction method in isolation. Record rejected changes and regressions. Use the standard Lab comparisons where cameras exist and reuse the scene rig. Keep experimental exports separate from accepted assets.

## Other asset families

### Components, objects and infrastructure

Resolve width, endpoints, openings, base, support or grip from the same dimensions used for contact and interaction. Check a gate at both hinges and a span at both banks, including approaches, deck, piers and clearance. Preserve semantic anchors across detail levels.

For household assets retain catalogue IDs, editable presets, plan and walk views, save/load and GLB dimensions. Linens follow the chosen bed or table. Verify clearances, support, attachment, floor contact and fit at actual transformed bounds.

### Vegetation

Give each tree species one asset and review. Keep stable preset IDs such as `oak-medium-b` for oak, the Lab and export. Give each planting its own instance ID. Keep habitat, specimen, season, local exclusions and rendering choices independently editable. An aerial crown supports approximate size and position while species and abundance may remain unknown.

Assign evidence for habit, age, leaf arrangement, branching, bark and season. Expose supported ranges for size, seed, form, density, cut or moisture. Keep root, scaffold, crown envelope, wind phase and identity across distance. Respect terrain, paths, crops, walls, gates and drainage. Inspect silhouette, repetition, branch continuity, leaf direction, translucency and shadow while approaching, retreating and moving sideways, with and without wind. Verify variation and another site before generalizing. Record the first discontinuity in the actual view.

### People, animals and activities

Separate role, body or species, clothes or coat, rig, activity and props from the dated placement. Credit licensed inputs. Assign evidence for appearance and behaviour separately, including shot, angle, rate, cuts and interval. Reserve another take or angle. Adjacent frames share a take. A fictional performance cannot identify a local resident.

Specify the clip, spectator position, environment, attachment frames, transitions, loop and load-bearing contacts. Keep stance, seat, hands, beak, tool and load on shared anchors. Test all affected actions after a rig change and strained poses after a clothing change. Keep actors optional for navigation unless the action is the goal.

A still is a camera and a time. Compare like states and watch normal-speed playback before scrubbing. Use [Life judge v1](review.md#life-judge-v1) for still realism, motion realism, appearance and behaviour. Record the first revealing timestamp, gaps and adoption limits.

## Ready for inspection

Check the [generated Lab page](layout.md#automatic-asset-pages), actual controls, evidence, relevant comparisons and presets. Inspect the asset on its own and in a [shared study scene](rendering.md#asset-studies) that uses it. This can establish asset quality independently of any visitor world. Verify another use before claiming transfer. Keep coverage, changes, costs and limits with the asset. Consult [publishing](publishing.md) for build and render checks.
