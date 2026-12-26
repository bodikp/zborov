# Shared architectural finishes

Use [Shared materials](../materials.md) for the current procedure. This record explains the landmark experiments and the [mineral coat implementation](#use-on-another-building).

[St Sophia comparisons](sophia/versions/2026.md#review) · [Šerédy manor comparisons](manor/versions/2026.md#review) · [Material catalogue](../../assets/materials/catalog.js)

## Four buildings, two periods

The review began on `e1c9fe5`. The [catalogue](../../assets/materials/catalog.js) contains 59 finishes at 1.2 m per tile, including seven lime, plaster and mortar choices. The [tile generator](../../assets/materials/tile.js) already supports seed, wear, wetness and blending. The [map adapter](../../assets/materials/mesh.js) shares packed occlusion and roughness. The limitation was in eight fixed architectural recipes and how the renderer assigned them to individual panels. No additional source photographs or base textures were needed.

| Surface | Reuse | When to change it |
| --- | --- | --- |
| Lime and smooth plaster | `limewash` and `skim` with the existing colour, normal and packed maps | Adjust grain, roll radius and exposure per building. Reserve the other plaster variants for confirmed roughness or damage. |
| Roof | `clay` and `standing` | Set contrast and roughness for the covering. Limit glare on dull sheet. Keep the historical nave roof at St Sophia separate. |
| Cut stone and paving | `ashlar`, `flags` and the existing role-based floor shader | Resolve joint spacing and contact before raising contrast. Fade fine aggregate at distance. |
| Wood and ground | `joinery` and `turf` | Check board direction, planting and period evidence independently. |

## Use on another building

1. Build the wall from independent quads using [the painter](../../packages/world/villageCraft.js). Set the frame first. Give each building and period its own coat. Share that object between the shell and any separate trim painter so their marks and coordinate origin agree.
2. Record only outward, rain-exposed faces. The block side order is +Z, +X, −Z, −X in the rotated block frame. A single `facade` face also opts in. Leave rooms, sheltered returns and unverified faces dry. Model a change in local grade with a separate coat origin. The present system uses a level datum per range.
3. Register an actual sill at its lower edge in the wall plane. The renderer matches ends within 45 mm of a face and fades runoff over 1.25 m. For a visible persistent deposit use a small mark with a source ID, a point from `p.xyz`, horizontal radius, vertical radius and amount. Never transfer marks automatically across periods.
4. Normalize the painter’s texture gain with `pigment(mesh)` once, then call `library.apply(mesh, 'skim', options)` on the wall. Share one [finish library](../../assets/materials/architecture.js) across the scene. Install daylight after the finish and dispose the library with the scene. Existing landmarks use `applyLandmarkFinish` for the same path in the Lab and visitor builds.

```js
// Illustrative 6 m wall with a sheltered rear. Y is the height above grade.
const coat = {origin:p.xyz(0,0,0), grain:.8, roll:.007, splash:.24, runoff:.12, sills:[]}
p.coat(coat)
p.block('wall',0xeee6d0,0,1.8,0,6,3.6,.4,0,true,1,[0])
// Only add this when the model includes the corresponding physical sill.
p.sill(0,2.3,.2,2)
```

Tile options are `seed`, `wear`, `wet`, `contrast` and `roughnessFloor`. Each distinct combination allocates maps. The roughness floor applies to the packed map before the material multiplier. Adjust `bump`, `gain`, `ao`, `roughness` and `metalness` without duplicating textures. Keep variants bounded for large scenes. Test the actual target GPU before expanding to the whole village. The four additional vertex attributes cost 64 bytes per plaster vertex. The sill and mark arrays consume shader uniforms, so split unusually large facade batches before exceeding device limits.

## Visual and geometry checks

- A fixed 960 × 576 WebGL render of a 6 × 3.6 m test wall compared one quad with twelve under identical lights. Previously 19.3% of pixels exceeded two levels of mean absolute RGB difference out of 255. With the continuous finish none exceeded the threshold. This isolates subdivision, with constant vertex pigment and no lightmap. [Regression tests](../../tests/mineral.test.js) check UVs, corners, wetness, exposure, ranges and reserved charts.
- [Mineral shading](../../assets/materials/mineral.js) pairs fully coincident convex turns within one range. It leaves unmatched or ambiguous edges alone. A shader roll affects highlights only. Give silhouette edges and large projecting sills physical geometry. Independently baked panels can still show a faint line.
- Inspected all 20 **Compare** photographs plus the visible regions of M01 and S23 beside the renders, checking saved pose, aspect, door state and Cycles availability. The fit error refers to control points. It does not measure the quality of a material.
- See [St Sophia](sophia/versions/2026.md#review), [Šerédy manor](manor/versions/2026.md#review), [St Margaret](margaret/versions/2026.md#review) and [St Anne](chapel/versions/2026.md#review). The two parish light pages were rebaked. Both projected roof boundaries retained the same aerial sample counts. The historical models use live lighting and have no period-specific photo fit.

## Original assessment

St Sophia needs warm interior paving and veined grey architectural trim. Adapt the existing plaster, clay tile, standing seam and flagstone recipes for both buildings. The manor’s largest exterior differences come from its roof profile, dormers, wall returns and window depth.

## Production follow-up

The shared 2026 material binding now uses separate mesh attributes for St Sophia’s warm pavers, light gallery and veined stone trim. It preserves the original quad order. The manor uses light-jointed flagstone, quieter plaster and filtered tile courses. Both the visitor build and the Lab apply the same [metric finishes](../../assets/materials/architecture.js). The parish pair uses the same plaster, stone, standing seam and joinery recipes. No photographed texture was copied. See the [church](margaret/versions/2026.md#review) and [chapel](chapel/versions/2026.md#review) checks.

## Baseline and experiment

The following observations describe [07682ce](https://github.com/bodikp/zborov/commit/07682ce), with a separate local material experiment. The experiment kept the production model, cameras, material library and lightmaps unchanged. The target year describes the model. The [church](sophia/evidence.md) and [manor](manor/evidence.md) inventories give dates, credits and limits for individual sources.

## Why the same finish looks wrong in several places

- In [insideVillage.js](../../packages/world/insideVillage.js), the church groups the hall and platform tops, gallery slab, pier bases and bands under `marble`. The [study material binding](../../apps/asset-lab/landmark-materials.js) assigns that group `joinery`, which uses the `planed` board maps. The [finish shader](../../packages/world/landmarkFinish.js) also draws 4∶1 parquet on the two lower horizontal surfaces and procedural veins on other faces. The wood relief remains underneath both.
- The same binder gives standing seam to the entire `metal` group, including small fittings. A cap, gutter and door handle need different detail scales. The [metric UV code](../../assets/materials/architecture.js) restarts at each quad. Check the alignment of courses, seams and grain at every return.
- Separate surfaces by component when generating the mesh. Give the floor, step edge, veined mouldings, gallery soffit and painted walls explicit assignments. Use the shared [colour, normal, occlusion and roughness maps](../../assets/materials/mesh.js). Track any change in quad ordering against the [daylight charts](../../assets/lighting/panels.js).

## Two finishes in the original trial

| Finish and evidence | Proposed recipe | Acceptance check |
| --- | --- | --- |
| Warm interior pavers · R47, R53, R50 | Reuse the [herringbone layout](../../assets/materials/tile.js) with adjustable unit size. Start with a short 2∶1 block. Vary fired colour and matte sheen slightly per unit. Give the thin joints a shallow recess, softened edges and small changes in width. Keep the pale step nosing separate. | Count units across the threshold and along the stage in both directions. Verify the laying direction on each side of the step. At aisle distance, joints should fade without forming stripes. R43 documents the gallery only. The fired-clay appearance, exact size and bond at the stage are provisional. |
| Veined grey trim · R48, R49, R53, R44 | Give the base, rolled lower band, stepped capital and jamb their own profiles. Carry directional blue-grey clouds and occasional fine veins around returns. Use a smooth normal with slight sheen variation. Avoid board seams and deep cracks. | R44 shows the moulded profiles during works. Use the finished R48 and R53 for the pattern and R49 to check the opposite aisle. The images establish the appearance. Natural stone, imitation marbling and the degree of polish remain unresolved. |

## What can be reused

| Surface | Existing recipe and change | Check in the photographs |
| --- | --- | --- |
| Restored plaster | Reduce contrast, normal strength and local occlusion in `limewash` and `skim` for the study. Keep gentle broad variation. Limit runoff and wear to exposed sills, drips and the foot of the wall. | R38 and S21 should read as mostly clean walls. R48 and R50 need curved plaster shading and reflections from the warm floor. Preserve the subtle wall marks in R53 as a separate research question. |
| Clay roof | Retain `beaver` as a starting point. Match course count, align the texture to the eaves, filter overlaps at distance and vary roughness by tile. Model the visible lip, hip caps, flashing and gutter. | Follow the highlight down the S22 roof, past the dormer to the eaves. Recheck S21 at a grazing angle. Use R38 for the red field only. Tile type and exact pitch are unverified. |
| Metalwork | Reserve `seam` for sheet metal. Add broad blue-green variation to the church caps and make their edges catch the sky. Use a smooth metal response on fittings. | Compare both R38 caps against the pale walls. Only use R36 for the visible profile. Avoid matching the sky colour of a single exposure. |
| Manor floor | Give `flagstone` a quieter interior variant with thinner, pale joints, irregular faces and restrained relief. Split off the dressed threshold. | S23 shows a much shallower step in projection. Check the stone count and joint width at the pier. Place LM-117-7866 before fixing stair depth. |
| Windows and movable objects | Recess split frames into thick, splayed openings and separate glass from the daylight source. Keep timber grain along the rails. Test a soft cloth response and smooth warm metal on the chairs after correcting contact. | R48–R51 show lit reveals around small panes and contact beneath red seats. S21 shows shallow trim, dark panes and restrained bars. Keep chairs and lights out of the masonry fit. |

## What the material experiment changed

Rendered eight views in a separate copy with the same registered poses, door states, geometry, exposure and Cycles daylight as the baseline. Inspected the source, baseline and trial by eye. No reference pixels were used in the shaders. The trial changed several material settings together, so it tests the overall direction. It does not measure an individual parameter or establish a physical material.

| Views | Result and remaining problem |
| --- | --- |
| R47, R53 | Removing the board maps, shortening the blocks and breaking up the uniform joints made the floor closer in R47. The R53 grid still reads too strongly and the platform lacks its broad pale edge. The side doorway remains a dark plane. |
| R48, R50 | Quieter plaster and broken grey veining separate the pier feet from the walls. The square profiles, flat side ceilings and bright windows still dominate. The chairs still lack convincing contact. |
| R38 | The lighter wall texture and variation across the caps help. The cap edges, blocks underneath and the nave roof junction still stand out. |
| S21, S22 | Stronger joint contrast caused stripes. Filtering the projected tile rows helped at distance. The dormer, compressed upper tier, tower base and abrupt change of shade remain visible. |
| S23 · Partial | Paler joints reduce the black outlines. The floor is still too regular, the threshold looks high and the room lacks the photographed wall lighting. Check only the visible floor and masonry. |

## Next modelling pass

1. Check the conflicting point projections in the two period files. Preserve the current baseline cameras. Record any corrected point separately with a reason and compare both projections.
2. Build a single complete church bay, including the intersecting vault, window recess and pier profiles. Inspect it from R46, R48 and R56 before repeating it. Check the sanctuary returns from R53, R54 and R57. At the manor, solve the upper roof and return dormer in S21 and S22, using only the clear roof edges in S18–S20.
3. Verify the released paving, trim and adapted recipes at full scale under neutral light and at an oblique view. Obtain a measured close-up across several pavers, a pier corner in raking light, and both the manor roof return and threshold before claiming exact dimensions.
4. Regenerate the Cycles daylight maps after geometry changes. Verify the chart signature, then check diffuse bounce, contact at the floor and window brightness with the registered cameras. Keep directional highlights live and event lighting separate. Check both the isolated study and affected village versions before release.
