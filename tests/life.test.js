import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Matrix4 } from 'three';
import { scenes, landscape } from '../assets/scenes/landscapes.js';
import { createLife } from '../assets/scenes/orchard-life.js';

const orchard = landscape(scenes.find(({ id }) => id === 'orchard'));

test('orchard harvest details stay within the plot and leave the whole walk clear', () => {
  const {
    halfRoad,
    definition: { width, length },
  } = orchard;
  const transform = new Matrix4(),
    bounds = new Box3();
  for (const cpu of [false, true]) {
    const group = createLife(orchard, { cpu });
    assert.ok(group.isGroup && group.children.length && group.children.length <= 8);
    for (const mesh of group.children) {
      assert.ok(mesh.isInstancedMesh && mesh.count > 0 && mesh.receiveShadow);
      assert.ok(mesh.material.isMeshStandardMaterial);
      mesh.geometry.computeBoundingBox();
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, transform);
        assert.ok(transform.determinant() > 0);
        const { min, max } = bounds.copy(mesh.geometry.boundingBox).applyMatrix4(transform);
        assert.ok(min.x > halfRoad || max.x < -halfRoad, mesh.name);
        assert.ok(min.x > -width / 2 && max.x < width / 2, mesh.name);
        assert.ok(min.z > -length / 2 && max.z < length / 2, mesh.name);
      }
    }
  }
});

test('harvest placement is deterministic and scoped to the orchard', () => {
  assert.equal(createLife(landscape(scenes[0])).children.length, 0);
  const first = createLife(orchard),
    next = createLife(orchard);
  first.children.forEach((mesh, i) => {
    assert.deepEqual(mesh.instanceMatrix.array, next.children[i].instanceMatrix.array);
    assert.deepEqual(mesh.instanceColor.array, next.children[i].instanceColor.array);
  });
});
