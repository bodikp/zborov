import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createCanvas, ImageData } from '@napi-rs/canvas';
import validator from 'gltf-validator';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { trees } from '../assets/vegetation/catalog.js';
import { createMaterials } from '../assets/vegetation/materials.js';
import { buildTree, disposeTree } from '../assets/vegetation/growth.js';

// Use the same canvas maps and glTF writer as the lab, in a Node process.
globalThis.ImageData = ImageData;
globalThis.document = {
  createElement(name) {
    if (name !== 'canvas') throw new Error('Unexpected DOM request: ' + name);
    return createCanvas(1, 1);
  },
};
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
const dir = process.argv[2] ?? 'exports';
await mkdir(dir, { recursive: true });
const exporter = new GLTFExporter();
let materials, kind;
for (const spec of trees) {
  if (kind !== spec.kind) {
    kind = spec.kind;
    materials = createMaterials(kind);
  }
  const tree = buildTree(kind, spec.size, materials, spec.variant);
  const bytes = new Uint8Array(await exporter.parseAsync(tree.root, { binary: true }));
  const gltf = JSON.parse(
    Buffer.from(bytes.buffer, 20, new DataView(bytes.buffer).getUint32(12, true)),
  );
  const instancing = gltf.nodes.find((n) => n.extensions?.EXT_mesh_gpu_instancing)?.extensions
    .EXT_mesh_gpu_instancing;
  if (
    !instancing ||
    Object.values(instancing.attributes).some((i) => gltf.accessors[i].count !== tree.leaves.count)
  ) {
    throw new Error('Missing or truncated foliage for ' + spec.id);
  }
  const report = await validator.validateBytes(bytes, { maxIssues: 16 });
  if (report.issues.numErrors) {
    console.error(report.issues.messages);
    throw new Error('Invalid GLB: ' + spec.id);
  }
  const file = join(dir, spec.id + '.glb');
  await writeFile(file, bytes);
  const { height, count, triangles } = tree.root.userData;
  console.log(
    file,
    height.toFixed(2) + 'm',
    count,
    'leaves or needles,',
    triangles,
    'triangles,',
    (bytes.length / 1e6).toFixed(1) + 'MB,',
    report.issues.numWarnings,
    'warnings',
  );
  disposeTree(tree);
}
