# Repository and release boundaries

Use Node 24, Python 3 and the root lockfile. Both entry points compile here.
Keep each distribution separate, including on the hosting service.

| Build | Destination | Contents |
| --- | --- | --- |
| npm run build | dist/ | Asset Lab, including the world inspector |
| npm run build:zborov | exports/site-zborov/ | Interactive Makovica, village and historical controls |
| npm run build:all | Both paths | Independent deployable roots |

Run npm ci, npm test, npm run check:privacy and npm run check:world.
Set REVISION to the checked out commit before building. Use npm run serve for
the Lab and python3 -m http.server 8001 --directory exports/site-zborov
for the immersive site. Check the revision.json in each root.

## Ownership

- apps/asset-lab owns catalogue and experiment UI. The Lab copies browser modules
  next to its HTML. Its renderer modules are copied from packages/renderer only.
  The full build generates study-index.json from the public registers, map and
  packaged renders. studies.js reads the deployed G7 manifest separately so a
  release with restored pairs has the right comparison links. Page controllers
  supply study actions to study.js. Only Geometry and Production share a free
  camera through assets/scenes/lab-camera.js. Local models and registered
  photographs keep their own coordinate systems.
- apps/world owns the Lab's survey viewer. The same scene factory feeds
  tools/prepare-world.mjs. Keep the plan, survey shading and orbit controls.
- apps/zborov owns the immersive interface, touch preferences, language resources,
  gallery, street atlas and the optional data adapters. The build stages these
  alongside the repository world modules so their original relative imports resolve.
- packages/world owns Zborov geography, history, collisions, local routes,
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

For a visitor release, open the existing restricted Site source in a separate
checkout. Its `src` and `dist/media` supply the archive inputs. Set
`ZBOROV_ARCHIVE` to that checkout and `REVISION` to the shared GitHub commit
when running `npm run build:zborov`. The archived build now checks the
daylight charts against the staged village including the cemetery. Verify
`archive: true` in `exports/site-zborov/revision.json` and compare the media
inventory to the previous release before replacing the visitor Site's
`dist`. Keep its other files and current audience. The Lab build is separate.

For Lab releases restore the generated exports/cycles/plates and light caches or
regenerate them per household.md. The packer validates recipes and signatures.
Verify 90 plates and 30 light maps against the current release baseline.
Keep the five [G7 comparison pairs](g7.md) and seven [G8 street views](g8.md).
Run npm run render:g7 and npm run render:g8 to regenerate those street views.
A clean fast Lab build can omit generated Cycles media.

## Regression checks

Run node tools/check-immersive.mjs after each immersive build to construct the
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
