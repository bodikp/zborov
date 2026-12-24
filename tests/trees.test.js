import assert from 'node:assert/strict';
import test from 'node:test';
import { Matrix4, PerspectiveCamera, Raycaster, MeshBasicMaterial, DoubleSide } from 'three';
import { trees, specimen, sizes, species } from '../assets/vegetation/catalog.js';
import { buildTree, disposeTree } from '../assets/vegetation/growth.js';
import { leafGeometry, needlesPerShoot } from '../assets/vegetation/geometry.js';
import { inspection } from '../apps/asset-lab/inspect.js';
import { closeFoliage } from '../apps/asset-lab/frustum.js';

test('catalogue IDs resolve and unknown sizes are rejected', () => {
  assert.equal(trees.length, 108);
  assert.equal(new Set(trees.map((t) => t.id)).size, 108);
  for (const s of trees) assert.equal(specimen(s.kind, s.size, s.variant), s);
  assert.throws(() => specimen('oak', 'tiny'), RangeError);
});

test('both blade margins wind consistently through every lobe and tooth', () => {
  for (const kind of ['oak', 'birch']) {
    const g = leafGeometry(kind);
    const p = g.attributes.position,
      idx = g.index.array;
    for (let i = 0; i < idx.length; i += 3) {
      const [a, b, c] = idx.subarray(i, i + 3);
      const dx = (j) => p.getX(j) - p.getX(a);
      const dy = (j) => p.getY(j) - p.getY(a);
      assert.ok(dx(b) * dy(c) - dx(c) * dy(b) > 0, kind + ' fold at ' + i / 3);
    }
    g.dispose();
  }
});

for (const kind of Object.keys(species)) {
  test(kind + ' has three distinct, finite and inspectable forms', () => {
    let count = 0,
      height = 0;
    for (const size of sizes) {
      const mat = new MeshBasicMaterial({ side: DoubleSide });
      const tree = buildTree(kind, size, { bark: mat, wood: mat, foliage: mat });
      const { root, info, leaves } = tree;
      const data = root.userData;
      assert.ok(data.height > height && data.count > count);
      height = data.height;
      count = data.count;
      assert.ok(height > info.height * 0.89 && height < info.height * 1.25);
      assert.equal(count, leaves.count * (info.conifer ? needlesPerShoot : 1));
      assert.ok(leaves.instanceMatrix.array.every(Number.isFinite));
      assert.ok(leaves.instanceColor.array.every(Number.isFinite));
      for (const { geometry: g } of root.children) {
        assert.equal(g.index.count % 3, 0);
        assert.ok(g.index.array.every((i) => i < g.attributes.position.count));
        for (const a of Object.values(g.attributes)) {
          assert.equal(a.count, g.attributes.position.count);
          assert.ok(a.array.every(Number.isFinite));
        }
      }
      const { center, direction, length, id } = inspection(tree);
      assert.ok(Math.abs(direction.length() - 1) < 0.00001);
      assert.ok(tree.bounds.containsPoint(center));
      assert.ok(length > 0.035 && length < 0.21);
      const camera = new PerspectiveCamera(31, 1, 0.001, 30);
      camera.position.copy(center).addScaledVector(direction, length * 3);
      camera.lookAt(center);
      camera.updateMatrixWorld();
      const ray = new Raycaster(camera.position, direction.clone().negate());
      const hit = ray.intersectObject(root)[0];
      assert.equal(hit?.instanceId, id, info.id + ' view blocked by another surface');
      const culled = closeFoliage(leaves);
      culled.update(camera);
      assert.ok(culled.mesh.count > 0 && culled.mesh.count < leaves.count);
      const original = new Matrix4();
      leaves.getMatrixAt(id, original);
      const one = new Matrix4();
      let retained = false;
      for (let i = 0; i < culled.mesh.count; i++) {
        culled.mesh.getMatrixAt(i, one);
        if (one.equals(original)) {
          retained = true;
          break;
        }
      }
      assert.ok(retained, 'selected instance still in view');
      mat.dispose();
      culled.mesh.dispose();
      disposeTree(tree);
    }
  });
}

test('a specimen rebuilds independently of the previous selection', () => {
  const a = buildTree('oak', 'small', {});
  const b = buildTree('spruce', 'small', {});
  const c = buildTree('oak', 'small', {});
  assert.deepEqual(a.root.userData, c.root.userData);
  assert.deepEqual(a.leaves.instanceMatrix.array, c.leaves.instanceMatrix.array);
  assert.deepEqual(a.leaves.instanceColor.array, c.leaves.instanceColor.array);
  assert.deepEqual(
    a.root.children[0].geometry.attributes.position.array,
    c.root.children[0].geometry.attributes.position.array,
  );
  for (const tree of [a, b, c]) disposeTree(tree);
});
