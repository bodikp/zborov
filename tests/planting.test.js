import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { createGroundCover } from '../assets/ground/field.js';
import { lawnSampler } from '../assets/ground/lawn.js';
import { parkLawn } from '../assets/scenes/presov-lawn.js';
import { lawns } from '../places/sk/localities/kosice/plan.js';
import { compose } from '../assets/scenes/dlha-luka.js';
import { cameras } from '../assets/scenes/viewpoints.js';
import { streetStudies, streetLayout } from '../assets/scenes/streets.js';
import { report } from '../tools/planting-coverage.mjs';

test('shared presets retain the authored street views and stand on the walk surface', () => {
  for (const def of streetStudies) {
    const layout = streetLayout(def);
    const { wide, walk, close, reverse } = cameras(layout);
    assert.deepEqual(wide, def.start);
    assert.deepEqual(close, def.close);
    const [x, y, z] = walk;
    assert.equal(y, layout.elevation(x, z) + 1.62);
    assert(reverse[2] < reverse[5]);
  }
});

test('study cameras and measured planting inventories stay reproducible', async () => {
  const { rows, totals } = await report();
  assert.equal(rows.length, 6);
  for (const r of rows) {
    for (const pose of Object.values(r.views))
      assert(pose.length === 6 && pose.every(Number.isFinite), r.id);
    assert(r.plants.length > 0 && r.materials.length > 0, r.id);
  }
  for (const key of ['grasses', 'shrubs', 'species', 'mixes'])
    assert.deepEqual(totals[key].missing, [], key);
  assert(totals.treeIds.used > 90);
});

test('streaming in either direction gives the same geometry, root and tint at the same camera', (t) => {
  const field = createGroundCover({
    sample: (x, z) => z < -1
      ? { cover: 'lawn', height: z * 0.03, cut: .71, wear: Math.max(0, z + 2) }
      : { cover: x < 0 ? 'forest' : 'bank', height: z * 0.03 },
  });
  t.after(() => field.dispose());
  function capture(x) {
    field.update({ position: new Vector3(x, 1, 0) });
    return Object.fromEntries(
      field.root.children
        .filter((m) => m.count)
        .map((m) => [
          m.name,
          [
            m.instanceMatrix.array.slice(0, m.count * 16),
            m.instanceColor.array.slice(0, m.count * 3),
          ],
        ]),
    );
  }
  const first = capture(0);
  assert(first['Leaf litter'] && first['Moss'] && first['Reed canary grass']);
  assert(field.covers.has('lawn') && first['Short sward']);
  capture(1);
  assert.deepEqual(capture(0), first);
  capture(8);
  capture(-12);
  assert.deepEqual(capture(0), first);
  capture(88);
  assert.deepEqual(capture(0), first);
});

test('urban grass is on grade and clear of borders, fountain and drive openings', () => {
  const park = parkLawn((x, z) => 0.02 * z);
  assert(!park(49.7, 86.61).cover);
  assert(!park(0, 0).cover);
  assert.equal(park(49.7, 86.61).height, 0.075 + 0.02 * 86.61);
  const lawn = lawnSampler(Object.values(lawns), { height: 0.13 });
  assert.equal(lawn(80, 85).cover, 'lawn');
  assert(!lawn(64.45, 81.92).cover);
  const model = compose({ textured: false });
  try {
    const { sample } = model.groundCover;
    assert(!sample(0, 0).cover);
    // The spring park lies over half a kilometre from the church study.
    assert.equal(sample(141, -564).cover, 'lawn');
    assert(!sample(142, -561).cover); // Margin of mapped footway 1093377055
    assert(!sample(132.7, -570.5).cover); // Hedge approach
    assert(!sample(131.53, -576.34).cover); // Inside the pavilion
    assert(!sample(122, -567).cover); // Birch trunk
    let count = 0;
    for (let x = 4; x < 28; x += 0.2)
      for (let z = 1; z < 15; z += 0.2) {
        const info = sample(x, z);
        if (info.cover) {
          assert(Number.isFinite(info.height));
          count++;
        }
      }
    assert(count > 10);
  } finally {
    model.dispose();
  }
});
