import { writeFile } from 'node:fs/promises';
import { createCanvas, ImageData } from '@napi-rs/canvas';
import { buildTree, disposeTree } from '../assets/vegetation/growth.js';
import { trees } from '../assets/vegetation/catalog.js';
import { random } from '../assets/vegetation/geometry.js';

// Each specimen contributes a front, side and overhead silhouette plus four
// depth slices per side. The near field can move between the layers in 3D.
// Coordinates in every tile are in metres relative to the root, never cropped.
const N = 144,
  cols = 35,
  span = 11;
export function project({ root, info, leaves }, width, height, view) {
  const rng = random(info.seed);
  const top = view === 2;
  const n = top ? 1 : 4;
  const planes = Array.from({ length: n }, () => new Uint8ClampedArray(N * N * 4));
  const x = [0, 2, 0][view],
    y = top ? 2 : 1,
    z = [2, 0, 1][view];
  const sx = N / width,
    sy = top ? sx : -N / height;
  const ox = N / 2,
    oy = top ? N / 2 : N;
  const col = info.color;
  const rgb = [col >> 16, (col >> 8) & 255, col & 255];
  const layer = (depth) =>
    planes[
      top
        ? 0
        : depth < -0.23 * width
          ? 0
          : depth < -0.088 * width
            ? 1
            : depth < 0.125 * width
              ? 2
              : 3
    ];
  // Splat wood triangles as tapered lines at this resolution. Keep even
  // subpixel twigs to avoid separating small sprays from the branch.
  for (const mesh of root.children) {
    if (mesh === leaves) continue;
    const { position, color } = mesh.geometry.attributes;
    const p = position.array,
      idx = mesh.geometry.index.array;
    const trunk = mesh === root.children[0],
      fruit = mesh !== root.children[1] && !trunk;
    const base = fruit
      ? info.kind === 'pear'
        ? [203, 187, 45]
        : [181, 44, 17]
      : info.kind === 'birch' && trunk
        ? [206, 198, 173]
        : [85, 65, 44];
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i] * 3,
        b = idx[i + 1] * 3,
        c = idx[i + 2] * 3;
      const ax = ox + p[a + x] * sx,
        ay = oy + p[a + y] * sy;
      const bx = ox + p[b + x] * sx,
        by = oy + p[b + y] * sy;
      const cx = ox + p[c + x] * sx,
        cy = oy + p[c + y] * sy;
      const l = layer((p[a + z] + p[b + z] + p[c + z]) / 3);
      const d =
        Math.ceil(
          Math.max(Math.abs(bx - ax), Math.abs(by - ay), Math.abs(cx - ax), Math.abs(cy - ay)),
        ) || 1;
      const f = (color ? Math.min(1.22, 0.54 + 0.65 * color.array[a + 1]) : 0.9) * rng(0.85, 1.2);
      for (let j = 0; j <= d; j++) {
        const t = j / d,
          u = ax + (bx - ax) * t,
          v = ay + (by - ay) * t;
        const steps = Math.ceil(Math.max(Math.abs(cx - u), Math.abs(cy - v))) || 1;
        for (let k = 0; k <= steps; k++) {
          const px = Math.floor(u + ((cx - u) * k) / steps),
            py = Math.floor(v + ((cy - v) * k) / steps);
          if (py < 0 || py >= N || px < 0 || px >= N) continue;
          const h = (py * N + px) * 4;
          l[h] = base[0] * f;
          l[h + 1] = base[1] * f;
          l[h + 2] = base[2] * f;
          l[h + 3] = trunk || fruit ? 255 : 165;
        }
        if (!trunk && !fruit) break;
      }
    }
  }
  const m = leaves.instanceMatrix.array,
    colors = leaves.instanceColor.array;
  const ids = Array.from({ length: leaves.count }, (_, i) => i * 16);
  ids.sort((a, b) => m[a + 12 + z] - m[b + 12 + z]);
  for (const i of ids) {
    const X = m[i + 12 + x],
      Y = m[i + 12 + y],
      D = m[i + 12 + z],
      l = layer(D);
    const dx = m[i + 4 + x] * sx,
      dy = m[i + 4 + y] * sy;
    const u = ox + X * sx,
      v = oy + Y * sy;
    const f = Math.max(
      0.33,
      Math.sqrt(colors[(i * 3) / 16 + 1]) * rng(0.78, 1.29) +
        (0.185 * m[i + 13]) / height -
        (0.5 * X) / width +
        (0.35 * D) / width - 0.08 * Math.max(0, 1 - 2 * Math.hypot(X,D) / width),
    );
    const len = Math.hypot(dx, dy),
      r = info.conifer ? 0.93 : Math.max(0.57, len * 0.24);
    const steps = Math.max(1, Math.ceil(len));
    for (let k = 0; k <= steps; k++) {
      const t = k / steps,
        xx = u + t * dx,
        yy = v + t * dy,
        rad = r * (0.65 + 0.58 * Math.sin(t * Math.PI));
      for (let py = Math.floor(yy - rad); py <= yy + rad; py++)
        for (let px = Math.floor(xx - rad); px <= xx + rad; px++) {
          if (px < 2 || py < 2 || px >= N - 2 || py >= N - 1) continue;
          const d = (px + 0.5 - xx) ** 2 + (py + 0.5 - yy) ** 2;
          if (d > rad * rad + 0.15) continue;
          const h = 4 * (py * N + px),
            light = f * (1.09 - (0.17 * d) / (rad * rad));
          l[h] = rgb[0] * light;
          l[h + 1] = rgb[1] * light;
          l[h + 2] = rgb[2] * light;
          l[h + 3] = 255;
        }
    }
  }
  const full = new Uint8ClampedArray(planes[0]);
  for (const l of planes.slice(1))
    for (let i = 0; i < full.length; i += 4) {
      if (!l[i + 3]) continue;
      full[i] = l[i];
      full[i + 1] = l[i + 1];
      full[i + 2] = l[i + 2];
      full[i + 3] = l[i + 3];
    }
  return [full, ...planes];
}

export async function thumbnails() {
  const rows = Math.ceil((trees.length * span) / cols);
  const atlas = createCanvas(N * cols, N * rows),
    ctx = atlas.getContext('2d');
  const meta = { cols, rows, forms: {} };
  for (const [index, spec] of trees.entries()) {
    const tree = buildTree(spec.kind, spec.size, {}, spec.variant);
    const { max, min } = tree.bounds;
    const w = 2.04 * Math.max(max.x, -min.x, max.z, -min.z),
      h = max.y * 1.025;
    const tile = index * span;
    meta.forms[spec.id] = { w, h, tile };
    const front = project(tree, w, h, 0);
    const pieces = [...front, ...project(tree, w, h, 1), project(tree, w, h, 2)[0]];
    pieces.forEach((px, i) => {
      const t = tile + i;
      ctx.putImageData(new ImageData(px, N, N), (t % cols) * N, Math.floor(t / cols) * N);
    });
    if (spec.size !== 'medium') { disposeTree(tree); continue; }
    const icon = createCanvas(N, N),
      g = icon.getContext('2d');
    const k = (N - 4) / Math.max(w, h);
    g.drawImage(
      atlas,
      (tile % cols) * N,
      Math.floor(tile / cols) * N,
      N,
      N,
      (N - w * k) / 2,
      N - h * k - 2,
      w * k,
      h * k,
    );
    await writeFile(
      'dist/' + (spec.variant ? spec.id : spec.kind) + '.png',
      icon.toBuffer('image/png'),
    );
    disposeTree(tree);
  }
  await writeFile('dist/atlas.json', JSON.stringify(meta));
  await writeFile('dist/atlas.webp', atlas.toBuffer('image/webp', 90));
}
