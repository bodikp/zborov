# House examples and review tools

## Resolve each property independently

1. **Choose the physical state.** A house built in 1930 can still stand in 2026 with replacement windows. Establish which changes apply to the requested year. A photograph's publication date alone cannot establish when a change happened.
2. **Start from the template and its component defaults.** Fit the surveyed footprint where available. Use deterministic variation for unknowns, keyed by stable instance and part IDs. Adding a downpipe should leave the window layout unchanged.
3. **Apply local choices one field at a time.** A measured opening constrains the window. A roof colour sampled from [aerial imagery](../../../../places/sk/localities/zborov/survey.md) leaves the covering uncertain. Label a plausible covering as inferred. Preserve conflicting evidence for review.
4. **Validate the result.** Use named parts such as `front.window.left` for individual edits. Flag unknown IDs, impossible dimensions and incompatible parts. When changing a template, check existing overrides and explicitly migrate any renamed parts. Never silently replace a measured feature.

Keep authored inputs sparse. Generate complete geometry, collision, attachment points and material assignments from the resolved state. A generated mesh or baked light map is a rebuildable output. Keep the revision and inputs needed to reproduce a comparison.

## Start with a house

Try the [regional house studies](https://zborov-lab.bodikp.chatgpt.site/houses.html). The [resolver](../../../../assets/architecture/resolve.js) accepts these dimensions in metres. The world supplies the building's stable ID, placement, orientation, surveyed footprint when available and the period being shown.

```json
{ "template": "fricka", "width": 6, "depth": 14 }
```

Suppose a dated photograph establishes the roof covering for this house in 2026. Store only the following change in its 2026 record, alongside the source reference.

```json
{ "roof": { "material": "standing" } }
```

The roof keeps its pitch and outline. The walls, windows and gutters still follow the template. If the template later gains better window recesses, this house gets them too. If its default roof covering changes, this house keeps `standing`. Improvements to `standing` itself still reach the house. Removing the override restores the current default.

**Omitted fields inherit.** Save only the choices the author made. Copying the fully generated house into its record would freeze all its defaults. Represent a known absence explicitly, such as a house with no chimney.

The example is hypothetical. The [Frička study](../../../../assets/architecture/catalog.js) draws on IN-13, BK-006 and BK-016. The photographs show a surviving house in 2010. They do not establish its original roof covering or place a copy in Zborov. The older [H1–H6 studies](../../../../assets/household/homes.js) include editable domestic interiors. Their IDs are separate from the historical layout's H1–H245 placement IDs.

## Fitting the existing regional studies

1. **Record the precedent.** Cite dated observations by stable ID in the [source register](../../../../research/README.md). For Street View keep the panorama ID, heading and capture date. Link from the catalogue using the source ID. Do not commit panorama pixels. The existing [Duklianska](../../../../packages/world/duklianska.js), [upper street](../../../../packages/world/upper.js) and [Šarišská](../../../../packages/world/sariska.js) notes document interpreted façades. Watch for obscured openings and later alterations. At Duklianska 27 the earlier red roof in SV-024 and the dark roof in SV-025–027 describe different observed states.
2. **Describe the transferable feature.** Each [family](../../../../assets/architecture/catalog.js) has a stable ID, period, example dimensions, construction settings, source IDs and a short account of what transfers and what remains an estimate. The same rule applies to shrubs. For a new elevation use [shared components](../../../../assets/architecture/front.js), [surface recipes](../../../../assets/materials/architecture.js) and the [rectangular builder](../../../../assets/architecture/house.js). Keep the building and part names stable when seeding variation. The surface batch uses metric UVs across the triangles of each roof slope.
3. **Fit only compatible buildings.** The [world adapter](../../../../packages/world/regional.js) chooses an exposed front from the registered frontage or road bearing. The family selector uses building use, proportions and height. It leaves unsupported uses, steep thresholds, party walls and individually recorded fronts alone. The modern shell keeps the established ring, roof planes and collision prism. The existing daylight chart slots stay in order. Replacement surfaces receive live lighting. The historical builder fits rectangular plans and allows an entrance from either an end approach or a courtyard. These assignments are inferences.
4. **Apply local evidence separately.** Put sparse entries in the adapter's `renovations` map keyed by placement ID. Each entry has `from`, optional inclusive `to`, the local register ID in `source` and `values`. Allowed fields are `roof.material`, `frame` and `chimney`. Resolve overlapping claims before publishing. Never use a precedent as an address-specific source without local evidence. The default map is empty. Inspect `estates[year].architecture` for the placement, origins, template sources, entrance and review camera. A sampled pigment has its own origin, independent of the inferred covering.
5. **Check the transfer.** Run `node --test tests/architecture.test.js` and the [shared checks](../../publish-world/references/checks.md). The [Lab build](../../../../tools/build-regional.mjs) validates dates and links, counts included and excluded placements and selects camera views with clearance. Inspect `dist/regional.json`, the study and the production links. Check at least one street outside the references, such as Hlavná or Bardejovská. A clear camera verifies visibility only. Check the actual openings against a local source before upgrading confidence.

## Reproduce a review

1. Run `npm run check:templates` for the offline inventory, group boundaries, source links, resolver limits, measured joins and transfer examples. The tag table reports overlapping counts. The per-case window counts describe generated geometry, including defaults for obscured parts.
2. Use `SURVEY_OUTPUT=exports/trial npm run render:survey -- end row` for the two scenes in this family. Review individual cameras by their registered keys. For the full [survey set](../../../../evidence/surveys/zborov/README.md#survey-ordinary-streets-before-designing-a-family) run `npm run render:survey` with Blender 4.3. Verify all 32 JPEGs against `exports/survey/index.json`. For external denoising see [household renders](../../create-asset/references/household.md). The build compares input and image hashes and can reuse a matching [Lab release](../../publish-world/references/checks.md#full-lab-media).
3. On a QA machine with Playwright and Chromium available, use `npm run render:templates:live`. Set `CHROMIUM` if the executable is elsewhere than `/usr/bin/chromium`. The offline fixture uses Three.js from the lockfile and checks the camera after reset. It writes unannotated JPEGs to `exports/template-live` and reports triangles, calls, source texture bytes and JPEG size. Software WebGL is useful for camera and surface checks. Record device performance separately.
4. Keep generated frames outside Git. Record the working base and survey input signature alongside the decisions, prior exposure and fixed scope. Refer to the shared [review example](../../../../assets/buildings/gable-house/versions/2026/reviews/history.md) for the table and ordering. A new reviewer can open the published views or reproduce the captures without any private photographs.

## Residential plots

Use the [historic plot brief](../../../../assets/buildings/residential-plot/history/2026/brief.md), [evidence](../../../../assets/buildings/residential-plot/evidence.md) and [review](../../../../assets/buildings/residential-plot/versions/2026/reviews/history.md) together. Keep a new option in the shared house, [finish](../../../../assets/materials/residential/evidence.md), [garden](../../../../assets/vegetation/garden/evidence.md) or frontage system. Explain why the available choices cannot cover it. Use existing inventory IDs for the feature and keep the limitations in the caption. Exercise the complete [property scene](../../../../scenes/studies/residential-plots/2026/scene.json) for fit and transfer. Record findings under the affected asset versions. The assembled plot receives no score.

1. Add a parameterised recipe to [the property studies](../../../../assets/scenes/property-studies.js) with a stable plot ID. Bind each camera to the recipe and its [comparison notes](../../../../tools/discovery/properties.mjs). Keep location, display name and camera separate from the seed.
2. Run `npm run check:templates`. Inspect the common anchors, drain level, gate posts, planting exclusions and both ends of every route. A failed constraint means the proposed plot needs a different layout.
3. To iterate use `SURVEY_OUTPUT=exports/property-trial npm run render:properties -- cottage` and `npm run render:templates:live -- property track landing plot`. For the complete assessment use `npm run render:properties` and `npm run render:templates:live -- --properties`. Check the 12 additional views in `exports/properties/index.json` separately. The live render requires the same QA dependencies as the gable study. Compare both outputs at 840 × 630.
4. Keep the 12 property images and their own input signature in `exports/properties`. Never substitute a partial render during a release. Rebuild affected survey and Košice sets after shared component changes. The gallery, production controls and source links belong in the existing Houses and survey views.
5. A review can approve a study for inspection while holding adoption. Require new independent transfer observations, street-scale performance and surveyed boundary checks before changing the village selector.

## Testing a street in the village renderer

For a street with individually modelled houses, follow [the fitted street workflow](../../../../scenes/locations/zborov/duklianska/2026/README.md#residential-details-on-the-whole-street). Preserve the source solids and register. Test each opening against its own wall before using shared construction. Record the cases left on their original planes and distinguish inferred closures from mapped gates. Exercise every camera and the return walk with `npm run check:street`. Compare both editions with the same device, effects, resolution and poses. Keep promotion separate from the decision to publish a Lab comparison. See the [Duklianska review](../../../../assets/buildings/residential-plot/versions/2026/reviews/history.md#duklianska) for how to distinguish reviewed changes from later edits. Reopen those edits first when resuming.
