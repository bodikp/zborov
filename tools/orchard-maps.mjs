// Keep procedurally drawn botanical textures in the build, not on the
// critical path while someone is walking into the orchard.
import { createCanvas } from '@napi-rs/canvas';
import { mkdir, writeFile } from 'node:fs/promises';
import { barkMap, bladeMap } from '../assets/vegetation/materials.js';
export async function orchardMaps(folder='dist/orchard') {
  const prev = globalThis.document;
  globalThis.document = { createElement: () => createCanvas(1, 1) };
  try {
    await mkdir(folder, { recursive: true });
    for (const kind of ['pear', 'cherry', 'apple', 'lime', 'birch']) {
      for (const [name, draw] of [
        ['bark', barkMap],
        ['blade', bladeMap],
      ]) {
        const c = draw(kind);
        await writeFile(
          folder+'/' + kind + '-' + name + '.webp',
          c.toBuffer('image/webp', 91),
        );
        c.width = c.height = 1;
      }
    }
  } finally {
    globalThis.document = prev;
  }
}
