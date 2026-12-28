import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {mark, photoCounts, reviewData} from '../tools/review-summary.mjs';
import {records} from '../tools/reconstruction.mjs';
import {species,trees} from '../assets/vegetation/catalog.js';
import {landscape,scenes} from '../assets/scenes/landscapes.js';
import {streetStudies} from '../assets/scenes/streets.js';

test('achievement is independent of target, with distinct missing and below-target states', () => {
  assert.equal(mark(null,3),'⚪ —');
  assert.equal(mark(2,1),'🟢 2');
  assert.equal(mark(2,2),'🟢 2');
  assert.equal(mark(2,3),'🟠 2');
  assert.equal(mark(1,3),'🔴 1');
});

test('photos count once and need a complete pair for every assigned camera', () => {
  const types = new Map([['a','image'],['b','panorama'],['c','article'],['d','image']]);
  const sources = [
    {id:'a',use:'support'}, {id:'a',use:'compare',camera:'north'}, {id:'a',use:'compare',camera:'south'},
    {id:'b',use:'independent-check'}, {id:'c',use:'support'}, {id:'d',use:'context'},
  ];
  const rows = [{camera:'north',renderer:'webgl',accuracy:2,realism:1},
    {camera:'north',renderer:'cycles',accuracy:2,realism:2},
    {camera:'south',renderer:'webgl',accuracy:2,realism:null}];
  assert.deepEqual(photoCounts(sources,types,rows),[2,1,0]);
  rows[2].realism = 1;
  assert.deepEqual(photoCounts(sources,types,rows),[2,1,1]);
});

test('a photo source counts independently of fitting and review', () => {
  const types = new Map([['rear','photo'],['side','photo'],['variant','photo']]);
  const sources = [{id:'rear',use:'support'},{id:'side',use:'support'},{id:'variant',use:'context'}];
  assert.deepEqual(photoCounts(sources,types,[]),[2,0,0]);
  sources[1] = {id:'side',use:'compare',camera:'wheelbase'};
  assert.deepEqual(photoCounts(sources,types,[]),[2,1,0]);
  const row = {camera:'wheelbase',renderer:'webgl',accuracy:2,realism:2};
  assert.deepEqual(photoCounts(sources,types,[row]),[2,1,1]);
});

test('each specimen belongs to one species with its own references and review', () => {
  const assets = records('asset');
  const ids = [];
  for (const key of Object.keys(species)) {
    const {record,folder} = assets.get('vegetation.tree.'+key);
    assert.deepEqual(record.entry.key,key);
    assert.deepEqual(Object.keys(record.presets),trees.filter(t=>t.kind===key).map(t=>t.id));
    ids.push(...Object.keys(record.presets));
    const {sources} = JSON.parse(readFileSync(join(folder,'evidence.json')));
    for (const part of ['tree','leaf','bark']) assert(sources.some(s=>s.id==='TREE-'+key+'-'+part));
  }
  assert.equal(new Set(ids).size,trees.length);
  const summary = reviewData().assets;
  assert.equal(summary.length,assets.size);
  assert.deepEqual(summary.flatMap(a=>a.presets).sort(),ids.sort());
  for (const a of summary) {
    for (const c of a.cameras) {
      assert(c.source && c.id);
      if (a.id==='landmark.sk.kosice.ke-elisabeth')
        assert.equal(c.url,'landmarks.html?town=kosice#'+c.id);
      assert(!c.url || /^[\w-]+\.html[?#]/.test(c.url));
    }
  }
});

test('landscape and street studies declare exactly the species in their planting recipes', () => {
  const studies = [...records('scene').values()];
  for (const def of [...scenes,...streetStudies]) {
    const key = (def.street?'street-':'')+def.id;
    const study = studies.find(s=>s.folder.endsWith(join('studies',key,'base')));
    const declared = study.record.instances.filter(i=>i.asset.startsWith('vegetation.tree.')).map(i=>i.asset);
    const actual = new Set(landscape(def).entries.map(t=>'vegetation.tree.'+t.kind));
    assert.deepEqual(declared.sort(),[...actual].sort(),key);
  }
});
