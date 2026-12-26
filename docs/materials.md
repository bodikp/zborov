# Shared materials

[Choose a goal](world-building.md#choose-a-goal) · [Surface evidence](../research/materials/README.md) · [Street trials](street-materials.md) · [Residential finishes](templates/finishes.md) · [Landmark example](landmarks/surface-review.md)

A coating can be reusable while a colour, application date or stain belongs to one building. Start with the real consumer. A convincing swatch cannot show a missing return, a leaking join or a repeated pattern down a street.

## Find the owner

| What changes | Where to start | Check a second use |
| --- | --- | --- |
| Tile structure or physical relief | [Catalogue](../assets/materials/catalog.js), [generator](../assets/materials/tile.js) and [map adapter](../assets/materials/mesh.js) | Same tile on two shapes, including a joint or corner |
| Finish response on architecture | [Profiles and bindings](../assets/materials/architecture.js), [mineral coats](../assets/materials/mineral.js) | An inherited finish and an explicit override, exposed and sheltered |
| A residential component choice | [Finish options](../assets/materials/residential.js) and [evidence](templates/finishes.md) | A plot and a [fitted façade](duklianska-2026.md#g36--residential-details-on-the-whole-street) |
| Stone, leaded light or patina in Košice | [Civic library](../assets/materials/civic.js) | Check the recipe’s own repeat and the binding on the cathedral or frontage |
| Paint, splash, contact or repair at a named site | Dated placement, part or [landmark](landmarks/modelling.md#use-and-create-shared-materials) | Adjacent face and another period without the mark |
| Cloth, furniture, vegetation or a moving surface | [Household surfaces](../assets/household/surfaces.js), [Life](life.md), [vegetation](vegetation-lod.md) | Inspect the native shader at a second pose or distance. Preserve deformation and cutouts. |

For an **overview**, choose a supported existing finish. Check colour grouping and roof direction at the intended distance. For a **walk**, add base contact, approaches, transitions and repetition in motion. For a **close study**, resolve the physical detail and compare against the selected sources in each applicable output. Only the feature under review needs this closer treatment.

## Reuse, adjust or create

Inspect the [Materials Lab](https://zborov-lab.bodikp.chatgpt.site/materials.html), [catalogue](../assets/materials/catalog.js), [architectural recipes](../assets/materials/architecture.js) and the component's current binding before adding a texture. Check a broad area, a return and a close detail under ordinary and diffuse light. Decide whether the defect follows the mesh, UVs, light or material.

| Observation | Action | Check |
| --- | --- | --- |
| Wall outlines change with the silhouette | Build the return, reveal, drip edge or projecting sill. Use a small shader roll for fine highlights. | Verify depth at an oblique angle and inspect the cast shadow. |
| Existing finish has the right structure | Reuse `skim` or `limewash` for plaster, `standing` for sheet roofs, `joinery` for timber and `ashlar` for masonry where supported. | Count units across a known width. Check grain direction and seams across adjoining faces. |
| Existing finish has the wrong response | Adjust physical scale, pigment, normal strength, roughness and wear independently. Keep the building's tint and evidence local. | Compare a fixed camera with the original recipe and another angle in softer light. |
| A repeatable construction needs distinct properties | Add a named parameterised recipe or component material and share it across render paths. Brass fittings need their own response, separate from roof sheet seams. | Check highlights, texture scale and fallback on a second object. |
| No existing tile can represent the process | Add a shared surface family with documented evidence, physical units and defaults. | Inspect a swatch, two applications, near and distant views and a repeated tile boundary. |

**For a new shared surface**

1. Give it a stable ID, English and Slovak names, material process, dry colour, feature sizes and reference IDs. Define millimetre dimensions at the [catalogue](../assets/materials/catalog.js) scale of 1,200 mm per tile. Use a deterministic seed and bounded controls. Keep building names, camera IDs, stains and period colour choices out of the recipe.
2. Extend the [tile generator](../assets/materials/tile.js) and [map adapter](../assets/materials/mesh.js) as needed. Generate colour without baked shadows, relief, normals and packed occlusion and roughness. Keep colour in sRGB and data maps linear. Check real joint widths and avoid obvious repetition. Use separately authored materials for non-tiled features such as a woven border.
3. Set defaults in [architecture.js](../assets/materials/architecture.js). Bind by component in `applyLandmarkFinish` or the corresponding shared assembly. Reuse one `finishLibrary` per scene and dispose it with the scene. Changing `seed`, `wear`, `wet`, `contrast` or `roughnessFloor` can allocate another map set. Prefer `bump`, `gain`, `ao`, `roughness` and `metalness` for response changes that can share maps.
4. Check the live, offline and applicable village bindings, including any simplified fallback. Verify scale, shading across subdivisions, map reuse, filtering and the cost of new textures. Add a regression test in [materials](../tests/materials.test.js) or [mineral finishes](../tests/mineral.test.js). Test another consumer and an unchanged period. Record which uses remain untested.

The 1,200 mm rule applies to catalogue tiles. Respect the actual repeat of specialist recipes. In the [shared map adapter](../assets/materials/mesh.js), the blue channel holds height. Keep metalness separate. Direct tint, packed data and lighting need separate checks before adjusting the base colour.

## Verify the change

1. Freeze a camera, light, scale cue and seed in the owning study. Compare a repeated area and a junction. Check a second light and angle for relief and glare. On streets, [walk the test strip](world-building.md#5-verify-and-record-the-result).
2. Change one input. Record the source, units, chosen range and fallback with the consumer. Test another consumer and an unchanged period. Check that an override survives. If a branch uses another shader, record where propagation ends.
3. Run `node --test tests/materials.test.js tests/mineral.test.js tests/residential-materials.test.js` and the affected family checks. Include `tests/kosice-square.test.js` for civic work. Rebuild affected bakes and offline views. Verify the packed result with the [Lab release checks](world-building.md#shared-releases).
4. Use the [artifact guide](../places/sk/README.md#where-artifacts-belong). Keep observations with that family or placement. Report output, view, scale, defect, map cost and next test. Use the owning judge for claims of realism. A local improvement does not change other assets’ verdicts.
