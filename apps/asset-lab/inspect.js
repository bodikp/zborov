import { Matrix4, Raycaster, Vector3 } from 'three';

// Rank a short list on the sunlit edge. A good orientation alone doesn't
// guarantee an unobstructed view in a dense crown or drooping whorl.
export function inspection(tree, selected) {
  const { leaves, info } = tree;
  const toward = new Vector3(-0.46, info.conifer ? 0.22 : 0.34, 0.85).normalize();
  const transform = new Matrix4();
  const normal = new Vector3(),
    center = new Vector3(),
    axis = new Vector3();
  const candidates = [];
  const first = selected ?? 0,
    last = selected == null ? leaves.count : selected + 1;
  for (let i = first; i < last; i++) {
    leaves.getMatrixAt(i, transform);
    // Aim through the central stem ring or near the leaf's arched midrib.
    if (info.conifer) center.set(0.042 * Math.sin(1.7), 0.5, 0.023);
    else center.set(0.021, 0.54, 0.057);
    center.applyMatrix4(transform);
    normal.setFromMatrixColumn(transform, 2).normalize();
    axis.setFromMatrixColumn(transform, 1);
    const length = axis.length();
    axis.normalize();
    const quality = info.conifer ? 1 - Math.abs(axis.dot(toward)) : normal.dot(toward);
    const score = center.dot(toward) + info.radius * 0.18 * quality + length * 0.39;
    if (candidates.length === 8 && score <= candidates.at(-1).score) continue;
    const direction = info.conifer
      ? toward
          .clone()
          .addScaledVector(axis, -axis.dot(toward) * 0.82)
          .normalize()
      : normal.clone().lerp(toward, 0.32).normalize();
    const framing = { id: i, center: center.clone(), direction, length };
    if (selected != null) return framing;
    const index = candidates.findIndex((candidate) => score > candidate.score);
    candidates.splice(index === -1 ? candidates.length : index, 0, { score, framing });
    if (candidates.length > 8) candidates.pop();
  }
  // Test only the best-ranked shoots, stopping at the first visible one.
  // Explicit user picks bypass this check and keep their exact instance ID.
  const ray = new Raycaster();
  for (const { framing } of candidates) {
    const { center, direction, length, id } = framing;
    ray.ray.origin.copy(center).addScaledVector(direction, length * 3);
    ray.ray.direction.copy(direction).negate();
    ray.far = length * 3.25;
    const hit = ray.intersectObject(leaves, false)[0];
    if (hit?.instanceId === id) return framing;
  }
  return candidates[0].framing;
}
