// Run after npm run build. Exercises the shipped scene module and data, with
// no device clock or GPU dependency. This measures geometry, never FPS.
import assert from 'node:assert/strict';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import * as T from 'three';
import { makeOrchard } from '../dist/orchard.js';
import { scenes } from '../dist/assets/scenes/landscapes.js';
import { orchardWalk } from '../dist/assets/scenes/plots.js';
globalThis.document = { createElement: () => createCanvas(1, 1) };
const canvas = { width: 1280, height: 720 };
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(64, 16 / 9, 0.055, 6500);
const state = { hour: 15.5, weather: 'sun', wind: 0, debug: false, grass: 1, density: 1 };
const sun = new T.DirectionalLight();
sun.position.set(-48, 84, 45);
const loadTexture = async (path) => new T.Texture(await loadImage('dist/' + path));
for (const id of ['garden', 'orchard']) {
  const def = scenes.find((s) => s.id === id);
  const world = await makeOrchard(def, scene, sun, { canvas, loadTexture });
  scene.add(world.root);
  const { source } = world;
  const layers = [];
  world.root.traverse((o) => {
    if (o.geometry?.attributes.blockBase) layers.push(o.geometry);
  });
  assert.equal(layers.length, def.count * 3);
  // Verify exactly the same local block IDs are drawn at each placement.
  // A duplicate or a missing block must fail even when total counts agree.
  const scratch = Array.from(
    { length: def.count },
    (_, i) => new Uint8Array(layers[i * 3].attributes.blockBase.count),
  );
  function checkIDs(reference) {
    for (let j = 0; j < scratch.length; j++) {
      const set = scratch[j];
      if (!reference) set.fill(0);
      for (let k = 0; k < 3; k++) {
        const g = layers[3 * j + k],
          ids = g.attributes.blockBase;
        assert.ok(g.instanceCount <= ids.count * 64);
        if (reference && k !== 2) assert.equal(g.instanceCount, 0);
        for (let i = 0; i < g.instanceCount / 64; i++) {
          const local = ids.array[i] / 64;
          assert.equal(set[local], Number(reference));
          set[local] = reference ? 0 : 1;
        }
      }
      if (reference) assert.equal(set.includes(1), false);
    }
  }
  function pose([x, y, z, tx, ty, tz]) {
    camera.position.set(x, y, z);
    camera.lookAt(tx, ty, tz);
    camera.updateMatrixWorld();
    return world.update(camera, 0, { ...state, mode: 'cluster' });
  }
  const overview = pose([0, 96, 0.01, 0, 0, 0]);
  assert.equal(overview.canopy.leaves, source.leaves);
  assert.equal(overview.visible, def.count);
  const frames = 181;
  let submitted = 0,
    full = 0,
    changed = 0;
  const grass = world.field.stats.blades;
  for (let i = 0; i < frames; i++) {
    const u = i / (frames - 1);
    const view =
      id === 'orchard'
        ? orchardWalk(world.layout, u)
        : [world.layout.route(8 - 11 * u), 1.65, 8 - 11 * u, -0.95, 1.4, 3 - 11 * u];
    const a = pose(view);
    checkIDs(false);
    const b = world.update(camera, 0, { ...state, mode: 'reference' });
    checkIDs(true);
    assert.equal(a.canopy.leaves, b.canopy.leaves);
    assert.equal(a.canopy.referenceTris, b.canopy.leafTris);
    assert.equal(a.layers + a.far + b.layers + b.far, 0);
    assert.equal(world.field.stats.blades, grass);
    assert.ok(a.canopy.leafTris <= b.canopy.leafTris);
    submitted += a.canopy.leafTris;
    full += b.canopy.leafTris;
    // Reset change history to the adaptive result after sampling reference.
    world.update(camera, 0, { ...state, mode: 'cluster' });
    if (i) changed += a.canopy.changed;
  }
  // The compact garden walk is mostly under the canopies. Its close-ups
  // intentionally retain more geometry than the longer orchard route.
  assert.ok(submitted / full < (id === 'garden' ? 1 / 3 : 1 / 5));
  console.log({
    id,
    source,
    grass,
    blocks: overview.canopy.blocks,
    frames,
    changed,
    submitted,
    full,
    ratio: submitted / full,
  });
  world.dispose();
  assert.equal(scene.children.length, 0);
}
