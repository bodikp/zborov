# Build and regression reference

## Run the Lab

The [shared build](../../reconstruct-settlement/references/integration.md) uses Node 24, npm and Python 3. WebGL 2 is recommended.

```sh
npm ci
npm run build
npm run serve
```

For an end-to-end check after the build, run `npm run check:visit` with Python Playwright and Chromium installed. This compares two short motions in the Lab and a temporary visitor build. See [route checks and limitations](../../reconstruct-settlement/references/integration.md#visit-checks). For publication use the [full Lab checks](../SKILL.md#shared-releases).

Open [the lab](http://127.0.0.1:4173/), [a cherry](http://127.0.0.1:4173/#cherry-medium-b/tree), [an oak leaf comparison](http://127.0.0.1:4173/#oak-medium/leaf/compare) or [the orchard](http://127.0.0.1:4173/#scenes/orchard/orbit). The static build includes Three.js, fonts, license files, the generated texture atlas and links to photographic references. External images require internet access.

- **[Photo Lab](http://127.0.0.1:4173/landmarks.html#R38)** compares St Sophia, Šerédy manor, [St Margaret](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M02) and [St Anne](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-158) with photographs. Pick a camera on the plan, drag the wipe across the image or fit another angle using matching corners. These photographs load from the credited sites or a local file. Run `npm run build:photo-lab` for a standalone viewer and camera data.
- **Assets** filters by Slovak, English, scientific or internal name. Search works without diacritics. Each tree has three sizes and three independently seeded growth forms. Rotate by dragging, zoom with the wheel or pinch, and pan with a right-drag or two fingers. Tap a leaf to inspect that instance. Use the bark, branch and foliage views to compare against photographs.
- **Export GLB** saves the full source specimen, including the per-instance foliage transforms and colors even when the viewer simplifies it. Grass exports are static snapshots. Reference photos, wind shaders, light rigs and the macro lens stay in the browser.
- **Scenes** opens the scale studies. Select Orbit, Walk or Fly. Drag to look in Walk and Fly, use WASD or the arrow keys to move, Shift for speed and Q / E for altitude. Touch controls provide a movement pad and flight buttons. Walking follows the terrain without object collision detection.
- **Fullscreen** uses the top-right control or F. Press F, Esc or the on-screen exit button to leave. Browsers that deny native fullscreen can still expand the viewer within the tab.
- **Performance** reports recent frame rate and p95 frame interval, submitted triangles and draw calls, estimated buffer and map memory, selection-to-first-frame time and tree detail distribution. Use the repeatable ten-second orbit to compare settings on the same device at the same resolution. Estimates exclude render targets, shaders and driver allocations. The load timer excludes downloading the app shell and GPU synchronization.

See [device comparisons](benchmark.md) for repeatable browser measurements and [packed Blender scenes](../../world-building/references/scene-rendering.md#packed-blender-scenes) for the four validation pilots.

## Technical checks

Run checks from the repository root with Node 24 and Python 3. Use `npm ci` for a clean install from the lockfile.

| Scope | Checks |
| --- | --- |
| Shared changes | Review the diff, run `npm test` and `npm run check:privacy`. |
| Sources and landmark decisions | `node research/find.mjs --check` and `npm run check:evidence` without `--write`. Verify rights and visual claims manually. |
| Building templates | `npm run check:templates`, review both outputs with [Template Judge v1](../../create-asset/references/template-judge-v1.md) and record the adoption decision. |
| Landmark cameras and finishes | [Camera register](../../research-evidence/references/photo-lab.md#maintain-the-register), `node --test tests/landmarks.test.js tests/mineral.test.js` and [lighting checks](../../research-evidence/references/photo-lab.md#check-the-surfaces-and-lighting). |
| People and animals | `npm run check:life` with the packed inputs and the [still and motion review](../../create-asset/references/life.md#still-and-motion-review) for affected actions. |
| World geometry or street | `npm run check:world` and, after building the Lab, `npm run check:street` for Duklianska. |
| Shared visit or engine | After building the Lab, `npm run check:visit` for the [Lab and a temporary visitor build](../../reconstruct-settlement/references/integration.md#regression-checks). Follow the [visit checks](../../reconstruct-settlement/references/integration.md#visit-checks). |
| Rendering | Use the [same-view comparison](../../world-building/references/scene-rendering.md#render-from-the-same-view-in-cycles) and [route benchmark](#duklianska). A CPU check cannot establish device frame rate. |

## Full Lab media

**Prepare the full Lab.** Restore matching [Cycles plates and light maps](../../create-asset/references/household.md), [street atlas pairs](street-renders.md#street-atlas) and [Duklianska views](street-renders.md#duklianska-2630). Regenerate stale inputs with `npm run cycles`, `npm run render:g7` or `npm run render:g8` as needed. Set `ZBOROV_G7_CACHE` to the previous release’s absolute `dist/world` path for compatible atlas, survey, property, square and Life inputs. Check local exports first as some packers prefer them. Regenerate changed sets via `npm run render:survey`, `npm run render:properties` or `npm run render:square`. See [Life inputs](../../create-asset/references/playback.md#rebuild-the-people-and-hens) and the [modular people and animals](../../../../assets/life/cast.md#rebuild). The six additional models, thumbnails, licence and credits are verified by `npm run check:life`.

**Build the pushed revision.** Run `npm run build -- "$(git rev-parse HEAD)"`, then `npm run check:lab` for the galleries, household plates, daylight maps and Life. Development builds can skip missing galleries. Restore missing inputs before publishing. Confirm `dist/revision.json` and preserve the full gallery of 90 plates, 30 light maps, five street atlas pairs and seven Duklianska views, plus the original 24 survey views, eight more street-gable views, 12 residential plot views and eight Košice views. Check the village life rigs and textures against the previous Lab. Compare the media with the previous release.

## Duklianska

### Measuring the street

**Compare editions** measures 12 identical stations looking left and right in each edition, reversing the order on the return. It excludes setup, reports browser frame intervals, and restores the camera on completion or cancellation. Turn on **Live stats** to see the current device profile. Use **Benchmark walk** for continuous motion, including the startup pass. These tests address different questions. A jump of 61 m exercises loading quite differently from taking a step.

After a Lab build, `npm run render:street` captures the village engine offline using Chromium and SwiftShader. Add `-- --shadows` for the second visual check with sun shadows, finish detail and reflections. Add `-- --measure` for 24 matched views per edition at 640 × 400 with default software effects. It forces each WebGL draw to complete by reading one pixel. JPEG encoding is outside the measurement. Chromium and Playwright are optional render worker dependencies. The output lives under `exports/street-live` and `exports/street-sun`.

## Checks and deployment

Run `npm run build`, then `npm run check:street`, `npm run check:world` and `npm test`. Terrain and street views come from the public Lab build. Follow [visit checks](../../reconstruct-settlement/references/integration.md#visit-checks) for changes shared with the visitor engine. The street check exercises both extents, both walking directions, year changes and Three.js meshlet construction on the CPU. It does not validate GPU throughput. To reuse a release's complete street atlas images, set `ZBOROV_G7_CACHE` to its absolute world directory. The packer checks the register, pair identities and image dimensions. Regenerate changed source material or cameras before publishing.

**Benchmark walk** samples identical positions on the way out and back, with a first pass and three warm passes. The report includes buffer size, p95 frame interval, worst interval and stalls over 50 ms. Panel memory estimates cover the parent and dynamic buffers, a 6 MiB child-page budget including pending work, and decoded finish maps. They exclude the rest of the village, browser overhead and GPU driver allocations. Compare only matching modes, buffer sizes and hardware. A 33.3 ms p95 on each warm pass at 1280 × 720 on the target iPad remains a device test.
