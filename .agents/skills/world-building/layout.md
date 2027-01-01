# Records, Lab and visitor site

[World building](SKILL.md) · [Goals](#goals) · [Asset Lab](#asset-lab) · [Main visitor site](#main-visitor-site)

A contributor should be able to find a source, see which decision it supports, inspect the chosen asset and follow it to an actual placement. Store each fact once. Link to a record or derive the relationship from the implementation.

## Locations and deliverables

| Owner | Location | Contents |
| --- | --- | --- |
| Place | `places/sk/{regions,districts,localities,areas}/<key>/README.md` | Identity, both names, aliases, extent, relevant dates, findings, evidence links, studies and open questions. Link from `places/sk/README.md`. |
| Collection | `<geographic owner>/evidence/<collection>/` or `evidence/collections/<shared theme>/` | `sources.json` and `README.md` with scope, findings, conflicts and gaps. Keep only authorized, redistributable files in `files/`. |
| Research | `<geographic owner>/research/` or `research/<theme>/` | Local findings live at the narrowest owning geography. Keep cross-place methods and thematic research at root. Preserve existing [collection formats](discovery.md#existing-inventories). |
| Reusable asset | `assets/<dotted/id/as/path>/` | One record for each selectable material, component, building, object, plant, person, animal, activity or infrastructure model. |
| Landmark | `places/sk/localities/<key>/landmarks/<subject>/<state-if-distinct>/` | Site-specific asset records and a [landmark target](landmark.md#give-every-requirement-a-visible-test). A shared crossing can live under `places/sk/areas/<key>/landmarks/` and link from both banks. |
| Lab study | `scenes/studies/<id>/<state>/` | A repeatable test composition in `scene.json`. Attribute findings to the asset or visit. |
| World placements | `<world>/parts/<name>/part.json` | A local group of instances and views using the same instance format as a study. The owning world supplies the era and transform. A part has no Lab listing. |
| Visitor world | `places/sk/localities/<place>/worlds/<era>/` | One target and dated composition per place and era. Link working visits and limits from `places/sk/visits.md`. |

Start in the locality README. Keep local evidence and research alongside landmarks and worlds. Reference shared district or national sources by ID. Keep observations and supplied data separate from generated plans. Put the dated visit in its world folder. Register public navigation in `apps/visitor/places.json`.

**Scenes are Lab experiments only.** A Lab scene may test part of a real location. Its removal must leave every visitor world buildable. Use direct links to actual visits for exploration. Keep purpose-specific measurements and comparisons in the Lab without publishing a second playable world. Each site builds and ships independently.

A place may have only research or an individual model. A proposed `target.md` may stand alone. Add `asset-needs.md` when assembly starts. A draft can show gaps. Never invent evidence, poses or judgments to complete a record.

For a reviewed asset keep `asset.json`, `brief.md`, `evidence.json` and `review.md` together. A reviewed world has `world.json`, `target.md`, `asset-needs.md`, `evidence.json` and `review.md`. Add `cameras.json` for applicable registrations. Detailed investigations and previous findings can remain in linked notes. Keep the current decision in [one review](review.md#asset-review-record).

### What the manifest supplies

The six [Draft 2020-12 schemas](schemas/) define the JSON shapes. Use `tools/reconstruction.mjs` for cross-file resolution. A schema alone cannot establish that the source exists, a camera belongs to the subject or the renderer uses a placement.

| File | Contents |
| --- | --- |
| [sources.json](schemas/sources.schema.json) | Stable source IDs, type, publisher or archive locator, date, places, subjects, credit and licence. Retain original IDs in linked image inventories. |
| [evidence.json](schemas/evidence.schema.json) | A selection of `sources` by `id` and `use` with optional `camera`, locator, limits and notes. Explain an empty selection with `gap`. This schema applies to selections, including older scene selections. The terrain grid has a different format. |
| [asset.json](schemas/asset.schema.json) | Canonical `id`, `kind`, implementation `entry` and `parameters`. Add supported presets, children, aliases and views where relevant. |
| [cameras.json](schemas/cameras.schema.json) | Measurements keyed by camera ID or a relative `register` path and selected `ids`. See [camera records](discovery.md#camera-calibration). |
| [scene.json](schemas/scene.schema.json) | `id`, `version`, `entry` and `instances` with local ID, asset and transform. Include frame, environment, views, presets, overrides and seeds as needed. |
| [world.json](schemas/world.schema.json) | `id`, `place`, `era`, `parts` by ID, local path and transform, `routes` and `defaults`. Define or reference the extent, frame, terrain, placements, entry points, actions and limits. |

Use repository paths with `#export` or registry keys for scene module references. Resolve asset `entry.path` and camera registers relative to the record that owns them. Keep implementation services such as render batches private.

## Goals

Use the same small YAML header for `brief.md` and `target.md`. The prose defines what someone should see, what to leave out, why and how to judge it. For example, Zborov 2026 uses the following goals.

```yaml
---
id: sk.zborov
era: "2026"
scope: sk.zborov
viewing: street
target:
  accuracy: 2
  realism: 3
  coverage: 2
---
```

Use [the three quality axes](SKILL.md#quality-goals). The subject ID, physical period and geographic scope answer different questions. The model slot called 2026 may represent a 2000+ physical state. A capture date belongs to its source.

### Asset brief

The catalogue takes the two display names from the first heading after the YAML. Use `# English name · Slovak name` even if both names are identical. Describe the actual model and keep the era in the YAML.

Identify the asset, period, geographic applicability, supported parameters, viewing conditions and quality goals. Describe the intended result, inclusions, context, exclusions, evidence limits and tests. Link decisions to the selected sources. For a landmark be precise about accessible interiors, adjoining structures, fixed objects and surroundings. For example, specify whether a chapel, its boundary wall and the interior are individually in scope.

For a landmark, link the agreed [`target.md`](landmark.md#give-every-requirement-a-visible-test) from the brief. Keep the asset’s overall goals in the brief and the milestone, camera and feature requirements in the target. Reference existing source and camera IDs. Keep achieved levels in [the review](review.md#asset-review-record).

### World target

Use `places/sk/localities/<place>/worlds/<era>/target.md` for the current goal. Cover three questions in prose.

1. **Where and when?** Describe the geographic boundary, period, visitor experience, distance or route, quality goals and exclusions. Explain why this area and these landmarks matter.
2. **Which properties get which treatment?** Use [L1, L2 and L3](assembly.md#property-treatment). Name landmarks and link available briefs. Identify custom streets, address ranges or placement IDs and what should distinguish them. State what the remaining template coverage includes. Say when a category is empty.
3. **How will we know?** Link the evidence that can test each goal and explain its limitations. Specify useful map comparisons, views, walking routes or interactions, including ordinary properties and exceptions.

Keep placements in the implementation, the [evidence-linked list of unmet asset needs](assembly.md#asset-needs) beside the target and achieved results in `review.md`. [Discovery](discovery.md#propose-a-target) explains how to propose or change the target.

## Asset identity

Use a stable hierarchical ID per independently selectable, reviewed model. For example, `building.modern.garage.single`, `vegetation.tree.oak` and `landmark.sk.zborov.makovica.1680`. Give distinct physical states separate IDs when their evidence and judgments differ. A width, finish, age preset or seed is a parameter. Git identifies implementation revisions. The asset schema forbids `version`. Preserve prior IDs as aliases, stable source and camera IDs, public model keys and deep links.

- **Implementation.** Use `entry.path` and `entry.export`, plus `entry.key` for a fixed selector and `entry.year` where the builder needs it. An asset may share a builder with many others.
- **Controls.** Use `{}` for a fixed model, a typed parameter map or a named register resolved by `tools/model-controls.mjs`. Give units, defaults, bounds or choices. Apply defaults, a named preset and sparse overrides in that order. Use `type: asset` and canonical IDs for selectable finishes such as roof tile. Distinguish the selected finish from compatible alternatives.
- **Composition.** A child or instance has a local ID and canonical asset reference. Give its transform, preset, sparse parameters and named support (`on`) as applicable. For generated populations expose actual deterministic selections and parents through the usage reader. Keep seeds and known exceptions. Avoid a second usage inventory.
- **Integral parts.** Preserve semantic paths such as `landmark.sk.kosice.ke-elisabeth.interior.gallery.west.organ` across geometry, photos, surveys and exports. A detail can stay under its parent's review. Keep translations, coordinates, camera IDs, mesh order and current finishes out of the path. Distinguish the subject a camera tests from the part its central ray hits.

### Look up a model

After building, search the Lab or run `npm run inspect:asset -- building.modern.garage.single`. Try `vegetation.tree.oak oak-medium-b` for a preset or `50952066 2026` for a placement. Use `packages/catalogue/registry.js` to resolve choices and `packages/catalogue/usage.js` to inspect consumers. Check the actual geometry when a declaration changes.

## One gate and two placements

This fictional example shows how three records fit together. The world uses a local part to place the gates. A standalone Lab study could test the same gate independently. The gate has one identity and review. Both placements share its width and finish, and the east gate changes the hinge. The visit can test whether the gates are reachable.

`assets/infrastructure/gate/timber/asset.json`

```json
{
  "id": "infrastructure.gate.timber",
  "kind": "infrastructure",
  "entry": {"path": "gate.js", "export": "buildGate"},
  "parameters": {
    "width": {"type": "number", "unit": "m", "min": 0.8, "max": 1.6, "default": 1.1},
    "finish": {"type": "asset", "choices": ["material.architecture.joinery"], "default": "material.architecture.joinery"},
    "hinge": {"type": "enum", "choices": ["left", "right"], "default": "left"}
  },
  "anchors": ["hinge", "latch"],
  "presets": {"wide": {"width": 1.6}}
}
```

`places/sk/localities/example/worlds/1955/parts/gate-pair/part.json`

```json
{
  "id": "sk.example.gate-pair",
  "version": "1955",
  "entry": "assets/scenes/gates.js#gatePair",
  "frame": {"origin": "west hinge", "units": "m", "up": "Y", "forward": "-Z", "datum": "test ground"},
  "instances": [
    {"id": "west", "asset": "infrastructure.gate.timber", "transform": {"position": [0,0,0], "yaw": 0}},
    {"id": "east", "asset": "infrastructure.gate.timber", "transform": {"position": [4,0,0], "yaw": 0}, "parameters": {"hinge": "right"}}
  ],
  "environment": {"light": "overcast", "ground": "level", "seed": 37},
  "views": [{"id": "approach", "eye": [2,1.65,8], "target": [2,1,0], "verticalFov": 45}]
}
```

`places/sk/localities/example/worlds/1955/world.json`

```json
{
  "id": "sk.example",
  "place": "sk.example",
  "era": "1955",
  "extent": {"name": "demonstration strip", "xz": [-2,-2,6,10]},
  "frame": {"origin": "west hinge", "units": "m", "up": "Y", "forward": "-Z", "datum": "test ground"},
  "terrain": {"source": "synthetic plane", "datum": "test ground"},
  "parts": [{"id": "sk.example.gate-pair", "path": "parts/gate-pair/part.json", "transform": "test ground identity"}],
  "routes": [{"id": "walk", "part": "sk.example.gate-pair", "entry": "approach", "stops": ["west", "east", "approach"], "actions": ["walk"], "limits": "Stay outside the gates"}],
  "defaults": {"year": 1955, "button": "past", "landing": "approach", "fallback": true}
}
```

## Asset Lab

Keep one workspace. Preserve the header order, selected section, study navigation, fonts, spacing, mobile drawers and separate visitor link. Give each study one primary location. Link related views from there.

| Section | What belongs here |
| --- | --- |
| Assets | Searchable models including landmarks, grouped by family, subject and scope. Offer states and presets on the subject. |
| Scenes | Test compositions, blocks, plots, interiors and routes. Show the composition first. Group variants and eras. |
| Places | A single geographic entry per place, with both names, scope and supported actions. Distinguish district surveys from towns. |
| Map | Registered features and routes for the active place and era. Leave unplaced sources in Photos. |
| Photos | Selected public inventories, sets, filters, comparisons and return links. Distinguish source, estimate and fit. |
| Benchmarks | Reproducible technical comparisons tied to a scene or device capability. |

Expose the subject, narrowest supported scope and applicable era in filters, search results, listings, destination and deep links. Name the street and address range where useful. Keep regional examples, fictional studies and surveyed addresses distinct. Use descriptive names in place of project numbers, filenames or trial IDs. Preserve old bookmarks as aliases. Keep historical studies under their actual scope.

### Automatic asset pages

The record reader in `tools/reconstruction.mjs` finds `asset.json` under `assets/` and `places/`. The catalogue builder in `tools/catalogue.mjs` projects records, controls, review summaries, cameras, dependencies and placements. Each registered asset gets a searchable page at `asset.html?id=<canonical-id>`. Aliases resolve to it. A missing brief, selection, preview or review remains visible as a gap. Use only approved public thumbnails.

1. **Default page.** Use the model view, controls and links already provided. A record without a working adapter can appear in the library. Verify the actual preview before claiming the model works. Prefer a shared builder adapter when a family lacks one.
2. **Configured views.** `apps/asset-lab/views.json` adds defaults by hierarchical ID prefix and builder. Trees inherit crown and trunk, materials can use sphere and block, vehicles have builder-specific modes. The asset can add supported views such as `"views": ["top"]`. The viewer in `apps/asset-lab/asset-views.js` checks built-in modes and supplies comparison from camera links. Keep executable code and URLs out of view names.
3. **Specialist experience.** Use the asset's `lab` route for an existing studio or a distinct interaction such as a castle walk or animation editor. Retain its shared page and navigation. Add a new destination only when shared views cannot serve the inspection. No manual menu entry is needed per model.

Test a default, a preset or override, an actual consumer link in both directions and the narrow layout. Keep the presentation of `asset-reviews.md` compact. Show one row per asset with a descriptive name, place, era, photo counts and separate target and achieved columns. Expand for ID, controls, dependencies, placements, evidence, preview, reasons and camera scores.

### Photo comparisons

For any model with a standard preview, a fitted [asset-local camera](discovery.md#shared-tools) and an exact `compare` assignment enable **Photo comparison** on its asset page. The stable link is `asset.html?id=<asset>&view=compare&camera=<camera>&tab=review`. Verify the source, crop, variant, control and check errors, overlay and return to the model. Existing registered scenes retain their survey views. Keep measurement and review scores distinct.

A source stays private to the comparison by default apart from its public ID and type. For an approved public citation in a collection, `"lab": {"source": true}` exposes the publisher link and attribution. An optional `lab.preview` is an approved HTTPS image URL loaded on demand. A restricted image can stay on the user's device. Use **Local photo** for an authorized original or registered crop. Neither the build nor the camera record requires photo bytes.

### Places and studies

A locality note alone creates no public listing. For a new Lab entry put `lab.json` beside the locality README. The place builder in `tools/build-places.mjs` shares this selection across Places, Scenes and Photos. Keep established inventories and adapters for Zborov, Bardejov district and Košice.

- Supply `name.sk` and `name.en` even when identical. Optional `photos` selects existing public photo IDs or indexed images with an HTTPS source and the matching locality key or `sk.<key>` in `places`. Expose only approved title, ID, publisher link, host, date, credit, licence and authorized thumbnail. Keep private notes, unsupported camera claims and precise coordinates out of this projection.
- For a registered scene, the listing can contain just the names. Set `place` in `scene.json` and supply `lab.title.sk`, `lab.title.en` and a working relative `lab.href`. Optional detail and order describe the card. The year follows the scene version. Keep the URL in one record.
- For existing tools use optional `links.scene`, `links.map` or `links.compare` and a top-level `era` for a dated scene. For several subjects or periods use `studies` with bilingual title, era and href per entry instead of `links.scene` and the top-level era. Omit unsupported actions. Check `places.html#<key>` and `photos.html?town=<key>#<id>`. For example, `{"name":{"sk":"Prešov","en":"Prešov"}}` suffices when the scene supplies its own card.

### Landmark and scene pages

A landmark opens directly on its own state, even if several assets share a scene. Offer named 3D views, interiors and finished renders where supported. Link the current assessment, evidence, materials, components and actual consuming scenes. A separate scene page is useful when the surroundings matter. Show scale, approaches, layers, neighbours and estimates. Link each subject back to its own page.

Keep the subject central. Use library and search on the left, controls and details on the right where supported. Collapse panels on narrow screens. Reuse the study bar in `apps/asset-lab/study-menu.js` for **3D**, **Photo Lab**, **Rendering**, **Evidence** and **Related tests**. Offer only actions backed by data. Keep the subject, place, state and return path intact in specialist tools.

Keep the free camera and lens across compatible render modes. **Compare photos** uses the exact matched source, state, pose and crop. Offer unobstructed, side-by-side, wipe or overlay views with relevant context, credits and dates. Label estimates and partial regions. Restore exploration on return. Keep calibration, point editing and import/export in advanced tools. Expose approved summaries and references. Keep agent prompts, work queues and round logs out of the public build.

## Main visitor site

Keep one visitor shell in `apps/visitor/` focused on the chosen place, era and stop. Preserve single-town entry links. Add places to existing navigation as working visits become available. A direct link can bypass the place chooser.

| Region | Contents |
| --- | --- |
| Header | Place, supported eras for this place, menu and language |
| World view | Movement, nearby usable actions, clear loading and recovery, an unobstructed subject and horizon |
| Navigation | Reset, viewpoints or map, named stop, route progress, previous and next, movement modes |
| Context panel | Optional story, credits, limitations, layers and help. Keep source inventories, camera matching and performance tools in the Lab. |

Do not bundle research photos or Lab fixtures into a visit. A separately approved historical exhibit can have its own rights-cleared media, as in the restricted Zborov archive. Keep that archive separate from build inputs shared with the Lab.

Preserve position and direction across eras where meaningful. If a site disappeared or became inaccessible, explain and offer a valid nearby stop. Distinguish absence, reconstruction and unavailable coverage. Never silently change place or period.

## Publication boundaries

The repository is public. Keep private identities, consent records, restricted sources, raw surveys, credentials, unlicensed media and visitor archives out of Git and the Lab. Store trial renders, authoring files and caches under ignored `exports/` or authorized storage, with a durable locator or reproduction recipe in the decision.

The Lab packer in `tools/lab-files.mjs` copies browser files, credited public photos and selected runtime folders. Export approved resources explicitly. Keep nested source, history, working notes and trials out. Review audience and rights for new fields, URLs and imports. The visitor builder in `tools/build-zborov.py` bundles its own inputs. Edit source and keep the two [releases](publishing.md) separate.
