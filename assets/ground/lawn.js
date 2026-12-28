// Use the same polygon as the turf surface. Give the cut edge enough room
// for a tuft to bend without growing through the surrounding kerb.
export function lawnSampler(rings, { grade = () => 0, height, exclude = () => false }) {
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
      if (inside && edge > 0.04 && !exclude(x, z)) return { height: y, cover: 'lawn', cut: 0.82 };
    }
    return { height: y };
  };
}
