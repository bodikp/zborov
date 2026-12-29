import { clamp, patchNoise } from './catalog.js';

// Taper the first few decimetres outside a protected strip. A distance in
// metres keeps the transition independent of the tessellation or grid.
export function marginWear(x,z,distance) {
  if (distance >= .8) return 0;
  const width = .32 + .48 * patchNoise(x,z,.68,37);
  return clamp(1 - distance/width);
}

// Use the same polygon as the turf surface. Give the cut edge enough room
// for a tuft to bend without growing through the surrounding kerb.
export function lawnSampler(rings, { grade = () => 0, height, trees = [], clearance, exclude }) {
  const patches = rings.map((ring) => {
    const x = ring.map((p) => p[0]),
      z = ring.map((p) => p[1]);
    return {
      ring,
      left: Math.min(...x),
      right: Math.max(...x),
      top: Math.min(...z),
      bottom: Math.max(...z),
    };
  });
  return (x, z) => {
    const y = grade(x, z) + height;
    for (const { ring, left, right, top, bottom } of patches) {
      if (x < left || x > right || z < top || z > bottom) continue;
      let inside = false,
        edge = Infinity;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [a, b] = ring[j],
          [u, v] = ring[i],
          dx = u - a,
          dz = v - b;
        if (b > z !== v > z && x < a + ((z - b) * dx) / dz) inside = !inside;
        const t = Math.max(
          0,
          Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)),
        );
        edge = Math.min(edge, (x - a - dx * t) ** 2 + (z - b - dz * t) ** 2);
      }
      if (!inside || edge <= .04 || exclude?.(x,z)) continue;
      let distance = Math.min(Math.sqrt(edge)-.2, clearance?.(x,z) ?? Infinity);
      if (distance <= 0) continue;
      let trunk2 = 9;
      for (const [a,b] of trees) trunk2 = Math.min(trunk2, (x-a)**2+(z-b)**2);
      const trunk = Math.sqrt(trunk2);
      if (trunk < .28) continue;
      distance = Math.min(distance,trunk-.28);
      return { height: y, cover: 'lawn', cut: .71, wear: marginWear(x,z,distance),
        shade: .1 + .56 * (1-trunk/3) };
    }
    return { height: y };
  };
}
