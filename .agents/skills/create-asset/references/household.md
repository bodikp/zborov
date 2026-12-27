# Household assets and Cycles inputs

The [domestic study](../../../../assets/objects/household/evidence.md) records what was tested, the evidence and visual limits.

Use the [shared toolchain](../../reconstruct-settlement/references/integration.md) and Blender 4.3 with Cycles. Install dependencies with `npm ci`. Source geometry and receipts use Y up, metres. Render output stays under `exports/`.

```sh
npm test
npm run check:household
npm run check:glb
npm run check:rooms
npm run review:household
npm run cycles
npm run build
npm run check:plates
npm run check:daylight
```

The release uses 800 × 600 at 12 samples for objects, 968 × 726 at 16 samples for houses and 896 × 672 at 12 samples for the twelve interior views. The commands below reproduce those sizes in a POSIX shell. The default full batch uses 960 × 720 at 24 samples. Set `WIDTH` and `SAMPLES` for finer work. Standard builds use integrated Open Image Denoise. Headless builds without it can use `OIDN_LIBRARY` pointing at Intel Open Image Denoise 1.x and `PYTHON` pointing to Python 3. The helper uses the linear colour, normal and albedo passes. Without either denoiser the job produces raw Cycles frames.

```sh
npm run prepare:cycles
BAKE_SAMPLES=12 npm run bake:cycles -- $(node -p "require('./exports/cycles/queue.json').filter(x => /^H[1-6][ABC]$/.test(x)).join(' ')")
BAKE_SAMPLES=8 npm run bake:cycles -- room hearth H2-room H2-home H3-room H3-home H4-room H4-home H5-room H5-home H6-room H6-home
WIDTH=800 SAMPLES=12 npm run render:cycles -- $(node -p "require('./exports/cycles/queue.json').filter(x => /^[0-9]/.test(x)).join(' ')")
WIDTH=968 SAMPLES=16 npm run render:cycles -- $(node -p "require('./exports/cycles/queue.json').filter(x => /^H[1-6][ABC]$/.test(x)).join(' ')")
WIDTH=896 SAMPLES=12 npm run render:cycles -- room hearth H2-room H2-home H3-room H3-home H4-room H4-home H5-room H5-home H6-room H6-home
npm run build
npm run check:plates
npm run check:daylight
```

To render a saved JSON locally, change the filename and the ID in this example. `prepare:cycles` accepts either an ID, a single preset, an interior camera name, or an exported file. The web build includes only published presets with matching parameters. Custom renders stay local.

```sh
npm run prepare:cycles -- ./zborov-01-B.json
npm run render:cycles -- custom-01
```

The Node exporter writes indexed mesh buffers, shared surface maps, a camera and a recipe. The Blender importer uses the same triangles, transforms, vertex normals and UVs. Cycles adds fine surface relief, a studio floor, soft lights and indirect illumination. Interior views add two fill lights. Web builds without a render cache still support all parametric edits, comparisons and GLB export. Regenerate the cache before deploying the full gallery.

### Interactive lighting · Osvetlenie v 3D

The geometry exporter assigns each planar face a separate patch in UV channel 1. It creates invisible diffuse receivers 0.8 mm above the original surfaces to avoid self-intersections. Cycles traces direct and indirect diffuse illumination in the complete shell with a sun, sky and room fill. The PNGs store sqrt(linear RGB / 4) in eight bits per channel. The runtime reconstructs linear illumination, retains a small live fill and uses Three.js for specular highlights, glass, curved trim, furnishings and yard. In addition to the 18 shell maps, the 12 furnished reference cameras have separate bakes in which the furnishings cast shadows and contribute to bounce. Edited furniture falls back to the empty shell's light. The fixed interior renders include its actual shadows. The lighting is a visual study, unsuitable for measuring historical daylight.

Both the WebGL material and the software rasterizer address the same maps. The loader checks the complete preset and a fingerprint of the generated face layout, refuses stale maps and ignores abandoned requests. The original UVs and GLB materials stay independent. The daylight check rebuilds all 30 layouts, checks camera manifests and map dimensions, and compares actual pixels with live lighting. Generated frames, maps and test sheets stay outside Git.

## Reviewed daylight register

Run `npm run check:plates` and `npm run check:daylight` against the full release inputs. The latter changes a surface property for each preset, requires rejection, restores the surface, renders the real light map and checks for a nonblank change. After regenerating and reviewing a complete new bake set, inspect the output of `node tools/daylight-cache.mjs` before replacing the register. Packaging never refreshes this baseline automatically. See the [reviewed daylight inputs](../../../../research/rendering/daylight.json).
