// Keep procedurally drawn botanical textures in the build, not on the
// critical path while someone is walking into the orchard.
import { createCanvas } from '@napi-rs/canvas';
import { mkdir, writeFile } from 'node:fs/promises';
import { barkMap, bladeMap } from '../assets/vegetation/materials.js';
// One list for the close bark and foliage and the distant crown projections.
export const streetSpecies = ['pear', 'cherry', 'apple', 'lime', 'birch', 'spruce'];

// The street shoot is folded along its stem. The UVs run from base to tip.
function spruceMap() {
  const c = createCanvas(128, 384), g = c.getContext('2d');
  g.fillStyle = '#334925';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#5a482f';
  g.fillRect(61, 0, 6, c.height);
  for (const side of [-1, 1]) for (let i = 0; i < 50; i++) {
    const y = 420 - 8.5 * i;
    g.lineWidth = 4;
    g.strokeStyle = ['#4a672f', '#577943', '#395732'][i % 3];
    g.beginPath();
    g.moveTo(64 + 2 * side, y);
    g.lineTo(64 + 64 * side, y - 22 - .45 * i);
    g.stroke();
  }
  return c;
}

export async function orchardMaps(folder='dist/street') {
  const prev = globalThis.document;
  globalThis.document = { createElement: () => createCanvas(1, 1) };
  try {
    await mkdir(folder, { recursive: true });
    for (const kind of streetSpecies) {
      for (const [name, draw] of [
        ['bark', barkMap],
        ['blade', kind === 'spruce' ? spruceMap : bladeMap],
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
