import {
  DynamicDrawUsage,
  Frustum,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Sphere,
} from 'three';

// Compact visible matrices only while inside or very near a crown. Never alter
// the source mesh, which also drives ray picking, exports and the shadow map.
export function closeFoliage(source) {
  const mesh = new InstancedMesh(source.geometry, source.material, source.count);
  mesh.instanceColor = new InstancedBufferAttribute(new Float32Array(source.count * 3), 3);
  mesh.instanceColor.setUsage(DynamicDrawUsage);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  mesh.visible = false;
  const matrices = source.instanceMatrix.array,
    colors = source.instanceColor.array;
  const frustum = new Frustum(),
    pv = new Matrix4(),
    transform = new Matrix4(),
    sphere = new Sphere();
  function update(camera, radius = Infinity, position = camera.position) {
    pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(pv);
    let kept = 0;
    for (let i = 0; i < source.count; i++) {
      const j = i * 16;
      if (
        radius < Infinity &&
        (matrices[j + 12] - position.x) ** 2 +
          (matrices[j + 13] - position.y) ** 2 +
          (matrices[j + 14] - position.z) ** 2 >
          radius * radius
      )
        continue;
      transform.fromArray(matrices, i * 16);
      sphere.copy(source.geometry.boundingSphere).applyMatrix4(transform);
      if (!frustum.intersectsSphere(sphere)) continue;
      for (let j = 0; j < 16; j++) mesh.instanceMatrix.array[kept * 16 + j] = matrices[i * 16 + j];
      for (let j = 0; j < 3; j++) mesh.instanceColor.array[kept * 3 + j] = colors[i * 3 + j];
      kept++;
    }
    mesh.count = kept;
    for (const attr of [mesh.instanceMatrix, mesh.instanceColor]) {
      attr.clearUpdateRanges();
      if (kept) attr.addUpdateRange(0, kept * attr.itemSize);
      attr.needsUpdate = true;
    }
  }
  return { mesh, update };
}
