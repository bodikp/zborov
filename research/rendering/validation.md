# Lab and visitor rendering checks

The [comparison viewer](https://zborov-lab.bodikp.chatgpt.site/validation.html#fricka) opens under Benchmarks. Choose Wipe, Overlay or Pair. The left image in Pair is a saved Cycles exposure. The right image renders the same camera in the browser. The camera is fixed during comparison. Use **Explore live 3D** to move again. A separate **Zborov production** link opens the visitor engine at the review camera for St Sophia and the yard.

## What has been rendered

| Study | Source | Second camera | Blender mesh objects | Interactive lighting |
| --- | --- | --- | ---: | --- |
| [Frička](https://zborov-lab.bodikp.chatgpt.site/validation.html#fricka) | H1A, empty house, studio | [28° vertical](pilots/fricka.json), across the porch from the other side | 34 | Live studio. The original A/B/C shells and two furnished presets also have baked daylight in the workshop |
| [St Sophia](https://zborov-lab.bodikp.chatgpt.site/validation.html#sophia) | 2026 survey, preset 6 | [48°](pilots/sophia.json), lower and closer to the twin towers | 80 | Geometry or [production](https://zborov-lab.bodikp.chatgpt.site/validation.html?production#sophia) |
| [Duklianska](https://zborov-lab.bodikp.chatgpt.site/validation.html#duklianska) | Street study, station 28 | [55°](pilots/duklianska.json), offset over the pavement | 95 | Street renderer with all detail pages resident |
| [Lab yard](https://zborov-lab.bodikp.chatgpt.site/validation.html#homestead) | Integration study, preset 12. The furnished house and trees are fictional here | [46°](pilots/homestead.json), reverse oblique | 1,653 | Geometry or [production](https://zborov-lab.bodikp.chatgpt.site/validation.html?production#homestead) |

All four Blender 4.3.2 files were saved with dependencies packed, reopened from disk and rendered using the second camera in Cycles at 24 samples. Images are 960 × 720 except the 960 × 600 street. Each record retains the original and review poses, vertical field of view, roll, shift, aspect, source digest, render settings and JPEG digest. Object counts include repeated mesh objects. The counts for Three.js batches and instances use different units.

The world export uses the survey model, including terrain, roads, material groups, instance colours and transforms. The visitor engine adds different sky, vegetation, ground shading and display effects. Its Lab build always uses public repository inputs. Restricted textures, photo archives, scans and archive lighting volumes stay out of the Lab. The two public builds can be checked against each other without the archive. This does not establish visual parity with a release using the additional media.

## Framing and light

The [live captures](live) are browser evidence from Chromium with WebGL 2 on SwiftShader. They are independent of the JPEGs in [pilots](pilots). Set Overlay to 0% to see the unobscured browser frame. These comparison captures cover the scene rectangle only. The viewer recomputes the live frame each visit. The visitor engine used Balanced with its automatic software GPU reductions and afternoon light.

Run `node tools/compare-frames.mjs`. Both inputs are sampled on a common 480-pixel-wide grid with a 10-pixel margin excluded. The script calculates the normalized dot product of luminance gradient magnitudes over integer translations from −4 to +4 on each axis. It reports the peak, its offset and mean signed live minus Cycles luma on the original grid. Luma is calculated from display RGB on a 0–255 scale. This diagnostic detects gross framing shifts. It cannot establish subpixel accuracy, survey accuracy or photographic realism.

| Scene and profile | Best shift (x,y) | Edge score | Mean luma change | Review notes |
| --- | --- | ---: | ---: | --- |
| [Frička studio](live/fricka.jpg) | 0, 0 | 0.795 | +47.0 | Porch posts and eaves line up. The pale studio backdrop and crisp contact shadow dominate the difference |
| [Duklianska full](live/duklianska.jpg) | 0, 0 | 0.852 | +15.7 | Roof, steps, fence and pole align. Sunlit plaster and grass are brighter live |
| [St Sophia geometry](live/sophia.jpg) | 0, 0 | 0.900 | +0.8 | Towers, ridge and door align. Contact shading is weaker in the survey view |
| [St Sophia production](live/sophia-production.jpg) | 0, 0 | 0.788 | −22.0 | The horizon, sky, trees and ground treatment differ. Check the tower cross and wall silhouette separately |
| [Yard geometry](live/homestead.jpg) | 0, 0 | 0.779 | −2.5 | The placement and roof corners agree. Crowns render differently |
| [Yard production](live/homestead-production.jpg) | 0, 0 | 0.738 | −14.7 | The house is aligned. Ground shading and surrounding vegetation explain much of the remaining difference |

## Reproduction and coverage

The [packed scene exporter](../../.agents/skills/world-building/references/scene-rendering.md#packed-blender-scenes) supports 13 named world presets, 26 × 3 household forms, 12 room keys and Duklianska.

Those inputs describe export capability. Only the four rows above have been checked by reopening a packed file and rendering a second camera here. Other Lab experiments, including the illustrative 1910 and 1950 farmsteads, still need dedicated validation. The farmsteads carry the free pose through a year switch. The 1955 mapped village has a separate route. Existing street atlas pairs and Duklianska station views retain their own exporters and credit records.

## Movement and geometry regression

[Visit replay and separate local builds](../../.agents/skills/reconstruct-settlement/references/integration.md#comparing-two-separate-builds)

The test uses the same 4∶3 lens and 2026 scene with a 36 by −12 pixel turn and 45 forward steps at 60 Hz. It checks both endpoints, camera quaternion, full projection matrix, flight or grounded state, visible mesh and instance counts, triangle totals and a sample of vertex positions and transforms. In the original test the two builds agreed at every recorded step. The yard flight had 2,161 meshes and 68,582 instances. The main crossing walk had 588 meshes and 57,411 instances. The counts are historical measurements. The current check compares both builds and requires the yard to add visible geometry. This is a deterministic movement check, separate from the opt-in 60-second performance test.

The Orchard joystick and both height buttons passed pointer checks with Environment open at 1180 × 757, 780 × 1024, 390 × 844, 780 × 375 and 320 × 568. A phone-width production panel also left the movement area available. Orbit and camera registration retain their specialist controls. R38 retained 26 fit points with 0.93% mean error by width. S21 opened through its old link.

## Daylight release checks

The [daylight register](daylight.json) records the reviewed 30 existing Cycles PNGs. Each of the six houses has three shell bakes and two furnished bakes. Materials include the batched receivers and furniture, excluding the separately rendered outdoor yard and contact shadows. The register pins the rig and adapter source, geometry identifier, materials, sample count, Blender version and actual PNG bytes. The build checks the cached source and image identities. The viewer checks recipe, material signature, UV layout and dimensions and verifies the PNG digest where Web Crypto is available. An incompatible model stays navigable under live light. A pending request cannot attach its texture to a newer model.

In the Frička workshop switch from exterior A to Walk, then select the suggested variant B for the first furnished room. The browser test switched between baked and live light, moved through that room and retained the correct bake in WebGL and software. Plans use live light with the roof removed. The remaining studies use live navigation or fixed reference images unless a bake is explicitly offered.

[Checks and daylight register updates](../../.agents/skills/create-asset/references/household.md#reviewed-daylight-register)

## Evidence and credits

See [house and interior evidence](../interiors/skanzen.md), [landmark modelling](../../evidence/collections/zborov/cameras.md), [Photo Lab registration](../../.agents/skills/research-evidence/references/photo-lab.md), [terrain and survey sources](../../places/sk/localities/zborov/survey.md), [Street Atlas](../../scenes/locations/zborov/street-atlas/2026/sources.md) and [Duklianska](../../scenes/locations/zborov/duklianska-26-30/2026/README.md). The comparison images are renders of project geometry. They introduce no new source photographs or additional historical claims.
