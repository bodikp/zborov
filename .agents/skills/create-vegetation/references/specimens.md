# Vegetation specimens and ground cover

See the [species and botanical observations](../../../../README.md#vegetation-catalog) and [the orchard comparisons](vegetation-lod.md).

## Scale studies

Start with the [kitchen garden](https://zborov-lab.bodikp.chatgpt.site/#scenes/garden/walk) or [walk through the orchard](https://zborov-lab.bodikp.chatgpt.site/#scenes/orchard/walk). These two scenes use individual 3D leaves on WebGL 2. The garden follows a worn path past vegetable beds. The larger plot follows a sloping cart track through irregular groups of apple, pear and cherry trees. Vegetation responds to mowing, shade, damp hollows and foot traffic.

Use **Environment → Tree rendering** to switch between Classic, Cluster and Reference. Cluster and Reference share their geometry buffers, so you can toggle between them without moving the camera. The [three-pass walk](https://zborov-lab.bodikp.chatgpt.site/#canopy) compares them on the same route with a copyable report. Full detail can be very slow. See [how the experiment works](vegetation-lod.md).

These layouts are synthetic tests. The landmarks and houses are schematic scale cues. Their dimensions, positions and tree populations are not historical or geographic survey results.

| Scene | Footprint | Trees at 100% |
| --- | --- | ---: |
| [Village garden](https://zborov-lab.bodikp.chatgpt.site/#scenes/garden/orbit) | 20 × 20 m | 5 |
| [Mixed grove](https://zborov-lab.bodikp.chatgpt.site/#scenes/grove/orbit) | 48 × 48 m | 30 |
| [Orchard](https://zborov-lab.bodikp.chatgpt.site/#scenes/orchard/orbit) | 80 × 80 m | 50 |
| [Village street](https://zborov-lab.bodikp.chatgpt.site/#scenes/street/walk) | 250 × 60 m | 100 |
| [Kamenec](https://zborov-lab.bodikp.chatgpt.site/#scenes/river/orbit) | 400 × 150 m | 500 |
| [Castle forest](https://zborov-lab.bodikp.chatgpt.site/#scenes/forest/orbit) | 500 × 500 m | 5,000 |
| [Zborov valley](https://zborov-lab.bodikp.chatgpt.site/#scenes/valley/orbit) | 2 × 2 km | 50,000 |

The other five scenes, Classic and the original benchmarks use the atlas renderer. The build projects 36 medium growth forms into a shared texture atlas. Far trees use a front, side or top cutout scaled for age. Closer trees use four depth slices, up to 128 trees. A 32 m grid culls groups before testing individual crowns. The nearest tree can promote to real branch geometry after a short dwell. Proximity to individual blades or shoots switches those instances from cutouts to 3D geometry. Crossing these thresholds can cause visible transitions. Outside the two new plots, grass streams around the camera in 2 m tiles with three detail ranges. Adjust density, sky conditions, sun and wind from Environment.

When a crown approaches the detail threshold, the lab starts one module worker per active landscape. It generates the nearest likely specimen and surface maps using the same generators as the asset inspector. The worker transfers typed arrays with the original bounds. The viewer stages at most one tree in addition to the active specimen and uploads one material map per frame. Until it is ready the crown stays in the existing scene batch. The viewer drops stale jobs and releases prepared resources when leaving a landscape. On browsers that block workers or worker canvases, the lab waits for a stationary camera before generating a requested tree on the main thread.

The inspector hides the old canvas during selection and reveals the new asset on its first rendered frame. Changing trees cancels an unfinished worker. Changing size or form within the species reuses the texture buffers and generates fresh geometry. If the worker is unavailable, the inspector builds the tree locally on the main thread.

WebGL **Full detail** forces the original specimen, which can reach roughly 21 million triangles. **Full nearest** limits this override to one tree in a scene. The CPU preview uses a software depth buffer if WebGL 2 is unavailable. It keeps the interactive camera, simplified foliage, photo comparisons and exports, with reduced lighting, initially still wind and a smaller landscape resolution. It is unsuitable for measuring GPU performance.

## Reusing assets

```js
import { buildTree, disposeTree } from './assets/vegetation/growth.js';
import { createMaterials } from './assets/vegetation/materials.js';
import { buildPatch } from './assets/ground/index.js';

const materials = createMaterials('cherry');
const tree = buildTree('cherry', 'medium', materials, 1);
const meadow = buildPatch('meadow', { density: 0.8 });
scene.add(tree.root, meadow.root);
// In the frame loop
meadow.update(seconds, 0.3);
// When the assets are removed
meadow.dispose();
disposeTree(tree);
for (const m of Object.values(materials)) {
  m.map?.dispose();
  m.dispose();
}
```

Coordinates are Y-up in metres. Roots start at the origin. Tree generators, ground recipes and seeded placements live in separate modules under [assets](../../../../assets). The lab owns rendering, input, comparison, telemetry and export. Add discoverable entries in the [Lab catalogue](../../../../apps/asset-lab/catalogue.js). Keep reusable construction in the [owning family](../../plan-reconstruction/SKILL.md#where-a-change-belongs) and handle viewing and cleanup in the relevant viewer. [Landscapes](../../../../assets/scenes/landscapes.js) is one example of a scene recipe.

```sh
npm test
npm run assets
```

The tests cover catalog IDs, determinism, triangle winding, numeric validity, foliage selection, terrain placement, ground streaming, scene budgets and photo coverage. The second command generates 108 GLBs under `exports/` (about 1.4 GB), checks foliage instance counts and runs the Khronos glTF validator. Generated files are excluded from Git. Use a glTF 2.0 loader with [EXT_mesh_gpu_instancing](https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Vendor/EXT_mesh_gpu_instancing) and per-instance color support.
