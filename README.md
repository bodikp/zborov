# Zborov

A project for building and exploring interactive 3D environments in the browser. The Zborov village viewer is the first application.

The Asset Lab is the first runnable part of this repository. It lets you inspect nine summer trees and compare them with photographs. The tree generator is independent of the lab UI and its lighting.

## Research

[Browse the source index](research/README.md) for historical images, house plans, maps, videos and technical references. Start with [homes around 1955](research/interiors/README.md) or [Makovica Castle](research/castle/README.md).

## Run the lab

Use Node.js 22 or newer and npm. A WebGL 2 browser is needed for the interactive view.

```sh
npm ci
npm run build
npm run serve
```

Open [the lab](http://127.0.0.1:4173/) or go straight to the [oak leaf comparison](http://127.0.0.1:4173/#oak-medium/leaf/compare). The build writes a static site to `dist/` and includes Three.js, fonts, license files and the reference pictures locally. Only the external reference links need internet access after the build.

- Pick a species and S, M or L. Each size grows from a separate seed, trunk taper and branch layout. The leaf size distribution stays within the same range.
- Drag to orbit. Use a wheel or pinch to zoom. Right-drag or drag with two fingers to pan.
- Choose Tree, Branch or Leaf (Needles on spruce). Click or tap foliage to move the camera to the selected instance. Reset returns to the whole tree.
- Select **Compare with photo** to keep the live tree beside a photograph. On a narrow screen, use the picture icon. Switching view also switches the reference. Each example illustrates the species, without matching the exact age, season or location of an individual model.
- **Export GLB** saves one complete specimen at any zoom level. The resulting file contains meshes, materials, instance transforms and colors. The inspection light rig, lens blur and reference photographs stay in the lab.

## Pack contents

Heights are approximate above-ground bounds in metres. Counts in the last column are individual leaves or needles for the large specimen.

| Slovak name | English name | Scientific name | S | M | L | L foliage |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Dub letný | Pedunculate oak | *Quercus robur* | 3.13 | 6.51 | 10.99 | 76,064 |
| Breza previsnutá | Silver birch | *Betula pendula* | 3.22 | 7.40 | 12.77 | 64,934 |
| Smrek obyčajný | Norway spruce | *Picea abies* | 2.46 | 5.46 | 9.55 | 2,251,128 |

[Zborov's development programme, p. 11](https://www.zborov.sk/dokumenty/uradna-tabula/PRO_Zborov_MA_V1.pdf#page=11) reports beech as the most prevalent broadleaf and also lists birch, oak and spruce. [Lesník, April 2021, p. 25](https://www.lesy.sk/files/lesy/media/casopis-lesnik/casopisy-pdf/2021/lesnik-2021-04-web.pdf#page=25) records 32 pedunculate oaks planted during restoration of the castle avenue. Silver birch and Norway spruce are regional species choices. The municipal text gives the general names only. The three species were selected for visual contrast. Local abundance varies.

### Photo study

| Species | Observations and adjustments | Further examples |
| --- | --- | --- |
| Oak | Lowered and lengthened the lowest scaffold limbs. The crown spreads outwards in overlapping clusters. Rounded the lobe contours and aligned secondary veins with them. | [Young form](https://catalog.boomkwekerij-debruyn.com/en/plantenboek/quercus-robur/) · [Crown](https://www.rootsplants.co.uk/products/english-oak-tree-quercus-robur) · [Leaf](https://wovenwood.co.uk/products/5ft-english-oak-tree-quercus-robur-9l-pot-2-years-old) |
| Birch | Opened gaps around the pale trunk and lengthened the fine hanging sprays. Dark horizontal marks break up the bark. Leaves have a longer stalk and a double-toothed margin. | [Young form](https://www.vdberk.sk/stromy/betula-pendula/) · [Crown](https://www.sadko-plant.ru/catalog/index.html/nid/6880) · [Leaf](https://www.flora-cs.com/foto/cz/143528/) |
| Spruce | Spaced the major whorls farther apart, lowered their side shoots and turned up the tips. Increased needle density within each spray and added a terminal bud. | [Young form](https://dvorik.ua/ru/product/el-obyknovennaya-picea-abies-25-30-p9) · [Crown](https://www.baumprojekt.de/artikel/baum-des-jahres-2017.html) · [Needles](https://treesplanet.blogspot.com/2016/05/picea-abies-norway-spruce.html) |

See [photo credits and licenses](apps/asset-lab/photos/CREDITS.md) for the six reference images in the lab. Bark, blades, branches and needles are generated independently. The assets are original procedural approximations. Leaf meshes and shoot geometry repeat within each species, and there can be intersections between neighboring leaves.

## Using the trees

```js
import { buildTree, disposeTree } from './assets/vegetation/growth.js';
import { createMaterials } from './assets/vegetation/materials.js';

const materials = createMaterials('birch');
const tree = buildTree('birch', 'medium', materials);
scene.add(tree.root);
// On removal, disposeTree(tree) releases the meshes and their instance buffers.
// The owner can share materials across trees and dispose them when done.
```

Coordinates are Y-up in metres. The trunk starts at the origin. Shallow roots extend slightly below the ground. `assets/vegetation/catalog.js` defines the forms. `growth.js` produces the hierarchy and estimates exposure to the sky. `geometry.js` constructs tubes and foliage. `materials.js` paints bark grain, lenticels and leaf venation on a canvas. The browser and Node exporter use the same algorithms. Small texture differences between canvas implementations are possible.

```sh
npm test
npm run assets
```

The tests cover determinism, triangle winding, numeric validity, the catalogue, instance selection and camera culling. The second command generates the nine GLBs under `exports/`, checks their instance counts and runs the Khronos glTF validator. Generated files are excluded from Git. Use a glTF 2.0 loader that supports [EXT_mesh_gpu_instancing](https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Vendor/EXT_mesh_gpu_instancing). Three.js GLTFLoader also recognizes the per-instance color attribute. Viewers without support for instance colors can lose some canopy shading.

The full-resolution tree uses three scene meshes. Each broadleaf blade is an instance. A spruce shoot groups 88 individual needles. The large spruce has about 19.93 million triangles after instancing. The lab draws on demand, caches shadow maps and culls foliage outside the close-up camera frustum. It always uses full detail for visible leaves and needles. These are inspection assets for one tree at a time. Populate a village only after deriving lower-detail meshes or impostors and measuring their cost on the target devices.

## Deploying the Asset Lab through ChatGPT

GitHub is the source of truth for the app in `apps/asset-lab/` and the models in `assets/vegetation/`. Use the existing Zborov Asset Lab Site for private hosting. A GitHub push and a Site deployment are separate operations.

1. Check out the desired commit on `main`. Install from the lockfile with `npm ci` and run `npm test`.
2. Run `npm run build -- <full-git-commit-sha>` to include the GitHub revision in `dist/revision.json`.
3. In ChatGPT, deploy that build's `dist/` directory to the existing static Site. Keep its hosting manifest and credentials outside this repository. Keep the village viewer separate.
4. Check the deployment result and compare the revision file with the intended Git commit. To revert a deployment, repeat the build using a previous commit.

No server process, GitHub Action or hosted database is required. The lab creates the trees locally and can export them without uploading a user's scene.
