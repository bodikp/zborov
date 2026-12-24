import { Matrix4, Vector3 } from 'three';

// Find an outward-facing blade near the sunlit front edge. The same transform
// is used for rendering and inspection, including after selecting an instance.
export function inspection(tree, selected) {
  const { leaves, info } = tree;
  const spruce = info.kind === 'spruce';
  const toward = new Vector3(-0.46, spruce ? 0.22 : 0.34, 0.85).normalize();
  const transform = new Matrix4();
  const normal = new Vector3(),
    center = new Vector3(),
    axis = new Vector3();
  let best = -Infinity,
    framing;
  const first = selected ?? 0,
    last = selected == null ? leaves.count : selected + 1;
  for (let i = first; i < last; i++) {
    leaves.getMatrixAt(i, transform);
    // Aim at the centre of the curved stem ring on a spruce shoot.
    if (spruce) center.set(0.042 * Math.sin(1.7), 0.5, 0.023);
    else center.set(0, 0.54, 0.033);
    center.applyMatrix4(transform);
    normal.setFromMatrixColumn(transform, 2).normalize();
    axis.setFromMatrixColumn(transform, 1);
    const length = axis.length();
    axis.normalize();
    const facing = normal.dot(toward);
    const quality = spruce ? 1 - Math.abs(axis.dot(toward)) : facing;
    const score = center.dot(toward) + info.radius * 0.18 * quality + length * 0.39;
    if (score <= best) continue;
    best = score;
    const direction = spruce
      ? toward
          .clone()
          .addScaledVector(axis, -axis.dot(toward) * 0.82)
          .normalize()
      : normal.clone().lerp(toward, 0.32).normalize();
    framing = { id: i, center: center.clone(), direction, length };
  }
  return framing;
}
