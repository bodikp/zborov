# Files and ownership

Paths start at the repository root. These are authoring records. Runtime entry points still need wiring to the existing catalogue, loader or world. A manifest by itself does not enable a placement.

## Locations

| Owner | Home for new work |
| --- | --- |
| Source collection | `evidence/{collections,maps,surveys}/<collection>/` with `sources.json`, `README.md` and any redistributable `files/`. [Source format](../../research-evidence/SKILL.md) |
| Thematic research | `research/<theme>/` for findings and citations. Existing paired tables have a [specific reader](../../research-evidence/references/collections.md). |
| Geography | `places/sk/{regions,districts,localities,areas}/<key>/README.md` for identity, names, aliases, extent, participating places, dates, evidence and open questions. Use `places/sk/` for the country. |
| Optional Lab listing | `places/sk/localities/<key>/lab.json` selects public photo IDs and existing study links. [Listing format](../../compose-scene/references/towns.md#adding-a-town-to-the-lab) |
| Reusable asset | `assets/<dotted/id/as/path>/`. Kinds are `materials`, `components`, `buildings`, `objects`, `infrastructure`, `vegetation`, `people`, `animals` and `activities`. |
| Unique landmark | `places/sk/localities/<key>/landmarks/<subject>/<state-if-distinct>/`. An area can own a crossing shared by two towns. Link it from both. |
| Lab scene | `scenes/studies/<id>/<state>/` or `scenes/locations/<place>/<id>/<state>/` |
| Visitor world | `worlds/sk/<place>/<era>/`. Each place and era has its own composition. |

## Asset identity

Use one stable, hierarchical ID per independently selected and reviewed model. The first segment identifies its kind. Examples include `building.modern.garage.single`, `vegetation.tree.oak` and `landmark.sk.zborov.makovica.1680`. Put applicability in the brief. Give an independently evidenced historical reconstruction its own ID. Keep implementation revision in Git and previous ID spellings as lookup aliases. Renderer keys, file formats, preset labels and placement IDs have local scope.

- The [registry](../../../../packages/catalogue/registry.js) resolves defaults, a named preset and sparse overrides in that order. A fixed selector belongs in `entry.key`. Record editable controls with their types, units, choices or bounds. Keep implementation services such as render batches private.
- Resolve reusable finishes through asset-valued parameters. Distinguish actual selected materials from compatible alternatives. Preserve the local source and date for overrides. A template precedent does not establish an individual address.
- A composed model or scene gives each occurrence a local ID and a canonical asset reference. Supply its placement, preset and sparse parameters as needed. Attach to a named local support with `on`. For generated populations expose the deterministic selections and their parents instead of maintaining parallel hand-written inventories. Preserve seeds.
- Review the whole subject once. Keep integral walls, baked outputs and private helpers local. A shared item can have its own evidence and review. Retain superseded bundle decisions as history. Compare the assembled result at representative placements before claiming parity.

### Look up a model

Use the [Lab catalogue](https://zborov-lab.bodikp.chatgpt.site/reviews.html) or inspect the built records locally. The catalogue is derived from the manifests and actual generators. Changes live in the owning files. The generated files stay in `dist/`.

- `npm run inspect:asset -- building.modern.garage.single` shows controls, eligible roof IDs, selected surfaces and placements. `npm run inspect:asset -- building.modern` lists that branch.
- `npm run inspect:asset -- vegetation.tree.oak oak-medium-b` resolves a named preset. The preset is scoped to the asset. A seed or a shape change is an instance setting.
- `npm run inspect:asset -- 50952066 2026` shows a footprint, fitted dimensions, selected roof and provenance of the material and colour. A footprint can instead identify a local or fallback builder. Preserve that distinction.
- `npm run inspect:asset -- landmark.sk.zborov.makovica.1680` lists local layers and rooms. A private detail stays local until it becomes independently selectable. For a furnished house the generated room occurrences also preserve each support, local ID, transform and layout.

Use the [control registers](../../../../tools/model-controls.mjs) for a repeated generator. Give a new register one name in the [schema](../../../../tools/asset.schema.json). If a builder selects children or surfaces procedurally, extend the [usage reader](../../../../tools/catalogue.mjs) to report the resolved choices. Include a route from the asset to the actual study or live preview. A compatible option alone is no evidence of use. Rebuild and run `npm run check:catalogue` to check the joins. Verify a real use visually. Keep a prior ID as an alias only if it still has exactly one meaning. An old group review remains historical and supplies no score to a new subject.

### Semantic part IDs

Decomposition is a way to study the subject. Use ordinary names, sketches or existing paths. It needs no new IDs, schemas or records. Preserve the existing semantic hierarchy, rooted at the registered asset. For example, `landmark.sk.kosice.ke-elisabeth` names one model within the geographic scope `sk.kosice.ke-elisabeth`. Existing paths can run from space to assembly to detail, such as `landmark.sk.kosice.ke-elisabeth.interior.gallery.west.organ`. Keep an integral part under the same asset review. Record the subject a camera tests separately from the part its centre ray hits. Both are useful when a pier blocks a pulpit.

Keep shared recipes outside town paths. For example `material.glass.leaded.coloured` belongs to the shared finish library across towns. Preserve public model keys, source IDs, camera links and existing catalogue IDs. Keep coordinates, translations, material slots and mesh order out of part paths. Check the generated geometry and exports when changing a path. See the [cathedral example](../../../../places/sk/localities/kosice/landmarks/ke-elisabeth/README.md).

See the [asset schema](../../../../tools/asset.schema.json) and run `npm run check:assets` for IDs, dependencies, building catalogue coverage and scene and world links. The checks cannot decide which creative choices deserve their own identities.

## Files for an asset or a world

- **[brief.md](../assets/brief.md)** has YAML fields `id`, `era`, `scope` (one geographic ID or a list), `viewing` and `target` with numeric `accuracy`, `realism` and `coverage` from [the scale](../SKILL.md#quality-goals). State the intended use and limits in unrestricted prose. Keep the brief short. Link detailed reasoning, dated sources, confidence and alternatives from the relevant evidence or working notes. A brief can cover a group of variants.
- **evidence.json** assigns [selected evidence](../../research-evidence/SKILL.md#selection-for-an-asset-or-world) to the asset or world. Select sources for the asset’s appearance and behaviour or the world’s dated placements and relationships. Cite existing IDs. Explain any gap, for example `{"sources":[],"gap":"No dated accounts of this crossing located yet."}`.
- **[review.md](../../review-reconstruction/assets/review.md)** holds one decision per asset or place and era at a named revision. For an asset keep the overall decision and [per-camera renderer scores](../../review-reconstruction/SKILL.md#asset-review-record) together in the one file. A world reviewer can add local ratings in the prose. Summarize the latest decision. Link earlier trials and disagreements in [round notes](../../review-reconstruction/SKILL.md#working-checks-and-final-review). Cite outputs by an authorized location or a reproduction recipe. Never require a private reference to be published.
- **cameras.json** is optional. Store [camera matches](../../calibrate-camera/SKILL.md) or reference one existing register and stable view IDs. In a world store only additional matches. Derive inherited landmark cameras from the asset and placement.
- **asset.json** or **world.json** describes the implementation below. A research-only record needs no model, empty directories or rating.

## Files for a Lab scene

Deliver **scene.json**. An optional `README.md` can explain how to use the test and cite sources for the setup. A scene needs no brief, evidence selection, camera register or review. Its design views live in the manifest. Refer to actual matches by owner and camera ID. Keep older scene notes and evidence accessible for provenance. Exclude legacy scene targets and verdicts from scorecards.

## What the manifest supplies

| File | Contents |
| --- | --- |
| `asset.json` | `id`, `kind`, `entry` (relative path, export and optional fixed key or year), `parameters` (named register or inline controls with types, units, defaults, bounds or choices), `children` (when composing assets). Include frame, anchors, seed, outputs and fallbacks as applicable. Editable sources in `src/` and runtime resources in `files/` may be shared or referenced by path. For ignored or licensed files keep the source, rights, revision and build recipe. |
| `scene.json` | `id`, `version`, `entry` (repository path and export), `frame` (origin, units, axes and datum), `instances` (instance ID, asset ID, transform, optional preset and sparse parameters), `environment` (light, time, ground and seed where used), `views` (stable camera or route IDs and definitions). Supply a local extent for a real place. A deterministic placement recipe with stable generated IDs can stand in for repeated instances. |
| `world.json` | `id`, `place`, `era`, `extent` (boundary or named footprint), `frame`, `terrain` (source and datum), `scenes` (IDs, states and transforms resolving the placed assets), `routes` (entries, stops, permitted actions and limits), `defaults` (applicable regional and era choices). Link local overrides, navigation, collision, fallbacks and the visitor entry point. Keep the reviewer’s geographic breakdown out of the manifest. |

See [a gate, scene and world example](examples.md). Keep JSON small. A field can reference its canonical definition in an existing module or register when that definition already lives there. Specify how to resolve the reference. Use an empty array or object for a genuinely empty set.

## Publication boundaries

The repository is public. Authoring records must be safe to commit even if excluded from the Lab. Keep private or restricted sources, raw survey data, consent records, credentials and unlicensed media outside Git and both builds. Store ordinary trial renders, working Blender files and caches in ignored `exports/` or authorized external storage, separated by subject, state and revision. Keep a durable locator or reproduction recipe with the verdict.

The [Lab file list](../../../../tools/lab-files.mjs) copies browser files at the app root, credited public photos and selected flat runtime folders. Nested `src/`, `history/`, `files/`, internal notes and trial folders are outside this copy. Provide an explicit export for reviewed runtime resources. Review audience and rights before adding any public field, link, import or copied file. The [visitor builder](../../../../tools/build-zborov.py) bundles imports separately. Author changes in source. The Lab output is `dist/` and the visitor output is `exports/site-zborov/`.

## Current readers

The [place index](../../../../places/sk/README.md) links the [landmark records](../../../../places/sk/landmarks.md), [research collections](../../../../evidence/README.md), [shared assets](../../../../assets/README.md), [Lab scenes](../../../../scenes/README.md) and [worlds](../../../../worlds/README.md). The [record reader](../../../../tools/reconstruction.mjs) resolves canonical asset IDs, scene states and place–era pairs. A module reference uses a repository path followed by a hash and a named export or registry key. Asset entry paths and camera registers are relative to the owning file.

For an existing runtime family, its parameter registry owns the individual variants. Keep each subject’s brief, evidence and review together, including contrary judgments. A scene owns the placement and any public study card. Retain runtime keys and deep links. The [place builder](../../../../tools/build-places.mjs) projects opted-in study titles and links. The [visitor adapter](../../../../tools/visitor-plan.mjs) resolves the selected worlds into supported era controls and walk stations. Each renderer still needs a working implementation of the selected model or route.

St Margaret uses the stable key sk.zborov.margaret. Its [2000+ study](../../../../places/sk/localities/zborov/landmarks/margaret/2026/brief.md) occupies the 2026 model slot. The [1955 state](../../../../places/sk/localities/zborov/landmarks/margaret/1955/brief.md) uses a provisional exterior. Neither time label dates every input image.
