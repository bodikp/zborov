# Physical materials in the existing renderers

## Find the owner

| What changes | Where to start | Check a second use |
| --- | --- | --- |
| Tile structure or physical relief | [Catalogue](../../../../assets/materials/catalog.js), [generator](../../../../assets/materials/tile.js) and [map adapter](../../../../assets/materials/mesh.js) | Same tile on two shapes, including a joint or corner |
| Finish response on architecture | [Profiles and bindings](../../../../assets/materials/architecture.js), [mineral coats](../../../../assets/materials/mineral.js) | An inherited finish and an explicit override, exposed and sheltered |
| A residential component choice | [Finish options](../../../../assets/materials/residential.js) and [evidence](../../../../assets/materials/residential/evidence.md) | A plot and a [fitted façade](../../../../scenes/locations/zborov/duklianska/2026/README.md#residential-details-on-the-whole-street) |
| Stone, leaded light or patina in Košice | [Civic library](../../../../assets/materials/civic.js) | Check the recipe’s own repeat and the binding on the cathedral or frontage |
| Paint, splash, contact or repair at a named site | Dated placement, part or [landmark](../../reconstruct-landmark/SKILL.md#model-and-materials) | Adjacent face and another period without the mark |
| Cloth, furniture, vegetation or a moving surface | [Household surfaces](../../../../assets/household/surfaces.js), [Life](../../../../assets/activities/reviews/pilots.md), [vegetation](../../create-vegetation/references/vegetation-lod.md) | Inspect the native shader at a second pose or distance. Preserve deformation and cutouts. |

For an **overview**, choose a supported existing finish. Check colour grouping and roof direction at the intended distance. For **street** viewing, add base contact, approaches, transitions and repetition in motion. For a **close study**, resolve the physical detail and compare against the selected sources in each applicable output. Only the feature under review needs this closer treatment.

## Reuse, adjust or create

Inspect the [Materials Lab](https://zborov-lab.bodikp.chatgpt.site/materials.html), [catalogue](../../../../assets/materials/catalog.js), [architectural recipes](../../../../assets/materials/architecture.js) and the component's current binding before adding a texture. Check a broad area, a return and a close detail under ordinary and diffuse light. Decide whether the defect follows the mesh, UVs, light or material.

| Observation | Action | Check |
| --- | --- | --- |
| Wall outlines change with the silhouette | Build the return, reveal, drip edge or projecting sill. Use a small shader roll for fine highlights. | Verify depth at an oblique angle and inspect the cast shadow. |
| Existing finish has the right structure | Reuse `skim` or `limewash` for plaster, `standing` for sheet roofs, `joinery` for timber and `ashlar` for masonry where supported. | Count units across a known width. Check grain direction and seams across adjoining faces. |
| Existing finish has the wrong response | Adjust physical scale, pigment, normal strength, roughness and wear independently. Keep the building's tint and evidence local. | Compare a fixed camera with the original recipe and another angle in softer light. |
| A repeatable construction needs distinct properties | Add a named parameterised recipe or component material and share it across render paths. Brass fittings need their own response, separate from roof sheet seams. | Check highlights, texture scale and fallback on a second object. |
| No existing tile can represent the process | Add a shared surface family with documented evidence, physical units and defaults. | Inspect a swatch, two applications, near and distant views and a repeated tile boundary. |

**For a new shared surface**

1. Give it a stable ID, English and Slovak names, material process, dry colour, feature sizes and reference IDs. Define millimetre dimensions at the [catalogue](../../../../assets/materials/catalog.js) scale of 1,200 mm per tile. Use a deterministic seed and bounded controls. Keep building names, camera IDs, stains and period colour choices out of the recipe.
2. Extend the [tile generator](../../../../assets/materials/tile.js) and [map adapter](../../../../assets/materials/mesh.js) as needed. Generate colour without baked shadows, relief, normals and packed occlusion and roughness. Keep colour in sRGB and data maps linear. Check real joint widths and avoid obvious repetition. Use separately authored materials for non-tiled features such as a woven border.
3. Set defaults in [architecture.js](../../../../assets/materials/architecture.js). Bind by component in `applyLandmarkFinish` or the corresponding shared assembly. Reuse one `finishLibrary` per scene and dispose it with the scene. Changing `seed`, `wear`, `wet`, `contrast` or `roughnessFloor` can allocate another map set. Prefer `bump`, `gain`, `ao`, `roughness` and `metalness` for response changes that can share maps.
4. Check the live, offline and applicable village bindings, including any simplified fallback. Verify scale, shading across subdivisions, map reuse, filtering and the cost of new textures. Add a regression test in [materials](../../../../tests/materials.test.js) or [mineral finishes](../../../../tests/mineral.test.js). Test another consumer and an unchanged period. Record which uses remain untested.

The 1,200 mm rule applies to catalogue tiles. Respect the actual repeat of specialist recipes. In the [shared map adapter](../../../../assets/materials/mesh.js), the blue channel holds height. Keep metalness separate. Direct tint, packed data and lighting need separate checks before adjusting the base colour.

## Use on another building

1. Build the wall from independent quads using [the painter](../../../../packages/world/villageCraft.js). Set the frame first. Give each building and period its own coat. Share that object between the shell and any separate trim painter so their marks and coordinate origin agree.
2. Record only outward, rain-exposed faces. The block side order is +Z, +X, −Z, −X in the rotated block frame. A single `facade` face also opts in. Leave rooms, sheltered returns and unverified faces dry. Model a change in local grade with a separate coat origin. The present system uses a level datum per range.
3. Register an actual sill at its lower edge in the wall plane. The renderer matches ends within 45 mm of a face and fades runoff over 1.25 m. For a visible persistent deposit use a small mark with a source ID, a point from `p.xyz`, horizontal radius, vertical radius and amount. Never transfer marks automatically across periods.
4. Normalize the painter’s texture gain with `pigment(mesh)` once, then call `library.apply(mesh, 'skim', options)` on the wall. Share one [finish library](../../../../assets/materials/architecture.js) across the scene. Install daylight after the finish and dispose the library with the scene. Existing landmarks use `applyLandmarkFinish` for the same path in the Lab and visitor builds.

```js
// Illustrative 6 m wall with a sheltered rear. Y is the height above grade.
const coat = {origin:p.xyz(0,0,0), grain:.8, roll:.007, splash:.24, runoff:.12, sills:[]}
p.coat(coat)
p.block('wall',0xeee6d0,0,1.8,0,6,3.6,.4,0,true,1,[0])
// Only add this when the model includes the corresponding physical sill.
p.sill(0,2.3,.2,2)
```

Tile options are `seed`, `wear`, `wet`, `contrast` and `roughnessFloor`. Each distinct combination allocates maps. The roughness floor applies to the packed map before the material multiplier. Adjust `bump`, `gain`, `ao`, `roughness` and `metalness` without duplicating textures. Keep variants bounded for large scenes. Test the actual target GPU before expanding to the whole village. The four additional vertex attributes cost 64 bytes per plaster vertex. The sill and mark arrays consume shader uniforms, so split unusually large facade batches before exceeding device limits.

## Bind and verify

Resolve a choice on the component, for example `const {key,color}=residentialFinish('wall','brick')`. Pass `key` and `color` to the existing batch. A third argument such as `{color:0xb79f82}` sets a different sRGB tint. Keep an observed pigment's source with the placement. The brick tint affects both clay and mortar.

The 1.2 m metric maps supply surface relief to both renderers. New profiles reuse the existing tile fields. The brick uses the 240 × 75 mm pitch and its height channel to separate joints from faces. The interlocking roof uses the 240 × 300 mm pan profile with a rougher concrete response. The mosaic attenuates 3 mm flecks on coarser maps. The galvanized finish varies roughness across grains at about 20 mm spacing. Oxidation varies across several scales. These settings are illustrative. Use geometry for raised seams, individual laps, ground transitions and open grid pockets where visible.

Run `node --test tests/residential-materials.test.js tests/materials.test.js tests/mineral.test.js`. The material tests exercise every choice through the production batch, including map sharing, linear data channels, repeat scale, seed variation, pigment separation and wet relief. At base revision `70082d6` with the residential plot changes, requesting every option at once used 6,488,064 source texture bytes at 128² and 35,389,440 at full resolution, excluding mipmaps. A scene requests only the profiles it uses.

## Street surfaces

- Each material in `assets/materials/catalog.js` has a physical scale and a suggested adjoining material. Generate fields with `makeTile('pavers', {seed:17, n:1024, wear:.65, wet:0})`. Every map spans 1,200 mm along U and V. At 1,024 pixels the spacing is 1.172 mm. Curb samples use the middle 150 mm strip.
- The Lab's Blend view puts the selected material in a band of the specified width. The second material wraps around it. Hard boundaries use a cut edge. Soil and gravel use a wider, uneven transition. The blend joins height, base colour and roughness, then derives the normal and occlusion fields. A separate vegetation mask controls actual blade placement. Blend is a material test. Curb steps and rails require geometry.
- `surfaceMaps` creates Three.js textures with shared data for occlusion (R) and roughness (G). B stores height in 0.16 mm steps about 128. Export maps downloads separate PNGs and a JSON recipe. Import base colour as sRGB, all other maps as data. Normals use OpenGL +Y. The ZIP describes the surface and root density. Live blades are separate geometry.
- `assets/scenes/streets.js` owns the route, cross sections, lots, drive intervals, drops, walking elevation and grass exclusions. `street-surface.js` batches adjoining strips by material. The same stations supply both adjoining strips, including the curb faces. A continuous sidewalk stays paved over a driveway. `frontages.js` and `verge.js` consume the same layout. The gate and its apron share one interval. Posts, hinges, timber panels, iron bars and mesh follow that same line.
- Orbit starts near the source viewing direction. Walk starts at 1.65 m and follows surface elevation. Fly and overhead views expose edge continuity. As in the existing outdoor studies, there is no collision solver for walls or vehicles. The lab has no real road junction solver yet.

## Checks

Run `node --test tests/materials.test.js tests/streets.test.js`, then `npm test`, `npm run check:privacy` and `npm run build`. The street tests raycast actual triangle batches at seams and threshold crossings in addition to testing the profile calculations. Inspect at least one street-level view and one walk per study after visual changes. Use the device benchmark for local timings. The standard suite retains its original scenarios.


## Lighting and repeatable views

Street, Gate or Bank, and Reverse in Environment frame the same geometry for repeated comparisons. Switch Contact shading off to isolate occlusion at the same pose. The lighting pass rasterizes the main built masses into a 256 × 64 × 256 single-channel occupancy field once per study. Mip levels sample successively larger areas. Shading follows the current view and direct light remains dynamic. The field fades outside its central 40 × 10 × 80 m volume. Window reflections use this same approximate geometry. It cannot resolve individual distant objects.

Kamenec uses a 512 × 320 reflected camera with clipping below one nominal water plane. It updates with changes in the view, weather, contact shading and density. It does not redraw for wind alone. The river grade and ripple normals approximate an uneven surface. Software rendering keeps the inexpensive static river shader and lighter planting, without the volume. The sky texture is an upper-hemisphere crop of the CC0 [Kloofendal partly cloudy sky from Poly Haven](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky), also used in the village.

Run `node tools/street-samples.mjs` for a read-only coverage report or pass an output path to emit 42 poses in the studio renderer's coordinate system. Each street uses the longest named section. Samples at 28% and 72% snap to the closest compatible fitted carriageway and face opposite directions at 1.72 m and 4.15 m. These are current-model comparisons, not a record of actual sidewalk or fence locations. Source geometry and attribution are in [world sources](../../../../places/sk/localities/zborov/survey.md).

## Relevant checks

Run `node --test tests/materials.test.js tests/mineral.test.js tests/residential-materials.test.js` and the affected family checks. Include `tests/kosice-square.test.js` for civic work. Rebuild affected bakes and offline views. Verify the packed result with the [Lab release checks](../../publish-world/SKILL.md#shared-releases).
