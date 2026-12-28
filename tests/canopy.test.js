import {screenBladeLevels} from '../assets/vegetation/screen-blades.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3, Matrix4 } from 'three';
import { leafGeometry } from '../assets/vegetation/geometry.js';
import { specimen } from '../assets/vegetation/catalog.js';
import {
  bladeLevels,
  partitionLeaves,
  hierarchy,
  blockSize,
  guard,
  classify,
  midPixels,
  finePixels,
} from '../assets/vegetation/leaf-clusters.js';
import { packCrown } from '../assets/vegetation/crown.js';
import { plotLayout, orchardWalk, insideBed, coverAt } from '../assets/scenes/plots.js';
import { terrainProfile } from '../assets/scenes/orchard-earth.js';
import { scenes } from '../assets/scenes/landscapes.js';
import { canopyWalks, summarize, report } from '../apps/asset-lab/measurements.js';

test('level boundaries preserve all surviving triangle endpoints, UV identities and blade area', () => {
  for (const levelsFor of [bladeLevels,screenBladeLevels]) for (const kind of ['apple', 'cherry', 'pear', 'lime', 'birch']) {
    const g = leafGeometry(kind);
    const p = g.attributes.position.array;
    const levels = levelsFor(p, g.attributes.uv.array, g.index.array);
    assert.equal(levels[2].index.length, g.index.count);
    let fullArea;
    for (let k = 2; k >= 0; k--) {
      const t = levels[k];
      const source = Array.from(t.index, (i) => t.keep[i]);
      let area = 0;
      for (let j = 0; j < source.length; j += 3) {
        const [a, b, c] = source.slice(j, j + 3).map((i) => 3 * i);
        const face = (p[b] - p[a]) * (p[c + 1] - p[a + 1]) - (p[b + 1] - p[a + 1]) * (p[c] - p[a]);
        assert.ok(face >= -1e-8, kind + ' fold');
        area += face * t.stretch;
      }
      fullArea ??= area;
      assert.ok(Math.abs(fullArea - area) < 1e-6);
      if (k === 2) continue;
      const next = levels[k + 1],
        limit = [];
      for (let j = 0; j < next.index.length; j += 3) {
        const tri = Array.from(next.index.subarray(j, j + 3), (i) => t.map[next.keep[i]]);
        if (new Set(tri).size === 3) limit.push(...tri);
      }
      assert.deepEqual(limit, source);
    }
    g.dispose();
  }
});

test('Morton blocks preserve every affine row, tint and partial tail, with no added live leaves', () => {
  const count = blockSize * 4 + 7,
    m = new Float32Array(count * 16),
    col = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    new Matrix4()
      .makeRotationY(0.7 * i)
      .scale(new Vector3(0.1, 0.12, 0.1))
      .setPosition(Math.cos(i), Math.sin(i), i / count)
      .toArray(m, 16 * i);
    col.set([i, 0.74, 0.84], 3 * i);
  }
  const q = partitionLeaves(m, col, [-1, -1, -1, 1, 1, 1]);
  const seen = new Set();
  for (let i = 0; i < count; i++) {
    const row = q.records.subarray(16 * i, 16 * i + 16),
      id = row[12];
    seen.add(id);
    for (let d = 0; d < 3; d++)
      for (let a = 0; a < 4; a++) assert.equal(row[4 * d + a], m[16 * id + 4 * a + d]);
  }
  assert.equal(seen.size, count);
  assert.ok(q.records.subarray(16 * count).every((x) => x === 0));
  assert.equal(q.spheres.length, 20);
});

test('conservative tiers cover a moving camera and all actual cherry attachment points', () => {
  const { packet, transfer } = packCrown(specimen('cherry', 'medium', 2));
  const { blocks: b } = structuredClone(packet, { transfer });
  const t = { x: 8.5, y: -0.96, z: 3.7, turn: 1.24, scale: 1.11, ...b };
  const { nodes, parents } = hierarchy([t]);
  const m = new Matrix4()
    .makeRotationY(t.turn)
    .scale(new Vector3().setScalar(t.scale))
    .setPosition(t.x, t.y, t.z);
  const p = new Vector3(),
    center = new Vector3(),
    eye = new Vector3(7.9, 2.1, 5.1),
    other = eye.clone().add(new Vector3(guard, 0, 0));
  const focal = 612,
    tiers = classify(nodes, eye, focal);
  for (let i = 0; i < b.count; i++) {
    const k = Math.floor(i / blockSize),
      j = 8 * k,
      r = 16 * i;
    p.set(b.records[r + 3], b.records[r + 7], b.records[r + 11]).applyMatrix4(m);
    center.fromArray(nodes, j);
    assert.ok(p.distanceTo(center) + t.scale * b.records[r + 15] < nodes[j + 3]);
    const pixel = (focal * t.scale * b.records[r + 15]) / p.distanceTo(other);
    assert.ok(tiers[k] >= (pixel >= finePixels ? 2 : pixel >= midPixels ? 1 : 0));
    const parent = parents[nodes[j + 5]];
    assert.ok(parent.first <= k && parent.end > k);
    assert.ok(center.distanceTo(parent) + nodes[j + 3] <= parent.r + 1e-5);
  }
});

test('the two sites keep paths, beds, work areas and graded ground aligned', () => {
  for (const id of ['garden', 'orchard']) {
    const def = scenes.find((s) => s.id === id);
    const l = plotLayout(def);
    assert.deepEqual(l.entries, plotLayout(def).entries);
    assert.equal(l.entries.length, def.count);
    assert.equal(new Set(l.cells.flatMap((c) => c.trees)).size, def.count);
    const heights = [];
    for (const t of l.entries) {
      assert.ok(Math.abs(t.x - l.route(t.z)) > l.halfRoad + 1);
      assert.ok(Math.abs(t.y - terrainProfile(l, t.x, t.z).height) < 0.02);
      if (id === 'garden') assert.ok(!insideBed(t.x, t.z));
      heights.push(t.y);
    }
    assert.ok(Math.max(...heights) - Math.min(...heights) > (id === 'garden' ? 0.08 : 2));
    if (id === 'garden') {
      assert.ok(terrainProfile(l, l.route(4), 4).wear > 0.8);
      assert.ok(coverAt(l, 0, 3).mow > coverAt(l, -8, 3).mow);
    } else {
      assert.ok(coverAt(l, -15, -6).wet > coverAt(l, 21, -6).wet);
      for (let k = 0; k <= 180; k++) {
        const [x, y, z] = orchardWalk(l, k / 180);
        assert.ok(Math.abs(y - 1.65 - l.elevation(x, z)) < 1e-6);
        for (const t of l.entries) assert.ok(Math.hypot(t.x - x, t.z - z) > 1.2);
      }
    }
  }
});

test('the three walk passes preserve the route and distinguish tree swaps from block changes', () => {
  assert.deepEqual(
    canopyWalks.map((s) => s.mode),
    ['classic', 'cluster', 'reference'],
  );
  assert.ok(canopyWalks.every((s) => s.view === 'walk' && s.id === 'orchard'));
  const row = summarize(
    [1, 2, 3].map((i) => ({
      interval: 20,
      update: 1,
      submit: 1,
      cpu: 2,
      visible: 35,
      canopy: {
        leaves: 32000,
        blocks: 500,
        backend: 'WebGPU',
        changed: i,
        leafTris: i * 100,
        referenceTris: 1000,
      },
    })),
  );
  assert.equal(row.levels, 0);
  assert.equal(row.canopy.changed, 6);
  assert.equal(row.canopy.ratio, 0.2);
  assert.match(
    report(
      'test',
      [{ ...row, label: 'Cluster', width: 1280, height: 720, load: 3, memory: 210 }],
      'complete',
      'canopy',
    ),
    /20.0% of full leaf triangles/,
  );
});
