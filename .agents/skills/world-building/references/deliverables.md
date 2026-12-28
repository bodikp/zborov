# Files and ownership

Use the record for the work you are delivering. Keep source material, a reusable model and its placement separate. A research note or an experiment can stand alone. The [examples](examples.md) show a gate used twice in one visit.

## Locations

| Owner | Home for new work |
| --- | --- |
| Source collection | `evidence/{collections,maps,surveys}/<collection>/` with `sources.json`, `README.md` and any redistributable `files/`. [Source format](../../discovery/references/records.md#source-collection) |
| Thematic research | `research/<theme>/` for findings and citations. Existing paired tables have a [specific reader](../../discovery/references/collections.md). |
| Geography | `places/sk/{regions,districts,localities,areas}/<key>/README.md` for identity, names, aliases, extent, participating places, dates, evidence and open questions. Use `places/sk/` for the country. |
| Optional Lab listing | `places/sk/localities/<key>/lab.json` selects public photo IDs and existing study links. [Listing format](towns.md#adding-a-town-to-the-lab) |
| Reusable asset | `assets/<dotted/id/as/path>/`. Kinds are `materials`, `components`, `buildings`, `objects`, `infrastructure`, `vegetation`, `people`, `animals` and `activities`. |
| Unique landmark | `places/sk/localities/<key>/landmarks/<subject>/<state-if-distinct>/`. An area can own a crossing shared by two towns. Link it from both. |
| Lab scene | `scenes/studies/<id>/<state>/` or `scenes/locations/<place>/<id>/<state>/` |
| Visitor world | `worlds/sk/<place>/<era>/`. Each place and era has its own composition. |

## What the manifest supplies

Each [schema](../schemas/) describes an existing file. Use the required fields as a minimum for that record. Additional properties are welcome. Leave private implementation details in code. Keep a fact in the register or generator that already knows it. Derived Lab data belongs in the build.

| File | Use |
| --- | --- |
| [sources.json](../schemas/sources.schema.json) | Cite an original item once with its provenance and rights. Existing image inventories retain their own formats. |
| [evidence.json](../schemas/evidence.schema.json) | Select source IDs and uses for a subject. Explain an empty selection with a gap. Applies to selections only, including older scene selections. The [Zborov terrain grid](../../../../places/sk/localities/zborov/geo/evidence.json) has a different format. |
| [asset.json](../schemas/asset.schema.json) | Resolve a shared model or landmark, its implementation and controls. Use `{}` for fixed parameters. A named register resolves in [model-controls.mjs](../../../../tools/model-controls.mjs). |
| [cameras.json](../schemas/cameras.schema.json) | Optional [measurements](../../discovery/references/cameras.md) keyed by camera ID or a link to a register with selected IDs. Reuse a landmark's matches in a world. |
| [scene.json](../schemas/scene.schema.json) | Resolve instances and their transforms for a test or placement group. Supply frame, environment and views where needed. |
| [world.json](../schemas/world.schema.json) | Identify a place and era, its scene references, routes and defaults. Reference terrain, extent, local frame and access appropriate to the visit. |

Use a Draft 2020-12 validator for individual files. Run `npm run check:records` for the repository's existing source, asset, evidence, review and linkage checks at handoff. Cross-file checks cover facts a schema alone cannot verify, such as whether a source exists or a camera belongs to an asset.

## Files for an asset or a world

A proposed [world target](../SKILL.md#world-target) can stand alone in the place and era directory. Add `asset-needs.md` when assembly starts. Create the manifest, evidence selection and review as the work they describe becomes available.

For a finished, reviewed subject keep its manifest beside the following records.

- Assets and landmarks use [brief.md](../assets/brief.md) for scope, era, viewing distance and [quality goals](quality.md#quality-goals).
- Each world requires [target.md](../SKILL.md#world-target) for the intended visit, extent, property treatments, quality goals and validation evidence, plus [asset-needs.md](../../assembly/SKILL.md#asset-needs) for the assembly agent’s evidence-linked findings for that place and era.
- [evidence.json](../../discovery/references/records.md#selection-for-an-asset-or-world) cites the selected evidence. Keep detailed findings and uncertainties in linked notes.
- [review.md](../../review/assets/review.md) summarizes the [current decision](../../review/references/assessment.md) and links earlier trials. Scope findings to the revision actually inspected.

The Lab can show a draft while these records are incomplete. Keep working notes local. Never manufacture a source, camera or score for a draft.

## Files for a Lab scene

A [test composition](scenes.md) can use `scene.json` alone. No brief, selection, camera register or score is needed. Attribute findings to the asset or visit. The [world reader](../../../../tools/reconstruction.mjs) also uses scene records for groups of placements. That does not require building a public test page.

## Asset identity

Use one stable, hierarchical ID per independently selected and reviewed model. The first segment identifies its kind. Examples include `building.modern.garage.single`, `vegetation.tree.oak` and `landmark.sk.zborov.makovica.1680`. Put applicability in the brief. Give an independently evidenced historical reconstruction its own ID. Keep implementation revision in Git and previous ID spellings as lookup aliases. Renderer keys, file formats, preset labels and placement IDs have local scope.

- The [registry](../../../../packages/catalogue/registry.js) resolves defaults, a named preset and sparse overrides in that order. A fixed selector belongs in `entry.key`. Record editable controls with their types, units, choices or bounds. Keep implementation services such as render batches private.
- Resolve reusable finishes through asset-valued parameters. Distinguish actual selected materials from compatible alternatives. Preserve the local source and date for overrides. A template precedent does not establish an individual address.
- A composed model or scene gives each occurrence a local ID and a canonical asset reference. Supply its placement, preset and sparse parameters as needed. Attach to a named local support with `on`. For generated populations expose the deterministic selections and their parents instead of maintaining parallel hand-written inventories. Preserve seeds.
- Review the whole subject once. Keep integral walls, baked outputs and private helpers local. A shared item can have its own evidence and review. Retain superseded bundle decisions as history. Compare the assembled result at representative placements before claiming parity.

### Look up a model

Search the [Lab catalogue](https://zborov-lab.bodikp.chatgpt.site/reviews.html) or use `npm run inspect:asset -- building.modern.garage.single` after building. Try `vegetation.tree.oak oak-medium-b` for a preset or `50952066 2026` for a placement. Report actual choices made by generators through the [usage reader](../../../../tools/catalogue.mjs). Run `npm run check:catalogue` after changing those joins. Lab views inherit [defaults](../../../../apps/asset-lab/views.json). List only additional supported views on the asset.

### Semantic part IDs

Decomposition is a way to study the subject. Use ordinary names, sketches or existing paths. It needs no new IDs, schemas or records. Preserve the existing semantic hierarchy, rooted at the registered asset. For example, `landmark.sk.kosice.ke-elisabeth` names one model within the geographic scope `sk.kosice.ke-elisabeth`. Existing paths can run from space to assembly to detail, such as `landmark.sk.kosice.ke-elisabeth.interior.gallery.west.organ`. Keep an integral part under the same asset review. Record the subject a camera tests separately from the part its centre ray hits. Both are useful when a pier blocks a pulpit.

Keep shared recipes outside town paths. For example `material.glass.leaded.coloured` belongs to the shared finish library across towns. Preserve public model keys, source IDs, camera links and existing catalogue IDs. Keep coordinates, translations, material slots and mesh order out of part paths. Check the generated geometry and exports when changing a path. See the [cathedral example](../../../../places/sk/localities/kosice/landmarks/ke-elisabeth/README.md).

## Publication boundaries

The repository is public. Authoring records must be safe to commit even if excluded from the Lab. Keep private or restricted sources, raw survey data, consent records, credentials and unlicensed media outside Git and both builds. Store ordinary trial renders, working Blender files and caches in ignored `exports/` or authorized external storage, separated by subject, state and revision. Keep a durable locator or reproduction recipe with the verdict.

The [Lab file list](../../../../tools/lab-files.mjs) copies browser files at the app root, credited public photos and selected flat runtime folders. Nested `src/`, `history/`, `files/`, internal notes and trial folders are outside this copy. Provide an explicit export for reviewed runtime resources. Review audience and rights before adding any public field, link, import or copied file. The [visitor builder](../../../../tools/build-zborov.py) bundles imports separately. Author changes in source. The Lab output is `dist/` and the visitor output is `exports/site-zborov/`.

## Current readers

The [place index](../../../../places/sk/README.md) links the [landmark records](../../../../places/sk/landmarks.md), [research collections](../../../../evidence/README.md), [shared assets](../../../../assets/README.md), [Lab scenes](../../../../scenes/README.md) and [worlds](../../../../worlds/README.md). The [record reader](../../../../tools/reconstruction.mjs) resolves canonical asset IDs, scene states and place–era pairs. A module reference uses a repository path followed by a hash and a named export or registry key. Asset entry paths and camera registers are relative to the owning file.

For an existing runtime family, its parameter registry owns the individual variants. Keep each subject’s brief, evidence and review together, including contrary judgments. A scene owns the placement and any public study card. Retain runtime keys and deep links. The [place builder](../../../../tools/build-places.mjs) projects opted-in study titles and links. The [visitor adapter](../../../../tools/visitor-plan.mjs) resolves the selected worlds into supported era controls and walk stations. Each renderer still needs a working implementation of the selected model or route.

St Margaret uses the stable key sk.zborov.margaret. Its [2000+ study](../../../../places/sk/localities/zborov/landmarks/margaret/2026/brief.md) occupies the 2026 model slot. The [1955 state](../../../../places/sk/localities/zborov/landmarks/margaret/1955/brief.md) uses a provisional exterior. Neither time label dates every input image.
