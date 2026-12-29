import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogue} from '../packages/catalogue/usage.js';
import {records} from '../tools/reconstruction.mjs';
import {readFileSync} from 'node:fs';
import {checkAsset} from '../tools/check-assets.mjs';
import {createRegistry} from '../packages/catalogue/registry.js';

test('the gate example resolves one asset and two local placements',()=>{
  const guide=readFileSync('.agents/skills/world-building/layout.md','utf8');
  const examples=[...guide.matchAll(/```json\n([\s\S]+?)\n```/g)].map(m=>JSON.parse(m[1]));
  const gate=examples.find(item=>item.id==='infrastructure.gate.timber');
  const scene=examples.find(item=>item.id==='sk.example.gate-pair');
  const world=examples.find(item=>item.id==='sk.example');
  checkAsset(gate);
  const registry=createRegistry([gate,...[...records('asset').values()].map(v=>v.record)]);
  const items=scene.instances.map(i=>registry.resolve(i));
  assert.deepEqual(items.map(i=>i.parameters.hinge),['left','right']);
  assert(items.every(i=>i.asset===gate.id));
  assert.equal(world.scenes[0].id,scene.id);
});

test('reverse lookup separates eligible finishes from selected ones and preserves place and date',()=>{
  const roof='material.roof.tile',other='material.roof.slate',house='building.example.house';
  const scene='scene:sk.sample.street@base',world='world:sk.sample@1955';
  const models=[{id:roof,parameters:{}},{id:other,parameters:{}},
    {id:house,parameters:{roof:{type:'asset',choices:[roof,other],default:roof}}}];
  const contexts=[{id:scene,worlds:[world]},{id:world}];
  const api=catalogue({models,contexts,uses:[{parent:scene,asset:house,role:'scene',id:'first'}]},
    {place:'sk.sample',placements:{1955:[{id:'14',asset:house,parameters:{roof}}]}});
  assert.deepEqual(api.usedBy(other),[]);
  assert.deepEqual(new Set(api.containing(roof)),new Set([house,scene,world]));
  assert.equal(api.placements('14',1955)[0].parent,world);
  assert.deepEqual(api.placements('14',2026),[]);
  assert.equal(api.occurrences(world).filter(u=>u.role==='footprint').length,1);
  assert.throws(()=>catalogue({models,contexts,uses:[{parent:'missing',asset:house}]}),/Unknown/);
});

test('every current asset has a human name in both languages, independent of its era',async()=>{
  const {reviewData}=await import('../tools/review-summary.mjs');
  for(const row of reviewData().assets){
    assert(row.title?.trim()&&row.sk?.trim()&&!/^\d{4}/.test(row.sk),row.id);
  }
});
