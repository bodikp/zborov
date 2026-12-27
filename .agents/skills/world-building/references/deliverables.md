# Files and ownership

Paths start at the repository root. These are authoring records. Runtime entry points still need wiring to the existing catalogue, loader or world. A manifest by itself does not enable a placement.

## Locations

| Owner | Home for new work |
| --- | --- |
| Source collection | `evidence/{collections,maps,surveys}/<collection>/` with `sources.json`, `README.md` and any redistributable `files/`. [Source format](../../research-evidence/SKILL.md) |
| Thematic research | `research/<theme>/` for findings and citations. Existing paired tables have a [specific reader](../../research-evidence/references/collections.md). |
| Geography | `places/sk/{regions,districts,localities,areas}/<key>/README.md` for identity, names, aliases, extent, participating places, dates, evidence and open questions. Use `places/sk/` for the country. |
| Optional Lab listing | `places/sk/localities/<key>/lab.json` selects public photo IDs and existing study links. [Listing format](../../compose-scene/references/towns.md#adding-a-town-to-the-lab) |
| Reusable asset | `assets/<kind>/<id>/versions/<state>/`. Kinds are `materials`, `components`, `buildings`, `objects`, `infrastructure`, `vegetation`, `people`, `animals` and `activities`. |
| Unique landmark | `places/sk/localities/<key>/landmarks/<id>/versions/<state>/`. An area can own a crossing shared by two towns. Link it from both. |
| Lab scene | `scenes/studies/<id>/<state>/` or `scenes/locations/<place>/<id>/<state>/` |
| Visitor world | `worlds/sk/<place>/<era>/`. Each place and era has its own composition. |

For assets and landmarks the subject directory above `versions/` owns shared `src/`, `files/` and a `README.md` indexing the identity, states and evidence collection IDs. Share code across states. A stable `base` state is enough for an unchanged recipe. Prefer lower-case stable keys for new work and preserve existing case-sensitive runtime IDs such as `H1`. Keep source, subject, version, instance, shot and camera IDs distinct. Labels, list order and coordinates make poor IDs.

## Asset identity

Give each independently selectable model one stable ID. Use `id@version` for its brief, evidence and review. Share generators freely. A catalogue, a module, a collection of placements or an assembly test has no asset score. Keep a castle and its integral parts together when the castle is the model.

| What changes | What to record |
| --- | --- |
| Which model | Separate identities such as `cart-barn`, `byre` and `single`. A shared builder selects a fixed model with `entry.key`. Reuse the runtime key as the ID when unambiguous. For example the cottage uses `garden-cottage` with key `garden` because vegetation already owns `garden`. |
| Physical state of the same model | Keep the ID and add another version when the represented state needs separate evidence or review. A world can reuse a shared version. A code revision alone does not change the version. |
| Width, finish, seed, pose or preset | Use the version’s parameter registry and optional named `variants`. For example `H1A` through `H1C` are selectable presets of `H1@base`. Identify which were inspected in the review. |
| Where it appears | Select `asset` and `version` under a distinct scene instance ID. The 1955 village recipe uses `cart-barn@1955` for multiple placements including `H44`. That placement ID belongs to the village. |

### Semantic part IDs

Give new IDs a semantic hierarchy. Start a local landmark with its country, locality and enduring identity, such as `sk.kosice.ke-elisabeth`. Extend it from space to assembly to detail, such as `sk.kosice.ke-elisabeth.interior.gallery.west.organ`. Keep an integral part under the same asset review. Record the subject a camera tests separately from the part its centre ray hits. Both are useful when a pier blocks a pulpit.

Keep shared recipes outside town paths. For example `civic-finishes.glass.leaded.coloured` belongs to the shared finish library across towns. Preserve public model keys, source IDs, camera links and existing catalogue IDs. Keep physical versions, coordinates, translations, material slots and mesh order out of the hierarchy. Check the generated geometry and exports when changing a path. See the [cathedral example](../../../../places/sk/localities/kosice/landmarks/ke-elisabeth/README.md).

See the [asset schema](../../../../tools/asset.schema.json) and run `npm run check:assets` for IDs, dependencies, building catalogue coverage and scene and world links. The checks cannot decide which creative choices deserve their own identities.

## Files for an asset version or a world

- **[brief.md](../assets/brief.md)** has YAML fields `id`, `version`, `era`, `scope` (one geographic ID or a list), `viewing` and `target` with numeric `accuracy`, `realism` and `coverage` from [the scale](../SKILL.md#quality-goals). State the intended use and limits in unrestricted prose. Keep decisions with the brief, citing source IDs, dates, confidence and alternatives for material choices. A brief can cover a group of variants.
- **evidence.json** assigns [selected evidence](../../research-evidence/SKILL.md#selection-for-a-version) to the version or world. Select sources for the asset’s appearance and behaviour or the world’s dated placements and relationships. Cite existing IDs. Explain any gap, for example `{"sources":[],"gap":"No dated accounts of this crossing located yet."}`.
- **[review.md](../../review-reconstruction/assets/review.md)** holds one decision per asset version or place and era at a named revision. For an asset keep the overall decision and [per-camera renderer scores](../../review-reconstruction/SKILL.md#asset-review-record) together in the one file. A world reviewer can add local ratings in the prose. Retain earlier trials and disagreements. Reference outputs under `reviews/<revision>/` or by a durable authorized location and reproduction recipe. Never require a private reference to be published.
- **cameras.json** is optional. Store [camera matches](../../calibrate-camera/SKILL.md) or reference one existing register and stable view IDs. In a world store only additional matches. Derive inherited landmark cameras from the version and placement.
- **asset.json** or **world.json** describes the implementation below. A research-only record needs no model, empty directories or rating.

## Files for a Lab scene

Deliver **scene.json**. An optional `README.md` can explain how to use the test and cite sources for the setup. A scene needs no brief, evidence selection, camera register or review. Its design views live in the manifest. Refer to actual matches by owner and camera ID. Keep older scene notes and evidence accessible for provenance. Exclude legacy scene targets and verdicts from scorecards.

## What the manifest supplies

| File | Contents |
| --- | --- |
| `asset.json` | `id`, `version`, `kind`, `entry` (relative generator or model path, with export if needed), `parameters` (per named control, type, unit where physical, default and bounds or choices), `dependencies` (asset IDs and states). Include frame, anchors, seed, outputs and fallbacks as applicable. Editable sources in `src/` and runtime resources in `files/` may be shared or referenced by path. For ignored or licensed files keep the source, rights, revision and build recipe. |
| `scene.json` | `id`, `version`, `entry` (repository path and export), `frame` (origin, units, axes and datum), `instances` (instance ID, asset ID and version, transform and sparse overrides), `environment` (light, time, ground and seed where used), `views` (stable camera or route IDs and definitions). Supply a local extent for a real place. A deterministic placement recipe with stable generated IDs can stand in for repeated instances. |
| `world.json` | `id`, `place`, `era`, `extent` (boundary or named footprint), `frame`, `terrain` (source and datum), `scenes` (IDs, states and transforms resolving the placed assets), `routes` (entries, stops, permitted actions and limits), `defaults` (applicable regional and era choices). Link local overrides, navigation, collision, fallbacks and the visitor entry point. Keep the reviewer’s geographic breakdown out of the manifest. |

See [a gate, scene and world example](examples.md). Keep JSON small. A field can reference its canonical definition in an existing module or register when that definition already lives there. Specify how to resolve the reference. Use an empty array or object for a genuinely empty set.

## Publication boundaries

The repository is public. Authoring records must be safe to commit even if excluded from the Lab. Keep private or restricted sources, raw survey data, consent records, credentials and unlicensed media outside Git and both builds. Store ordinary trial renders, working Blender files and caches in ignored `exports/` or authorized external storage, separated by subject, state and revision. Keep a durable locator or reproduction recipe with the verdict.

The [Lab file list](../../../../tools/lab-files.mjs) copies browser files at the app root, credited public photos and selected flat runtime folders. Nested `src/`, `versions/`, `files/`, internal notes and trial folders are outside this copy. Provide an explicit export for reviewed runtime resources. Review audience and rights before adding any public field, link, import or copied file. The [visitor builder](../../../../tools/build-zborov.py) bundles imports separately. Author changes in source. The Lab output is `dist/` and the visitor output is `exports/site-zborov/`.

## Current readers

The [place index](../../../../places/sk/README.md) links the [landmark records](../../../../places/sk/landmarks.md), [research collections](../../../../evidence/README.md), [shared assets](../../../../assets/README.md), [Lab scenes](../../../../scenes/README.md) and [worlds](../../../../worlds/README.md). The [record reader](../../../../tools/reconstruction.mjs) follows versioned IDs. A module reference uses a repository path followed by a hash and a named export or registry key. Asset entry paths and camera registers are relative to the owning file.

For an existing runtime family, its parameter registry owns the individual variants. Keep each subject’s brief, evidence and review together, including contrary judgments. A scene owns the placement and any public study card. Retain runtime keys and deep links. The [place builder](../../../../tools/build-places.mjs) projects opted-in study titles and links. The [visitor adapter](../../../../tools/visitor-plan.mjs) resolves the selected worlds into supported era controls and walk stations. Each renderer still needs a working implementation of the selected model or route.

St Margaret uses the stable key sk.zborov.margaret. Its [2000+ study](../../../../places/sk/localities/zborov/landmarks/margaret/versions/2026/brief.md) occupies the 2026 model slot. The [1955 state](../../../../places/sk/localities/zborov/landmarks/margaret/versions/1955/brief.md) uses a provisional exterior. Neither time label dates every input image.
