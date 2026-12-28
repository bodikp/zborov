export const plantingStudies = ['garden', 'orchard', 'grove', 'river', 'forest', 'snp'];

// Fixed inspection views use the scene's own terrain, in local metres.
// These are camera poses. Switching to Walk or Fly remains independent.
export function cameras(layout) {
  const { definition: d, elevation, route } = layout;
  const [x, , z, tx, , tz] = d.start;
  const [u, v, a, b] = d.walk ?? [x - route(z), z, tx - route(tz), tz];
  const walkX = route(v) + u,
    lookX = route(b) + a;
  const walk = [walkX, elevation(walkX, v) + 1.62, v, lookX, elevation(lookX, b) + 1, b];
  const edge = d.id === 'river' ? 7.5 : layout.halfRoad + 0.28;
  const near = route(z) + edge,
    far = route(z - 2) + edge;
  return {
    ...(d.street ? { reverse: [route(-12), 1.85, -12, route(1), 0.54, 1] } : {}),
    wide: d.start,
    walk,
    close: d.close ?? [
      near,
      elevation(near, z) + 0.72,
      z,
      far,
      elevation(far, z - 2) + 0.18,
      z - 2,
    ],
  };
}
