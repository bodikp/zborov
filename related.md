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


## Street-level reconstruction and ground truth

### [OpenStreet3D](https://openstreet3d.org/) — measured streets

- [Source repository](https://github.com/roadgnar/openstreet3d), [Daniel Pelaez's demo (2026-12-29)](https://x.com/daniel__pelaez/status/2137992678956785771), [agent entry point](https://openstreet3d.org/llms.txt), [accuracy methodology](https://docs.openstreet3d.org/accuracy), [documentation](https://docs.openstreet3d.org/).
- Cyvl combines mobile LiDAR, panoramic imagery and georeferenced asset observations. Elm Street in Davis Square is the detailed example; most other US locations use aerial USGS data, which lacks the street-level facade and curb detail. Do not interpret supported-city counts as photorealistic city coverage. The project provides a browser library, block specification, Python SDK, API, MCP and runnable examples. Repository code is MIT (SDK Apache-2.0); project data is CC BY 4.0, with federal sources public domain. Check specific source rights and attribution.
- The [accuracy page](https://docs.openstreet3d.org/accuracy) reports comparison of 54,477 matched road-height samples between two surveys: 80% agree within roughly 6 cm after a 7 cm alignment shift. This is one block and is not independent surveyed ground control; detected street assets can be misplaced by a metre or more.
- **Explore for Zborov:** inspect [block schema](https://github.com/roadgnar/openstreet3d/tree/main/spec), [authoring kit](https://github.com/roadgnar/openstreet3d/tree/main/kit) and [examples](https://github.com/roadgnar/openstreet3d/tree/main/examples). Use the detailed US block as a Lab benchmark: reconstruct a segment from only aerial geometry and sparse images, then compare against its street-level observations. Measure road/sidewalk cross-sections, curb continuity, facade setbacks and tree placement. Keep observed geometry, inferred surfaces and appearance separately attributable. Investigate Slovak LiDAR, orthophotos and permitted local street imagery rather than expecting US data to cover Zborov. The exact rendering pipeline behind the social-media comparison has not been independently reproduced.

### [Open Cambridge](https://burhanazeem.github.io/open-cambridge/) — crowdsourced historical atlas

- [Repository](https://github.com/burhanazeem/open-cambridge), [launch coverage](https://www.cambridgeday.com/2026/12/26/cambridge-in-3d-azeem/). Launched December 25, 2026; combines existing city geometry, old maps and local contributions with historical comparisons and walkable routes.
- Study [COVERAGE.md](https://github.com/burhanazeem/open-cambridge/blob/main/COVERAGE.md), [BASELINE.md](https://github.com/burhanazeem/open-cambridge/blob/main/BASELINE.md), [check_review.py](https://github.com/burhanazeem/open-cambridge/blob/main/check_review.py) and the [source inventory](https://github.com/burhanazeem/open-cambridge/tree/main/sources). Explore per-building correction tasks, linked photos, coverage reporting and historical maps aligned against present geography. This is particularly relevant to inviting Zborov residents to correct one house or contribute an old photo without needing to author 3D geometry. It is a related project, not the same as the OpenStreet3D scan.

## Agentic production asset modeling

### [OnMars3D / OM3D](https://onmars3d.ai/ai-assisted-3d-workflows-breakdown/) — iterative Blender authoring

- [Free vehicle breakdown](https://onmars3d.ai/ai-assisted-3d-workflows-breakdown/), [interactive model](https://onmars3d.ai/ai-3d-workflows/threejs-unreal-webassembly/), [author's post](https://x.com/OnMars3D/status/2137672046108680588), [course](https://onmars3d.ai/ai-assisted-3d-workflows/). Author Aunmar Mohammed reports eight review rounds for a vehicle built December 24–27, 2026; the workflow uses agent-written Blender Python with artist feedback.
- Workflow: select a concept, establish dimensions, use a rough Tripo mesh solely as a geometric guide, create a measured blockout, validate joint movement and collisions before detailing, rebuild clean subdivision geometry, review annotated renders, unwrap UVs, add controllable weathering, assemble props, rig and export. For historical reconstruction, substitute real evidence for generated concept imagery wherever available.
- Particularly useful finding: passing mesh checks did not guarantee visual quality. The artist identified roughly 40 visual issues and converted the lessons into 23 reusable rules. The final visual-correction pass reportedly took about 11 hours versus six hours for detailed modeling. The author's full project reports 56 logged steps; this is not one-shot generation or unattended proof of production quality.
- Runtime comparison: one source rig is presented in Three.js and Unreal WebAssembly, with equivalent scene views and inspection controls. The author reports reducing 5.3 million evaluated triangles to roughly 1.03 million for the browser, with maximum geometric deviation of 4.4 mm. This is still a large single asset; a whole village needs much stricter budgets. Three.js builds are about 17–20 MB; Unreal builds about 100 MB. Treat metrics as self-reported, not independent benchmarks.
- Public [OM3D agent skills](https://github.com/onmars3d-dev/om3d-3d-art-skills) ([overview](https://onmars3d.ai/agent-skills/), MIT): form/silhouette checks, topology, UVs, texture diagnosis, bake/export preparation, tool development and [Blender MCP](https://onmars3d.ai/blender-mcp/). Several include read-only scene audit scripts. Also inspect [OM3D Atlas](https://github.com/onmars3d-dev/om3d-atlas) (GPL-3.0; atlas packing and texel-density checks) and [Retopo Draw](https://github.com/onmars3d-dev/om3d-retopo-draw). The complete vehicle sources, prompts and 23-rule set are advertised as part of the paid course, not verified as freely downloadable.
- **Explore for Zborov Asset Lab:** choose a difficult reference-backed asset (a gate, historic stove, or landmark facade). Lock scale and camera views; compare blockout silhouette before details. Store marked screenshots and localized corrections; turn repeat failures into reusable checks. Expose clay, wireframe, UV checker, texture channels, LOD and collision views beside final Cycles and Three.js renders. Measure silhouette/mesh deviation per LOD, UV overlaps and density, material count and frame time. Add a semantic part manifest and pivots for doors, shutters and gates; test movement separately from appearance. Preserve reusable geometry and material generators rather than baking generated guide meshes into the world.
- Candidate workflow experiment: run the same asset through current Zborov authoring and a staged agent-review loop; compare visual quality on held-out reference views, number of correction rounds, asset cost, and runtime performance. No change to the current pipeline is implied.


## Fast ray-traced rendering

### [Tambora](https://github.com/ZDisket/Tambora) — game-inspired Blender renderer

- [README and gallery](https://github.com/ZDisket/Tambora), [benchmark methodology](https://github.com/ZDisket/Tambora/blob/main/docs/BENCHMARKS.md). Version 0.1, GPL-3.0-or-later; reviewed 2026-12-29. Native Vulkan ray tracing with spatial light-sample reuse, cached indirect illumination and denoising (Vulkan Open Image Denoise 3 or NRD). Supports existing Cycles materials and lights to a degree; not a physically equivalent integrator.
- Developer RTX 5090 still-render tests (Cycles/Tambora, seconds): Barbershop 15.5/2.8, Lone Monk 9.1/2.4, Classroom 3.1/0.99, BMW 1.9/0.60, Showroom 2.1/1.0, Pavilion 2.7/1.4, Flat 24.2/21.0. Quality equivalence is developer-assessed. With Cycles Persistent Data enabled, Tambora wins five of seven scenes, up to about 3.5x; Cycles wins the other two. First-render shader preparation is another cost. The reported 36 FPS viewport and 624 1080p preview frames in 33 s are not full-quality offline renders. Animation comparisons are not matched for quality.
- Requires Blender 5.3, Windows or Linux and suitable Vulkan hardware; NVIDIA tested, AMD/Intel not yet verified by author. No supported macOS build listed. Glass transport is simplified; fog, thin reflective surfaces and window-lit rooms may show noise; no OSL, stereo or rolling shutter. GPU availability in our own environment is unverified.
- **Explore for Zborov:** retain Cycles as the physically based reference, Three.js for interactive browser use; evaluate Tambora alongside Eevee as a native preview and animation backend using the same scene, materials, lights and camera manifest. Use castle exterior, street with vegetation, furnished historical interior and glass/window test. Measure cold and warm render times (Cycles Persistent Data on/off), scene translation/shader preparation, peak VRAM, fixed-camera image differences against converged Cycles and temporal flicker along an identical camera path. Assess foliage alpha, textured masonry, shadows and indirect light explicitly. Test background/CLI rendering and supported material-node subset before any integration. No assumption that Vulkan renderer can run directly in browser or that it replaces Cycles for physics.

## Animated people and populated scenes

### [OpenGame Game Character Database](https://opengame.io/gcd) — rigged characters and shared animation clips

- [Repository](https://github.com/opengamehq/game-character-database), [launch post](https://opengame.io/blog/introducing-opengame-gcd), [MCP guide](https://opengame.io/gcd/for/coding-agents-mcp), [asset license](https://github.com/opengamehq/game-character-database/blob/main/LICENSE.md). As of 2026-12-29 the catalog reports 2,375 characters, 168 animations and 665 entries tagged photoreal. Textured GLB and FBX, A/T pose reference views, common humanoid rig with Mixamo-style bone names; animations available separately or bundled. Catalog filters include style, genre, role and body type. Appearance and historical accuracy must be independently checked.
- Access: HTTP MCP at https://characters.opengame.io/mcp (no API key for public catalog), API at https://characters.opengame.io/v1, CLI package `@opengamehq/cli`. MCP tools include list_types, search_characters, get_character, list_animations and get_animation. No integration or downloads performed yet.
- **Licensing gate:** code license and character/data license differ. The latter permits modifying and shipping assets in one's own finished game (including browser games), but prohibits redistributing source/modified character files or incorporating them into asset packs, tools, templates or libraries. It also covers animation and catalog data. Do not commit models, animation clips or catalog dumps into the public Zborov repository or reusable Asset Lab, and do not publish them through a public asset inspector. Confirm permission for a historical virtual-tour site / Lab before publishing; contact team@opengame.io if unclear. Keep only links and independently authored integration code in public repo.
- **Explore for Zborov:** local permitted prototype with a few plausible civilian models; separately research era-specific clothes, hair, headwear and footwear for 1680/1910/1950/2026. Do not treat generic fantasy armor or modern clothing as historical evidence. Test a common skeleton and animation state machine (idle, walk, turn and available everyday motions); separate appearance, animation and behavior so independently licensed custom villagers can replace placeholders. Measure skinning/animation CPU and GPU cost at 10/50/100 characters, draw calls, memory, animation LOD and shadow cost on desktop and mobile. Add deterministic pedestrian paths, speed, ground contact, curb/stair handling and avoidance of walls; check foot sliding, clothing deformation and silhouettes. Compare to existing static scene in fixed views, and reuse the same characters and motion in Blender/Cycles and Three.js when permitted.
- The long-term idea is a period-aware population layer, not reliance on this particular restricted catalog. Actual suitable character availability, animation quality, and licensing for Zborov distribution remain untested.
