# Lab and visitor site layout

Keep the Lab useful for inspecting and comparing work. Give visitors a direct route into a particular place and era. A town, era, asset family or research round is content within those two sites. Give it a stable link and a way back to its parent.

## Asset Lab

Keep the [workspace header](../../../../apps/asset-lab/index.html) and [study navigation](../../../../apps/asset-lab/study-nav.js) consistent, including order, selected section, labels and the separate visitor link. Use the existing fonts, spacing, components and mobile drawers. A new study belongs under one primary section. Link to it from related views.

| Section | Home for | Keep it manageable |
| --- | --- | --- |
| Assets | Shared materials, parts, templates, plants, people, animals and identifiable landmarks | Search and filter by family, subject and scope. One subject entry with state or parameter choices. Show its real consumer through the study bar. |
| Scenes | Assembled interiors, plots, blocks, routes and controlled tests | Distinguish a real location from a synthetic study. Group variants and eras under the same study. Show the composition first. |
| Places | Geographic entry to local collections and studies | One listing per place with both names, extent or area where relevant and available actions. Distinguish a district survey from a town. Use search and regional grouping as the directory grows. |
| Map | Spatially registered features and routes | Identify the active place and era. Show only supported placements. Keep unplaced sources in Photos. The current map covers Zborov. |
| Photos | Public source records, filters, sets and links to comparisons | Select one inventory at a time. Preserve the photo ID, filters and return link. Mark the distinction between a source, an estimated view and a fitted comparison. |
| Benchmarks | Repeatable measurements and technical comparisons | Keep performance controls and diagnostics secondary to the model. Preserve old runs in the study record. |

**Scope is visible in the interface.** Every scene and landmark appears beneath its place or study scope and applicable era. Give it a plain subject title and the narrowest supported extent. Include that scope in filtering, search, the place listing and the destination view. Reuse the [study scopes](../../../../apps/asset-lab/study-scopes.js) for built-in studies or the [locality listing](../../compose-scene/references/towns.md#adding-a-town-to-the-lab) for a new place. Keep the place and year visible when a user enters via a deep link. A district reference, unplaced street type, synthetic landscape and fictional performance must be distinguishable from a surveyed address. Scope a benchmark to its scene or to the device capability being tested.

For example, **Zborov · 2026** includes the atlas, the full Duklianska street and a close study of Nos. 26–30. **Bardejov district · 2026** contains the regional gable and plot demonstrations. The twenty-household SNP walk belongs under **Fictional studies**. Project phase numbers, filenames and test run IDs are unsuitable labels. Existing bookmarks can remain as aliases. A source ID belongs in a citation or a photo search.

### Automatic asset pages

A valid `asset.json` in the shared or place tree gives a model one searchable [library page](../../../../apps/asset-lab/asset.js) at `asset.html?id=<canonical-id>`. Existing aliases resolve to it. A missing brief, selection or review stays visible as a gap. Complete the normal authoring deliverables before claiming a review. Let the build project the existing inventory, scores, camera register, placements and asset dependencies. Keep a single definition of each parameter, preset and compatible material. Use only the reviewed public image selection for thumbnails.

- Check the default view, an override or preset, the reverse link from a consumer and the narrow layout. A page with no adapter still exposes its record. It does not demonstrate a working model.
- [Shared defaults](../../../../apps/asset-lab/views.json) add views by ID prefix and builder. For example, a new tree inherits crown and trunk views. An optional `"views": ["top"]` on one asset adds a supported view. Comparisons come from assigned, matched cameras. Check a real camera link against its exact photo and era. Preserve historic assemblies and label their shared context.
- Prefer a reusable builder adapter for a new model family. Use `lab` only for a useful specialist destination such as a street, animation or castle study. Keep its old links working. Avoid a hand-maintained menu entry or a second usage list. Examples include [town observation](../../../../assets/scenes/urban.js) and the [catalogue](../../../../tools/catalogue.mjs).

**In existing study tools**, keep the object or scene central. The library and search belong on the left, with settings and details on the right where the viewer supports them. Collapse side panels on narrow screens. Reuse the [study bar](../../../../apps/asset-lab/study-menu.js) for **3D**, **Photo Lab**, **Rendering**, **Evidence** and **Related tests**. Offer only actions backed by data. A new tool that needs its own canvas opens under the same workspace with the subject, place and era intact. Keep controls near what they affect.

Preserve free camera and lens across compatible render modes. A fitted photo temporarily owns the comparison camera. Returning restores the free view. Label unmatched or partial regions and keep an unobstructed comparison available. One current result and its evidence should be easy to find. Link the [review summary](../../../../asset-reviews.md) from the asset library. Show achieved and target levels in separate columns. Keep the source reviews, intermediate attempts, agent prompts, rejected options and work queues with the authoring records. Publish only reviewed, authorized references and purpose-made summaries.

Keep [asset reviews](https://zborov-lab.bodikp.chatgpt.site/reviews.html) compact. One row per reviewed asset, with a descriptive name, scope and era, assigned, matched and scored photo counts, and separate achieved and target columns. Expand the row for a canonical ID, presets, parameters, preview, actual dependencies, placements, review, evidence and camera scores. Keep historical bundles reachable from the appropriate scope. Preserve existing study routes and previous unambiguous links.

## Landmark and scene pages

Use one shared Lab. The design for landmark work is **one page per landmark**, with place, state or era and a stable link. A separate **scene page** is optional. These are responsibilities for the shared interface. Keep the scene or camera editor accessible as a specialist study. The generated asset page handles routine modelling work.

- **Explore 3D** opens the landmark on its own with a few named views. Offer interiors and finished renders where supported. Show the current state and how to return to the surrounding scene when relevant.
- **Compare photos** stays on that subject. Use the existing camera matches, descriptive view names and source dates, credits and links. Let the user compare side by side, wipe or overlay and include context when it matters. Distinguish estimates from fits. Restore the exploration pose afterwards.
- Summarize the current assessment and uncertainties. Link to sources, components and materials in the shared libraries. Link to scenes that actually use this state. Keep long lists of IDs, calibration, point editing, camera import and export in advanced tools. Keep test passes, round logs and experiments outside the public build.
- Give a **scene** its own page when the composition is worth exploring. Show the place, scale, approaches, layers and neighbouring assets together. Link each named landmark back to its page. Reuse the same model, placements and comparisons. A landmark may appear in several scenes or none.

For example, Prešov's Hlavná is one scene containing St Nicholas, Rákociho palác and Holy Trinity. Each building has its own evidence and decision. Košice's Cathedral square includes St Elisabeth and St Michael's Chapel. The street fronts and planting belong in the scene. A named building should open directly even when several currently share a scene link.

## Main visitor site

Use the [visitor shell](../../../../apps/visitor/ui.html) and [language resources](../../../../apps/visitor/language). The principal view is the visit at the chosen place, era and stop. Keep loading and recovery clear. Preserve existing single-town entry links. When a second town is available, put the place chooser in the existing navigation and allow a direct link to bypass it.

| Region | Contents |
| --- | --- |
| Header | Place identity and supported eras, with the main menu and language access. Scope the era choices to this place. Use a chooser if they outgrow the header. |
| World view | The scene, movement and a small set of relevant actions. Keep the walking path, subject and horizon visible. Reveal nearby actions only where usable. |
| Navigation and caption | Reset, viewpoints or map, route position, named stop, previous and next, and supported movement modes. A new landmark is a stop or discovery within a route. |
| Context panel | Optional story, evidence, credits, limitations, layers and help. A supported photo match, atlas or gallery returns to the same visit. Keep authoring controls, experimental studies and performance tools in the Lab. |

An era switch should retain a meaningful position and direction when supported. If the location became inaccessible or ceased to exist, explain the change and offer a valid nearby stop. Keep historical absence, estimated reconstruction and unavailable coverage distinct. Never send a visitor silently into another place or period.

## Adding content and reviewing it

| Change | Lab | Main site |
| --- | --- | --- |
| First photos for a town | [Selected listing](../../compose-scene/references/towns.md#adding-a-town-to-the-lab) under Places and Photos | No visitor entry until there is a working visit |
| New era or changed landmark | [Landmark page](#landmark-and-scene-pages), state selection and comparison views | Era choice or stop in a reviewed world |
| Another street | Extend the local scene and linked map coverage | Extend a connected route, with a return path |
| Shared improvement | Existing library entry and a second consumer | Only worlds that adopt the reviewed asset |

Check the affected journey in each site at desktop and phone widths, in Slovak and English for new public copy. Can a first-time user tell where and when they are, open the intended item, follow a supported action and return without losing context? Check an old deep link, a new direct link, Back and reload, keyboard focus and touch access. Inspect a sparse case with no photos or no world and a long place name. Report the first failure, tested device and actual scope with the change. Record reconstruction findings with the [asset or world](../../review-reconstruction/SKILL.md). Keep the [public Lab and restricted visitor releases](../../publish-world/SKILL.md) separate.
