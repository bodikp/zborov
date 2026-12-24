import test from 'node:test';
import assert from 'node:assert/strict';
import { createCanvas } from '@napi-rs/canvas';
import { RepeatWrapping, SRGBColorSpace } from 'three';
import { landscape, scenes } from '../assets/scenes/landscapes.js';
import { createEarth, terrainProfile } from '../assets/scenes/orchard-earth.js';

test('two recessed wheel tracks leave a green crown and fade beyond the trees', () => {
  for (const def of scenes.slice(0, 3)) {
    const layout = landscape(def);
    const crown = terrainProfile(layout, 0, 0);
    assert.equal(crown.wear, 0);
    assert.ok(crown.height > layout.elevation(0, 0));
    for (const side of [-1, 1]) {
      const x = side * layout.halfRoad * 0.64;
      const rut = terrainProfile(layout, x, 0);
      assert.ok(rut.wear > 0.8 && rut.height < layout.elevation(x, 0) - 0.01);
      assert.equal(terrainProfile(layout, x * 3, 0).wear, 0);
      assert.equal(terrainProfile(layout, x, side * (def.length / 2 + 25)).wear, 0);
    }
    for (const tree of layout.entries) {
      const soil = terrainProfile(layout, tree.x, tree.z);
      assert.ok(Math.abs(soil.height - tree.y) < 0.015);
    }
  }
});

test('both orchard meshes close the lane seams in position, normal, colour and UVs', (t) => {
  const previous = globalThis.document;
  globalThis.document = { createElement: () => createCanvas(1, 1) };
  t.after(() => {
    if (previous) globalThis.document = previous;
    else delete globalThis.document;
  });
  const layout = landscape(scenes[2]);
  for (const cpu of [false, true]) {
    const { children } = createEarth(layout, { cpu });
    assert.equal(children.length, 3);
    for (const { geometry: g, material: m } of children) {
      assert.ok(g.index.array.every((i) => i < g.attributes.position.count));
      for (const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite));
      assert.ok(g.attributes.normal.array.every((v, i) => i % 3 !== 1 || v > 0));
      assert.ok(m.map.image.height <= 2048 && m.map.image.width <= 2048);
      assert.equal(m.map.wrapS, RepeatWrapping);
      assert.equal(m.map.wrapT, RepeatWrapping);
      assert.equal(m.map.colorSpace, SRGBColorSpace);
      assert.equal(Boolean(m.bumpMap), !cpu);
    }
    for (let i = 1; i < children.length; i++) {
      function seam(mesh, x) {
        const { position, normal, color, uv } = mesh.geometry.attributes;
        const values = [];
        for (let j = 0; j < position.count; j++) {
          if (position.getX(j) !== x) continue;
          for (const a of [position, normal, color, uv])
            values.push(...a.array.subarray(j * a.itemSize, (j + 1) * a.itemSize));
        }
        return values;
      }
      const a = children[i - 1],
        b = children[i];
      const x = b.geometry.attributes.position.getX(0);
      const edge = seam(a, x);
      assert.ok(edge.length > 0);
      assert.deepEqual(edge, seam(b, x));
    }
  }
});
