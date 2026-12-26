# How we build Zborov

**Describe a place once. Let shared templates fill the gaps. Keep the evidence for every exception.** An improvement to a window, a roof or a tree should reach every compatible instance on the next build, whether you visit it in the Lab or walk past it in the village.

This is the shared guide for contributors and agents. Keep the working procedure here. Keep observations, individual decisions and measurements in the records linked below.

[House example](#start-with-a-house) · [Where a change belongs](#decide-where-a-change-belongs) · [G14–G20](#roadmap) · [Existing provenance](#existing-provenance) · [How to contribute](#how-to-contribute) · [Release](#shared-releases)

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
| 115 Photo Lab records | [View register](../assets/scenes/landmark-views.json) and [camera guide](photo-lab.md#coverage) | 36 fitted, 36 estimated and 43 unplaced. Fit measures agreement at control points. A fit alone cannot establish historical accuracy. |

The visitor model has 1680, 1955 and 2026 views. The [1910 St Sophia study](landmarks/sophia/versions/1910.md) records hypotheses. The Lab's 1910 and 1950 farmsteads are illustrative. Keep [proposed study dates](../research/methods/periods.md) distinct from released periods and from the dates of individual sources.

**Example from St Margaret.** [M03](landmarks/margaret/evidence.md) supports visible darkening at the tower and nave junction. The [2026 decision](landmarks/margaret/versions/2026.md#decisions) records the estimated extent. The [generator](../packages/world/heritage.js) attaches the source to the modern mark. The [1955 study](landmarks/margaret/versions/1955.md) excludes it. A [regression test](../tests/mineral.test.js) protects that separation while the plaster technique improves both periods.

The landmark checker validates the records offline. The Lab publishes selected camera references. Automatic provenance for every generated property and a village-wide research queue remain G14 and G19 work.

## How to contribute

[Scope](#1-identify-the-change) · [Research](#2-inspect-and-register-evidence) · [Decisions](#3-record-the-decision-for-the-right-period) · [Landmarks](#landmark-evidence) · [Assets](#4-build-and-connect-the-asset) · [Checks](#5-verify-and-record-the-result)

### 1. Identify the change

Fetch and merge the latest shared main branch, preserving other agents' work. Identify the feature, physical state, affected callers, periods and comparison views. Choose the smallest reusable change using the table above. Capture a baseline before editing geometry or appearance. Keep a second view independent of fitting where possible.

### 2. Inspect and register evidence

Search both languages with `node research/find.mjs LM-117-7866` or a place and year. Look for contrary evidence. Open the original sources and verify the subject, date basis, visible area, obstructions and credits. Distinguish construction, event, capture, restoration, recollection and publication dates. Record what a single angle cannot establish.

Add a source once to each language using the [research row format](../research/README.md#add-a-source). Preserve the ID, type, ordered URLs and original credit. Link to the publisher and identify the page, crop, shot or map position. Keep third-party images, video, personal records, family relationships and restricted archive data out of the repository. A citation conveys no permission to use image pixels in textures.

#### Survey ordinary streets before designing a family

Open the [village survey](https://zborov-lab.bodikp.chatgpt.site/discovery.html) or run `npm run discover` for the JSON and five CSV tables in `dist/`. The normal Lab build includes the survey. The [source comparison](../tools/discovery/sources.mjs) records which services yielded usable local views.

1. **Choose cameras.** Sample across streets, both sides, footprint proportions, setback and degree of screening. Prefer dated, side-facing panoramas for frontages. Keep the forward Panoramax pass for boundaries, drainage, verge and road continuity. Save the ID, date, heading, pitch and field of view in the [street register](../research/streets/README.md) and its Slovak counterpart. Verify redirects and camera labels. A target number can point at a neighbour, a church or a shared roof.
2. **Describe what is visible.** Add the frame to [views](../tools/discovery/views.mjs), including its role, visible features, spatial relationships, hidden parts and a concrete reconstruction check. Index other photographs and earlier descriptions in [evidence](../tools/discovery/evidence.mjs). Keep shot, address and precedent separate. For example, SV-040 shows a shared ridge with two different coverings and fences. Preserve both changes even if the massing repeats. SV-077 shows two distinct houses with related profiles and different plinths.
3. **Compare across the sample.** Use [classes](../tools/discovery/classes.mjs) for surfaces, applications, parts, planting and independently variable aspects of form. A material recipe is a candidate until a source supports that identification. The 2025 roof tones describe colour. The six footprint groups are search filters based on proportions and fill, across all building uses. Neither assigns a house type. Earlier front estimates stay separate from observations. For the 1910s and 1950s use dated local records first, then labelled regional comparisons. Do not project a current renovation backwards.
4. **Freeze the sample before modelling.** The first pass has 24 distinct side-view positions on six streets, including 16 frontages, three details, two screened views and three context views. The 24 road frames and 21 local photographs are separate. Counts measure references, including repeated subjects. They cannot estimate village prevalence. Find confirmed side angles on Podhradie, Zákutie and Krátky rad next. Prioritise a new appearance or arrangement that the current set cannot describe.
5. **Test after design approval.** For each selected camera, compare the visible silhouette, opening rhythm, covering changes, stairs, gate and drive connections, street edge and planting layers. Record a pass, a missing feature or a missing relationship for every visible item. Leave occluded areas unknown. Require all visible checks to pass using shared parts before declaring the sample covered. Then inspect the six reserved camera positions separately, record failures before adding variants and expand the set. Earlier notes can exist for those addresses, so this tests transfer to a new angle. The inventory itself claims no reconstruction passes.

Run `node --test tests/discovery.test.js` and `node research/find.mjs --check` after adding evidence. Review per-street coverage, source links and examples with no local support. Keep raw third-party images outside the repository and never assume rights to build textures or geometry from linked imagery.

### 3. Record the decision for the right period

Record the source ID, date basis, confidence and limits for each observed feature. Reuse the template's research for typical construction. Keep local evidence even when it confirms a default. A confirmed roof covering stays fixed when that default changes. A visually complete model can still have low historical confidence.

For most assets, record this in the existing catalogue, survey or study alongside the affected property. Use the following procedure for [all tracked landmarks](landmarks/README.md).

#### Landmark evidence

Open the [inventory and every affected period file](landmarks/README.md) before changing geometry, materials, furnishings or placement. Add new observations to the inventory as `| ID | Observation and limits |`. Run `npm run check:evidence -- --write` to refresh links, dates and camera labels. It preserves the observation and reports incomplete selections until all versions account for the ID. A dash means there is no camera record for this landmark. **Unplaced** means the study carries the record but lacks a pose.

In **Source selection**, classify every inventory ID for every affected state, including unavailable and contrary sources. Group space-separated IDs only when their limits agree. A source may support several features. Split them when the checks differ.

| Use | Meaning for this feature and period |
| --- | --- |
| Compare | Check the named stable features at a fitted camera for this state. Photo Lab fits belong to the 2026 shell. A [local study fit](landmarks/README.md#checking-a-camera) belongs to the year of that study. |
| Partial | Check only the visible part of a fitted view. Write “Ignore …” or “Exclude …” in Limits and mask those areas before measuring errors. |
| Support | Specify a constraint from a plan, date, detail or analogy without claiming an overlay match. |
| Context | Explain surroundings or changes. No independent justification for a model choice. |
| Exclude | State why the evidence does not apply, such as a replacement roof. |
| Pending | Identify the missing step, such as retrieval, dating, rights or room identification. Leave the claim open. |

For video, keep one parent ID and a row per useful shot. For supporting uses include a positive time range such as `00:01:12–00:01:18` in Feature or Limits. Describe motion, cuts, visibility and the selected frame. A matched still needs its own crop and calibration.

Before modelling, enter the proposed choice in **Decisions**. Cite only Compare, Partial or Support sources. Separate what is visible, inferred and artistic. Explain confidence, contrary evidence and what would change the decision. For example, R36 allows a partial check around scaffolding. The likely pre-fire roof in S01 can support the 1955 study despite its fitted camera belonging to a different state.

<details>
<summary>Starting a new landmark period</summary>

Use Git history for revisions within a state. For a different physical state, add `docs/landmarks/<site>/versions/<state>.md` and link it from both the inventory and landmark index. Replace the example rows and classify every inventory ID.

```md
## Source selection

| Sources | Use | Feature | Limits |
| --- | --- | --- | --- |
| ID | Support | Visible feature or figure | Date basis and uncertainty |

## Decisions

| Feature | Sources | Model choice | Confidence and reason | Verification or gap |
| --- | --- | --- | --- | --- |
| Component | ID | Proposed or existing action | Evidence for and against | Independent check or missing view |

## Review

Record the model and revision, observations, discrepancies and remaining work.
```

</details>

### 4. Build and connect the asset

Follow the [module boundaries](architecture.md#ownership). Keep the [asset needs list](../assets/needed.md) for specific missing parts. For each new or changed asset, provide what applies from this list.

| Responsibility | What to supply |
| --- | --- |
| Asset | Stable ID, English and Slovak labels, date range, seed, dimensions in metres, Y up, footprint, attachment axes and named anchors. A fence accepts endpoints, heights and openings. |
| Material | Reuse [finishes](../assets/materials/catalog.js) and [blend fields](../assets/materials/tile.js). Specify physical repeat size, sRGB base colour, linear OpenGL +Y normals, occlusion, roughness, height and metalness as appropriate. The current packed blue channel carries height. Preserve roof and board direction. |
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
| Landmark cameras and finishes | [Camera register](photo-lab.md#maintain-the-register), `node --test tests/landmarks.test.js tests/mineral.test.js` and [lighting checks](photo-lab.md#check-the-surfaces-and-lighting). |
| World geometry or street | `npm run check:world` and, after building the Lab, `npm run check:street` for the upgraded street. |
| Rendering | Use the [same-view comparison](rendering.md#render-from-the-same-view-in-cycles) and [route benchmark](duklianska-2026.md#checks-and-deployment). A CPU check cannot establish device frame rate. |

Turn an open question into a concrete next task, for example “Find a dated west view that distinguishes tiles from sheet joints.” Identify the affected period and what the answer would change.

## Shared releases

Unless the user specifies another workflow, finish every repository change on shared `main` and redeploy the existing [Asset Lab](https://zborov-lab.bodikp.chatgpt.site/). GitHub records the source. Sites publishes a separate build.

1. **Integrate and push.** Fetch `origin/main` and merge it into `main`. Preserve other contributors’ work, review the staged diff and commit only this task. Push to `origin/main`. If the branch advances, fetch, merge, retest and retry. Never force-push shared work.
2. **Prepare the full Lab.** Restore matching [Cycles plates and light maps](household.md#reproduction--reprodukcia), [G7 pairs](g7.md#reproduction--reprodukcia) and [G8 views](g8.md#reproduce). Regenerate stale inputs with `npm run cycles`, `npm run render:g7` or `npm run render:g8` as needed. For a matching G7 cache, set `ZBOROV_G7_CACHE` to the previous release's absolute `dist/world` path.
3. **Build the pushed revision.** Run `npm run build -- "$(git rev-parse HEAD)"`, then `npm run check:plates` and `npm run check:daylight`. Confirm `dist/revision.json` and preserve the full gallery of 90 plates, 30 light maps, five G7 pairs and seven G8 views. Compare the media with the previous release.
4. **Publish safely.** Recheck GitHub, the current Site version and the [live revision](https://zborov-lab.bodikp.chatgpt.site/revision.json) immediately before publishing. Keep a newer deployment that includes this work. If shared main has advanced, integrate and rebuild. Publish only the verified `dist/` to the existing Lab, preserving its audience. Keep the Site checkout, manifest and credentials outside the source repository.
5. **Verify and hand off.** Match the live revision to GitHub. Report the commit, affected Lab view, checks, scope and remaining uncertainty. If a rollback is requested, rebuild the selected prior revision with matching media.

### Separate visitor release

When a visitor release is requested, open the existing restricted Site in a separate checkout. Use its [authorised archive inputs](architecture.md#full-release-inputs). Set `ZBOROV_ARCHIVE` to that checkout and `REVISION` to the shared GitHub commit. Run `npm run build:zborov` and the [immersive regression checks](architecture.md#regression-checks). Keep `sync:world` out of deployment.

Verify the revision and `archive: true` in `exports/site-zborov/revision.json`. Compare the media inventory with the previous release before replacing the visitor Site's `dist/`. Preserve its other files and restricted audience. Recheck the remote revision and current Site version before publishing and confirm the live revision afterwards.
