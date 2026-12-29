import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {records,resolveWorld,entryFile} from '../tools/reconstruction.mjs';
import {walkLine,passage} from '../packages/world/villageWalk.js';
import {villageOrigins} from '../packages/world/waypoints.js';
import {placeInventories,placePages,localStudies} from '../tools/build-places.mjs';
import {visitorPlan} from '../tools/visitor-plan.mjs';
import {readSources} from '../research/find.mjs';
import {readImages} from '../tools/build-images.mjs';

test('each visit resolves the correct assets, stops and Lab view for the Kamenec walk',()=>{
  const places=placeInventories(readImages());
  const page=placePages(places)['places.html'];
  for(const year of [1955,2026]){
    const world=resolveWorld('sk.zborov@'+year);
    const walk=world.scenes.find(s=>s.id==='sk.zborov.river-walk');
    const line=walkLine(year);
    assert.deepEqual(walk.views[0].path,line);
    assert.deepEqual(walk.instances.map(i=>i.id),['manor','sophia','footbridge']);
    walk.instances.forEach(({model},i)=>{
      assert.equal(model.entry.year,year);
      const [u,v]=villageOrigins[i][1];
      assert(line.some(p=>p[0]===u&&p[1]===v));
    });
    assert.equal(Math.round(passage(year).length),year===1955?266:272);
    assert(page.includes('href="'+walk.lab.href+'"'));
    assert(localStudies(places).some(r=>r.href===walk.lab.href && r.year===String(year)));
  }
});

test('assets and worlds own reviews, and scenes resolve their implementations and assets',()=>{
  const assets=records('asset');
  const kinds=new Map();
  for(const {record:{id,kind}} of assets.values()){
    if(kinds.has(id))assert.equal(kinds.get(id),kind,id+' refers to two kinds');
    kinds.set(id,kind);
  }
  const sources=new Set(readSources().map(({en})=>en.id));
  for(const type of ['asset','scene','world'])for(const state of records(type).values()){
    if(type==='scene'){
      assert(existsSync(new URL('../'+state.record.entry.split('#')[0],import.meta.url)),state.record.id);
    }else{
      const required=type==='world'?['target.md','asset-needs.md','review.md']:['brief.md','review.md'];
      for(const file of required)assert(existsSync(join(state.folder,file)),join(state.folder,file));
    }
    // Keep checking historical scene citations when present.
    const selection=join(state.folder,'evidence.json');
    if(type!=='scene'||existsSync(selection)){
      const evidence=JSON.parse(readFileSync(selection,'utf8'));
      assert(evidence.sources.length||evidence.gap,state.record.id);
      for(const source of evidence.sources)assert(sources.has(source.id),state.record.id+' '+source.id);
    }
    if(type==='asset')entryFile(state);
    for(const {asset} of state.record.children??[])assert(assets.has(asset),asset);
    for(const {asset} of state.record.instances??[])assert(assets.has(asset),asset);
  }
});

test('search joins image metadata to citations without splitting IDs or declaring new placements',()=>{
  const rows=readSources().map(p=>p.en);
  const index=new Map(rows.map(r=>[r.id,r]));
  assert.equal(index.size,rows.length);
  assert.match(index.get('M02').inventory,/collections\/zborov\/images/);
  assert.match(index.get('KE-WM-43591043').file,/collections\/kosice\/images/);
  assert.match(index.get('BJ-FM-191734').inventory,/collections\/bardejov-district\/images/);
  assert.equal(index.get('ZB-STREET-SURVEY').type,'survey');
});

test('visitor controls and route stations stay in their own place and era',()=>{
  const {eras,start,fallback,walks}=visitorPlan('sk.zborov');
  assert.deepEqual(eras.map(e=>e.year),[1680,1955,2026]);
  assert.deepEqual(start,{year:2026,place:'village-3'});
  assert.equal(fallback,1680);
  assert.deepEqual(walks.map(w=>w.year),[1955,2026]);
  for(const w of walks)assert.deepEqual(w.path,walkLine(w.year));
  assert.deepEqual(visitorPlan('sk.kosice').start,{year:2026,place:'osloboditelov'});
  assert.throws(()=>visitorPlan('sk.unknown'),/No visitor world/);
  for(const {year} of eras){
    const world=resolveWorld('sk.zborov@'+year);
    const castle=world.scenes.find(s=>s.id==='sk.zborov.castle');
    assert.equal(castle.instances[0].model.entry.year,year);
    assert.equal(world.scenes.some(s=>s.id==='sk.zborov.parish'),year!==1680);
    assert.equal(world.scenes.some(s=>s.id==='sk.zborov.duklianska'),year===2026);
    assert(world.scenes.every(s=>s.transform));
  }
});
