import { writeFile } from 'node:fs/promises';
import { createCanvas } from '@napi-rs/canvas';
import { buildTree, disposeTree } from '../assets/vegetation/growth.js';
import { trees } from '../assets/vegetation/catalog.js';
import { random } from '../assets/vegetation/geometry.js';

// Orthographic ink studies of the actual forms for the lab's selector.
// Draw the wood first and stipple the blade positions from back to front.
export async function thumbnails() {
  for (const { kind, size: form, id } of trees) {
    const { root, bounds, leaves } = buildTree(kind, form, {});
    const rng = random(45),
      spruce = kind === 'spruce',
      birch = kind === 'birch';
    const size = 256,
      output = createCanvas(size, size),
      ctx = output.getContext('2d');
    const k = (size - 9) / Math.max(bounds.max.y, bounds.max.x - bounds.min.x);
    const ox = size / 2 - (k * (bounds.min.x + bounds.max.x)) / 2;
    for (const mesh of root.children.slice(0, 2)) {
      const p = mesh.geometry.attributes.position.array,
        index = mesh.geometry.index.array;
      ctx.fillStyle = mesh === root.children[0] && birch ? '#ada593' : '#695443';
      for (let i = 0; i < index.length; i += 3) {
        if (i % 2400 === 0) ctx.beginPath();
        const a0 = index[i] * 3,
          a1 = index[i + 1] * 3,
          a2 = index[i + 2] * 3;
        if ((p[a1] - p[a0]) * (p[a2 + 1] - p[a0 + 1]) > (p[a2] - p[a0]) * (p[a1 + 1] - p[a0 + 1]))
          for (let j = 0; j < 3; j++) {
            const a = index[i + j] * 3;
            ctx[j ? 'lineTo' : 'moveTo'](ox + p[a] * k, size - 5 - p[a + 1] * k);
          }
        ctx.closePath();
        if (i % 2400 === 2397 || i === index.length - 3) ctx.fill();
      }
    }
    const m = leaves.instanceMatrix.array,
      colors = leaves.instanceColor.array;
    const ids = Array.from({ length: leaves.count }, (_, i) => i);
    ids.sort((a, b) => m[16 * a + 14] - m[16 * b + 14]);
    const [r, g, b] = birch ? [119, 143, 43] : spruce ? [52, 94, 67] : [80, 114, 37];
    for (const i of ids) {
      const j = 16 * i;
      const sun = Math.max(
        0.38,
        Math.sqrt(colors[3 * i + 1]) * rng(0.69, 1.35) +
          (0.19 * m[j + 13]) / bounds.max.y -
          (0.21 * m[j + 12]) / bounds.max.x,
      );
      ctx.fillStyle = 'rgb(' + [r * sun, g * sun, b * sun].map(Math.floor).join(',') + ')';
      const x = ox + m[j + 12] * k,
        y = size - 5 - m[j + 13] * k;
      ctx.beginPath();
      ctx.ellipse(
        x + m[j + 4] * k * 0.55,
        y - m[j + 5] * k * 0.55,
        spruce ? 3.7 : birch ? 1.75 : 2.45,
        spruce ? 1.45 : birch ? 1.13 : 1.43,
        -Math.atan2(m[j + 5], m[j + 4]),
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    await writeFile('dist/' + (form === 'medium' ? kind : id) + '.png', output.toBuffer('image/png'));
    disposeTree({ root });
  }
}
