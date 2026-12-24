import assert from 'node:assert/strict';
import test from 'node:test';
import { createCanvas } from '@napi-rs/canvas';
import { specimen } from '../assets/vegetation/catalog.js';
import { buildTree, disposeTree } from '../assets/vegetation/growth.js';
import { packTree, unpackTree } from '../assets/vegetation/transfer.js';
import { specimenLoader, treeStream } from '../apps/asset-lab/tree-stream.js';

const pear = specimen('pear', 'large', 2),
  beech = specimen('beech', 'large', 2);
test('rapid changes cancel superseded jobs and share maps only within one species', async () => {
  const workers = [];
  const loader = specimenLoader(() => {
    const w = {
      postMessage(info) {
        this.info = info;
      },
      terminate() {
        this.terminated = true;
      },
      send(maps) {
        this.onmessage({ data: { packet: { id: this.info.id, maps } } });
      },
    };
    workers.push(w);
    return w;
  });
  const first = loader.prepare(beech);
  const second = loader.prepare(pear);
  assert.equal(await first, null);
  assert.equal(workers[0].terminated, true);
  workers[0].send({ stale: true });
  const maps = { bark: {} };
  workers[1].send(maps);
  assert.equal((await second).maps, maps);
  const third = loader.prepare(specimen('pear', 'small', 1));
  assert.equal(workers[2].info.geometryOnly, true);
  workers[2].send(null);
  assert.equal((await third).maps, maps);
  const fourth = loader.prepare(beech);
  assert.equal(workers[3].info.geometryOnly, false);
  loader.cancel();
  assert.equal(await fourth, null);
  assert.ok(workers.every((w) => w.terminated));
  const fallback = specimenLoader(() => {
    throw Error('no worker');
  });
  assert.equal(await fallback.prepare(pear), null);
});

test('switching size and form rebuilds geometry while retaining the species textures', () => {
  const { packet } = packTree(pear, true);
  assert.equal(packet.maps, null);
  assert.deepEqual(
    packet.parts.map((p) => p.material),
    ['bark', 'wood', 'foliage', 'fruit'],
  );
  assert.equal(packet.id, 'pear-large-c');
  assert.ok(packet.matrices.length > 1000);
});
function harness() {
  const built = [],
    posted = [],
    disposed = [],
    uploads = [];
  const worker = {
    postMessage(info) {
      posted.push(info.id);
    },
    terminate() {
      this.closed = true;
    },
  };
  function make(info) {
    built.push(info.id);
    return {
      tree: { info },
      maps: ['leaf', 'wood', 'bark'],
      dispose() {
        disposed.push(info.id);
      },
    };
  }
  const queue = treeStream({ make, workerFactory: () => worker, upload: (m) => uploads.push(m) });
  function answer(info) {
    worker.onmessage({ data: { packet: { id: info.id }, buildMs: 510 } });
  }
  return { queue, worker, built, posted, disposed, uploads, answer };
}

test('one job at a time, no synchronous construction on a miss, no stale installs', () => {
  const { queue: q, worker, built, posted, uploads, answer } = harness();
  q.prepare(pear, 1, false, false);
  q.prepare(pear, 1.2, false, false);
  q.prepare(beech, 1.3, true, false);
  q.prepare(beech, 1.4, true, false);
  assert.deepEqual(posted, [pear.id]);
  assert.deepEqual(built, []);
  assert.equal(q.take(pear), null);
  answer(pear);
  q.prepare(beech, 1.5, true, false);
  assert.deepEqual(posted, [pear.id, beech.id]);
  assert.deepEqual(built, []);
  answer(beech);
  q.prepare(beech, 1.6, true, false);
  assert.deepEqual(built, [beech.id]);
  assert.equal(q.take(beech), null);
  for (let i = 1; i <= 3; i++) {
    q.prepare(beech, 1.6 + i * 0.02, true, false);
    assert.equal(uploads.length, i);
  }
  assert.equal(q.take(pear), null);
  assert.equal(q.take(beech).tree.info, beech);
  q.dispose();
  assert.equal(worker.closed, true);
});

test('abandoned landscapes release staged meshes and ignore late responses', () => {
  const h = harness();
  h.queue.prepare(pear, 1, true, false);
  h.answer(pear);
  h.queue.prepare(pear, 1.1, true, false);
  h.queue.dispose();
  assert.deepEqual(h.disposed, [pear.id]);
  const late = harness();
  late.queue.prepare(pear, 1, true, false);
  late.queue.dispose();
  late.answer(pear);
  assert.equal(late.queue.take(pear), null);
  assert.deepEqual(late.built, []);
});
test('without a worker, promotion waits for a stationary camera', () => {
  const { queue: q, built, worker } = harness();
  q.prepare(pear, 0, true, false);
  worker.onerror({});
  q.prepare(pear, 1, true, false);
  q.prepare(pear, 1.05, true, true);
  assert.equal(built.length, 0);
  q.prepare(pear, 1.5, true, true);
  assert.deepEqual(built, [pear.id]);
  q.dispose();
});

test('zero-copy tree reconstruction preserves foliage, fruit, bounds, vertex data and maps', () => {
  globalThis.OffscreenCanvas = class {
    constructor(w, h) {
      return createCanvas(w, h);
    }
  };
  try {
    for (const info of [specimen('pear', 'small', 2), specimen('fir', 'small', 1)]) {
      const { packet, transfer } = packTree(info);
      const copy = structuredClone(packet, { transfer });
      assert.equal(packet.matrices.byteLength, 0);
      const { tree, materials } = unpackTree(info, copy);
      const original = buildTree(info.kind, info.size, {}, info.variant);
      assert.deepEqual(tree.root.userData, original.root.userData);
      assert.deepEqual(tree.bounds, original.bounds);
      assert.deepEqual(tree.leaves.instanceMatrix.array, original.leaves.instanceMatrix.array);
      assert.deepEqual(tree.leaves.instanceColor.array, original.leaves.instanceColor.array);
      for (const [index, mesh] of original.root.children.entries()) {
        const g = tree.root.children[index].geometry;
        assert.deepEqual(g.index.array, mesh.geometry.index.array);
        for (const [name, a] of Object.entries(mesh.geometry.attributes))
          assert.deepEqual(a.array, g.attributes[name].array);
      }
      assert.equal(materials.bark.map.image.data, copy.maps.bark.data);
      assert.equal(!!materials.foliage.map, !info.conifer);
      assert.equal(tree.leaves.instanceMatrix.array, copy.matrices);
      disposeTree(tree);
      disposeTree(original);
      for (const m of Object.values(materials)) {
        m.map?.dispose();
        m.dispose();
      }
    }
  } finally {
    delete globalThis.OffscreenCanvas;
  }
});
