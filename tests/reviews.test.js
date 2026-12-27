import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkReview, parseReview } from '../tools/check-reviews.mjs';

const view = '{camera: front, renderer: webgl, accuracy: 2, realism: 1}';
const example = `---
revision: abc1234
achieved: {accuracy: 1, realism: 2, coverage: null}
comparisons:
  - ${view}
  - ${view.replace('webgl', 'cycles')}
---

# Observations
---
Unrestricted prose.`;

test('frontmatter distinguishes missing scores, malformed YAML and duplicates', () => {
  assert.equal(parseReview(example.replaceAll('\n', '\r\n')).comparisons.length, 2);
  for (const [from, to] of [
    ['---', ''], ['abc1234', 'null'], ['coverage: null', 'coverage: 4'],
    ['realism: 2', 'realism: "2"'], ['realism: 1', 'realism: true'],
    ['realism: 1', 'realism: 0'], ['coverage:', 'other:'], ['achieved:', 'revision: x\nachieved:'],
    ['comparisons:', 'comparisons: null\nnotes:'], ['cycles', 'webgl'], ['cycles','Cycles'],
    ['camera: front', 'camera: 3'], ['accuracy: 2', 'extra: 2, accuracy: 2'],
  ]) assert.throws(() => parseReview(example.replace(from, to)), Error, to);
});

test('camera IDs belong to this asset and source, with separate outputs per fit', t => {
  const dir = mkdtempSync(join(tmpdir(), 'asset-review-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const put = (name, value) => writeFileSync(join(dir,name), JSON.stringify(value));
  const check = text => {
    const file = join(dir,'review.md');
    writeFileSync(file,text);
    return checkReview(file);
  };
  put('asset.json', {id:'landmark.example'});
  put('evidence.json', {sources:[{id:'article',use:'support'}]});
  const empty = example.replace(/comparisons:[\s\S]*?\n---/, 'comparisons: []\n---');
  check(empty);
  assert.throws(() => check(example), /no compare assignment/);
  put('evidence.json', {sources:[{id:'photo',use:'compare',camera:'front'}]});
  const front = {status:'fitted',asset:'landmark.example',source:'photo'};
  put('cameras.json',{front});
  check(example);
  assert.throws(() => check(empty), /missing comparison/);
  for (const wrong of [{status:'estimated'},{asset:'landmark.other'},{source:'elsewhere'}]) {
    put('cameras.json',{front:{...front,...wrong}});
    assert.throws(() => check(example), /camera|another asset/);
  }
  put('register.json', {front});
  put('cameras.json', {ids:['front'], register:'register.json'});
  check(example);
  put('cameras.json', {ids:['other'], register:'register.json'});
  assert.throws(() => check(example), /missing from cameras.json/);
});
