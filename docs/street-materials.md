# Street materials and full-scale studies

For current work use the [shared material procedure](materials.md). This note records the early street experiments.

Use **Assets → Materials** in the Lab to inspect the first 24 bilingual surfaces, then **Scenes** to walk the three 104 × 136 m studies. The map is procedural. The public village, historical layers and survey measurements are untouched.

The [construction and farmstead studies](../research/materials/study.md) extend the same catalogue with 35 surfaces, eight bays and two illustrative farmsteads. Open `/materials.html` for photographs.

## Reference views

The references establish the type of roadside and its orientation. Open each from its scene's settings. Widths, elevations, individual properties, planting and distant silhouettes are illustrative. Google images are not part of the build.

| Lab route | Observed cues | Test |
| --- | --- | --- |
| [SNP](https://zborov-lab.bodikp.chatgpt.site/#scenes/snp/orbit) | [SNP 50](https://www.google.com/maps/@?api=1&map_action=pano&pano=LyUmWoG8RPryYd_3HMSyZw&heading=343&pitch=-12) has low curbs, a red and grey drive and a narrow worn line in grass. [SNP 20](https://www.google.com/maps/@?api=1&map_action=pano&pano=k9zOaHP10aws_cJw-aRkzg&heading=170&pitch=-12) has a grass-grid verge. | Unmarked 4.9 m carriageway, separate frontages, drops through gateways and grass-grid openings |
| [545](https://zborov-lab.bodikp.chatgpt.site/#scenes/bend/orbit) | [Road 545](https://www.google.com/maps/@?api=1&map_action=pano&pano=kiZCY5PCWq9WNLv_PgJwrg&heading=146&pitch=-12) has a rail beside the stream on the left and paving on the right. | Continuous edge lines on a curve, no walk along the bank, concrete on the house side |
| [Duklianska](https://zborov-lab.bodikp.chatgpt.site/#scenes/duklianska/walk) | [Duklianska 27](https://www.google.com/maps/@?api=1&map_action=pano&pano=Ckr891HYGVaGqsPPt15j5w&heading=48&pitch=-12) has raised blocks against the fence and paired solid and dashed markings. | Unbroken 1.14 m block surface behind a 150 mm curb, grass and gravel opposite |

## Reuse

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

Run `node tools/street-samples.mjs` for a read-only coverage report or pass an output path to emit 42 poses in the studio renderer's coordinate system. Each street uses the longest named section. Samples at 28% and 72% snap to the closest compatible fitted carriageway and face opposite directions at 1.72 m and 4.15 m. These are current-model comparisons, not a record of actual sidewalk or fence locations. Source geometry and attribution are in [world sources](../packages/world/SOURCES.md).
