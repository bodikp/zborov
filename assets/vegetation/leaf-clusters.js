// One spatial leaf block is one dispatch item and one instancing divisor.
// All levels use the same attachment points, orientation, colour and wind.
export const blockSize = 64;
export const groupSize = 16;
export const textureWidth = 1024;
export const midPixels = 5;
export const finePixels = 24;
export const guard = 0.4; // metres of asynchronous camera translation allowed

const clamp = (v) => Math.max(0, Math.min(1023, v | 0));
function spread(x) {
  x = (x | (x << 16)) & 0x030000ff;
  x = (x | (x << 8)) & 0x0300f00f;
  x = (x | (x << 4)) & 0x030c30c3;
  return (x | (x << 2)) & 0x09249249;
}

// Texture layout is three affine rows and linear RGB with blade length.
// Morton order keeps adjacent blocks in the same part of the crown.
export function partitionLeaves(matrices, colors, box) {
  const count = matrices.length / 16;
  const blocks = Math.ceil(count / blockSize);
  const records = new Float32Array(Math.ceil((count * 4) / textureWidth) * textureWidth * 4);
  const spheres = new Float32Array(blocks * 4);
  const order = new Uint32Array(count),
    code = new Uint32Array(count);
  const scale = [0, 1, 2].map((i) => 1023 / Math.max(0.001, box[i + 3] - box[i]));
  for (let i = 0; i < count; i++) {
    const j = 16 * i + 12;
    const x = spread(clamp((matrices[j] - box[0]) * scale[0]));
    const y = spread(clamp((matrices[j + 1] - box[1]) * scale[1]));
    const z = spread(clamp((matrices[j + 2] - box[2]) * scale[2]));
    code[i] = x | (y << 1) | (z << 2);
    order[i] = i;
  }
  order.sort((a, b) => code[a] - code[b]);
  let length = 0;
  for (let k = 0; k < blocks; k++) {
    const start = k * blockSize,
      end = Math.min(count, start + blockSize);
    let lx = Infinity,
      ly = Infinity,
      lz = Infinity,
      hx = -Infinity,
      hy = -Infinity,
      hz = -Infinity;
    for (let i = start; i < end; i++) {
      const id = order[i],
        j = id * 16,
        q = i * 16;
      for (let a = 0; a < 3; a++) {
        for (let col = 0; col < 4; col++) records[q + 4 * a + col] = matrices[j + 4 * col + a];
        records[q + 12 + a] = colors[id * 3 + a];
      }
      records[q + 15] = Math.hypot(matrices[j + 4], matrices[j + 5], matrices[j + 6]);
      length = Math.max(length, records[q + 15]);
      const x = matrices[j + 12],
        y = matrices[j + 13],
        z = matrices[j + 14];
      lx = Math.min(lx, x);
      ly = Math.min(ly, y);
      lz = Math.min(lz, z);
      hx = Math.max(hx, x);
      hy = Math.max(hy, y);
      hz = Math.max(hz, z);
    }
    spheres.set(
      [
        (lx + hx) * 0.5,
        (ly + hy) * 0.5,
        (lz + hz) * 0.5,
        Math.hypot(hx - lx, hy - ly, hz - lz) * 0.5,
      ],
      4 * k,
    );
  }
  return { count, records, spheres, length };
}

// Collapse edges in the three longitudinal lines of the actual blade. Each
// surviving triangle is an original triangle with its endpoint IDs remapped.
// This gives a common limit at a detail boundary, including UVs and normals.
export function bladeLevels(position, uv, index, mediumLimit = 9, coarseLimit = 5) {
  const count = position.length / 3;
  const ids = Array.from({ length: count }, (_, i) => i);
  const lines = [[], [], []];
  for (const i of ids) {
    const x = uv[i * 2] - 0.5;
    lines[x === 0 ? 1 : x < 0 ? 0 : 2].push(i);
  }
  for (const line of lines) line.sort((a, b) => position[3 * a + 1] - position[3 * b + 1]);
  // The last vertex of the midrib is also the common tip of both margins.
  const tip = lines[1].at(-1);
  lines[0].push(tip);
  lines[2].push(tip);
  const map = ids.slice();
  const dist = (a, b) =>
    Math.hypot(...[0, 1, 2].map((d) => position[3 * a + d] - position[3 * b + d]));
  const area = (a, b, c) =>
    (position[3 * b] - position[3 * a]) * (position[3 * c + 1] - position[3 * a + 1]) -
    (position[3 * b + 1] - position[3 * a + 1]) * (position[3 * c] - position[3 * a]);
  function allowed(v, to) {
    for (let i = 0; i < index.length; i += 3) {
      const a = map[index[i]],
        b = map[index[i + 1]],
        c = map[index[i + 2]];
      if (a !== v && b !== v && c !== v) continue;
      if (area(a === v ? to : a, b === v ? to : b, c === v ? to : c) < -1e-9) return false;
    }
    return true;
  }
  function simplify(target) {
    for (;;) {
      let best = Infinity,
        chosen;
      for (const line of lines) {
        if (line.length <= target) continue;
        for (let j = 1; j < line.length - 1; j++) {
          const prev = line[j - 1],
            v = line[j],
            next = line[j + 1];
          const a = dist(prev, v),
            b = dist(next, v);
          const score =
            a +
            b -
            dist(prev, next) +
            0.035 * Math.min(a, b) +
            0.43 * Math.abs(area(prev, v, next));
          if (score < best) {
            const to = a < b ? prev : next,
              alt = a < b ? next : prev;
            if (allowed(v, to)) {
              best = score;
              chosen = { line, j, v, to };
            } else if (score * 1.1 < best && allowed(v, alt)) {
              best = score * 1.1;
              chosen = { line, j, v, to: alt };
            }
          }
        }
      }
      if (!chosen) break;
      const { line, j, v, to } = chosen;
      line.splice(j, 1);
      for (let i = 0; i < count; i++) if (map[i] === v) map[i] = to;
    }
    const tris = [];
    for (let i = 0; i < index.length; i += 3) {
      const a = map[index[i]],
        b = map[index[i + 1]],
        c = map[index[i + 2]];
      if (a !== b && a !== c && b !== c) tris.push(a, b, c);
    }
    const keep = [...new Set(tris)];
    const local = new Map(keep.map((id, i) => [id, i]));
    // Preserve projected blade area, otherwise a distant canopy gets thinner
    // even when it retains every leaf. X is transverse to the midrib.
    const sum = (arr) => {
      let n = 0;
      for (let j = 0; j < arr.length; j += 3) n += area(arr[j], arr[j + 1], arr[j + 2]);
      return n;
    };
    return {
      keep,
      index: Uint16Array.from(tris, (i) => local.get(i)),
      map: map.slice(),
      stretch: sum(index) / sum(tris),
    };
  }
  const full = simplify(Infinity),
    medium = simplify(mediumLimit),
    coarse = simplify(coarseLimit);
  return [coarse, medium, full];
}

// Flatten per-specimen nodes into a world-space hierarchy. Reject groups
// outside the frustum before visiting their up to 16 individual blocks.
export function hierarchy(placements) {
  const nodes = [],
    parents = [],
    ranges = [];
  for (const { spheres, length, scale, x, y, z, turn } of placements) {
    const start = nodes.length / 8,
      c = Math.cos(turn),
      s = Math.sin(turn);
    for (let k = 0; k < spheres.length; k += groupSize * 4) {
      let lx = Infinity,
        ly = Infinity,
        lz = Infinity,
        hx = -Infinity,
        hy = -Infinity,
        hz = -Infinity;
      const first = nodes.length / 8;
      for (let i = k; i < Math.min(k + groupSize * 4, spheres.length); i += 4) {
        const u = x + scale * (c * spheres[i] + s * spheres[i + 2]),
          v = y + scale * spheres[i + 1],
          w = z + scale * (c * spheres[i + 2] - s * spheres[i]),
          r = (spheres[i + 3] + length * 1.8) * scale + 0.02;
        lx = Math.min(lx, u - r);
        ly = Math.min(ly, v - r);
        lz = Math.min(lz, w - r);
        hx = Math.max(hx, u + r);
        hy = Math.max(hy, v + r);
        hz = Math.max(hz, w + r);
        nodes.push(u, v, w, r, length * scale, parents.length, 0, 0);
      }
      parents.push({
        x: (lx + hx) / 2,
        y: (ly + hy) / 2,
        z: (lz + hz) / 2,
        r: Math.hypot(hx - lx, hy - ly, hz - lz) * 0.5,
        first,
        end: nodes.length / 8,
      });
    }
    ranges.push({ start, end: nodes.length / 8 });
  }
  return { nodes: new Float32Array(nodes), parents, ranges };
}

export function selectLevel(distance, radius, length, focal) {
  const pixels = (focal * length) / Math.max(0.001, distance - radius - guard);
  return pixels >= finePixels ? 2 : pixels >= midPixels ? 1 : 0;
}

// A vectorized CPU equivalent also covers devices without WebGPU, rapid
// camera motion and frames before the first asynchronous GPU result.
export function classify(nodes, eye, focal, out = new Uint32Array(nodes.length / 8)) {
  for (let i = 0, k = 0; i < nodes.length; i += 8, k++) {
    const dx = eye.x - nodes[i],
      dy = eye.y - nodes[i + 1],
      dz = eye.z - nodes[i + 2];
    out[k] = selectLevel(Math.sqrt(dx * dx + dy * dy + dz * dz), nodes[i + 3], nodes[i + 4], focal);
  }
  return out;
}
