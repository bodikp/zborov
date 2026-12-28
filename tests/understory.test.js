import test from 'node:test';
import assert from 'node:assert/strict';
import { createUnderstory } from '../assets/ground/understory.js';
import { landscape, scenes } from '../assets/scenes/landscapes.js';
import { species } from '../assets/vegetation/catalog.js';
import { terrainProfile } from '../assets/scenes/orchard-earth.js';

const layoutFor = (id) => landscape(scenes.find((scene) => scene.id === id));

test('orchard planting stays rooted outside the wheel ruts through wind and density changes', (t) => {
  const layout = layoutFor('orchard');
  const field = createUnderstory(layout);
  t.after(() => field.dispose());
  const { root, stats } = field;
  const trunks = layout.entries.map(({ x, z, kind, form, scale }) => ({
    x,
    z,
    minimum: (species[kind].forms[form].trunk * scale + 0.1) ** 2,
  }));
  const initial = { ...stats };
  assert.ok(initial.blades > 300000);
  const planting = root.children.map((mesh) => mesh.instanceMatrix.array.slice());
  field.update(3.5, 0.93, 0);
  assert.equal(stats.blades, 0);
  assert.ok(root.children.every((mesh) => !mesh.visible));
  field.update(7, 1, 2);
  assert.ok(stats.triangles < 3000000);
  assert.ok(root.children.length <= 10);
  let bytes = 0;
  for (const mesh of root.children) {
    assert.equal(mesh.count, mesh.instanceMatrix.count);
    const matrices = mesh.instanceMatrix.array;
    bytes += matrices.byteLength + mesh.instanceColor.array.byteLength;
    for (const attribute of Object.values(mesh.geometry.attributes)) {
      bytes += attribute.array.byteLength;
      assert.ok(attribute.array.every(Number.isFinite));
    }
    bytes += mesh.geometry.index.array.byteLength;
    for (let i = 12; i < matrices.length; i += 16) {
      const x = matrices[i],
        y = matrices[i + 1],
        z = matrices[i + 2];
      const { height, wear } = terrainProfile(layout, x, z);
      assert.ok(height - y > 0.007 && height - y < 0.014);
      assert.ok(wear < 0.561);
      for (const tree of trunks) {
        assert.ok((tree.x - x) ** 2 + (tree.z - z) ** 2 > tree.minimum);
      }
      assert.ok(!(x > 1.25 && x < 6.7 && z > -35.4 && z < -30.1));
      assert.ok(!(x > 1.4 && x < 2.6 && z > 26 && z < 27.5));
    }
  }
  assert.ok(bytes < 30 * 1024 ** 2);
  field.update(12, 0.4, 1);
  assert.deepEqual(stats, initial);
  for (const [i, mesh] of root.children.entries()) {
    assert.deepEqual(mesh.instanceMatrix.array, planting[i]);
  }
});

test('small scenes support a repeatable software planting with a lower triangle budget', () => {
  for (const id of ['garden', 'grove', 'orchard']) {
    const layout = layoutFor(id);
    const a = createUnderstory(layout, { cpu: true });
    const b = createUnderstory(layout, { cpu: true });
    assert.ok(a.stats.triangles > 0 && a.stats.triangles < 40000);
    assert.deepEqual(a.stats, b.stats);
    for (const [i, mesh] of a.root.children.entries()) {
      assert.deepEqual(mesh.instanceMatrix.array, b.root.children[i].instanceMatrix.array);
    }
    a.dispose();
    b.dispose();
  }
});

test('meadow verge shares the track wear field, with shorter growth along its shoulders', async () => {
  const { coverAt } = await import('../assets/scenes/plots.js');
  const layout = {...layoutFor('grove'),managedCover:true};
  const edge=layout.halfRoad;
  for(let z=-21;z<21;z++){
    const near=coverAt(layout,edge+.18,z), far=coverAt(layout,edge+2,z);
    assert(near.mow>far.mow);
    assert(near.rough<far.rough);
  }
  const field=createUnderstory(layout);
  try {
    assert(field.stats.blades>100000);
    assert(field.root.children.some(mesh=>mesh.name==='Daisies'&&mesh.count>0));
    for(const mesh of field.root.children){
      const a=mesh.instanceMatrix.array;
      for(let j=0;j<mesh.count;j+=17){
        const i=16*j+12;
        const p=terrainProfile(layout,a[i],a[i+2]);
        assert(p.wear<.561);
        assert(Math.abs(p.height-a[i+1])<.02);
      }
    }
  } finally {field.dispose()}
});
