import {
  Color,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  DoubleSide,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three';
import { margin, outline, random } from './geometry.js';
import { species } from './catalog.js';

function canvas(w, h) {
  if (typeof document === 'undefined') {
    return new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true });
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c.getContext('2d', { willReadFrequently: true });
}

// Periodic multiscale grain. Stretched octaves trace fissures or lenticels.
function grain(ctx, rng, octaves, speckle = 7) {
  const { width: w, height: h } = ctx.canvas;
  const image = ctx.getImageData(0, 0, w, h);
  const noise = new Float32Array(w * h);
  for (const [nx, ny, weight] of octaves) {
    const field = Float32Array.from({ length: nx * ny }, () => rng(-weight, weight));
    const row = new Float32Array(nx + 1);
    for (let y = 0, k = 0; y < h; y++) {
      const v = (y * ny) / h,
        j = v | 0,
        t = v - j;
      const a = j * nx,
        b = ((j + 1) % ny) * nx;
      for (let x = 0; x < nx; x++) row[x] = field[a + x] * (1 - t) + field[b + x] * t;
      row[nx] = row[0];
      for (let x = 0; x < w; x++, k++) {
        const u = (x * nx) / w,
          i = u | 0,
          f = u - i;
        noise[k] += row[i] * (1 - f) + row[i + 1] * f;
      }
    }
  }
  const d = image.data;
  for (let k = 0, i = 0; k < noise.length; k++, i += 4) {
    const n = noise[k] + rng(-speckle, speckle);
    d[i] += n;
    d[i + 1] += n * 0.92;
    d[i + 2] += n * 0.75;
  }
  ctx.putImageData(image, 0, 0);
}

function stroke(ctx, x, y, x2, y2, bend, width, color) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo((x + x2) * 0.5, (y + y2) * 0.5 + bend, x2, y2);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

export function bladeMap(kind) {
  const oak = kind === 'oak',
    birch = kind === 'birch',
    rng = random(oak ? 771 : birch ? 303 : species[kind].forms[0].seed);
  const veins = {
    beech: 8,
    lime: 6,
    hornbeam: 13,
    alder: 7,
    willow: 14,
    apple: 8,
    cherry: 10,
    pear: 7,
  };
  const w = 1536,
    h = 2048;
  const g = canvas(w, h);
  const wash = g.createLinearGradient(0, 0, w, h * 0.4);
  const stops = oak
    ? ['#658732', '#466d25', '#5a7c28', '#3c6221', '#829b42']
    : birch
      ? ['#a1b23c', '#6d8c24', '#809d32', '#5e8020', '#a3b54b']
      : [1.32, 0.82, 1.04, 0.71, 1.27].map(
          (factor) => '#' + new Color(species[kind].color).multiplyScalar(factor).getHexString(),
        );
  stops.forEach((c, i) => wash.addColorStop(i / 4, c));
  g.fillStyle = wash;
  g.fillRect(0, 0, w, h);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  // Fine irregular areoles and secondary venation.
  for (let k = 0; k < 59000; k++) {
    const x = rng(0, w),
      y = rng(0, h),
      a = rng(0, 6.28),
      l = rng(5, 19);
    stroke(
      g,
      x,
      y,
      x + Math.cos(a) * l,
      y + Math.sin(a) * l,
      rng(-3, 3),
      rng(0.5, 1.55),
      k % 3 === 0 ? '#1429082e' : '#e4da7930',
    );
  }
  for (const side of [-1, 1]) {
    const edge = margin(kind, side);
    // New profiles alternate tooth tips with valleys, starting at index 3.
    const ends = oak
      ? [3, 7, 13, 19, 24, 28]
      : birch
        ? [8, 14, 20, 26, 32, 38, 42]
        : Array.from(
            { length: veins[kind] },
            (_, i) => 3 + 2 * Math.floor(((i + 0.5) * (edge.length - 3)) / (2 * veins[kind])),
          );
    for (const index of ends) {
      const [t, r] = edge[index],
        x = w * (0.5 + (side * r) / 0.72),
        y = (1 - t) * h;
      const maxY = oak ? 0.9 : birch ? 0.801 : 1 - edge[2][0];
      const slope = kind === 'willow' ? 1.56 : kind === 'hornbeam' ? 0.43 : oak ? 0.51 : 0.64;
      const origin = Math.min(maxY, 1 - t + r * slope + 0.036) * h;
      const dist = x - w / 2,
        bend = kind === 'hornbeam' ? rng(-5, 9) : rng(-18, 54);
      for (let j = 0; j < 40; j++) {
        const f = rng(0.11, 0.97);
        const px = w * 0.5 + dist * f,
          py = origin + (y - origin) * f + 2 * f * (1 - f) * bend;
        const b = j % 2 ? 1 : -1;
        const run = rng(0.03, 0.248) * dist;
        const rise = -rng(26, 121) * b - run * 0.25 * side;
        for (let k = 0; k < 6; k++) {
          const u = rng(0.14, 0.89),
            xx = px + run * u,
            yy = py + rise * u;
          stroke(
            g,
            xx,
            yy,
            xx + rng(-26, 29),
            yy + rng(-33, 39),
            rng(-8, 8),
            rng(0.6, 1.8),
            '#ccdb7146',
          );
        }
        stroke(g, px, py, px + run, py + rise, rng(-9, 9), rng(0.9, 3.5), '#cada6861');
      }
      stroke(g, w / 2, origin + 7, x, y + 5, bend, 20, '#1f390c38');
      stroke(g, w / 2, origin, x, y, bend, 6, '#8ca24c');
      stroke(g, w / 2, origin - 3, x, y - 2, bend, 2, '#c8d48291');
    }
    g.beginPath();
    for (const [t, x] of outline(kind, side)) g.lineTo(w * (0.5 + (side * x) / 0.72), h * (1 - t));
    g.lineWidth = 7;
    g.strokeStyle = '#c0c96489';
    g.stroke();
  }
  g.fillStyle = '#9fb359';
  g.beginPath();
  g.moveTo(w / 2 - 15, h);
  g.lineTo(w / 2 - 2, 0);
  g.lineTo(w / 2 + 3, 0);
  g.lineTo(w / 2 + 15, h);
  g.fill();
  stroke(g, w / 2 - 6, h, w / 2, 0, 0, 5, '#e6df93');
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = i % 6 ? '#d0dd7e31' : '#55420166';
    const x = rng(0, w),
      y = rng(0, h);
    g.fillRect(x, y, rng(1, 6), rng(1, 8));
  }
  grain(
    g,
    rng,
    [
      [7, 9, 12],
      [25, 30, 11],
      [88, 92, 7],
      [266, 317, 6],
      [513, 661, 5],
    ],
    8,
  );
  return g.canvas;
}

const barkColors = {
  oak: '#655849',
  birch: '#dcd9c9',
  spruce: '#725443',
  beech: '#959388',
  fir: '#8d8876',
  lime: '#77684f',
  hornbeam: '#817f70',
  alder: '#50493e',
  willow: '#756248',
  apple: '#6b5242',
  cherry: '#6b392b',
  pear: '#5b5549',
};

export function barkMap(kind) {
  const birch = kind === 'birch',
    spruce = kind === 'spruce',
    cherry = kind === 'cherry',
    smooth = kind === 'beech' || kind === 'hornbeam' || kind === 'fir',
    rng = random(birch || spruce || kind === 'oak' ? 884 : species[kind].forms[0].seed + 87);
  const w = 1024,
    h = 1536,
    g = canvas(w, h);
  g.fillStyle = barkColors[kind];
  g.fillRect(0, 0, w, h);
  if (birch) {
    for (let i = 0; i < 3650; i++) {
      const x = rng(-110, w),
        y = rng(0, h);
      const dark = i % 9 === 0;
      const span = rng(7, dark ? 117 : 189);
      const width = dark ? rng(1, 10) : rng(0.6, 3.4);
      stroke(g, x, y, x + span, y + rng(-7, 7), rng(-6, 6), width + 1, '#fffee591');
      stroke(
        g,
        x,
        y + 2,
        x + span,
        y + rng(-6, 9),
        rng(-6, 6),
        width,
        dark ? '#342c27df' : '#58514943',
      );
    }
    for (let i = 0; i < 26; i++) {
      const x = rng(0, w),
        y = rng(0, h);
      const size = rng(14, 74);
      for (let j = -size; j < size; j += 1) {
        const l = Math.pow(1 - Math.abs(j) / size, 2) * size;
        stroke(
          g,
          x - l * 1.5 + rng(-7, 7),
          y + j,
          x + l + rng(-11, 11),
          y + j,
          -l * 0.34,
          2.5,
          '#26241fc9',
        );
      }
    }
    grain(
      g,
      rng,
      [
        [9, 13, 16],
        [19, 137, 15],
        [49, 315, 12],
        [201, 506, 9],
      ],
      11,
    );
  } else if (cherry || smooth) {
    // Horizontal, raised lenticels over reddish cherry bark, smaller resin
    // blisters on fir and much softer markings on the grey smooth trunks.
    for (let i = 0; i < (cherry ? 2200 : kind === 'fir' ? 1040 : 480); i++) {
      const x = rng(0, w),
        y = rng(0, h);
      const length = cherry ? rng(7, 126) : rng(3, 36);
      const thick = rng(0.7, cherry ? 5 : 3);
      const slant = rng(-2, 2);
      for (const offset of x + length > w ? [0, -w] : [0]) {
        stroke(
          g,
          x + offset,
          y,
          x + length + offset,
          y + slant,
          -thick,
          thick * 1.5,
          cherry ? '#1c120f9c' : '#312b233b',
        );
        stroke(
          g,
          x + offset,
          y + thick,
          x + length + offset,
          y + slant + thick,
          -thick,
          thick,
          cherry ? '#e8b382af' : '#f7e8c35f',
        );
      }
    }
    grain(
      g,
      rng,
      cherry
        ? [
            [6, 16, 15],
            [12, 124, 19],
            [26, 275, 16],
            [97, 506, 13],
          ]
        : [
            [kind === 'hornbeam' ? 12 : 5, 3, 17],
            [18, 23, 14],
            [64, 76, 13],
            [207, 239, 9],
          ],
      11,
    );
  } else {
    const scaly = spruce || kind === 'alder' || kind === 'apple';
    const depth = kind === 'willow' ? 37 : kind === 'lime' ? 33 : 29;
    for (let i = 0; i < 4400; i++) {
      let x = rng(0, w),
        y = rng(-260, h);
      const width = rng(1, i < 750 ? 23 : 6);
      const color = i % 3 ? '#22190fa3' : '#baa28b90';
      for (let j = 0, k = rng(4, 14); j < k; j++) {
        const next = x + rng(-8, 8) + (scaly ? Math.sin(j * 0.6) * 11 : 0),
          y2 = y + rng(7, scaly ? 17 : depth);
        const cut = width * Math.sin(((j + 0.3) / k) * Math.PI);
        for (const delta of [0, x < 60 ? w : -w]) {
          stroke(
            g,
            x + delta + cut * 0.75,
            y,
            next + delta + cut * 0.75,
            y2,
            1,
            cut * 0.58,
            '#cbb3984d',
          );
          stroke(g, x + delta, y, next + delta, y2, 0, cut, color);
        }
        x = next;
        y = y2;
      }
    }
    grain(
      g,
      rng,
      [
        [8, 7, 25],
        [32, 16, 32],
        [85, 30, 22],
        [204, 103, 16],
        [461, 231, 17],
      ],
      17,
    );
  }
  return g.canvas;
}

function texture(canvas, wrap = false) {
  // Freeze pixels before releasing the drawing surface. WebGL uploads and
  // GLB exports can then read exactly the same row order even on a tree swap.
  const { width: w, height: h } = canvas;
  const src = canvas.getContext('2d').getImageData(0, 0, w, h).data;
  const data = new Uint8Array(src.length);
  for (let y = 0; y < h; y++)
    data.set(src.subarray(4 * w * y, 4 * w * (y + 1)), 4 * w * (h - y - 1));
  canvas.width = canvas.height = 1;
  return restoreMap({ data, width: w, height: h }, wrap);
}

function restoreMap({ data, width, height }, wrap = false) {
  const t = new DataTexture(data, width, height);
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  if (wrap) t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

export function createMaterials(kind) {
  const bark = texture(barkMap(kind), true);
  const leaf = species[kind].conifer ? null : texture(bladeMap(kind));
  const woodCtx = canvas(256, 512);
  woodCtx.fillStyle = '#dfd9d2';
  woodCtx.fillRect(0, 0, 256, 512);
  grain(
    woodCtx,
    random(321),
    [
      [8, 19, 27],
      [53, 80, 16],
      [83, 225, 27],
    ],
    23,
  );
  const wood = texture(woodCtx.canvas, true);
  return assembleMaterials(kind, bark, wood, leaf);
}

export function restoreMaterials(kind, maps) {
  return assembleMaterials(
    kind,
    restoreMap(maps.bark, true),
    restoreMap(maps.wood, true),
    maps.foliage ? restoreMap(maps.foliage) : null,
  );
}

function assembleMaterials(kind, bark, wood, leaf) {
  const standard = (options) => new MeshStandardMaterial({ vertexColors: true, ...options });
  const foliage = standard({
    map: leaf,
    side: DoubleSide,
    roughness: kind === 'pear' || kind === 'cherry' ? 0.5 : 0.66,
    bumpMap: leaf,
    bumpScale: 0.0013,
  });
  // A small backlit component models diffuse light transmitted through the blade.
  // Shadowing, base colour and normals still come from the regular PBR path.
  if (leaf)
    foliage.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        'outgoingLight += diffuseColor.rgb * vec3(0.12,0.145,0.052) * (gl_FrontFacing ? 0.6 : 1.0);\n#include <opaque_fragment>',
      );
    };
  return {
    bark: standard({
      map: bark,
      bumpMap: bark,
      bumpScale: ['birch', 'beech', 'cherry', 'fir', 'hornbeam'].includes(kind) ? 0.002 : 0.007,
      roughness: 0.96,
    }),
    wood: standard({ map: wood, roughness: 0.88 }),
    ...(['apple', 'cherry', 'pear'].includes(kind)
      ? { fruit: standard({ roughness: kind === 'cherry' ? 0.28 : 0.5 }) }
      : {}),
    foliage,
  };
}
