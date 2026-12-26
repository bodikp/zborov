# How we build a world

[Places and artifact locations](../places/sk/README.md) · [Choose a visit](worlds.md) · [Choose a goal](#choose-a-goal) · [Pick the owner](#pick-the-owner) · [Work through a change](#how-to-contribute) · [Review a visit](#review-the-assembled-visit) · [Release](#shared-releases)

**Build a small place someone can already use. Improve its parts independently.** Start by describing what the visitor should be able to see or do, in which physical state and at what distance. Assemble that experience early with the parts we have. Then judge where it breaks.

This guide owns the common process. The [Slovakia index](../places/sk/README.md) owns the layout and points to the records. Specialist guides own their construction methods and judge prompts. The actual brief, decisions and latest review live with the subject. Older proposals and G numbers explain earlier work. Use the current build and the latest applicable review to establish what works today. When they diverge, preserve the review for the revision it judged and leave the newer change open for inspection.

## How to pick up a task

1. **Resume from the work itself.** Fetch and merge shared main. Find the place, dated record and last decision. Check the latest changes to the actual callers, cameras and public view. If the guide lags behind, record which revision you inspected. Identify anything changed since the last review.
2. **Choose one useful outcome.** You might connect two existing blocks, resolve an uncertain date, test a reusable gate or fix a chandelier. State what counts, what can stay simple and what would change your mind. If the subject has a brief already, extend it only where the new question requires it.
3. **Look before changing anything.** Open the sources and the current scene. Follow the actual approach, play the clip or inspect the still at the promised size. Keep a baseline. Name the first problem that matters to this goal, where it occurs and a plausible cause. Protect an opposing view, another use or a different take that could disprove your idea.
4. **Try the smallest change that tests the idea.** Resolve uncertain placement or camera fit before carving ornament. Compare the new result under the same conditions, then in its surroundings. Inspect both ends of a transition. A scene can reveal that the fault lies in the neighbour, the light or the approach.
5. **Decide what to keep.** Keep a visible gain that survives the other view. Revise or undo a change that breaks a more important constraint. Hold a plausible variant as an experiment when evidence or review is missing. Stop when the promised use works, the agreed trial ends or a named observation is needed. Preserve the failure and what would reopen it.

For a first block, establish the ground and the route, place the defining silhouettes and fill the background with compatible shells. Check orientation in the assembled scene before adding entrances, planting or activity. If the return route works and the next obstacle is an isolated finish, hand the finish to its owner and extend the walk. If a locked gate prevents the promised visit, resolve the gate first. A project can make progress through a better-supported exclusion, a working connection or a useful rejection.

## Choose a goal

Start with a place, a physical state and what someone should be able to do there. **For a first end-to-end world, pick one short walk.** Give its surroundings an overview goal. Reserve close work for a named stop or a separate task. A new place can start with research alone. The G numbers below describe projects, and the renderer’s quality settings describe device cost. Neither tells us when a visit works.

| Goal for this task | What to build | When to stop |
| --- | --- | --- |
| **Overview** | A bounded scene at named viewpoints. Ground, routes, scale, silhouettes and the right features for the period. Simple shells, representative surfaces and grouped planting are fine. | Inspect the assembled scene from two directions at the promised distance. Check placement against the available control, visibility, boundaries and obvious gaps. Mark inaccessible areas and inferred parts. |
| **Walk** | A continuous named route with an approach, destination and return. Resolve the path, grade, barriers, entrances, transitions and actions the visit uses. Retain simpler surroundings. | Traverse both ways in the intended engine. Check footing, clearance, recognizable stops, loading, reset and the period switch where offered. Inspect at eye height. Record the device and any stalls. A bird’s-eye view or an isolated room cannot establish access. |
| **Close study** | A named feature, object, performance or building at a fixed distance, camera or time. Use its specialist brief and existing judge. | Compare to the stated references, check a second view or action and record the actual verdicts. End the agreed experiment even if it fails. Only claim parity for the views, outputs and actions that passed. |

Goals apply **per feature and use**. A church can have a walkable entrance, an overview roof and a close study of the chandelier. Set any distance, cost budget, iteration limit and required output before building. A blocked bridge fails a walk even if the metalwork is perfect. A failed close-up may coexist with a working crossing. Do not lower a brief after seeing a result. Record a new task with the narrower scope and preserve the old finding.

**Spend detail where it changes the visit.** For an overview of a village, inspect the assembled skyline, slopes and clusters of roofs. Record the basis of each repeated choice once, identify the area it covers and mark individual exceptions. For a walk through that village, inspect the actual gates, turns and crossings on the route. A first pass can leave houses closed and omit activity. A later interior study can open one door while neighbouring houses keep their shells.

For example, [a walk past St Sophia](../evidence/README.md#manor-to-footbridge) can use the current church. It needs an eye-level review of the approach. It can proceed while the [unresolved interior](landmarks/sophia/versions/2026.md#review) remains under study. Reusing an unchanged asset preserves earlier verdicts and gaps. New claims about it require the corresponding evidence and review.

### Write the handoff once

Leave enough in the [owning note](../places/sk/README.md#where-artifacts-belong) for someone with a fresh checkout to make the next decision. Use ordinary prose, a comparison table or the specialist brief already there. These questions are prompts for thinking. Skip anything already clear from a linked record.

- **What did we promise?** Identify the place, state, build, user action, distance, exclusions and permitted substitutes.
- **Why this choice?** Link the observation, competing interpretation, shared part or local exception. Name the missing evidence that would matter.
- **What did we actually see?** Identify the base and candidate, view or route, time, conditions, reviewer and remaining disagreement. Give a visible reason for keeping, rejecting or deferring the change.
- **Where can someone use it?** Distinguish an isolated study, an optional comparison, a dated placement and a visitor default. Link the working view and leave the next small task and an angle or approach that must still work.

A useful handoff from the [parish roof trial](landmarks/parish-rounds-6-15.md#what-changed-and-why) would read as follows.

> The steeper roof hid excess turret base in M03. It also hid more of the turret in M01 and lost the eave in M02. Aerial edge support fell from 177/301 to 174/303. We kept the earlier footprint. Leave St Anne in the views. Check both buildings against a measured section or another calibrated view before moving the roof again.

Put the current decision near the top of the review and link the rounds underneath. Preserve earlier uncertainty and rejected approaches. When another agent changes a dependency, identify which conclusions still apply and repeat the affected comparison. Update the [visit index](worlds.md) only if availability or the next shared task changed. Record a new reusable method in its guide, and keep the example with the study.

### Pick the owner

| Change | Canonical record and process | Keep stable when improving it |
| --- | --- | --- |
| Town, terrain, streets and crossings | [Town evidence](#one-library-one-lab-several-towns), [survey procedure](ground-surveys.md), [current visits](worlds.md) | Frame, datum, source IDs, period, anchors, connected routes and collision |
| Surfaces and weathering | [Shared materials](materials.md), then the component binding | Scale, UV direction, local tint and exposure, other consumers and fallback |
| Ordinary buildings, plots and repeatable parts | [Template workflow](templates/modelling.md), [resolver example](#start-with-a-house), [rooms](household.md) | Fitted shell, part IDs, doors and paths, explicit overrides, reserved examples |
| Identified landmark and furnishings | [Landmark workflow](landmarks/modelling.md) and [period index](landmarks/README.md) | Identity, source selection, survey position, camera controls, contact and door states |
| Ground cover, trees and gardens | [Specimens](vegetation-lod.md) and [garden rules](templates/garden.md) | Root, seed, crown, clearance, changes of detail in motion |
| People, animals and props | [Life workflow](life.md) | Role, rig, clip, time, contact anchors and prior still and motion judgments |
| Engine, review and deployment | [Module boundaries](architecture.md), [rendering](rendering.md), [release](#shared-releases) | Same resolved model, saved views, controls, budgets and audience |

## One library, one Lab, several towns

Use the [Slovakia index](../places/sk/README.md) for current paths, new localities, area surveys and cross-boundary features. A research question can start with a single note. Add an entry in [Lab Places](https://zborov-lab.bodikp.chatgpt.site/places.html) when there is something people can inspect.

**Share the construction rules. Record the selection locally.** Resolve each property separately. Start from a shared part and family, apply supported regional or period choices, then town, block and dated instance evidence. A measured instance wins over an inherited estimate. Keep an explicit unknown when evidence conflicts. Inherit across periods only after checking continuity. A material used on one cathedral repair needs independent evidence before it can become a regional default.

The person assembling a visit owns the joins. Split parallel work by subject and agree which record each contributor will update. Keep a single brief for a shared view, such as a church and its chapel. Agree on a frame, units, stable IDs and anchors. The street supplies the gate opening and landing. A joinery change fits a leaf to them. An animation fits the hand to the latch. Preserve a useful route with the actor omitted, or restrict the visit explicitly if the interaction is essential. Let each contributor use the same example and recheck the connections after merging. Change callers together if the anchors move.

Keep experimental variants removable. Check an inherited use and a local exception before changing a shared default. A new placement of an existing asset requires evidence for the placement. Broadening the selector requires the family's transfer review. Publishing the Lab and enabling a visitor default are separate decisions.

## How to contribute

[Scope](#1-identify-the-change) · [Research](#2-inspect-and-register-evidence) · [Decisions](#3-record-the-decision-for-the-right-period) · [Landmarks](#landmark-evidence) · [Assets](#4-build-and-connect-the-asset) · [Review](#review-the-assembled-visit) · [Technical checks](#technical-checks)

### 1. Identify the change

Set the [goal and handoff](#choose-a-goal) and choose the smallest [visit](worlds.md) that exercises it. Fetch and merge the latest shared main branch, preserving other agents' work. Identify the feature, physical state, affected callers, periods and comparison views. Choose the smallest reusable change from [the examples](#decide-where-a-change-belongs). Capture a baseline before editing geometry or appearance. Keep a second view independent of fitting where possible. For research alone, name the decision a new observation could change.

### 2. Inspect and register evidence

Search the [local collections](../places/sk/README.md#find-a-place) by name, location and subject. Search the bilingual register separately with `node research/find.mjs LM-117-7866` or a place and year. Look for contrary evidence. Open the original sources and verify the subject, date basis, visible area, obstructions and credits. Distinguish construction, event, capture, restoration, recollection and publication dates. Record what a single angle cannot establish.

Follow the [source rules for the collection](../places/sk/README.md#source-records). For [bilingual entries](../research/README.md#add-a-source) preserve the ID, type, ordered URLs and original credit. Košice photo IDs are cited directly. Link to the publisher and identify the page, crop, shot or map position. Keep third-party images, video, personal records, family relationships and restricted archive data out of the repository. A citation conveys no permission to use image pixels in textures.

#### Filing evidence beyond photographs

1. **Register the source.** Search by several names and stable ID first. Keep matching English and Slovak rows with the same ID and URLs. Register the whole report once. Cite page, sheet, table, folio, feature ID or timestamp in each observation. For a book or archive without a digital copy, cite a catalogue link if available. Otherwise record the institution and shelf mark as a local lead until it can be checked. Keep scans, point clouds, GIS downloads and private notes out of Git and both releases.
2. **File the observation at its narrowest useful scope.** Use the [place, survey, family or landmark record](../places/sk/README.md#where-artifacts-belong). Record which part of the source was inspected. Link its ID wherever it matters.
3. **Translate evidence into a constraint.** A dated account can establish a demolition interval. A works contract describes intent until completion is confirmed. A tax roll may support use and household count, with no façade dimensions. A measured plan gives dimensions only for its surveyed phase. A material specification supports composition, while age, soiling and colour need separate evidence. An oral history needs provenance, permission and independent dating. Keep conflicting accounts and state what would resolve them.
4. **Measure and verify.** Follow [LiDAR, orthophotos, historic maps and satellite data](ground-surveys.md) before fitting terrain or roofs. Keep source dates, datum, precise area, transformations and observed uncertainty with the derived result. State what remained unobserved. Reserve a second source or unused measurements to check the fit. Two crops, or two products from one flight, share a dependency.
5. **Connect it to the asset.** Cite the observation from the affected period, stable building ID or shared family. Name the exact parameter, unit, confidence, fallback and reason. After an edit record the measured result, comparison, remaining gap and revision. A new source can change just one property. Check other periods using it before extending the change.

Here is one way to record the reasoning in an existing town or family note. For landmarks use the [period template](landmarks/modelling.md#period-template).

| Feature and scope | Source ID and locator | Observation and date basis | Decision and confidence | Test or missing evidence |
| --- | --- | --- | --- | --- |
| Košice cathedral nave, rebuilt state | LM-KE01, section 1877–1896 and KE-WM-23233798, fig. 1 | Parish reports new vaults and changed aisle count after the 1866 plan | Exclude the old pier grid for 1910 and 2026. Strong chronology, dimensions unknown. | Seek a measured post-rebuild section and check opposing views. |

For survey rows also give product, tile, acquisition, spatial and vertical references, resolution, method, error and rights. Keep measured, inferred, proposed and excluded claims distinguishable. Use Git history for editing a decision. Create a new state when the place itself changes. The year of a file, an event, a capture and a model can all differ.

#### Survey ordinary streets before designing a family

Use the [Zborov survey](../evidence/survey/README.md#survey-ordinary-streets-before-designing-a-family) for screening, view groups, the SNP reconstruction and render instructions. Use [district sampling](../bardejov/evidence/README.md) to test repeatability beyond one street. Preserve the separation between older panorama experiments and later design samples that exclude Google Street View and derivatives.

### 3. Record the decision for the right period

Record the source ID, date basis, confidence and limits for each observed feature. Reuse the template's research for typical construction. Keep local evidence even when it confirms a default. A confirmed roof covering stays fixed when that default changes. A visually complete model can still have low historical confidence.

For most assets, record this in the existing catalogue, survey or study alongside the affected property. A physical change, a change in our interpretation and a new render of the same interpretation need different treatment. Date the physical change. Explain revised interpretations in the same decision record. Keep new renders in the review history.

#### People and animals

Follow [Reviewing people and animals](life.md) for the Lab pilots. Register the exact camera, clip and time alongside the role, clothing or coat, and action. Record independent still and motion judgments separately. Keep controls and findings on the existing asset view. Use the [production cache instructions](../README.md#rebuild-the-people-and-hens) and run `npm run check:life` after a Lab build that changes these studies.

#### Landmark evidence

Follow **[Modelling a landmark](landmarks/modelling.md)** from the first image through camera fitting, shared materials, rendering, independent review and release. It includes the [period template](landmarks/modelling.md#period-template) and [judge prompt](landmarks/modelling.md#judge-prompt-v1). Keep the evidence and results for each building in its [inventory and period files](landmarks/README.md). Use **2000+** for a modern composite. Retain a specific target year when the brief requires one, as at St Elisabeth. Identify the chosen state of each feature and retain the source dates. The model key selects the geometry used for the camera fit.

Keep the parity brief short. For a whole building, say which parts of the setting, interior, furnishings and temporary states count. The [church brief](landmarks/margaret/versions/2026.md#parity-brief) includes the neighbouring chapel and fixed crosses, treats the fence as context and excludes flash. Separate what can be measured from what must be checked visually. Give reviewers every candidate image, including duplicates, contrary evidence and undated records. Link a per-image observation or access gap by canonical ID, as in the [Košice review](../kosice/evidence/cathedral-review.tsv). Record the comparison verdicts separately for each view and output. A thumbnail check establishes the visible subject only.

### 4. Build and connect the asset

Follow the [module boundaries](architecture.md#ownership). Keep the [asset needs list](../assets/needed.md) for specific missing parts. For each new or changed asset, provide what applies from this list.

| Responsibility | What to supply |
| --- | --- |
| Asset | Stable ID, English and Slovak labels, date range, seed, dimensions in metres, Y up, footprint, attachment axes and named anchors. A fence accepts endpoints, heights and openings. |
| Material | Follow the [shared material workflow](materials.md). Reuse [finishes](../assets/materials/catalog.js) and [blend fields](../assets/materials/tile.js). Specify physical repeat size, sRGB base colour, linear OpenGL +Y normals, occlusion, roughness, height and metalness as appropriate. The current packed blue channel carries height. Preserve roof and board direction. |
| World | Resolve dated choices and placement. Build connections and collision from the same dimensions and anchors. Record source ID, date, licence and confidence separately for shape, material and placement. |
| Renderer | Consume one deterministic asset with indexed geometry, normals, UVs and recoverable vertex tints. Separate opaque, cutout and transparent parts. Control visibility, streaming and detail without changing the underlying asset ID, alignment or collision. |

### 5. Verify and record the result

For a shared change, compare the default, a specific override and a second location that uses the same part. Check that changes propagate, overrides survive and other periods stay intact. Use the same resolved source for the Lab, visitor world and offline comparisons. Distinguish a standalone Lab study from a change available in the village.

For street parts, a useful comparison is a 10 m strip with a corner and opening at 2, 8 and 25 m. Adapt the distances to the promised use. Walk both directions. Check repetition, shimmer, ground contact, shadows, gates and grass clearance. Record the seed, dimensions, repeatable view, triangle count, draw calls and texture bytes.

For landmarks, compare at the registered pose, crop, aspect and door state. Record checked regions, exclusions, residuals and independent views separately. Count repeated crops of one capture once. Update **Decisions** and **Review** in each affected period file in the same change. Include the revision or working base, changed component, discrepancies and next evidence needed. Keep earlier disagreements visible. Mark unchecked work provisional and say why.

## Review the assembled visit

Start with an ordinary run. Hold the destination and conditions fixed and try to get there without jumping between cameras. For a new route, a reviewer unfamiliar with the approach can spot missing cues the builder has learned to overlook. Give them the brief, start, controls and any accessibility limits. Keep the builder’s diagnosis until after their first observations.

> Describe the first point where you lose your way, stop believing the scene or cannot do what the brief promises. Where are you looking, and what did you expect to see or feel? Continue if you can. Turn back and describe what changes. Name one thing to preserve. Which problem blocks this visit, which can wait, and what view or evidence would settle it?

Now open the relevant reference, previous view and competing explanation. If a shot looks good only because something hides the flaw, record the exposed angle. If you skipped a part or saw only a recording, say so. Record the reviewer’s role, prior exposure and what they saw. A builder's own inspection is useful. Keep it labelled as such.

For claims about a component, keep the specialist review and its input order. Give the independent reviewer the brief and unmarked current outputs. Keep earlier verdicts and diagnostics until the end. A [landmark](landmarks/modelling.md#judge-prompt-v1) needs a realism judgment and a separate match to this subject and era. A [template](templates/modelling.md#template-judge-v1) needs construction, variation and transfer beyond the examples used to tune it. [Life](life.md#life-judge-v1) needs stills and movement in time. A [material](materials.md) needs the intended physical scale, changing light and another use. Preserve the actual judgments by view and output. A successful walk does not settle any of those questions.

**When judgments disagree**, compare the inputs first. A different lens, door state, lighting setup, playback rate or reviewer can explain a change. Reinspect the disputed detail with the same controls and a second angle. If the sources still disagree, keep alternatives open and say which one the current scene shows.

## Decide where a change belongs

| If you learn or improve something | Put it here | Example |
| --- | --- | --- |
| How a surface looks at physical scale | Shared [material](../assets/materials/catalog.js) | Galvanised sheet, limewash, bark |
| How a repeating part is built or attached | Reusable component | A window with a frame, opening, sill and glazing |
| How parts fit together in a recurring local form | Template | A narrow farmhouse with a stable and side entrance |
| What is true at one place and time | Dated world record | A measured footprint, replaced window or specific tree position |
| A genuinely unique form | Custom generator using the same components | A church tower or an individually reconstructed family home |
| How much to draw or load | [Renderer](../packages/renderer) | Culling, instancing, shadows or meshlet selection |

Use a street as a test case. Promote reusable work into the shared generator and keep street observations in the data. Avoid rules that grant extra detail by street name, coordinates or distance from the village centre.

**Where to start in the code.** The [household catalogue](../assets/household/catalog.js) owns the editable Lab studies. [Village assembly](../packages/world/valley.js) selects the dated placements and calls the [general 2026 builder](../packages/world/geo/district.js) or a specialised generator. Trace both callers when sharing a component. A new Lab preset reaches the village only once the world generator uses it.

## Resolve each property independently

1. **Choose the physical state.** A house built in 1930 can still stand in 2026 with replacement windows. Establish which changes apply to the requested year. A photograph's publication date alone cannot establish when a change happened.
2. **Start from the template and its component defaults.** Fit the surveyed footprint where available. Use deterministic variation for unknowns, keyed by stable instance and part IDs. Adding a downpipe should leave the window layout unchanged.
3. **Apply local choices one field at a time.** A measured opening constrains the window. A roof colour sampled from [aerial imagery](../packages/world/SOURCES.md) leaves the covering uncertain. Label a plausible covering as inferred. Preserve conflicting evidence for review.
4. **Validate the result.** Use named parts such as `front.window.left` for individual edits. Flag unknown IDs, impossible dimensions and incompatible parts. When changing a template, check existing overrides and explicitly migrate any renamed parts. Never silently replace a measured feature.

Keep authored inputs sparse. Generate complete geometry, collision, attachment points and material assignments from the resolved state. A generated mesh or baked light map is a rebuildable output. Keep the revision and inputs needed to reproduce a comparison.

## Start with a house

Try the [regional house studies](https://zborov-lab.bodikp.chatgpt.site/houses.html). The [resolver](../assets/architecture/resolve.js) accepts these dimensions in metres. The world supplies the building's stable ID, placement, orientation, surveyed footprint when available and the period being shown.

```json
{ "template": "fricka", "width": 6, "depth": 14 }
```

Suppose a dated photograph establishes the roof covering for this house in 2026. Store only the following change in its 2026 record, alongside the source reference.

```json
{ "roof": { "material": "standing" } }
```

The roof keeps its pitch and outline. The walls, windows and gutters still follow the template. If the template later gains better window recesses, this house gets them too. If its default roof covering changes, this house keeps `standing`. Improvements to `standing` itself still reach the house. Removing the override restores the current default.

**Omitted fields inherit.** Save only the choices the author made. Copying the fully generated house into its record would freeze all its defaults. Represent a known absence explicitly, such as a house with no chimney.

The example is hypothetical. The [Frička study](../assets/architecture/catalog.js) draws on IN-13, BK-006 and BK-016. The photographs show a surviving house in 2010. They do not establish its original roof covering or place a copy in Zborov. The older [H1–H6 studies](../assets/household/homes.js) include editable domestic interiors. Their IDs are separate from the historical layout's H1–H245 placement IDs.

## Regional houses in practice

[Zborov's regional houses](../evidence/survey/README.md#regional-houses-in-practice) show the resolver, dated overrides and first village fit. Follow [Building templates](templates/modelling.md) for new families. The original [Bardejov district survey](../bardejov/evidence/README.md) is one regional sample. Test on unused places with contrasting stock, terrain and photographers before extending a default.

## Grow the regional library

Use [Bardejov district references](../bardejov/evidence/README.md) to test the house and material library across villages. These references have their own Photos filter. Separate the location of the camera, an architectural precedent and evidence for a particular address. Use the municipal census to check sampling bias. Keep entire villages aside when testing transfer.

- **Houses.** Expand the [six domestic studies](household.md) with recurring forms supported by [local evidence](../research/README.md). Cover both the 1950s and the modern village, including older houses with later renovations. Add a template when the layout or construction differs. A paint colour or roofing change only needs a parameter.
- **Custom buildings.** Author distinctive massing, proportions and ornament where needed. Reuse windows, walls, roof assemblies and [shared finishes](landmarks/surface-review.md). A custom outline should still benefit from a better plaster recipe.
- **Streets and objects.** Build paths, gates, fences, drainage, utilities and furnishings from reusable parts. Use the same road edge, gate opening and stair landing to generate the path, clear the planting and check walking access.
- **Vegetation.** Grow local species from the [specimen catalogue](../assets/vegetation/catalog.js). Record the basis for species and placement separately. A tree keeps the same specimen, seed, root and crown as the camera moves. Derive every level of detail from that same tree.

## Working examples

### Compose a town study in the Lab

Use [Cathedral square](../kosice/square.md) as a worked example of a first block. Put the bounded plan, stable local IDs, address overrides, dates, source IDs and exceptions in the town folder. Use the [shared frontage templates](../assets/architecture/townhouse.js) and [metric finishes](../assets/materials/civic.js) for repeatable features. Put a unique landmark alongside its peers. Give the [scene](../assets/scenes/kosice.js) one local frame, a ground datum and explicit limits. Show the whole composition before isolating a layer. Label estimated surroundings and distinguish a neighbouring reference from a direct match.

Publish it through [Places](../apps/asset-lab/places.html) and the [existing Lab catalogue](../apps/asset-lab/catalogue.js). Use the same resolved assets, camera coordinates, aspect and vertical field of view for the live model and the offline renders. Include a roof view, opposing approaches, at least one ordinary street and reciprocal interior views when the evidence supports them. Link the comparison photographs, record which are held out and keep uncalibrated study cameras out of the photographic register. Test sightlines against adjacent walls and trees as well as the target.

Reproduce [survey measurements](../kosice/cathedral-survey.md) from local files with a local extraction script. Preserve the coordinate system, masks, sample counts, height datum and disagreements. Register photo controls and unused checks separately in native pixels. [Photo Lab](photo-lab.md#košice) uses the same camera controls, renderer conventions and export format across towns. Supply a town frame and scene adapter for new subjects. Check each optical axis against the composed scene before accepting the fit.

Run `npm run render:square` for the eight Košice views whenever their inputs change. [The packer](../tools/square-plates.mjs) checks the scene dependency signature and hashes for all eight views, first under `exports/square`, then in the previous Lab beside `ZBOROV_G7_CACHE`. A development build without plates can open Explore 3D. Preserve the full set for publication.

### Adding a town to the Lab

Use unique photo prefixes and canonical IDs. Keep the town loader separate from Zborov's placement and screening logic. Validate across inventories, then publish URL metadata through the [Lab build](../tools/build-lab.mjs). Use [Košice](../kosice/inventory.mjs) as an example. Add the town to [Places](../apps/asset-lab/places.html) and the [photo selector](../apps/asset-lab/photos.html). Link the shared materials and studies. Only offer map, scene and fitted comparison actions when that town has real data for them. A thumbnail check, a survey use and a fitted camera are different stages.

Run `node research/find.mjs --check`, `node kosice/inventory.mjs`, `npm run check:evidence` and the [usual tests](#how-to-contribute). Check the affected inventories and an old Zborov photo link before [publishing](#shared-releases).

## Roadmap

Use [Current visits](worlds.md) for active work. See [G14–G36](world-integration.md#roadmap) for earlier study aims, and the [original proposal](world-integration.md) for the furnished street experiment.

## Existing provenance

The [earlier baseline](world-integration.md#existing-provenance) records the original counts. Use the [current place records](../places/sk/README.md) for coverage and the [landmark index](landmarks/README.md#period-coverage) for known, absent and unresolved states.

## Technical checks

Run checks from the repository root with Node 24 and Python 3. Use `npm ci` for a clean install from the lockfile.

| Scope | Checks |
| --- | --- |
| Shared changes | Review the diff, run `npm test` and `npm run check:privacy`. |
| Sources and landmark decisions | `node research/find.mjs --check` and `npm run check:evidence` without `--write`. Verify rights and visual claims manually. |
| Building templates | `npm run check:templates`, review both outputs with [Template Judge v1](templates/modelling.md#template-judge-v1) and record the adoption decision. |
| Landmark cameras and finishes | [Camera register](photo-lab.md#maintain-the-register), `node --test tests/landmarks.test.js tests/mineral.test.js` and [lighting checks](photo-lab.md#check-the-surfaces-and-lighting). |
| People and animals | `npm run check:life` with the packed inputs and the [still and motion review](life.md#procedure) for affected actions. |
| World geometry or street | `npm run check:world` and, after building the Lab, `npm run check:street` for Duklianska. |
| Shared visit or engine | After building the Lab, `npm run check:visit` for the [Lab and a temporary visitor build](architecture.md#regression-checks). Follow the [visit checks](architecture.md#visit-checks). |
| Rendering | Use the [same-view comparison](rendering.md#render-from-the-same-view-in-cycles) and [route benchmark](duklianska-2026.md#checks-and-deployment). A CPU check cannot establish device frame rate. |

## Shared releases

Unless the user specifies another workflow, finish every repository change on shared `main` and redeploy the existing [Asset Lab](https://zborov-lab.bodikp.chatgpt.site/). GitHub records the source. Sites publishes a separate build.

1. **Integrate and push.** Fetch `origin/main` and merge it into `main`. Preserve other contributors’ work, review the staged diff and commit only this task. Push to `origin/main`. If the branch advances, fetch, merge, retest and retry. Never force-push shared work.
2. **Prepare the full Lab.** Restore matching [Cycles plates and light maps](household.md#reproduction--reprodukcia), [G7 pairs](g7.md#reproduction--reprodukcia) and [G8 views](g8.md#reproduce). Regenerate stale inputs with `npm run cycles`, `npm run render:g7` or `npm run render:g8` as needed. Set `ZBOROV_G7_CACHE` to the previous release’s absolute `dist/world` path for compatible G7, survey, property, square and Life inputs. Check local exports first as some packers prefer them. Regenerate changed sets via `npm run render:survey`, `npm run render:properties` or `npm run render:square`. See [Life inputs](../README.md#rebuild-the-people-and-hens).
3. **Build the pushed revision.** Run `npm run build -- "$(git rev-parse HEAD)"`, then `npm run check:lab` for the galleries, household plates, daylight maps and Life. Development builds can skip missing galleries. Restore missing inputs before publishing. Confirm `dist/revision.json` and preserve the full gallery of 90 plates, 30 light maps, five G7 pairs and seven G8 views, plus the original 24 survey views, eight more street-gable views, 12 residential plot views and eight Košice views. Check the village life rigs and textures against the previous Lab. Compare the media with the previous release.
4. **Publish safely.** Recheck GitHub, the current Site version and the [live revision](https://zborov-lab.bodikp.chatgpt.site/revision.json) immediately before publishing. Keep a newer deployment that includes this work. If shared main has advanced, integrate and rebuild. Publish only the verified `dist/` to the existing Lab, preserving its audience. Keep the Site checkout, manifest and credentials outside the source repository.
5. **Verify and hand off.** Match the live revision to GitHub. Report the commit, affected Lab view, checks, scope and remaining uncertainty. If a rollback is requested, rebuild the selected prior revision with matching media.

### Separate visitor release

When a visitor release is requested, open the existing restricted Site in a separate checkout. Use its [authorised archive inputs](architecture.md#full-release-inputs). Set `ZBOROV_ARCHIVE` to that checkout and `REVISION` to the shared GitHub commit. Run `npm run build:zborov` and the [immersive regression checks](architecture.md#regression-checks). Keep `sync:world` out of deployment.

Verify the revision and `archive: true` in `exports/site-zborov/revision.json`. Compare the media inventory with the previous release before replacing the visitor Site's `dist/`. Preserve its other files and restricted audience. Recheck the remote revision and current Site version before publishing and confirm the live revision afterwards.
