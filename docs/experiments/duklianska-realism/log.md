# Working log

## E07 · Ordinary streets at walking height

**Run.** [Pictures, findings and commands](street-progress.md). Before `f799c4e5`, after `4b5efc46`. Node 24.22.3, Linux Chromium, ANGLE Mesa llvmpipe, Three.js r188. Local visitor engine, adaptive foliage, 640 × 400, daylight atlas built for the corresponding static geometry. The new captures used 1,105,533 daylit surfaces. No change to the sun, exposure or sky. The 12 paired views match in eye, target and projection within 10⁻¹². The two direct photo views use 640 × 360. The additional `lip` frame inspects the wide drive at No. 28. No external postprocessing.

**Iterations.** A returning Visit judge v2 reviewer compared the first unlabelled candidates, then the gate join, fitting evidence and walking views. The final recheck covered nine views and three frames on the turn. The original proposed planting ran too far past some wall ends and repeated a bright shrub sequence. Shorter beds and varying the tall plant by property reduced the number of affected properties from 322 to 305. A capture that exhausted memory was discarded. The completed run contains all 35 frames.

**Motion.** The 20-frame Úzka route runs from 7.65 m to 1.2 m from the steps, turns in 45° increments, returns and faces the house again with the same view matrix. The 45° and 90° samples were taken during texture loading. Retaining those frames exposed the need to keep the crown coloured on the turn. All 12 fixed views and both photo views finished loading.

**Cost.** The Lesná 7 frame rose from 655 to 867 draw calls and 6.59 to 7.86 million submitted triangles. At Duklianska 28 the change was 543 to 573 calls and 5.64 to 5.74 million triangles. Level of detail and texture readiness vary with approach and capture order. These are complete frame counts, unsuitable for attributing the cost to any one asset or predicting device performance. Test the garden-heavy view on a phone before expanding the planting density.

## E00 · Which layout is in the pictures?

**Question.** Does the paving error visible in the archived Duklianska comparison still exist in the current plan?

**Checked.** At `e292a95c`, traced the [historical frames](comparisons/README.md) to the original strips and compared their gate crossings with `accessPlan(true)`. Ran the [reproduction commands](tooling.md#e00-gate-check) with Node 24.22.3. The street and privacy tests passed. No renderer or site changed.

**Finding.** Both [offsets](results.md#e00--gate-alignment) disappear in the current plan. The existing drawing code substitutes new approaches for the legacy strips. Use the assembled world for E01 and check the visible joins before proposing a correction.

## E01 · Control and evidence

**29 December 2026 · `44d95344`.** I used the shared visitor entry point, the 2026 `g36` draw list and the [run commands](tooling.md#visitor-and-cycles). The Lab data manifest and street media were from the local `0a9fc881` build, with available textures from the `6b62017c` visitor media pack. The code and daylight bake were current at the study revision. The browser used local resources only. This was a controlled test using the visitor engine, outside the public UI.

The rebuilt atlas reported 1,105,533 charts on 65 meshes. The browser counted 1,123 charted street panels, 30 active houses and ready street textures. The display correctly reported **Village daylight · partial**. The gate paving has no baked chart. A valid atlas does not supply baked lighting for every receiver. The atlas key was `3a937d7f0ad5890457f7565cc1df02882b686e0c6143de9b0d86c5050ccb1461`. No archival photography was loaded by the harness.

- Three r188, Chromium 156.0.8078.79, Playwright 1.62.1, ANGLE on Mesa llvmpipe, LLVM 19.1.7. Initial SwiftShader probes are excluded from the comparison.
- At `w231` the eye was (1026.416, −146.186, −1586.234) m. Vertical FOV 54°, 768 × 480. The [walking pose](../../../packages/world/streetRoute.js) is 1.62 m over the opposite pavement. Both reserved angles look towards station 233.5 m. They were first rendered after freezing the crossing variants.
- Exposure 1.06, sky rotation 3.46 rad, fill 1.224, sun 3.97 along (0.762, 0.520, 0.386) from the target. The second light sets the sun to zero with the same sky and bake. It tests sensitivity to direct light, not meteorological overcast. Normal captures use a single forced-quality draw after settling. The six-sample stationary resolve at `B-refined` is a separate diagnostic.
- All eight A–D wide frames retained 32 trees, 67,402 grass instances, matching lens, projection and chart counts. Streaming history can alter detail elsewhere. At 222 m, for example, B reported 24 trees versus 26 in A. Compare the entrances there. The tree budget comparison uses 231 m only.
- SV-026 and SV-029 provided context in the early probe. The traffic challenge on Google prevented visual verification of SV-028. I checked the [eight open images](results.md#e01--what-the-cameras-establish) against the survey. I used their sequence and the measured bearing of PX-4c3e6028 to test the street context. A 1.57 m eye, zero pitch and 81° horizontal lens are provisional.

## E02–E03 · Crossing trials

The hypothesis was that the continuous threshold would matter most. The old positions were already corrected, so the experiment isolates the remaining above-ground lip, turn and edge treatment. [aprons.js](aprons.js) replaces only the verge portion on four approaches at render time. Gate vertices remain fixed. The new surface rises from 4 mm above the survey surface at the road to the existing paving level over 0.52 m. The road end flares 0.32 m per side on drives and 0.09 m on paths. The [geometry check](measure.mjs) deliberately excludes the buried returns.

P uses the [shared layout](../../../assets/materials/paving-layout.js) on A1. W adds edge darkening and light wheel wear. B uses W with a softer normal. The trial material stops at the gate so the awkward change of course behind it remains visible. The S and G appearances include their own albedo and response, so a preference for G cannot establish a benefit from generative methods alone. H0 holds H's dense grid and reduced normal scale fixed with height disabled. The [map checks](tooling.md#generated-material) detected a wrong unit count and suspect normals.

## E04 · Transfer controls

**Blender 4.3.2 CPU**, five bounces maximum, three diffuse, adaptive 12 samples, OIDN 1.4.3 with guides, AgX Medium High Contrast. Camera projection was checked at 27 points across three depths. Three.js uses its own tone mapping. Exposure and sun direction were transferred. Equal numeric exposure does not guarantee equal brightness.

The first export smeared the road because 2,048 texels covered 320 m. I repeated both transfers with a 48 m local patch (2.34 cm per texel) and a separate distant terrain sample. An initial diagnostic made every unlit face a sampled emitter. I stopped that run and disabled light-tree sampling for the two diagnostics. These early exports are excluded.

The [adapter](../../../packages/renderer/cycles-scene.js) transfers live geometry, texture channels and lighting inputs. The experiment excludes some distant bounds over 80 m away. Blender further limits geometry to the camera region with 14 m of margin. Submitted browser counts include passes and are distinct from imported mesh counts. Neutral and unlit two-sample views confirmed the house silhouette, road, gate and visible cutouts in the final export. They are noisy geometry and colour diagnostics. Procedural shader materials were skipped. The sky is transferred separately. Window probes, material variation, ambient shading and foliage response cannot be assumed equivalent. G and H were browser-only. The paired E and F comparison tests A and B at full foliage.

## E05 · Independent review

**30 December 2026.** `duklianska_judge` was a separate agent with no prior exposure, given [Visit judge v2](../../../.agents/skills/world-building/review.md#visit-judge-v2), the [target](../../../places/sk/localities/zborov/worlds/2026/target.md) and the build ID. Scope was one street segment. First impression and preferences were recorded before revealing materials or sources. The reviewer was asked to name the first giveaway, strongest and weakest views, road and gate differences, and whether preferences held in a second light and on the return. Ties were allowed.

1. Equal-size anonymised frames under both lights. Q = A, W = B, K = C, J = D, T = E, R = F. The reviewer grouped W and J together, could not reliably split Q and K, and called out the gap in T.
2. Walks Q, N = A1 and W. Each retraces 12 m at 1.5 m/s. All 65 distinct 512 × 320 samples per variant were inspected on timed filmstrips. The presented video holds each sample for 0.25 s. There was no real-time player judgment. Camera matrices match at every station including the return. Pending work occurred on 6, 0 and 4 frames respectively. The walk shows transitions and sightlines, with no basis for certifying smoothness.
3. Two reserved obliques, SV-028, the elevated entry, the neighbouring frontage and U = B-refined. The reviewer then inspected separate unlabeled close-ups. 68 = A, 56 = A1, 31 = P, 19 = W, 42 = B, 27 = S, 86 = G, 73 = H. G was first across both lights. H0 and the later road diagnostic were builder checks outside the blind ranking.
4. Only then were the eight dated Panoramax originals, the approximate context pose and the previous live and offline studies shown. The reviewer found partial street resemblance and insufficient evidence for the geometry of No. 28's approaches. [Detailed findings](results.md#e05--independent-judgment).

**Follow-up.** The same judge then saw three anonymised pairs labelled M (A) and V (L). This was a returning reviewer who had already identified the road problem. The change and measurements were withheld. V won all three, especially the oblique, with softer dash ends and a remaining corrugated kerb. No meaningful improvement at the entrances was attributed to L.

The interrupted first 1280 × 720 benchmark stopped after 15 measured A samples. It was discarded. Both complete runs used fresh browser processes. Main advanced to `e9123eaf` with vehicle work and related research. No street or renderer sources changed in that merge.

## E06 · Photographic stills

**30 December 2026.** I reused the D export from the `44d95344` street study recorded in `641d5bf6`. It includes the trial verge crossings and full foliage. The [four Cycles shots](cinema.md) retain those meshes and materials. Only daylight shares the browser's projection. The three directed views test the effect of camera position, optics and light.

The returning reviewer examined all four, preferring **Along the street** for its roof silhouette, recessed windows and tree shadow. At the gate, the foreground pier and rail obscure the entrance. Angular grass and the open edge beneath the paving stand out at full size. This follow-up was a visual critique, separate from the blind ranking. The [landing check](measure.mjs) confirmed a 36 mm gap in the model inside the gate. The actual path still needs site evidence.
