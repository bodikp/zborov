# Assembly

[World building](SKILL.md) · [World target](layout.md#world-target) · [Assets](assets.md) · [Rendering](rendering.md) · [Review a visit](review.md#visit-judge-v2)

Make the place recognisable in motion. Look down a lane, cross a threshold, turn a corner and return by another route. Consider what comes into view, how buildings meet their neighbours and where daily life takes place.

## Build towards the target

Read the current `target.md` for the place and era, relevant local findings and any prior review. Hold scope and quality goals fixed while building. Identify shortfalls and propose changes separately. Reuse compatible assets, placements and camera fits in existing studies. Check scale, terrain, access and connections beyond the study edges before adopting them.

### Property treatment

| Level | What to deliver |
| --- | --- |
| **L1 · Template property** | Use shared parameterized templates and JSON placements for the remaining properties inside the boundary. Individually researched parameters still count as L1. A property can combine a house, outbuildings, fences and planting. |
| **L2 · Custom property** | Model the named property individually using shared components and materials. Preserve the distinctive geometry and relationships identified by the target. |
| **L3 · Landmark** | Use a [dedicated local asset](assets.md#landmarks) with the appropriate state, brief, evidence and review. Check the landmark in its surroundings. |

The most specific exception wins. A landmark on a custom street retains its own brief. Preserve the property ID as treatment changes. Judge [accuracy, realism and coverage](SKILL.md#quality-goals) independently. Record actual treatment in the implementation and findings. An L1 substitute leaves an L2 or L3 goal open.

Before building each asset category, search the shared library and existing scenes. Reuse the highest-fidelity compatible asset or template regardless of property level or distance from the walk. Try its parameters first. Improve shared assets or create a missing template when it unlocks coverage. Check other consumers before changing defaults. Build targeted landmarks through the same asset system. If no compatible asset exists, document the [gap](#asset-needs) and any temporary substitute.

L1–L3 describe reconstruction specificity. Assembly sets asset identity, parameters, placement and relationships. The [shared renderer](rendering.md) handles level of detail, instancing, batching, culling and impostors. If a scene is too costly, improve the shared renderer. Do not replace assets with simplified geometry in world code for performance. Even distant trees keep their species and specimen IDs.

## Asset needs

Keep one `asset-needs.md` beside `target.md` for each place and era. **Evaluate every need against the current `target.md`.** Record a gap only when a missing or inadequate asset prevents the world from meeting a goal for geographic coverage, property treatment (L1/L2/L3), accuracy or realism. Whenever the target changes, reassess every entry and set aside needs that fall outside the new scope.

The assembly agent **must keep the list up to date throughout assembly**, even on a partial pass. Record gaps as you find them. Update existing entries as you gather evidence, encounter more examples or change substitutes. Mark a need resolved only after verifying the fix in the assembled world. Leave the list current at every handoff.

Group recurring needs by the improvement they share. Give each a descriptive heading and cover four points in plain Markdown.

- Which goal in `target.md` is affected and how the available assets fall short. Give representative locations or placement IDs.
- The current asset or substitute, with a link to it or its review. Say if none exists.
- Linked evidence by source ID, including useful views, pages or frames. Explain what is local, regional or inferred.
- What to check in the assembled world to call the need resolved.

For example, a target might call for local variation in gardens at walking height. If every hedge looks identically clipped, group the affected boundaries and link representative photographs of distinct growth and trimming.

Keep unknown facts and placement errors in `review.md`. If no needs are known, state the extent checked.

## Scenes and placements

A [scene](layout.md#what-the-manifest-supplies) is a Lab experiment. Groups of placements needed to build a visit live inside the dated world as parts. The visitor must resolve its own paths, stops and instances even when no Lab records exist. A world needs no separate Lab study, gallery or study page. A scene has no formal review, quality target or score. Keep setup issues with the composition. Cite the scene and view in relevant asset or world findings.

Design [asset studies](rendering.md#asset-studies) around reusable situations such as a vehicle passing into shade. Keep the setting independent of a particular town. Use the same assets, actions and renderer as a visit so improvements carry through to the world.

Use one local metric frame with origin, axes, scale and height datum. Keep stable instance IDs, transforms, presets, sparse overrides, seeds, environment and repeatable views. For a real place cite the plan, source feature and address choices. Label estimated surroundings. Keep fictional fixtures and diagnostic layers outside surveyed placement and collision records. A regional example does not establish a particular address.

A repeated population should resolve to its actual model IDs and placement parents through the deterministic recipe. Check declarations against the rendered choices. Keep surveyed geometry, asset choices and exceptions in town data. Share recurring assembly logic such as fitting a house to sloping ground or joining a gate to a path. Extend existing builders before adding town-specific code. Use the same resolved composition and camera projection for live and offline views.

Prefer `assets/scenes/town.js` for layers, ordered placements and switching settlements by era. Rural plots use `assets/architecture/property.js` for template selection and grading, `sites.js` for footprint fitting and clearance, and `footprint.js` for measured polygons and joined roofs. Urban rows use `frontageRow` in `assets/scenes/urban.js`. Keep local surveys and exceptional designs behind these shared entry points. A target is a minimum. Preserve a well-supported custom frontage on an L1 street and record its actual scope as L2 where appropriate.

Use `streetNetwork` in `assets/ground/streets.js` for surveyed roads and paths. The visible surface, walking support, verge, kerbs and property access should agree on one alignment and width. Preserve surveyed finishes, crossings, bridge approaches and other local fits as overrides. Keep inferred sidewalks separate from mapped paths. Check the side of the road and grass setback against local evidence before accepting a new stretch. Check junctions, kerb drops, driveways and steep sections from walking height.

For village entrances use `residentialFronts` from `assets/scenes/town.js`. Supply local roads, wall segments or rectangular lots and the rendered terrain height. A surveyed polygon can report its built doors through `opening`. For fence lines, pass the entrance from `buildProperties` and the road fit from `streetEdges` in `assets/architecture/site-plan.js` to `streetPlot`, then use `connectPlots`. Both use `assemble` to join actual treads to openings, reserve paths before planting and keep paving on grade. Keep measured gates fixed. Leave an obstructed connection open for review. Private paths do not grant public access.

A town may supply its own assembly or rendering for a documented local need. Keep that implementation private to its town. A bench needed on two squares belongs in shared construction. Each square supplies its own positions. The same boundary applies to terrain, vegetation, lighting and camera code. Check that either town still builds without the other town’s files.

For a refactor, compare the same placements and views before and after. `node tools/compare-assembly.mjs exports/before zborov` writes geometry hashes and fixed software views. Repeat with a different output folder. These views check composition and silhouettes.

Add `--frontages` for a village exposing residential access. The generated `frontages.tsv` lists unresolved connections first, followed by gates without a fitted road edge and routes with more bends. Use its `--pose` value with a free WebGL view to inspect a proposed fix and check other villages at the same build. A connected route establishes geometry only. Check the width, surface, position and surrounding street against dated evidence where available.

For planting, materials and light, use the built Lab’s WebGL world viewer. After `npm run build`, run `node tools/compare-assembly.mjs exports/after dlha-luka Mineralna-01 --webgl --full --width=600`. Use a registered camera ID or a full placement key. The output includes a PNG and the actual pose and frame size. Use `--dist=path` to select a different Lab build. The command needs Node Playwright and Chromium (`CHROMIUM` overrides `/usr/bin/chromium`). Offline Chromium uses software WebGL. Omit `--full` to check the normal software fallback. Keep the same mode, width and pose on both sides.

A free inspection view takes a distinct label and `--pose='[eyeX,eyeY,eyeZ,targetX,targetY,targetZ,verticalFov]'` in renderer metres and degrees, with optional `--height`. Record the pose with the finding. Use `place@era` for another edition. A free view never counts as a matched photograph.

### Ground and property joins

- Respect [survey controls](discovery.md#ground-surveys), height datum and dated evidence. Fit the property to its measured footprint, roof, setback and neighbouring boundaries. Resolve regional, period, locality, block and instance choices per field. Direct observations outrank estimates. Infer only unresolved fields with stable seeds. Distinguish unknowns, conflicts, confirmed absence and missing models.
- Compare streets and roofs with registered orthophotos, terrain and surface profiles, including masks for canopy and shadows. Compare local distributions with representative statistics where possible. A census can constrain a pattern while leaving any individual house uncertain.
- Keep gate, drive, dropped kerb, walking surface, fence break, planting exclusions and drainage on shared stations. Use a common entry frame for sill, clear width, threshold, landing, sightline and collision. Connect doors and furniture through real anchors without stretching the model. Maintain heading and support across transitions. Keep water, decks, underpasses, stairs and terrain on appropriate support surfaces.
- For villages inspect gradients, riverbanks, crossings, plot depth, outbuildings, orchards and fields. For towns follow frontage widths and party walls around corners, roof steps, paving, entrances, passages and views of landmarks. Inspect opposing approaches and an ordinary street as well as the postcard view.
- Test shared changes at one representative junction or property before propagating them. At larger scale load detail by area and projected size. Preserve identity, silhouette, occlusion, collision and return paths through loading and level changes. The route should still work with optional life and planting removed.

## Visitor worlds

A [world](layout.md#locations-and-deliverables) adds terrain, dated selections, movement, actions and a review of the promised visit. Define local parts and transforms, defaults, local frame, entry, stops, limits and route in `world.json`. Keep changes between eras traceable, including removals. A study set in 1950 does not establish a 1955 placement. For an expansion, test across the old boundary both ways and from a view that spans it.

Assign `evidence.json` for this visit. Use dated maps for alignment, oblique views for how buildings overlap, accounts for activity and ground evidence for access. Explain what each source can test. Link the implementation, evidence and current decision from the local records and `places/sk/visits.md`.

### Landmark cameras in the world

Transfer **every compatible landmark match** through the actual placement. Keep one canonical fit. Identify each view by asset, placement and camera ID. Preserve source, date limits, crop, mask, lens, shift, roll, aspect and reserved checks. Map the eye, orientation and controls into the visitor frame. Apply the survey transform once. Verify the projection against fixed features.

Keep additional fitted street or panorama views with the world. Flag missing transforms, incompatible states and obstructions. Diagnose the discrepancy before touching the fit. For a visit review choose informative comparisons with terrain, neighbours and normal visibility enabled. For example, a parish fit can test whether the world preserves the approach and chapel overlap. The asset review already covers the church itself.

For evidence about **relationships**, assign photos to the dated world itself. Include ordinary L1 or L2 approaches as well as landmark surroundings where evidence allows. Seek missing views while assembling. Use `frame: "world"` and `world: "sk.dlha-luka@2026"` in the same [camera format](discovery.md#camera-calibration), with measured points in the final world axes. Reference each fitted camera by ID from a `compare` entry in the world's `evidence.json`. `node tools/photo-match.mjs sk.dlha-luka@2026 Kostolna-01` measures the fit. `node tools/compare-assembly.mjs exports/inspection dlha-luka Kostolna-01` renders the geometry. Use **Places → World photos** for fixed-camera comparisons. Verify navigation in the actual visit. Keep approximate positions separate. A transferred fit measures the original controls and cannot certify neighbouring plots, terrain or visibility.

### Visitor integration

The record reader in `tools/reconstruction.mjs` resolves dated world parts and asset instances without looking up scenes. For a working street visit, add the place and approved eras to `apps/visitor/places.json`. Each dated world supplies its `defaults.visitor` entry. Street entries export one `visit` configuration used by the actual visitor. A focused photo study may read its geometry. The shared street viewer includes Fly, Walk, speed, keyboard and touch controls by default. Supply a walker whose placement checks reject invalid landings without moving the body. Check the transition on a clear street and over an obstruction. Keep place-specific routes, collision boundaries and exceptional behaviour with the world. `tools/build-visits.mjs` generates the picker and dated pages. Set `start` to keep an existing default year at its original URL when adding a later era. The archive-backed home handles era changes in place. A locality listing or Lab scene alone does not create a visit. Preserve stable URLs, accessible controls, supported movement, numeric presets and bilingual text.

- `assets/` owns shared recipes and `assets/scenes/landmarks.js`. Preserve the first six numeric export entries in order.
- `packages/world/` owns Zborov selection, history, collisions, environment, routes and the adapter supplying support and eye height. Keep the survey frame, reviewed data and release hashes intact.
- `packages/renderer/` owns shared camera math, navigation, profiles, materials, light, display and mesh exchange. Keep applications and individual worlds out of its imports.
- `apps/asset-lab/` owns study UI, the survey viewer, orbit controls, plan and evidence shading. The visitor app owns the immersive interface and optional archive adapters. Geometry and Production can share a free camera. Preserve separate coordinate systems for local models and registered photos.

Check the promised visit in its actual engine. Test the views and movement in `target.md`. For a walking route, walk it both ways and check for camera jumps. Check loading, footing, barriers, collision, resets, doors, actions, sightlines, destination cues and era switches. Sample ordinary approaches and transitions in motion. Distinguish collision tests from a person's experience. See [visit checks](publishing.md#visit-checks). A beautiful bridge that blocks the promised crossing fails that visit even if its asset meets the brief.
