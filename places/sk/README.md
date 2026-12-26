# Slovakia · repository layout

[How we work](../../docs/world-building.md) · [Current visits](../../docs/worlds.md) · [Research](../../research/README.md) · [Lab places](https://zborov-lab.bodikp.chatgpt.site/places.html)

**Find the place, then the question.** A source can cover Slovakia, a house type can recur across districts and a particular gate can change between two photographs. Each needs one home. Follow these links to the existing records. Keep extending existing places in their current homes. Start new localities and area surveys under this directory.

## Find a place

| Scope | Start here | Follow the work |
| --- | --- | --- |
| Slovakia | [Maps, survey products and dates](../../research/maps/README.md) · [How to measure](../../docs/ground-surveys.md) | Cite the product once. Keep the sheet, cut, transformation, errors and conclusions with the study that used it. |
| Bardejov district · SK0411 | [Survey](../../bardejov/evidence/README.md) · [Municipalities](../../bardejov/evidence/coverage.csv) · [Photos](../../bardejov/evidence/images) | Regional sample for [house families](../../docs/templates/gable-house/evidence.md), [finishes](../../docs/templates/finishes.md) and [gardens](../../docs/templates/garden.md). The Lab key `bardejov` means the district survey. Bardejov town is a distinct subject. |
| Zborov · SK0411519961 | [Periods and visits](../../evidence/README.md) · [Photos](../../evidence/images/README.md) · [Streets](../../evidence/survey/README.md) | [Zborov world](../../packages/world), [local frame](../../packages/world/SOURCES.md), [landmarks](../../docs/landmarks/README.md#zborov) and the [visitor app](../../apps/zborov). This geography belongs to Zborov. |
| Košice · Staré Mesto study | [Old Town](../../kosice/evidence/README.md) · [Photos](../../kosice/README.md) · [Period decisions](../../kosice/periods) | [Cathedral block](../../kosice/square.md), [survey](../../kosice/cathedral-survey.md), [local plan](../../kosice/plan.js), [frontages](../../kosice/fronts.js), [St Elisabeth](../../docs/landmarks/ke-elisabeth/evidence.md). The 200 m scene covers part of the study area. |
| Kobyly · SK0411519341 | [Local research note](localities/kobyly/README.md) | Worked example of starting from an existing district collection. No placement or world yet. |

## Start a locality or an area

Start with one `README.md`. Give the name and aliases, extent, source of identification, period of interest, question, links to existing records and next decision. Link it here. Add files only as the work needs them. For a large list, split the navigation by region and link through to the same locality.

```text
places/sk/
  localities/<key>/             one settlement or city
    README.md                   identity, scope, links and open questions
    evidence/                   local observations, survey methods and limits
      images/<collection>.json  new local photo metadata where needed
    periods/<state>.md          dated decisions spanning the locality
    blocks/<key>/               plan, measurements, exceptions and local cameras
    visits/<route>.md           what a visitor can do, findings and next work
  areas/<key>/                  district survey, catchment or cross-town corridor
    README.md                   extent, participating places and common sources
    evidence/                   sampling, comparisons and gaps across places
```

- Use a stable, unique lowercase key, such as `kobyly`. Disambiguate names before adding another entry. Preserve Slovak spelling in labels. Record verified codes with the authority and date, as in the [2021 census comparison](../../bardejov/evidence/README.md#reusing-the-evidence). Record historic names, boundary changes and renumbering as dated relationships. Avoid putting an entire administrative hierarchy in a path.
- An area links its member places. A locality can occur in multiple studies. For a shared bridge, keep one identity and one record of the span with the corridor or established owner. Link both banks to it. Record the grade, path and dated connection on each approach. A camera across the river still references the same bridge.
- Identify the subject independently of the source, placement, reusable part, view and year. Qualify local IDs with their place and collection when referring across datasets. Zborov's household preset `H1` and historical placement `H1` already mean different things. Keep source identifiers such as OSM way IDs and map editions alongside the match. Recheck splits, replacements and continuity.
- A state describes a change in the place. Git records successive attempts to model it. Use local period keys and cite the actual evidence dates. [Zborov’s options](../../evidence/README.md) give no default chronology for another town.

## Where artifacts belong

| Artifact | Durable home |
| --- | --- |
| Source, credit and locator | [Source rules below](#source-records). Link a photo, page, sheet, shot or take from each observation. |
| What was seen, what was hidden | Place or area evidence. Keep screening, image groups and held-out examples with the collection. A [per-image review](../../kosice/evidence/cathedral-review.tsv) can cover far more candidates than one brief uses. |
| What to reproduce, why and how well it worked | The smallest owning study. For a landmark use `docs/landmarks/<id>/evidence.md` and `versions/<state>.md`. For a family use `docs/templates/<id>/` with evidence, versions and review. Link longer review logs from the applicable state. Use the existing [landmark index](../../docs/landmarks/README.md) and [template guide](../../docs/templates/modelling.md). |
| Shared material, construction, rig or specimen | [Assets](../../assets) owns reusable implementations. Keep evidence for the recipe with its [material study](../../docs/materials.md), family or first consumer. Record observed local colour, damage, species, planting and choice of part with the instance. |
| Action or performance | [Life](../../docs/life.md) holds the method, pilot briefs and history. [Studies](../../assets/life/studies.js) owns camera and time, [reviews](../../assets/life/reviews.js) the published summary. For a new subject keep a growing brief and review in `docs/life/<id>.md` linked from Life. A historical placement needs its own local support. |
| Plan, frame, placement and overrides | Locality or block. Keep a common datum, stable anchors, units, source IDs, sparse overrides and uncertainty. Zborov uses [world data](../../packages/world) and Košice uses its [block](../../kosice). Reusable algorithms stay separate from those choices. |
| Cameras, crops and controls | [Zborov catalogue](../../docs/landmarks-2026.md) and [poses](../../assets/scenes/landmark-views.json), [heritage fits](../../assets/scenes/heritage-fits.js), [Košice controls](../../kosice/cameras.json) and [estimates](../../kosice/register.mjs) or the owning study. Preserve the frame, lens, state and reserved checks. A draft saved in a browser needs exporting and review before adoption. |
| Review history and next action | Keep the verdict with the brief. A visit owns the connections and links to component findings. [Current visits](../../docs/worlds.md) points to active examples. Change shared instructions only when the method changes. |
| Rendering, navigation and interface | [Renderer](../../packages/renderer) stays independent of geography. [Scenes](../../assets/scenes) compose models. [Apps](../../apps) present the visit or study. Follow [module boundaries](../../docs/architecture.md) for existing callers. |

### Source records

Search existing inventories, aliases and [both languages](../../research/README.md#add-a-source) first. Reuse an ID across subjects and periods. Retain different exposures, crop parents and conflicting dates. Keep a video under one parent ID, with time ranges and a calibrated frame for an overlay. A geotag locates the observation only as precisely as its source allows.

- **Publications, maps, datasets, text and video** go in paired `research/<theme>/*.md` and `research/sk/<theme>/*.md` files. Cite individual pages, cuts and observations locally. `research/rendering/` is a separate [render comparison archive](../../research/rendering/validation.md).
- **Zborov and Bardejov** keep image metadata in their existing collections. Add the modelling claim under the corresponding ID in both research languages. Keep district membership and testing history even when an image helps a new locality.
- **Košice** uses canonical `KE-…` image records directly, including scans and drawings. [Landmark evidence](../../tools/landmark-evidence.mjs) rejects a duplicate research ID. Record the observation locally. Cite a separate bilingual publication record when its text matters.
- **New collections** follow the [image metadata format](../../evidence/images/README.md#updating-records) and the Košice pattern of citing the local image ID directly. Reserve a unique prefix. Before using new IDs in a model, connect that inventory to the relevant readers and check collisions across collections. The [current survey reader](../../tools/discovery/survey.mjs) looks up image, gallery, plan and panorama rows from bilingual research in the Zborov and district inventories only. An unconnected collection can support research notes immediately. Leave existing IDs on their current path.

### Working files and releases

When permitted, keep original media, private field notes, raw surveys and licensed source packs in authorised storage outside Git and both builds. Preserve public source locators, permitted measurements and instructions to reacquire them. For a review, separate clean current frames, permitted references, baseline and diagnostics. Group generated work by subject, state and revision so another run cannot overwrite the comparison. Keep the view ID or clip time, output and settings with each set. Use an external working folder or ignored `exports/` for generated trials. Record how to recreate the view in Git. A temporary path or a comparison page on one machine cannot carry the decision.

Keep ordinary trial renders, captures, Blender files, generated GLBs and caches out of Git. Existing [credited thumbnails](../../apps/asset-lab/photos/CREDITS.md), [landmark bakes](../../assets/lighting), [comparison pilots](../../research/rendering/pilots) and [Life assets](../../assets/life) have specific publication roles. Review rights and audience before changing them. The [Lab builder](../../tools/build-lab.mjs) copies `assets/` and `apps/asset-lab/` into public output. Keep scratch work elsewhere. Build `dist/` for the Lab and `exports/site-zborov/` for the separate visitor release. Never author a change in either output.

## Growing beyond the current places

1. **Start with evidence.** The directory is an authoring convention. Existing studies stay at the paths above. New local work can cite them without moving a file or adding a Lab page.
2. **Connect the next model explicitly.** Today [image assembly](../../tools/build-images.mjs), the [Lab build](../../tools/build-lab.mjs), [Photos](../../apps/asset-lab/photo-explorer.js), [Places](../../apps/asset-lab/places.html) and camera readers know specific places. When adding another, have them share one list of available collections and capabilities. Offer only supported actions. Retain old photo links, model keys, numeric scene order and visitor routes.
3. **Expand by connected blocks.** Survey and review a bounded area. Tie adjoining blocks to common ground controls and test a route across the join in both directions. Resolve cross-boundary features once. Load local geometry, imagery indexes and detailed studies by area as coverage grows. Keep national source rasters outside builds. Test families against a contrasting district before widening any default.
4. **Move an existing owner only when its readers are ready.** Switch the writer and callers together, preserve old links and compare the same scene, cameras and period decisions. Retire the old copy once the new owner works. Keep a single shared library and Lab throughout.
