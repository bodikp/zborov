import test from 'node:test';
import assert from 'node:assert/strict';
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { species, sizes, variants, specimen } from '../assets/vegetation/catalog.js';
import { leafGeometry } from '../assets/vegetation/geometry.js';
import { buildTree, disposeTree } from '../assets/vegetation/growth.js';
import { inspection } from '../apps/asset-lab/inspect.js';

test('the old URLs address the natural form and every size has three seeds', () => {
  assert.deepEqual(variants, ['natural', 'upright', 'irregular']);
  assert.equal(Object.keys(species).length, 12);
  for (const [kind, info] of Object.entries(species)) {
    assert.ok(info.sk && info.en && info.latin && Number.isInteger(info.color));
    for (const size of sizes) {
      const forms = variants.map((shape, i) => specimen(kind, size, i));
      assert.equal(specimen(kind, size), forms[0]);
      assert.deepEqual(
        forms.map((s) => s.shape),
        variants,
      );
      assert.deepEqual(
        forms.map((s) => s.id),
        ['', '-b', '-c'].map((suffix) => kind + '-' + size + suffix),
      );
      assert.equal(new Set(forms.map((s) => s.seed)).size, 3);
    }
  }
  assert.throws(() => specimen('apple', 'small', 3), RangeError);
});

test('blade profiles stay inside the texture and wind consistently', () => {
  for (const [kind, info] of Object.entries(species)) {
    if (info.conifer) continue;
    const g = leafGeometry(kind);
    const { position, uv } = g.attributes;
    assert.ok(
      uv.array.every((x) => x >= 0 && x <= 1),
      kind,
    );
    assert.equal(g.boundingBox.min.y, 0);
    assert.equal(g.boundingBox.max.y, 1);
    const a = new Vector3(),
      b = new Vector3(),
      c = new Vector3();
    for (let i = 0; i < g.index.count; i += 3) {
      a.fromBufferAttribute(position, g.index.getX(i));
      b.fromBufferAttribute(position, g.index.getX(i + 1));
      c.fromBufferAttribute(position, g.index.getX(i + 2));
      assert.ok(b.sub(a).cross(c.sub(a)).z > 0, kind + ' folded edge');
    }
    g.dispose();
  }
});

test('upright and irregular forms have distinct crowns and visible macro targets', () => {
  const mat = new MeshBasicMaterial({ side: DoubleSide });
  const materials = { bark: mat, wood: mat, foliage: mat, fruit: mat };
  for (const kind of Object.keys(species)) {
    const widths = [];
    for (const variant of [1, 2]) {
      const tree = buildTree(kind, 'small', materials, variant);
      const { x, z } = tree.bounds.getSize(new Vector3());
      widths.push(Math.hypot(x, z));
      const { center, direction, length, id } = inspection(tree);
      const eye = center.clone().addScaledVector(direction, 3 * length);
      const hit = new Raycaster(eye, direction.clone().negate()).intersectObject(tree.root)[0];
      assert.equal(hit?.instanceId, id, tree.info.id);
      assert.equal(inspection(tree, 0).id, 0);
      disposeTree(tree);
    }
    assert.ok(widths[0] < widths[1], kind);
  }
  mat.dispose();
});

test('orchard crops are batched separately and dispose with the specimen', () => {
  for (const kind of ['apple', 'cherry', 'pear']) {
    const tree = buildTree(kind, 'small', {});
    const crop = tree.root.children[3];
    assert.equal(tree.root.children[2], tree.leaves);
    assert.ok(tree.root.userData.fruitCount > 0);
    if (kind === 'cherry') assert.equal(tree.root.userData.fruitCount % 2, 0);
    assert.equal(crop.name, 'Fruit');
    assert.ok(crop.geometry.index.count > 0);
    let released = 0;
    crop.geometry.addEventListener('dispose', () => released++);
    disposeTree(tree);
    assert.equal(released, 1);
  }
});
