# Related projects

For town assembly, start with WorldKit’s split between tools, place records and reusable assets. For visual review, compare how Vancouver Living Atlas checks a whole visit with how Edinburgh Through the Lens refines a single façade.

## Town assembly and reusable assets

| Project | Repository | What to study |
| --- | --- | --- |
| [WorldKit](https://worldkit.build) | [pcomans/worldkit-harness](https://github.com/pcomans/worldkit-harness) | How agents turn surveys and maps into walkable places and distinguish measurements, observations and guesses. |
| WorldKit Places | [pcomans/worldkit-places](https://github.com/pcomans/worldkit-places) | How placements and local corrections retain their supporting evidence. |
| WorldKit Assets | [pcomans/worldkit-assets](https://github.com/pcomans/worldkit-assets) | Reusable buildings, trees, vehicles, street details and materials, including Blender sources. |
| [True Scale Earth](https://truescale.earth) | [isaiahmacadam/true-scale-earth](https://github.com/isaiahmacadam/true-scale-earth) | How contributors research individual buildings, expand Vancouver and [measure accuracy](https://github.com/isaiahmacadam/true-scale-earth/blob/main/tools/accuracy.py). |
| [OpenCities](https://opencities.dev) | [william-wei-zhu/opencities](https://github.com/william-wei-zhu/opencities) | Generating many cities from geographic data and incorporating local contributions. |
| OpenCities Plugin | [william-wei-zhu/opencities-plugin](https://github.com/william-wei-zhu/opencities-plugin) | How agents find available places and query individual buildings. |

## Visual review and rendering

| Project | Repository | What to study |
| --- | --- | --- |
| Vancouver Living Atlas | [YiTaChen/vancouver-living-atlas](https://github.com/YiTaChen/vancouver-living-atlas) | Comparing fixed views with source photographs and plans, then testing whether visitors can traverse the route. |
| Edinburgh Through the Lens | [w1379/Edinburgh-Through-the-Lens](https://github.com/w1379/Edinburgh-Through-the-Lens) | The [reconstruction journal](https://github.com/w1379/Edinburgh-Through-the-Lens/blob/main/docs/process.md) shows how repeated comparisons informed changes to windows, masonry and entire façades. |
| [EdinburghRT](https://edinburgh.threert.app/play/) | [threert/EdinburghRT](https://github.com/threert/EdinburghRT) | Simplifying geometry and baking lighting for a real-time walk along the Royal Mile. |
| Physika | [voyager-so/physika](https://github.com/voyager-so/physika) | Baking cloth motion in Blender for flags or curtains. Check the [game engine export options](https://github.com/voyager-so/physika/blob/main/docs/game-engines.md) before choosing a runtime representation. |

## Materials and surface relief

For Gemini Nano Banana 3, compare the [documented depth and camera-space normals](https://ai.google.dev/gemini-api/docs/image-generation#promptable-dense-visual-perception) with the local height and tangent-space normals used on a reusable surface.

| Project | Source | What to study |
| --- | --- | --- |
| Texture Studio | [nsalminen/texture-studio](https://github.com/nsalminen/texture-studio) | Inspect the [prompts](https://github.com/nsalminen/texture-studio/blob/main/src/lib/pbrPromptBuilder.ts) and [generator](https://github.com/nsalminen/texture-studio/blob/main/src/lib/pbrGenerator.ts). Separate requests for normals, roughness and height all use the same approved colour tile. |
| Atomic’s Blender roof | [Demo](https://x.com/Atomic0111/status/2130749410581868805) · [Exact prompts](https://x.com/Atomic0111/status/2130905304292618668) | The final frames show colour, depth, normals and the height decoded from depth. Parallax occlusion mapping gives a single quad apparent relief while its silhouette stays flat. |
| Benjamin Springer’s TextureForge | [Gabion](https://x.com/Ben__Springer/status/2130447604563788169) · [Moss and grass](https://x.com/Ben__Springer/status/2130482114244247948) | Compare individual channels, tiled repeats and the lit material on a curved surface. Look for repeating patches in the grass and misaligned wire over stone. |
| Caldera | [gokayfem/caldera](https://github.com/gokayfem/caldera) | Follow a crop from a bathhouse image through procedural height and roughness, derived normals and occlusion, then relight the same material in WebGL and Cycles. |
| NB3 Relight Lab | [OasisAtlas/nb3-relight-lab](https://github.com/OasisAtlas/nb3-relight-lab) | Relight a single photograph using six maps. [Nawaf’s courtyard](https://x.com/NawafAi_/status/2130770996621885856) illustrates how depth and normals describe the original viewpoint. |
| [Terrabanana](https://xikhar.github.io/terrabanana/) | [xikhar/terrabanana](https://github.com/xikhar/terrabanana) | Combine broad landforms from depth with fine relief from normals. For real places, anchor the terrain to survey data and test slope and drainage separately. |

For a scanned comparison, try Poly Haven’s [white stucco](https://polyhaven.com/a/white_stucco_02) or [leaf-strewn gravel](https://polyhaven.com/a/leaf_scattered_gravel) under its [CC0 licence](https://polyhaven.com/license). For [Quixel Megascans](https://quixel.com/news/update-megascans-are-going-free-again), check the applicable [Fab terms](https://www.fab.com/eula) before distributing files in a repository or web build.

## Walkthroughs and research

- Kevin Vaghasiya’s [Sunfall](https://sunfall.kevinvaghasiya.com/) and [floor-plan guide](https://kevinvaghasiya.com/guide/8b128mla-sunfall-guide/floor-plan-to-3d-guide.pdf) show a fixed room view through construction and lighting changes, then a separate browser build with baked light and reflection captures.
- Pablo V’s [Guadalajara](https://x.com/pvargasx/status/2137626298793230560) separates the city geometry and colour from later street detail. The author describes [Caelum-α as internal](https://x.com/pvargasx/status/2137679245996671396).
- [Caladan](https://light.princeton.edu/caladan) separates geometry from appearance and renders both RGB and LiDAR. The [paper](https://arxiv.org/abs/2612.32502) evaluates world generation. Historical reconstruction still needs independent evidence for the specific place and era.
- [Brucky’s 3D film guide](https://x.com/i/article/2136872487270977536) uses clay renders and timestamped playback critique. Replaying a camera move helps isolate when a fault first becomes visible.

## Procedural scenery and historical geography

| Project | Repository | What to study |
| --- | --- | --- |
| osm2city | [osm2city/osm2city](https://gitlab.com/osm2city/osm2city) | Generating buildings, roads and scenery from OpenStreetMap for FlightGear. |
| osm2city Data | [osm2city/osm2city-data](https://gitlab.com/osm2city/osm2city-data) | How the generator uses a separate collection of models and textures. |
| OpenHistoricalMap | [OpenHistoricalMap/ohm-website](https://github.com/OpenHistoricalMap/ohm-website) | Exploring changes over time and tracing historical features to dated sources. |

## Interactive demos

Public source repositories for these demos remain unverified.

- [Virtua.City](https://virtua.city) connects city views with a wiki and a 3D asset library.
- [Singapore in 3D](https://sg3d.chazrt.com) offers street rides, aerial views and guided tours of the same city centre.
- [Noosa Heads in 3D](https://noosa.tongesy.com) follows a walk from Hastings Street to Main Beach at different times of day.
