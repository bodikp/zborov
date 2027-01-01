# Fifth independent finish review

**All 46 outputs reached R2 at visitor scale.** Seven results improved and none regressed. This closes the daylight finish study. It leaves the full camera and feature accuracy review open.

| Church | WebGL | Cycles | Source and render comparisons |
| --- | --- | --- | --- |
| Košice · St Elisabeth | 7 of 7 | 7 of 7 | [Exterior](kosice-outside.webp) · [Interior](kosice-inside.webp) |
| Prešov · St Nicholas | 8 of 8 | 8 of 8 | [Exterior](presov-outside.webp) · [Interior](presov-inside.webp) |
| Zborov · St Margaret | 8 of 8 | 8 of 8 | [Exterior](zborov-outside.webp) · [Interior](zborov-inside.webp) |

The [fourth review](../fourth/README.md) records the previous builds. The [manifest](manifest.json) ties each grade to its camera, frame dimensions and original render hash. Three returning reviewers worked independently of the modeling changes. They had seen earlier results and the reference photos. They inspected each unmarked frame at native size before comparing with the source. Each church has five source cameras. Nearby inspections and a second sun position check how materials and shadows hold up away from the source view.

The study uses WebGL in Chromium and denoised Blender Cycles with five samples per pixel in Košice and six elsewhere. Košice and Prešov have new full render sets. Zborov uses its identical, already reviewed v7 frames. The only later changes concerned the other two churches.

A fresh export of each scene from [main at 6f2570d](https://github.com/bodikp/zborov/commit/6f2570d) reproduced the reviewed mesh, scene description, lights, cameras, surface maps and sky byte for byte. The manifest retains each original viewer hash. The viewer bundles differ because the Košice bounce adjustment and Prešov porch shader landed at separate times. Each applies only to the named church. Both Zborov sheets are byte-identical to the fourth review. All three neutral model and station digests also matched their pre-finish controls.

## What changed

- **Košice** · The medallion has a folded golden mantle, a closed hem, a blue support and a rolled enamel rim. The reverse reflects the arrangement seen from the nave. The shape of the folds and the hidden surfaces are inferred.
- **Prešov** · The finish model retains the Blender cross and terminals. The carved body now hangs below the arms, with a turned head, bent knees and gathered linen. The timber has a filled grain and a moulded rail. At street scale the folded joints on the steeple are shaded on the copper panels. The columns use wrapped stone and weathering. WebGL reduces the sky light reaching the covered plaster. Cycles uses a broad source to approximate daylight reflected by the square.
- **Zborov** · Separate reflections and transmission reveal the church behind the glazed entrance. Rounded lamp bands, the diffuser, pew highlights and revised figure finishes remain visible along the aisle.

### Intermediate checks

In [Prešov v7](https://github.com/bodikp/zborov/commit/5aaba34), E01 and H09 reached R2 in both engines. WebGL also passed E15 and H07. The north landing stayed R1 in both. The WebGL soffit was too even and the Cycles highlights made the columns look lit from below. E09 shows ground lighting at night. The study represents daylight. The v8 column mapping also wrapped the rectangular impost blocks as if they were round. The regression test caught that error during generation. The v9 build separates them. Only the final set below counts toward this review.

## Košice · St Elisabeth

[Street and entrance](kosice-outside.webp) · [Inside](kosice-inside.webp) · [v6](https://github.com/bodikp/zborov/commit/6aded42) · 772 px

| Condition | WebGL | Cycles | Decisive evidence |
| --- | --- | --- | --- |
| KE-WM-192132 | R2 | R2 | Recessed windows and buttress shadows anchor the masonry in WebGL. The roof colours look vivid. The tower and portal have convincing weight in Cycles, with softer gate ironwork. |
| KE-WM-11083245 | R2 | R2 | Rivets and iron scrolls project from timber in WebGL. The relief above is shallow. Cycles separates its tiers with shadow but the door grain fades. |
| north-east | R2 | R2 | Projecting canopies and raised thresholds hold up from the side in WebGL. Shadows across the recessed Cycles doors confirm the depth. Robes have angular folds and faces are simplified. |
| KE-WM-11083245-late | R2 | R2 | Low sun brings out the WebGL carving, including angular folds at left. In Cycles the tracery shadows fall across the timber. Fine detail softens on the brightest figures. |
| KE-WM-43591043 | R2 | R2 | Pew bases sit firmly along the reflective WebGL aisle, though chandelier edges look jagged against the windows. Cycles gives the vaults and rails depth. Its aisle looks too matte. |
| KE-FM-335231 | R2 | R2 | The folded mantle, blue support and lower rim stay distinct from the gold rays in WebGL. Cycles shows the folds over the gown and the rays against the vault. The face is simplified and the aisle less polished than the photograph. |
| KE-WM-43587403 | R2 | R2 | WebGL separates the robes from the gold niches against bright glass. Gilt catches the window light in Cycles, with shadow beneath the figures and altar. Side figures have simplified faces. The source is more tightly framed. |

## Prešov · St Nicholas

[Street and entrance](presov-outside.webp) · [Inside](presov-inside.webp) · [v9](https://github.com/bodikp/zborov/commit/97ff584) · 752 px

| Condition | WebGL | Cycles | Decisive evidence |
| --- | --- | --- | --- |
| E01 | R2 | R2 | Tiles and green copper stay distinct at street distance in WebGL. In Cycles the copper retains its shaded faces without the former speckling. |
| E11 | R2 | R2 | Buttress shadows distinguish dressed stone from plaster in WebGL. Recessed glazing and the timber portal give the elevation depth in Cycles. |
| E15 | R2 | R2 | Weathered shafts and a shaded arch give the WebGL porch depth from the side. Cycles holds the copper faces together, and tile courses stay visible in the shaded roof. |
| north-landing | R2 | R2 | The WebGL soffit darkens toward the gate. Irregular wear anchors the four shafts to the landing. The Cycles arch and grille now share a soft shadow. E09 shows the stone and curved soffit at night. |
| E11-late | R2 | R2 | The longer WebGL paving shadow preserves the portal depth, though glass mottling looks very even. Cycles keeps the reflected sky distinct from shaded masonry. |
| H07 | R2 | R2 | The rounded pew ends, aisle reflections and gilding work together in WebGL. Cycles separates the wood, gilding and green marble with warm reflected light. |
| H09 | R2 | R2 | Continuous wood grain in WebGL and soft rail highlights in Cycles follow the rounded pew ends. The lowered figure reads clearly against the crossbar in both. |
| choir-steps | R2 | R2 | WebGL separates the joints on the risers and the shadows beneath the altar feet. Cycles anchors the altar and chairs to the tiles with soft shadows. The chair finish repeats. |

## Zborov · St Margaret

[Street and entrance](zborov-outside.webp) · [Inside](zborov-inside.webp) · [v7](https://github.com/bodikp/zborov/commit/0adee5e) · 752 px

| Condition | WebGL | Cycles | Decisive evidence |
| --- | --- | --- | --- |
| M02 | R2 | R2 | Recessed louvers, pale corner blocks and the buttress shadow give the tower weight in both renders. The Cycles spire edge remains noisy. |
| LM-MARG-06 | R2 | R2 | Sunlight separates the roof folds, buttress and window reveals. Some seams break up on the upper grey roof in both views. |
| LM-MARG-08 | R2 | R2 | The bright threshold leads into deep shade beyond the open timber door. The sill and cornice look cleaner than the photographed surfaces. |
| side-door | R2 | R2 | WebGL shows a clean roof junction. In both, the shadow at the riser anchors the step to the jointed paving. Glass remains dark. |
| LM-MARG-06-late | R2 | R2 | The folded hip, divided glass, plaster and raised step remain distinct in shade. The louvers lose detail. |
| LM-153 | R2 | R2 | The lamp now has layered reflective bands, and the pew ends show grain. The WebGL crucifix is angular. Light changes abruptly on the near arch in Cycles. |
| aisle | R2 | R2 | Both show rounded rail highlights, wood grain and contact with the tile. The bright left window remains blank. |
| LM-155 | R2 | R2 | The glazing now reflects the nave while revealing the altar, runner and pews beyond. The faces remain simplified in WebGL. The lower Cycles panes are still hazy. |

## Sources and limits

See the [credits and licences](../first/README.md#image-credits) and the [manifest](manifest.json). The comparison sheets reproduce complete frames. M02 remains link only. Flat pictures use paintings sampled from the documented photographs. The two wall pictures and upper retable panel in Zborov rely on LM-153 and offer no independent evidence for that source. Drapery, poses, small fittings, wear, pigments and illumination include visual inference. Adapted Košice and Prešov interior images are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
