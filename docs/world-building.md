# How we build Zborov and Košice

**Describe a place once. Let shared templates fill the gaps. Keep the evidence for every exception.** An improvement to a window, a roof or a tree should reach every compatible instance on the next build, whether you visit it in the Lab or walk past it in the village.

This is the shared guide for contributors and agents. Keep the working procedure here. Keep observations, individual decisions and measurements in the records linked below.

[Choose a goal](#choose-a-goal) · [Current worlds and next visits](worlds.md) · [Shared library and towns](#one-library-one-lab-several-towns) · [Where a change belongs](#decide-where-a-change-belongs) · [G14–G36](#roadmap) · [How to contribute](#how-to-contribute) · [Release](#shared-releases)

## Choose a goal

Start with a place, a physical state and what someone should be able to do there. **For a first end-to-end world, pick one short walk.** Give its surroundings an overview goal. Reserve close work for a named stop or a separate task. A new place can start with research alone. The G numbers below describe projects, and the renderer’s quality settings describe device cost. Neither tells us when a visit works.

| Goal for this task | What to build | When to stop |
| --- | --- | --- |
| **Overview** | A bounded scene at named viewpoints. Ground, routes, scale, silhouettes and the right features for the period. Simple shells, representative surfaces and grouped planting are fine. | Inspect the assembled scene from two directions at the promised distance. Check placement against the available control, visibility, boundaries and obvious gaps. Mark inaccessible areas and inferred parts. |
| **Walk** | A continuous named route with an approach, destination and return. Resolve the path, grade, barriers, entrances, transitions and actions the visit uses. Retain simpler surroundings. | Traverse both ways in the intended engine. Check footing, clearance, recognizable stops, loading, reset and the period switch where offered. Inspect at eye height. Record the device and any stalls. A bird’s-eye view or an isolated room cannot establish access. |
| **Close study** | A named feature, object, performance or building at a fixed distance, camera or time. Use its specialist brief and existing judge. | Compare to the stated references, check a second view or action and record the actual verdicts. End the agreed experiment even if it fails. Only claim parity for the views, outputs and actions that passed. |

Goals apply **per feature and use**. A church can have a walkable entrance, an overview roof and a close study of the chandelier. Set any distance, cost budget, iteration limit and required output before building. A blocked bridge fails a walk even if the metalwork is perfect. A failed close-up may coexist with a working crossing. Do not lower a brief after seeing a result. Record a new task with the narrower scope and preserve the old finding.

**A useful first assignment** — “Walk from the manor past St Sophia to the footbridge in both periods. Keep surrounding houses at overview quality. Fix anything that breaks the walk. Record visible defects by stop and leave close studies for follow-up.” A later task can isolate one doorway without reopening every roof.

### Write the handoff once

Use these five lines in the existing period, family, route or review note. For a small edit update the relevant lines there. Link existing decisions and tests. Avoid another copy of the evidence or a score for the entire world.

```md
- Visit — place / period / model key, user action, start → stop → return, target build
- Goal — overview, walk or close study per part, viewing conditions, exclusions and stop rule
- Inputs — source IDs and limits, shared IDs and defaults, dated overrides, permitted substitutes
- Verify — baseline revision, repeatable views or times, route, checks and any device budget
- Result — revision and observed outcome, where enabled, unresolved issue → next isolated change and recheck
```

Record three decisions separately. **Does this visit work?** Give the observation or the failed step. **What is supported?** Keep evidence, visual and motion verdicts in their own terms. **Where is it enabled?** Distinguish an isolated study, an opt-in world comparison, a dated placement and a visitor default. Publishing the Lab changes none of those decisions by itself.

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

**Work independently.** The person assembling a visit owns the connections and names the fallback for each unfinished part. Split work by component. For example, the street builder owns the gate opening and landing, the joinery builder fits a leaf to those anchors and the Life builder adapts the hand contact to the latch. Each records the affected visit and one check for the next person. A contributor can improve one part against that fixed example. Keep the ID, units, anchors and overrides compatible. If an interface must change, migrate its callers and repeat affected visits together. Test a second consumer for shared changes. Compare a previously working route before changing its default. Keep experimental variants removable.

**Keep the standards fixed.** Every goal keeps provenance, uncertainty, rights, privacy, period separation and regression checks. A route using existing parts needs the route checks. A change to a part also follows its specialist workflow. Reuse approved parts or explicitly label a temporary stand-in. A lower goal never grants automatic template selection, a new historical claim, a photographic Pass or permission to publish the visitor site.

## One library, one Lab, several towns

Start in [Places](https://zborov-lab.bodikp.chatgpt.site/places.html). Shared studies describe what we can build. [Zborov](../evidence/README.md) and [Košice](../kosice/evidence/README.md) describe where it belongs and when. Keep one build in `apps/asset-lab`. Add a town entry and its own data to that Lab when a new place arrives. The Zborov visitor release, map, street survey, fitted cameras and existing deep links retain their current scope.

| If the change concerns… | Record it here | Example |
| --- | --- | --- |
| A material, construction part, object, species or renderer | Existing family under [assets](../assets), [renderer](../packages/renderer) and the corresponding [research theme](../research/README.md) | One limewash shader, stone joint or tree generator. Cite measured ranges and the regions or dates in which they apply. |
| A recurring building type | [Architecture](../assets/architecture) or [households](../assets/household), with precedents and parameters | Reuse a window assembly. Keep a Hlavná frontage's local dimensions and distribution out of the village defaults. |
| A unique landmark | One [landmark hierarchy](landmarks/README.md) and the existing [scene library](../assets/scenes) | Keep `sophia` and `ke-elisabeth` as peers. Use a stable, globally unique ID, prefixed by town for new sites. Keep the same ID across years, interiors, cameras and future scene registrations. |
| A source, independent of models | Bilingual [research register](../research/README.md#add-a-source) for texts, maps, plans, datasets and methods. Image rows in the town inventory. | One source ID per record, reused by several sites and periods. Link a drawing's image ID directly. Give its publication a separate ID only if using the text independently. |
| A town or district | [Zborov evidence](../evidence/README.md) or [Košice evidence](../kosice/evidence/README.md) | Boundary, street aliases, typical uses, local frame, survey coverage, observations spanning periods and missing records. |
| A physical state | Town period note, then [landmark inventory and versions](#landmark-evidence) | [Košice around 1910](../kosice/periods/1910.md) owns the street and gardens. [Cathedral around 1910](landmarks/ke-elisabeth/versions/1910.md) owns the gallery and crypt. |

**Share the construction rules. Record the selection locally.** Resolve each property separately. Start from a shared part and family, apply supported regional or period choices, then town, block and dated instance evidence. A measured instance wins over an inherited estimate. Keep an explicit unknown when evidence conflicts. Inherit across periods only after checking continuity. Never turn one cathedral repair into a global sandstone default. Test a change to shared code against at least one existing use in another context. A new town can begin with evidence alone.

### Compose a town study in the Lab

Use [Cathedral square](../kosice/square.md) as the first block. Put the bounded plan, stable local IDs, address overrides, dates, source IDs and exceptions in the town folder. Use the [shared frontage templates](../assets/architecture/townhouse.js) and [metric finishes](../assets/materials/civic.js) for repeatable features. Put a unique landmark alongside its peers. Give the [scene](../assets/scenes/kosice.js) one local frame, a ground datum and explicit limits. Show the whole composition before isolating a layer. Label estimated surroundings and distinguish a neighbouring reference from a direct match.

Publish it through [Places](../apps/asset-lab/places.html) and the [existing Lab catalogue](../apps/asset-lab/catalogue.js). Use the same resolved assets, camera coordinates, aspect and vertical field of view for the live model and the offline renders. Include a roof view, opposing approaches, at least one ordinary street and reciprocal interior views when the evidence supports them. Link the comparison photographs, record which are held out and keep uncalibrated study cameras out of the photographic register. Test sightlines against adjacent walls and trees as well as the target.

Use [Košice](../kosice/cathedral-survey.md) as a worked example for a new town. Reproduce measurements from local files with a town reducer. Preserve the coordinate system, masks, sample counts, height datum and disagreements. Register photo controls and unused checks separately in native pixels. [Photo Lab](photo-lab.md#košice) uses the same camera controls, renderer conventions and export format across towns. Supply a town frame and scene adapter for new subjects. Check each optical axis against the composed scene before accepting the fit.

Run `npm run render:square` for the eight Košice views whenever their inputs change. [The packer](../tools/square-plates.mjs) checks the scene dependency signature and hashes for all eight views, first under `exports/square`, then in the previous Lab beside `ZBOROV_G7_CACHE`. A development build without plates can open Explore 3D. Preserve the full set for publication.

### Filing evidence beyond photographs

1. **Register the source.** Search by several names and stable ID first. Keep matching English and Slovak rows with the same ID and URLs. Register the whole report once. Cite page, sheet, table, folio, feature ID or timestamp in each observation. For a book or archive without a digital copy, cite a catalogue link if available. Otherwise record the institution and shelf mark as a local lead until it can be checked. Keep scans, point clouds, GIS downloads and private notes out of Git and both releases.
2. **File the observation at its narrowest useful scope.** For another town use `<town>/evidence/README.md`, `<town>/evidence/images/*.json` and `<town>/periods/<state>.md`. Zborov keeps its root [images](../evidence/images/README.md), [survey](../evidence/survey) and existing study files. Link those from its index. Put shared methods in this guide or a linked technical note. Keep a street observation with its survey. Keep a landmark's evidence under `docs/landmarks/<id>/evidence.md` and decisions in `versions/<state>.md`. Reference the same ID wherever it matters.
3. **Translate evidence into a constraint.** A dated account can establish a demolition interval. A works contract describes intent until completion is confirmed. A tax roll may support use and household count, with no façade dimensions. A measured plan gives dimensions only for its surveyed phase. A material specification supports composition, while age, soiling and colour need separate evidence. An oral history needs provenance, permission and independent dating. Keep conflicting accounts and state what would resolve them.
4. **Measure and verify.** Follow [LiDAR, orthophotos, historic maps and satellite data](ground-surveys.md) before fitting terrain or roofs. Keep source dates, datum, precise area, transformations and observed uncertainty with the derived result. State what remained unobserved. Reserve a second source or unused measurements to check the fit. Two crops, or two products from one flight, share a dependency.
5. **Connect it to the asset.** Cite the observation from the affected period, stable building ID or shared family. Name the exact parameter, unit, confidence, fallback and reason. After an edit record the measured result, comparison, remaining gap and revision. A new source can change just one property. Check other periods using it before extending the change.

Use this compact table inside a town, period or family note. For landmarks use the [period template](landmarks/modelling.md#period-template).

| Feature and scope | Source ID and locator | Observation and date basis | Decision and confidence | Test or missing evidence |
| --- | --- | --- | --- | --- |
| Košice cathedral nave, rebuilt state | LM-KE01, section 1877–1896 and KE-WM-23233798, fig. 1 | Parish reports new vaults and changed aisle count after the 1866 plan | Exclude the old pier grid for 1910 and 2026. Strong chronology, dimensions unknown. | Seek a measured post-rebuild section and check opposing views. |

For survey rows also give product, tile, acquisition, spatial and vertical references, resolution, method, error and rights. Keep measured, inferred, proposed and excluded claims distinguishable. Use Git history for editing a decision. Create a new state when the place itself changes. The year of a file, an event, a capture and a model can all differ.

### Adding a town to the Lab

Use unique photo prefixes and canonical IDs. Keep the town loader separate from Zborov's placement and screening logic. Validate across inventories, then publish URL metadata through the [Lab build](../tools/build-lab.mjs). Use [Košice](../kosice/inventory.mjs) as an example. Add the town to [Places](../apps/asset-lab/places.html) and the [photo selector](../apps/asset-lab/photos.html). Link the shared materials and studies. Only offer map, scene and fitted comparison actions when that town has real data for them. A thumbnail check, a survey use and a fitted camera are different stages.

Run `node research/find.mjs --check`, `node kosice/inventory.mjs`, `npm run check:evidence` and the [usual tests](#how-to-contribute). Check both town inventories and an old Zborov photo link before [publishing](#shared-releases).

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

Follow [Building templates · G26–G36](templates/modelling.md) for district sampling, family briefs, shared construction, matched renders, independent review and release. Start with [the Bardejov street gable](templates/gable-house/evidence.md). Use the district inventory for new regional analogues and exclude Google Street View and derivatives from this survey. The following local studies include older sources.

1. **Record the precedent.** Add dated observations to the [bilingual register](../research/README.md). For Street View keep the panorama ID, heading and capture date. Link from the catalogue using the source ID. Do not commit panorama pixels. The existing [Duklianska](../packages/world/duklianska.js), [upper street](../packages/world/upper.js) and [Šarišská](../packages/world/sariska.js) notes document interpreted façades. Watch for obscured openings and later alterations. At Duklianska 27 the earlier red roof in SV-024 and the dark roof in SV-025–027 describe different observed states.
2. **Describe the transferable feature.** Each [family](../assets/architecture/catalog.js) has a stable ID, period, example dimensions, construction settings, source IDs and a short account of what transfers and what remains an estimate. The same rule applies to shrubs. For a new elevation use [shared components](../assets/architecture/front.js), [surface recipes](../assets/materials/architecture.js) and the [rectangular builder](../assets/architecture/house.js). Keep the building and part names stable when seeding variation. The surface batch uses metric UVs across the triangles of each roof slope.
3. **Fit only compatible buildings.** The [world adapter](../packages/world/regional.js) chooses an exposed front from the registered frontage or road bearing. The family selector uses building use, proportions and height. It leaves unsupported uses, steep thresholds, party walls and individually recorded fronts alone. The modern shell keeps the established ring, roof planes and collision prism. The existing daylight chart slots stay in order. Replacement surfaces receive live lighting. The historical builder fits rectangular plans and allows an entrance from either an end approach or a courtyard. These assignments are inferences.
4. **Apply local evidence separately.** Put sparse entries in the adapter's `renovations` map keyed by placement ID. Each entry has `from`, optional inclusive `to`, the local register ID in `source` and `values`. Allowed fields are `roof.material`, `frame` and `chimney`. Resolve overlapping claims before publishing. Never use a precedent as an address-specific source without local evidence. The default map is empty. Inspect `estates[year].architecture` for the placement, origins, template sources, entrance and review camera. A sampled pigment has its own origin, independent of the inferred covering.
5. **Check the transfer.** Run `node --test tests/architecture.test.js` and the shared checks below. The [Lab build](../tools/build-regional.mjs) validates dates and links, counts included and excluded placements and selects camera views with clearance. Inspect `dist/regional.json`, the study and the production links. Check at least one street outside the references, such as Hlavná or Bardejovská. A clear camera verifies visibility only. Check the actual openings against a local source before upgrading confidence.

### First village fit

| Period | Accepted placements | Inferred homes | Service buildings | Other placements |
| --- | ---: | ---: | ---: | --- |
| 2026 | 1,714 | 653 | 577 | 69 individual designs, 20 recorded fronts, 395 other uses or unsuitable fits |
| 1955 | 210 | 171 | 28 | 11 unsuitable fits |

These counts refer to the settlement builder. The geometry audit also includes four landmarks in 2026. Of 32 families, 30 currently have examples in the village. Two flat-roof studies stay in the Lab while their match to mapped roof shapes is uncertain. The 115 inferred planting groups use [three shrub forms](../assets/vegetation/shrubs.js) supported by the recorded Street View notes. Species, exact locations and flower colours remain uncertain. These are exterior studies. Detailed interiors, evidence for individual houses, gate access and path connections require separate checks.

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

## Grow the regional library

Use [Bardejov district references](../bardejov/evidence/README.md) to test the house and material library across villages. These references have their own Photos filter. Separate the location of the camera, an architectural precedent and evidence for a particular address. Use the municipal census to check sampling bias. Keep entire villages aside when testing transfer.

- **Houses.** Expand the [six domestic studies](household.md) with recurring forms supported by [local evidence](../research/README.md). Cover both the 1950s and the modern village, including older houses with later renovations. Add a template when the layout or construction differs. A paint colour or roofing change only needs a parameter.
- **Custom buildings.** Author distinctive massing, proportions and ornament where needed. Reuse windows, walls, roof assemblies and [shared finishes](landmarks/surface-review.md). A custom outline should still benefit from a better plaster recipe.
- **Streets and objects.** Build paths, gates, fences, drainage, utilities and furnishings from reusable parts. Use the same road edge, gate opening and stair landing to generate the path, clear the planting and check walking access.
- **Vegetation.** Grow local species from the [specimen catalogue](../assets/vegetation/catalog.js). Record the basis for species and placement separately. A tree keeps the same specimen, seed, root and crown as the camera moves. Derive every level of detail from that same tree.

## Roadmap

The [domestic studies](household.md), [G7 survey](g7.md), [G8 experiment](g8.md) and [G9–G13 street work](duklianska-2026.md) give us reference cases. The [first regional fit](#regional-houses-in-practice) implements the shared house workflow in G14–G17. Further work includes migrating custom joinery and documenting individual renovations. A working Lab example is the start of a phase. The last column describes how to demonstrate its result.

| Phase | Work | How to verify it |
| --- | --- | --- |
| **G14 · Identity and provenance** | Give placements, templates, parts and materials distinct, stable IDs. Resolve a dated record with sparse overrides and retain the origin of each choice. | For one house, explain which roof facts came from a source, a template or an inference. Change a default and confirm that only inheriting fields change. |
| **G15 · Shared construction** | Reuse windows, doors, plaster, roof coverings and their connections across ordinary and custom buildings. | Change one shared finish. Check a generated house and a custom landmark in fixed views. Preserve measured openings and period-specific marks. |
| **G16 · Regional house templates** | Expand 1950s and modern families from local examples. Model later renovations independently of the original structure. | Fit varied footprints, including a held-out example from another street. Check entrances, roof direction and dimensions. Document where a template cannot fit. |
| **G17 · Village adoption** | Apply the library across 2026 first, then 1955 using its own evidence. Preserve custom buildings. | Report coverage and exceptions by period. Compare the full feature inventory, footprint audit, walking routes and fixed views on several streets. |
| **G18 · Landscape and infrastructure** | Share regional vegetation, road profiles, verges, gates, drainage, paths and utility components. | Walk from the road to a door on different slopes. Check joins and ground clearance. Approach and retreat from trees without changing specimen. |
| **G19 · Coverage and research tasks** | Extend Review to show geometry, appearance, template use and historical confidence separately by period. Generate tasks from unresolved questions. | Select a gap, follow its sources, resolve one property and regenerate the list. Unrelated uncertainties stay visible. |
| **G20 · Rendering and scale** | Profile the complete world. Compare standard drawing, existing clusters and Three.js meshlets on equivalent inputs. | Replay the same route, assets, lighting, device and resolution. Report frame times, stalls, memory and visual differences. Keep the simplest approach that meets measured needs. |
| **G21–22 · Photo review** | Register imagery and screen it before selecting material, part and template examples. | Open the [build list](#survey-ordinary-streets-before-designing-a-family) and follow each proposal to the photographs. |
| **G24 · Library work** | Test the proposed surfaces, assemblies and house forms in local coordinates. | Compare visible features and connections across the selected examples. |
| **G25 · Scene reconstruction** | Bring in G23 camera and map work as needed for each scene. | Fit the same scene across views, verify placement and record uncertainty. |
| **G26–28 · Template evidence** | Screen a district, reserve villages, distinguish a parameter from a missing part and fix the brief. | Follow the [workflow](templates/modelling.md) from each modelling decision to the dated observation. |
| **G29–30 · Construction and review** | Build a family, several variations and a street. Review WebGL and Cycles separately. | Inspect the same openings, joints and material repeats in [registered views](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/row). |
| **G31–32 · Transfer and adoption** | Exercise frozen choices on reserved photographs and decide whether to use the family in the world. | Record failures and unknowns by village and photographer. Preserve individual assignments and the evidence for them. |
| **G33 · First residential library** | Scope six building plans, eight finish classes and a shared garden and street edge. | Trace the [choices and limits](templates/residential/evidence.md) to inventory records. Keep sample counts separate from local prevalence. |
| **G34 · One complete plot** | Build the street gable from the garage and front steps out to the road. | Follow both paths from four views. Compare the corner, court and porch with SNP. |
| **G35 · Reuse across plots** | Exercise the same construction on six plots. | Review [12 matched cameras](templates/residential/review.md) in both outputs. Change one field at a time in the [village renderer](https://zborov-lab.bodikp.chatgpt.site/production.html#property). |
| **G36 · Fit an authored street** | Exercise shared residential parts across [Duklianska](duklianska-2026.md#g36--residential-details-on-the-whole-street). Keep surveyed geometry, room loads and collision unchanged. | Compare the two WebGL editions from identical cameras in the [village engine](https://zborov-lab.bodikp.chatgpt.site/production.html#duklianska). Run `npm run check:street` and review both sides. |

Measure performance throughout. The existing [WebGPU study](duklianska-2026.md#rendering) uses simplified surroundings. Its numbers cannot settle a comparison against the full WebGL village.

## Existing provenance

The following counts describe [the baseline at 7c3bf12](https://github.com/bodikp/zborov/commit/7c3bf12c85966b37965f10d6ea37351768e4bdfb). Use the registers and checks below for current totals.

| What we already record | Where the evidence lives | What it can establish |
| --- | --- | --- |
| Photo inventory | [English JSON and editing guide](../evidence/images/README.md) · [Photos](https://zborov-lab.bodikp.chatgpt.site/photos.html) | Add links under stable IDs. Before using a photo in a model, record what it supports in both research languages. Run `npm run build:images` to check IDs, links and coverage. |
| 1,445 records across nine themes in English and Slovak | [Research index](../research/README.md) and [Slovak index](../research/sk/README.md) | One stable ID joins source type, date, ordered URLs, credits and notes across languages. An indexed lead still needs inspection. |
| 2026 geometry for 1,718 buildings, 244 road sections and 13 crossings | [Map and terrain sources](../packages/world/SOURCES.md), [audit](../packages/world/geo/release/audit.json) and [Review](rendering.md#2026-geometry) | OpenStreetMap, terrain and surface models, and the 2025 orthophoto support different measurements. Edge agreement concerns placement. It says little about use, facade or earlier states. |
| Dated street views, house studies and surface references | [Street register](../research/streets/README.md), [domestic evidence](../assets/household/evidence.js), [materials](../research/materials/README.md) and [G7 decisions](g7.md) | A photograph may identify a particular gate. A regional example can justify a construction technique while its use at that gate remains uncertain. |
| Four landmark inventories, nine period files and 47 decisions | [Landmark index](landmarks/README.md) | The 308 inventory rows refer to 241 distinct source IDs. A source can serve several buildings and play a different role in each period. |
| 115 Photo Lab records | [View register](../assets/scenes/landmark-views.json) and [camera guide](photo-lab.md#coverage) | The baseline had 36 fitted, 36 estimated and 43 unplaced. See the camera guide for current counts. Fit measures agreement at control points. A fit alone cannot establish historical accuracy. |

The visitor model has 1680, 1955 and 2026 views. The [1910 St Sophia study](landmarks/sophia/versions/1910.md) records hypotheses. The Lab's 1910 and 1950 farmsteads are illustrative. Keep [proposed study dates](../research/methods/periods.md) distinct from released periods and from the dates of individual sources.

**Example from St Margaret.** [M03](landmarks/margaret/evidence.md) supports visible darkening at the tower and nave junction. The [2000+ decision](landmarks/margaret/versions/2026.md#decisions) records the estimated extent. The [generator](../packages/world/heritage.js) attaches the source to the modern mark. The [1955 study](landmarks/margaret/versions/1955.md) excludes it. A [regression test](../tests/mineral.test.js) protects that separation while the plaster technique improves both periods.

The landmark checker validates the records offline. The Lab publishes selected camera references. Automatic provenance for every generated property and a village-wide research queue remain G14 and G19 work.

## How to contribute

[Scope](#1-identify-the-change) · [Research](#2-inspect-and-register-evidence) · [Decisions](#3-record-the-decision-for-the-right-period) · [Landmarks](#landmark-evidence) · [Assets](#4-build-and-connect-the-asset) · [Checks](#5-verify-and-record-the-result)

### 1. Identify the change

Set the [goal and handoff](#choose-a-goal) and choose the smallest [visit](worlds.md) that exercises it. Fetch and merge the latest shared main branch, preserving other agents' work. Identify the feature, physical state, affected callers, periods and comparison views. Choose the smallest reusable change using the table above. Capture a baseline before editing geometry or appearance. Keep a second view independent of fitting where possible.

### 2. Inspect and register evidence

Search both languages with `node research/find.mjs LM-117-7866` or a place and year. Look for contrary evidence. Open the original sources and verify the subject, date basis, visible area, obstructions and credits. Distinguish construction, event, capture, restoration, recollection and publication dates. Record what a single angle cannot establish.

Add a source once to each language using the [research row format](../research/README.md#add-a-source). Preserve the ID, type, ordered URLs and original credit. Link to the publisher and identify the page, crop, shot or map position. Keep third-party images, video, personal records, family relationships and restricted archive data out of the repository. A citation conveys no permission to use image pixels in textures.

#### Survey ordinary streets before designing a family

Use [Photos](https://zborov-lab.bodikp.chatgpt.site/photos.html?use=Form) for the full review and the [2026 design studies](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build) for the parts, evidence and known gaps. `npm run build:images` produces both `dist/images.json` and `dist/survey.json` offline. The latter maps the [class vocabulary](../tools/discovery/classes.mjs) to reviewed IDs and contains the selected examples and checks. The earlier field survey remains reproducible with `npm run discover`. It includes older Street View studies and address estimates. Keep them outside this design sample.

The earlier [street register](../research/streets/README.md) retains 24 distinct reviewed side positions on six streets and six reserved positions. Its 24 road views and 21 local photographs overlap the inventory. Keep heading, pitch, field of view and original camera labels with those records. Look for independent, permitted side views on Podhradie, Zákutie and Krátky rad. The six footprint groups are search filters across all building uses. The 2025 roof tones describe colour alone.

**G21 · Register first.** Put each image, crop, cited page or gallery in the [inventory](../evidence/images/README.md). Give it one stable ID, use an alias for a second name and retain the parent of a crop. A gallery is a lead. Register a particular image before using it. Review links and rights at the source. Record supported features in both research languages before a modelling decision. A reference does not grant rights to reproduce pixels.

**G22 · Screen, then describe what matters.** The first pass screened thumbnails, photographs and cited pages for utility to the modern village. The inventory has 2,164 records outside Google Street View. Of these, 2,142 could be inspected. Twelve gallery indexes link to collections. The ten cited records from *Monument revue* 1/2014 were unavailable. Keep those ten out of the analysis until the pages can be inspected. Exclude all 78 Street View links, including derived crops, from the new work.

| Use in the first pass | Records | Interpretation |
| --- | ---: | --- |
| House form | 72 | 36 groups of related shots, sometimes showing several buildings. No verified household count. |
| Detail | 105 | Parts, finishes, joins and planting, including some civic structures. |
| Setting | 64 | Street edges, approaches, landscape and the relation between them. |
| Historical | 78 | Separate dated, undated and regional precedents. Check the scope of each note. |
| Comparison | 105 | Material, farm and tree examples. A comparison cannot establish the local product or species. |
| Other context | 1,718 | Events, castle views, other interiors, distant approaches and similar subjects screened without a detailed feature claim. |

- Add observations in [local.json](../evidence/survey/local.json) or [road.json](../evidence/survey/road.json). Keys are canonical IDs. Space-separated IDs can share one note when the same feature is visible. Reuse existing ZS, tree and material references through the [compiler](../tools/discovery/survey.mjs). Use `group` to keep repeated or nearby views together for evaluation. A group is never a parcel ID.
- Keep IDs inspected only for context in [screening.json](../evidence/survey/screening.json). Move their IDs when adding detailed notes. Unseen additions are pending. Never infer inspection from a filename or collection. Record historical applicability with `periods`. An empty array leaves applicability open. Modern references default to the 2026 study, even when the source date is earlier or unknown. A 2011 roof cannot confirm its survival in 2026.
- The main Panoramax pass on 24 August 2024 contributed 42 form views in 22 groups, 56 details and 45 settings. Another 132 approach views were screened as context. Municipal frames MUN-6600 through MUN-6613 show the same end wall. Flood views may support opening arrangements while the ground is hidden. Never count a photo as one draw from the village.
- Maintain [requirements](../tools/discovery/requirements.mjs) separately from observations. For each proposal give visible examples from at least two view groups, parameters and a check. The 19 modern house presets are possible implementation starting points. Several rely on older Street View studies. Re-establish relevant visual choices from the new evidence before adopting them. A template name carries no evidence.

**G24 · Test reusable parts on several buildings.** The [five house studies](../assets/architecture/catalog.js) share [openings and roof parts](../assets/architecture/components.js), [metric finishes](../assets/materials/architecture.js) and [frontages](../assets/scenes/exterior.js). They cover the gable end, long eaves, low hip and projecting room. The fifth, a full upper floor, is provisional. Use the [house controls](https://zborov-lab.bodikp.chatgpt.site/houses.html#g24-end) to vary width, depth, covering, frame and openings. A house needs only a template ID, width and depth. Pass dated, sourced changes through `resolveHouse`. The sampler skips these studies. No village distribution or individual address follows from their example dimensions.

- The [review](../tools/discovery/review.mjs) compares the five houses, eight surface groups and eight assemblies with 61 selected references. It names what carries across and where a feature is missing, hidden or inferred. There are also 12 checks from other groups in the same inventory. These groups were screened earlier. Reserve new streets for an independent evaluation.
- Distinguish a surface family from a finish recipe. For instance, the paving study uses an open-grid pattern, a shared unit paver, two tints of court blocks and a ceramic threshold. Use ratios to estimate repeats. Dimensions, wear, gloss and colours are provisional. No textures were cut from the listing photos.
- Test a change at several footprints and from both ends of a joined path. Keep the step, gate opening, drain and road edge on the same geometry. Keep distinctive details optional. Repeated views of one porch provide no evidence for using that porch across the village.
- Seek new local views first for paired loft lights, separately clad gables, single wide dormers and obscured ground floors. If a nearby Šariš village supplies a useful detail, register the source, locality and date as a regional comparison. Keep its frequency and address out of the Zborov sample.

**G25 · Reconstruct one scene across views.** The first [SNP study](https://zborov-lab.bodikp.chatgpt.site/discovery.html#snp) uses G7-01, G7-01-2 and G7-01-3. The listing identifies SNP. The parcel remains unresolved. [One local model](../assets/scenes/snp.js) supplies the street, yard and porch. The short end is at X = 0, the street wall at Z = 0 and the courtyard on +Z. Door and eye heights set an approximate scale. A joint perspective fit used roof corners, the fence turn, wall feet, posts and the garage door. The two eaves can differ in height. Cameras and layout are estimates. [Tests](../tests/studies.test.js) check framing against 16 annotated points in the 1024 × 768 images. This checks internal consistency only. Confirm the parcel independently before adding a map position. The render uses simplified surrounding masses, planting and lighting. Open the publisher links in the Lab for the source images and rights.

**Reproduce the checks.** Run `npm run build:images` and `node --test tests/studies.test.js tests/survey.test.js`. Generate the 32 views with `npm run render:survey` from the repository root using Blender 4.3 and Cycles. For builds without integrated denoising, set `OIDN_LIBRARY` as in [the household render instructions](household.md#reproduction--reprodukcia). A full render writes an input signature and file hashes to `exports/survey/index.json`. For quick iterations use a separate folder such as `SURVEY_OUTPUT=exports/trial npm run render:survey -- snp`. The Lab can also reuse an unchanged set from the previous release alongside `ZBOROV_G7_CACHE`. With no matching plates, development builds offer interactive views. For publication verify all 32 JPEGs before replacing a release.

**G33–35 · Complete residential plots.** Use the [existing survey viewer](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/property) to compare complete plots, inspect a reference and adjust the design in the village renderer. These are removable Lab studies. They have no place on the survey map. Follow the [same workflow](templates/modelling.md#residential-plots--g3335) for evidence, approval and review. Run `npm run render:properties` for the 12 additional cameras and verify `exports/properties/index.json` separately.

**Village expansion.** Preserve mapped geometry, fitted roof data, custom buildings and individually supported choices. For partial evidence, sample only unresolved features. First establish distinct residential frontages across several streets and check missing coverage. Hold out complete streets. For unobserved houses sample a compatible combination of form, openings, roof, boundary and planting conditioned on footprint proportions, height, use, setback and period where known. Pool sparse groups and compare predictions on the held-out streets. Use a stable seed per building and period, retain the distribution version and mark sampled choices as inferred. Replace each inferred value as evidence arrives. The first sample favours the main road and cannot set village-wide weights.

Run `node --test tests/images.test.js tests/discovery.test.js tests/survey.test.js` and `node research/find.mjs --check` when extending the survey.

### 3. Record the decision for the right period

Record the source ID, date basis, confidence and limits for each observed feature. Reuse the template's research for typical construction. Keep local evidence even when it confirms a default. A confirmed roof covering stays fixed when that default changes. A visually complete model can still have low historical confidence.

For most assets, record this in the existing catalogue, survey or study alongside the affected property. Use the following procedure for [all tracked landmarks](landmarks/README.md).

#### People and animals

Follow [Reviewing people and animals](life.md) for the Lab pilots. Register the exact camera, clip and time alongside the role, clothing or coat, and action. Record independent still and motion judgments separately. Keep controls and findings on the existing asset view. Use the [production cache instructions](../README.md#rebuild-the-people-and-hens) and run `npm run check:life` after a Lab build that changes these studies.

#### Landmark evidence

Follow **[Modelling a landmark](landmarks/modelling.md)** from the first image through camera fitting, shared materials, rendering, independent review and release. It includes the [period template](landmarks/modelling.md#period-template) and [judge prompt](landmarks/modelling.md#judge-prompt-v1). Keep the evidence and results for each building in its [inventory and period files](landmarks/README.md). Use **2000+** for a modern landmark brief that combines several visits. Identify the chosen state of each feature and retain the source dates. The village year selects the model used for the camera fit.

Keep the parity brief short. For a whole building, include the setting, interiors, furnishings and temporary states. Separate what can be measured from what must be checked visually. Give reviewers every candidate image, including duplicates, contrary evidence and undated records. Link a per-image observation or access gap by canonical ID, as in the [Košice review](../kosice/evidence/cathedral-review.tsv). Record the comparison verdicts separately for each view and output. A thumbnail check establishes the visible subject only.

### 4. Build and connect the asset

Follow the [module boundaries](architecture.md#ownership). Keep the [asset needs list](../assets/needed.md) for specific missing parts. For each new or changed asset, provide what applies from this list.

| Responsibility | What to supply |
| --- | --- |
| Asset | Stable ID, English and Slovak labels, date range, seed, dimensions in metres, Y up, footprint, attachment axes and named anchors. A fence accepts endpoints, heights and openings. |
| Material | Follow the [shared material workflow](materials.md). Reuse [finishes](../assets/materials/catalog.js) and [blend fields](../assets/materials/tile.js). Specify physical repeat size, sRGB base colour, linear OpenGL +Y normals, occlusion, roughness, height and metalness as appropriate. The current packed blue channel carries height. Preserve roof and board direction. |
| World | Resolve dated choices and placement. Build connections and collision from the same dimensions and anchors. Record source ID, date, licence and confidence separately for shape, material and placement. |
| Renderer | Consume one deterministic asset with indexed geometry, normals, UVs and recoverable vertex tints. Separate opaque, cutout and transparent parts. Control visibility, streaming and detail without changing the underlying asset ID, alignment or collision. |

### 5. Verify and record the result

Compare the default, a specific override and a second location that uses the same part. Check that changes propagate, overrides survive and other periods stay intact. Use the same resolved source for the Lab, visitor world and offline comparisons. Distinguish a standalone Lab study from a change available in the village.

For street parts, inspect a 10 m strip with a corner and opening at 2, 8 and 25 m. Walk both directions. Check repetition, shimmer, ground contact, shadows, gates and grass clearance. Record the seed, dimensions, repeatable view, triangle count, draw calls and texture bytes.

For landmarks, compare at the registered pose, crop, aspect and door state. Record checked regions, exclusions, residuals and independent views separately. Count repeated crops of one capture once. Update **Decisions** and **Review** in each affected period file in the same change. Include the revision or working base, changed component, discrepancies and next evidence needed. Keep earlier disagreements visible. Mark unchecked work provisional and say why.

Run checks from the repository root with Node 24 and Python 3. Use `npm ci` for a clean install from the lockfile.

| Scope | Checks |
| --- | --- |
| Shared changes | Review the diff, run `npm test` and `npm run check:privacy`. |
| Sources and landmark decisions | `node research/find.mjs --check` and `npm run check:evidence` without `--write`. Verify rights and visual claims manually. |
| Building templates | `npm run check:templates`, review both outputs with [Template Judge v1](templates/modelling.md#template-judge-v1) and record the adoption decision. |
| Landmark cameras and finishes | [Camera register](photo-lab.md#maintain-the-register), `node --test tests/landmarks.test.js tests/mineral.test.js` and [lighting checks](photo-lab.md#check-the-surfaces-and-lighting). |
| People and animals | `npm run check:life` with the packed inputs and the [still and motion review](life.md#procedure) for affected actions. |
| World geometry or street | `npm run check:world` and, after building the Lab, `npm run check:street` for Duklianska. |
| Shared visit or engine | After building the Lab, `npm run check:visit` for the [Lab and a temporary visitor build](architecture.md#regression-checks). Follow the [visit-specific checks](worlds.md#run-the-checks). |
| Rendering | Use the [same-view comparison](rendering.md#render-from-the-same-view-in-cycles) and [route benchmark](duklianska-2026.md#checks-and-deployment). A CPU check cannot establish device frame rate. |

Turn an open question into a concrete next task, for example “Find a dated west view that distinguishes tiles from sheet joints.” Identify the affected period and what the answer would change.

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
