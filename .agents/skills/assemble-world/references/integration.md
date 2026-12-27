# Repository and release boundaries

Use Node 24, Python 3 and the root lockfile. Both entry points compile here.
Keep each distribution separate, including on the hosting service.

| Build | Destination | Contents |
| --- | --- | --- |
| npm run build | dist/ | Asset Lab, including the world inspector |
| npm run build:zborov | exports/site-zborov/ | Interactive Makovica, village and historical controls |
| npm run build:all | Both paths | Independent deployable roots |

See [file ownership](../../world-building/references/deliverables.md), [review](../../review-reconstruction/SKILL.md) and [the release skill](../../publish-world/SKILL.md).
Use `npm run serve` for the Lab and `python3 -m http.server 4199 --directory exports/site-zborov`
for the immersive site on a local machine. Check `revision.json` in each root.

## Ownership

- apps/asset-lab owns catalogue and experiment UI. The Lab copies browser modules
  next to its HTML. Its renderer modules are copied from packages/renderer only.
  The full build generates study-index.json from the public registers, map and
  packaged renders. studies.js reads the deployed street atlas manifest separately so a
  release with restored pairs has the right comparison links. Page controllers
  supply study actions to study.js. Only Geometry and Production share a free
  camera through assets/scenes/lab-camera.js. Local models and registered
  photographs keep their own coordinate systems.
- apps/asset-lab/world owns the Lab's survey viewer. The same scene factory feeds
  tools/prepare-world.mjs. Keep the plan, survey shading and orbit controls.
- apps/visitor owns the immersive interface, touch preferences, language resources,
  gallery, street atlas and the optional data adapters. The build stages these
  alongside the repository world modules so their original relative imports resolve.
- [Zborov](../../../../places/sk/localities/zborov/README.md) owns its survey, approved geometry and terrain. Keep the reviewed file list and data hashes with the release tools.
- [World records](../../../../worlds/README.md) select the era, scene versions, routes and defaults. The [visitor plan](../../../../tools/visitor-plan.mjs) projects the selected place into the two builds. Zborov uses a castle layer, two settlement networks and an existing set of era buttons. A new place needs its own supported renderer and route bindings before it can be offered to visitors. A locality or a Lab scene alone never creates a visit.
- packages/world owns the existing Zborov renderer, history, collisions, local routes,
  environmental effects and scene assembly. Browser events and state for this
  world remain in engine.js. The world-specific camera adapter supplies terrain,
  support and eye height to the reusable navigation code.
- packages/renderer owns renderer creation, profiles, camera math, navigation,
  display sizing, material loading, lights, diagnostics, post-processing and
  mesh exchange. It must never import the apps or a particular world.
  The two small world display and resolve exports preserve older imports.
- assets owns reusable recipes. Register compound views in assets/scenes/landmarks.js.
  Keep the first six entries in order for numeric exports. Place experimental
  content in an optional group, outside the survey and collision registries.

## Full release inputs

The default immersive build uses the public terrain, procedural geometry, core
cameras and fallback materials. ZBOROV_ARCHIVE points at a separate authorized
data pack for the version with the existing textures, cameras, comparison media,
translations of source credits, survey furniture and light tables. The current
studio checkout also matches that layout. Only the named JSON, binary, credit
and released media inputs in tools/build-zborov.py are needed. Its JavaScript,
Python, application pages and copies of the world source are never used.
The repository builds the atlas and gallery scripts. Keep the data pack out of Git
and out of dist/. Keep the existing restricted audience for the immersive build.
Do not run sync:world to deploy. It is only for maintaining legacy studio tools.

The restricted Site's `src` and `dist/media` supply the archive inputs. The
archived build checks daylight charts against the staged village including
the cemetery. The Lab uses separate Cycles caches. Its packer validates
recipes and signatures. A fast local build can omit generated media.
See [Shared releases](../../publish-world/SKILL.md#shared-releases) for both release paths.

## Regression checks

After `npm run build`, use **`npm run check:visit`** with Python Playwright and Chromium. It assembles the visitor model from the current checkout in a temporary directory, ignoring `ZBOROV_ARCHIVE` and preserving `exports/site-zborov/`. It checks scene switching with Three.js, then opens the built Lab and the temporary visitor entry point in separate Chromium contexts with local files. No server, account or publication is needed.

The [replay](../../../../tools/check-replay.py) compares the furnished yard flight and main crossing walk in 2026. It checks movement, projection, mode and sampled scene geometry. A change in either entry point can break the comparison. Rebuild the Lab before diagnosing a difference. The replay covers neither an entire street nor the restricted archive. Use [the visit checks](#visit-checks) for the route, then inspect it on device.

Run `node tools/check-immersive.mjs` after each immersive build to construct the
scene with canvas stand-ins and cycle 1680, 1955, 2026 and 1680. This checks
scene construction and visibility, not browser shaders or performance.
Run npm run prepare:world -- homestead to exercise the shared export path.
Other IDs include castle, castle-1680, manor, sophia, margaret and footbridge.

Open world/index.html#castle and world/index.html#homestead in the Lab.
The latter uses the same furnished H1, tree and ground recipes as the
immersive route ?example=yard#2026/lab-yard. The yard is a fictional, visual
integration fixture. It is absent from the historical data and collision geometry.
Check normal views, map review, year changes, walking, controls, benchmark
and comparison media on the target browser before accepting visual parity.

### Visit checks

Use Node 24, Python 3 and `npm ci` at the repository root. A local world check can use the public source alone. Generated galleries and archival inputs have [separate release requirements](../../publish-world/SKILL.md#shared-releases).

| Question | Command | Limits |
| --- | --- | --- |
| Do the stops still lie on both paths? | `node --test tests/world.test.js` | Checks station positions, the survey map and links. |
| Can the player traverse the geometry? | `npm run check:world` | Includes both directions of the [village routes](../../../../packages/world/checks/village-walk.mjs), spans, sidewalks, room paths and the 2026 road audit. This uses the player and collision model without a browser. |
| Do both entry points still agree? | `npm run build` then `npm run check:visit` | Requires Python Playwright and Chromium. [Visit replay](#regression-checks) checks scene construction across periods, then two short 2026 motions in Chromium. |
| Did the street edition break a connection? | `npm run check:street` after the Lab build | CPU check of routes and fitted parts. Use [Duklianska](../../../../scenes/locations/zborov/duklianska/2026/README.md) to inspect the rendered result. |
| Does the Košice composition still hold? | `node --test tests/kosice-square.test.js tests/kosice-cameras.test.js` | Checks camera sightlines, coverage and nave clearance. A clear ray cannot prove a person can get through a door. |

### What the review caught

The Lab and visitor used the same engine but initialized the furnished yard at different times. The early Lab replay contained an empty group. Both cameras still moved. The corrected replay checks that the yard adds visible geometry and that both builds agree. The street audit also used terrain from a potentially older visitor export. It now takes the public terrain and views from the same Lab build. These are regression checks, independent of any photo judgment.

## Comparing two separate builds

For the local check use `npm run build` then [`npm run check:visit`](integration.md#regression-checks) with Python Playwright and Chromium. For two separately hosted local builds, build both without an archive. Serve `dist/` and `exports/site-zborov/` independently on loopback ports 4198 and 4199. Run `python3 tools/check-replay.py` with Playwright and Chromium installed. Optional arguments are the two base URLs, each ending in a slash. Only the explicit `?replay=routes` diagnostic runs the scripted movement.
