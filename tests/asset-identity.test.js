import test from 'node:test';
import assert from 'node:assert/strict';
import {checkAsset, checkAssets, checkBuildings, checkLandmarkBuilders} from '../tools/check-assets.mjs';
import {records} from '../tools/reconstruction.mjs';
import {families} from '../assets/architecture/catalog.js';
import {houses} from '../places/sk/localities/kosice/fronts.js';
import {compose as squareStudy} from '../assets/scenes/kosice.js';
import {examples} from '../assets/scenes/property-studies.js';
import {propertyPlan} from '../assets/scenes/property.js';
import {studyLots} from '../assets/scenes/threshold.js';
import {subjects} from '../assets/household/recipes.js';
import {reviewData,loadAsset} from '../tools/review-summary.mjs';

const assets = checkAssets();
const scenes = records('scene');
const instances = key => new Map(scenes.get(key).record.instances.map(i=>[i.id,i]));
const model = i => assets.get(i.asset).record;

test('landmark entries resolve callable builders and a stale export fails validation',async()=>{
  await checkLandmarkBuilders(assets);
  const id='landmark.sk.presov.mikulas';
  const {folder,record}=assets.get(id);
  const entry={...record.entry,export:'missingBuilder'};
  const stale=new Map([[id,{folder,record:{...record,entry}}]]);
  await assert.rejects(checkLandmarkBuilders(stale),/mikulas has no builder named missingBuilder/);
});

test('building identity distinguishes a model, a preset and a placed instance',()=>{
  const {record:h,folder} = assets.get('building.traditional.farmhouse.fricka-timber-furnished');
  assert.deepEqual(Object.keys(h.presets),['H1A','H1B','H1C']);
  assert.equal(h.entry.key,'H1');
  assert.throws(()=>checkAsset({...h,entry:{...h.entry,key:null}}),/key/);
  assert.throws(()=>checkAsset({...h,parameters:{id:{choices:['H1','H2']}}}),/selector/);
  assert.throws(()=>checkAsset({...h,version:'base'}),/obsolete asset version/);
  assert.throws(()=>checkAsset({...h,lab:'https://example.com'}),/local Lab/);
  const next = new Map(assets);
  checkBuildings(next);
  next.set('duplicate@base',{record:{...h,id:'duplicate'},folder});
  assert.throws(()=>checkBuildings(next),/registered by both/);
  next.delete('duplicate@base');
  next.delete('building.traditional.farmhouse.fricka-timber-furnished');
  assert.throws(()=>checkBuildings(next),/Missing building/);
});

test('each building has its own Lab row, including aliases and study-only models',()=>{
  const rows = reviewData().assets.filter(a=>a.kind==='Buildings');
  for (const f of families) {
    const matches = rows.filter(a=>a.key===f.id && a.id.startsWith('building.'));
    assert.equal(matches.length,1,f.id);
    const [row] = matches;
    assert.equal(row.lab,'houses.html#'+f.id.replace(/^g24-/,'frontage-'));
    const {parameters} = assets.get(row.id).record;
    assert.equal(parameters.width.default,f.width);
    assert.equal(parameters.depth.default,f.depth);
  }
  assert.equal(rows.find(a=>a.key==='garden').id,'building.modern.house.garden-cottage');
  assert([...assets.keys()].some(id=>id.startsWith('vegetation.shrub.')));
  for (const row of rows) {
    assert(row.title && row.sk && row.lab, row.id);
    if (row.lab.startsWith('square.html')) {
      const h = houses.find(h=>h.id===row.lab.split('/').at(-1));
      assert(h?.refs.length && h.type===row.key, row.id);
    }
  }
});

test('Košice frontages, furnished rooms and street lots resolve the selected model',()=>{
  const square=new Map();
  const s=squareStudy({materials:false,placed:row=>square.set(row.id,row)});
  try {
    for(const h of houses)assert.equal(square.get(h.id).key,h.type);
  } finally {s.dispose()}
  const rooms = instances('examples.furnished-rooms@base');
  for (const id of Object.keys(subjects)) assert.equal(model(rooms.get(id)).entry.key,id);
  const walk = instances('examples.snp-walk@base');
  for (const lot of studyLots) {
    const i = walk.get('lot/'+lot.k+'/'+lot.i);
    assert.equal(model(i).entry.key,lot.id);
    assert.equal(i.parameters.style,lot.style);
  }
});

test('each property refers to its own house, service building and driveway gate',()=>{
  const plots = instances('sk.bardejov-district.residential-plots@2026');
  for (const [site,spec] of Object.entries(examples)) {
    const {home,aux,mechanism,pattern} = propertyPlan({...spec,id:'property/'+site});
    for (const h of [home,aux]) assert.equal(model(plots.get(h.id)).entry.key,h.template);
    const gate = plots.get(home.id+'/gate');
    assert.equal(model(gate).id,'infrastructure.gate.driveway');
    assert.deepEqual(gate.parameters,{pattern,mechanism});
  }
});

test('an asset can enter the Lab before it has a brief, evidence or a review',()=>{
  const state={record:{id:'landmark.sk.presov.new-site.1910',kind:'landmark',entry:{export:'newBuilder'}},
    folder:'places/sk/localities/presov/landmarks/new-site/1910'};
  const a=loadAsset(state,new Map(),{drafts:true});
  assert.equal(a.location,'Prešov');
  assert.equal(a.title,'New site');
  assert.deepEqual(a.missing,['brief.md','evidence.json','review.md']);
  assert.deepEqual(a.levels,[null,null,null]);
  assert.deepEqual(a.goals,[null,null,null]);
  assert(!a.met);
  assert.throws(()=>loadAsset(state,new Map()),/missing brief.md/);
});
