# Integration, verification and publication

[World building](SKILL.md) · [Public data boundaries](layout.md#publication-boundaries) · [Repository handoff](#repository-handoff) · [Lab release](#lab-release) · [Visitor release](#separate-visitor-release)

Use Node 24, Python 3 and the root lockfile. Run commands from the repository root. Preserve work from other contributors. Before editing, fetch `origin/main` and integrate it into the working branch. Isolate the task when a checkout contains unrelated work.

## Run the Lab

```sh
npm ci
npm run build
npm run serve
```

`apps/asset-lab/` builds into `dist/` including the world inspector. WebGL 2 is recommended. A development build can omit optional galleries. The separate visitor build goes to `exports/site-zborov/`. Never merge the two output trees. Edit source, keep experiments local and exclude secrets, restricted sources and unlicensed media.

## Checks by change

Inspect the diff. For shared changes run `npm test` and `npm run check:privacy`. Use the relevant checks below. A test can establish a link, a reproducible pose or a collision failure. Visual claims require [inspection](review.md).

| Change | Relevant checks |
| --- | --- |
| Records, sources and decisions | `npm run check:records` includes research links, assets, existing landmark tables, reviews, places and reconstruction. Verify dates, rights and actual observations separately. |
| Inventory or survey | `npm run build:images` and `node --test tests/images.test.js tests/discovery.test.js tests/survey.test.js`. Use `node research/find.mjs --check` for cross-references. |
| Reviews and catalogue | `npm run check:reviews`, `npm run review:summary -- --check` and `npm run check:catalogue` after the Lab build. Inspect actual defaults, overrides and a reverse link in the Lab. |
| Buildings or rooms | `npm run check:templates`, `npm run check:household`, `npm run check:glb` and `npm run check:rooms` as applicable. Compare the promised live and offline outputs. |
| Landmarks and materials | `node --test tests/landmarks.test.js tests/mineral.test.js` and relevant [matched views](assets.md#render-matched-views). Recheck registrations and lighting. |
| People and animals | `npm run check:life` with the complete packed inputs and [motion review](review.md#life-judge-v1) of affected actions. |
| Shared world or engine | Use [visit checks](#visit-checks), including the two entry points. Test the actual route and device for a navigation or performance claim. |

Inspect the affected site journey at desktop and phone widths. Check new public text in Slovak and English, long names, sparse cases, direct links, old bookmarks, Back, reload, keyboard and touch. Confirm that a visitor can identify place and era, carry out the action and return without losing context. Report the first failure and actual platform.

### Visit checks

- `node --test tests/world.test.js` checks stations, map and links. `npm run check:world` exercises the player and collision geometry, including both directions of village routes and crossings. After a Lab build, `npm run check:street` checks fitted parts, routes and editions on the CPU.
- After `npm run build`, use `npm run check:visit` with Python Playwright and Chromium. It constructs a temporary visitor build without the archive, preserving the existing visitor export. It checks scene switches and compares two short 2026 motions in Chromium, including actual geometry, camera and movement. It does not certify the full walk, restricted archive or device performance.
- To compare two separate local builds without the archive, serve the Lab and visitor output on loopback ports 4198 and 4199. Use `python3 tools/check-replay.py`. Alternate base URLs need a trailing slash. Only `?replay=routes` runs the scripted movement.
- `node --test tests/kosice-square.test.js tests/kosice-cameras.test.js` checks the square and camera sightlines. A ray through a door leaves physical access untested. Inspect connected approaches, return, resets, era changes and controls manually in the intended engine.

## Rendering and performance

Use the same generators, geometry and camera for [live and offline views](rendering.md). In the shared perspective shot use metres, Y up, vertical FOV and roll in degrees, and shift as a fraction of frame height. Orthographic plans use horizontal span and yaw in radians. Preserve indexing, normals, UVs, tints and material groups. The Blender adapter converts `(x,y,z)` to `(x,−z,y)` once. Check silhouette, footprint and framing separately from lighting and the ACES and AgX display transforms.

### Packed Blender scenes

Use Blender 4.3 with Cycles for the existing studies. Run `npm run prepare:world -- homestead` then `npm run render:world`. World exports share scratch files, so run them serially. Set `WIDTH` and `SAMPLES` for the intended output. For builds without integrated denoising, `OIDN_LIBRARY` can point to the Open Image Denoise 1.x shared library and `PYTHON` to Python 3.

`npm run render:pilots` creates four packed scenes under `exports/pilots/`. Select one with `-- sophia`. Use the recorded camera aspect and an explicit unobstructed second position in a furnished room. Preserve input and image digests. For approved new frames, pair the matching JPEG and JSON with the browser comparison in `research/rendering/pilots/`, rebuild and run `npm run check:pilots`. Keep Blender sources outside public builds.

### Benchmarks

For [manual browser benchmarks](rendering.md#manual-browser-benchmarks), keep the hardware, orientation, power settings, browser, viewport, route and wind fixed. When comparing profiles, vary only the profile and report the actual resolution and settings each produced. When comparing implementations, keep the profile and resolution fixed too.

Record revision, device, cold load, warm passes, p95, worst interval, stalls, memory estimates and visible transitions. CPU submission time includes driver stalls and cannot measure GPU execution directly. Distinguish software and hardware rendering. Count frames with geometry present and report missing or incomplete passes.

Use **Benchmarks → Device baseline** with a visible tab. Compare orchard detail changes on the same motion, initially without wind. For Duklianska distinguish **Compare editions** at fixed stations from **Benchmark walk** with a startup pass and three warm walks. `npm run render:street` captures software views. Add `-- --shadows` for lighting or `-- --measure` for matched views. Software timing cannot certify a phone or tablet.

## Full Lab media

For a full Lab release, restore approved inputs for the pushed revision. Check existing local exports first because some packers prefer them. Set `ZBOROV_G7_CACHE` to the absolute `dist/world` directory of the previous Lab for compatible cached images and Life inputs. Retain the existing identities, dimensions, licences and credits. Rebuild stale sets when geometry, materials, cameras, dependencies or lighting change. Verify signatures and compare the result with the previous release.

| Set | Preparation and acceptance |
| --- | --- |
| Household | Use the matching `exports/cycles/plates` and `exports/cycles/light`, or regenerate with `npm run cycles`. Verify all 90 plates and 30 light maps. After inspecting a complete replacement, check `node tools/daylight-cache.mjs` before updating the reviewed daylight register. |
| Street atlas | `npm run render:g7` for the five matched pairs. `npm run check:g7` exercises the study. |
| Duklianska 26–30 | `npm run render:g8` for the seven views in `exports/g8`. Check `npm run check:g8` and inspect the fixed views and transitions. |
| Survey and plots | `npm run render:survey` for the 24 original and eight street-gable views. `npm run render:properties` for 12 additional plots. Preserve separate signatures. |
| City studies | `npm run render:square` and `npm run render:presov` for complete Košice and Prešov galleries. Individual trial renders cannot replace a registered set. |
| Life | Retain licensed people, hens, props, terrain textures, modular people and animals, thumbnails and credits. Check `npm run check:life`. Inspect changed inputs and review affected captures before accepting a new digest. |

For Life rebuilds use the approved source packs and `tools/life-people.py`, `tools/life-hens.py` and `tools/life-motion.mjs`. Keep source media outside Git. To reproduce a capture run `python3 tools/capture-life.py guest exports/review --solo --motion` with Python Playwright, Chromium and FFmpeg. Keep the frame manifest with the clip and identify skipped frames or intervals. Source-only checks may skip absent media.

## Repository handoff

For repository changes, including documentation, run applicable checks, stage only this work, review the staged diff, commit and push to shared main. If main advances, merge it, recheck affected work and retry. Never force-push.

Repository handoff, Lab release and visitor release are independent. Use the release instructions only for the requested site.

## Lab release

Build from the pushed checkout with the [complete Lab inputs](#full-lab-media).

```sh
npm run build -- "$(git rev-parse HEAD)"
npm run check:lab
```

Verify `dist/revision.json`, gallery completeness, deep links and affected actions. Compare GitHub main, the latest existing Site version and the live Lab's `revision.json` immediately before publishing. Integrate and rebuild if main advanced. Leave a newer deployment containing this work in place.

Deploy only the verified `dist/` to the existing Zborov Lab, preserving the Site identity, hosting configuration and audience. Keep credentials, Site metadata and private archives outside the repository. Verify the live revision after publication. Report the commit, actual live URL, tests, scope and any gaps. A saved version alone does not establish a live deployment. For a requested rollback use the selected revision and matching media.

## Separate visitor release

Publish the restricted Zborov visitor site only on explicit request and in a separate checkout. Point `ZBOROV_ARCHIVE` at its authorized pack and `REVISION` at the shared GitHub commit. Preserve the original source and approved media. Only the named data and credit inputs go into the archive build. Keep `sync:world` out of deployment.

Run `npm run build:zborov` then `node tools/check-immersive.mjs`. Verify the revision and `archive: true` in `exports/site-zborov/revision.json` and compare the media with the previous visitor release. Check actual controls, terrain, movement, light and era switches separately. Recheck main and the current Site version. Update only that Site's `dist/` with the visitor output. Preserve its restricted audience and other files. Confirm the live revision. Keep visitor archive inputs out of the Lab.

If village geometry has moved ahead of its baked lighting, rebuild the matching Zborov revision in a clean Git checkout using the archive above. Read `zborovRevision` (or the original `revision`) from the deployed visitor metadata. After its archive checks pass, set `ZBOROV_BASE_BUILD` to that checkout’s `exports/site-zborov` and repeat the build on main with the current `REVISION`. This preserves the verified village and adds current street visits. Check both revision fields and switch places in both directions. Never use the Site’s deployed bundle as the base build.
