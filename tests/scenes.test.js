import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { scenes, landscape } from '../assets/scenes/landscapes.js';
import { trees, species, sizes, specimen } from '../assets/vegetation/catalog.js';
import { photos, showPhoto } from '../apps/asset-lab/photos.js';
import { covers } from '../assets/ground/catalog.js';

test('scene budgets and coordinates are valid from garden to valley', () => {
  assert.deepEqual(
    scenes.map((s) => s.count),
    [5, 30, 50, 100, 500, 5000, 50000],
  );
  for (const def of scenes) {
    const { entries, cells, sample, route, halfRoad } = landscape(def);
    assert.equal(entries.length, def.count);
    assert.equal(
      cells.reduce((s, c) => s + c.trees.length, 0),
      def.count,
    );
    assert.equal(new Set(cells.flatMap((c) => c.trees.map((t) => t.rank))).size, def.count);
    assert.equal(sample(route(0), 0).cover, null);
    assert.ok(covers.some((c) => c.id === def.cover));
    for (const tree of entries) {
      assert.ok(Math.abs(tree.x) <= def.width * 0.5 && Math.abs(tree.z) <= def.length * 0.5);
      assert.ok(Number.isFinite(tree.y) && Number.isFinite(tree.height) && tree.height > 0);
      assert.ok(Math.abs(tree.x - route(tree.z)) > (halfRoad ?? 6));
      assert.equal(sample(tree.x, tree.z).height, tree.y);
      assert.ok(specimen(tree.kind, sizes[tree.form], tree.variant));
    }
  }
});
test('the grove covers the collection and the orchard has all three fruit trees', () => {
  const kinds = (id) =>
    new Set(landscape(scenes.find((s) => s.id === id)).entries.map((t) => t.kind));
  assert.deepEqual(kinds('orchard'), new Set(['cherry', 'apple', 'pear']));
  assert.deepEqual(kinds('grove'), new Set(Object.keys(species)));
  const a = landscape(scenes[2]),
    b = landscape(scenes[2]);
  assert.deepEqual(a.entries, b.entries);
});
test('every form resolves a licensed, local photo in every tree view', () => {
  const elements = new Map();
  globalThis.document = {
    getElementById(key) {
      if (!elements.has(key)) elements.set(key, {});
      return elements.get(key);
    },
  };
  try {
    assert.equal(Object.keys(photos).length, 12);
    const refs = new Set();
    for (const info of trees)
      for (const view of ['tree', 'branch', 'leaf', 'bark']) {
        showPhoto(info, view);
        const path = elements.get('photo').src;
        assert.ok(!elements.get('license').href.includes('undefined'));
        assert.match(
          elements.get('credit').href,
          /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/,
        );
        if (!refs.has(path))
          assert.ok(
            readFileSync(new URL('../apps/asset-lab/' + path, import.meta.url)).length > 1000,
          );
        refs.add(path);
      }
    assert.equal(refs.size, 36);
  } finally {
    delete globalThis.document;
  }
});
