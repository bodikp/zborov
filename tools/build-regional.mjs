// Build the public study index from the same placements as the visitor.
// Run with packages/world as cwd for the terrain reader.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {records,resolveWorld} from './reconstruction.mjs';
import {scene} from '../packages/world/setup.mjs';
import {estates,settlement} from '../packages/world/valley.js';
import {byId} from '../packages/world/duklianska.js';
import {sarisById} from '../packages/world/sariska.js';
import {reviewCamera,renovations} from '../packages/world/regional.js';
import {readPairs} from '../research/find.mjs';
import {families,planting} from '../assets/architecture/catalog.js';
import {frontage} from '../packages/world/frontage.js';

const register=new Map(readPairs().map(({en})=>[en.id,en]));
const sources={},coverage={},models={};
for (const {record:a} of records('asset').values()) {
  if (a.kind!=='buildings' || a.entry.export!=='buildHouse') continue;
  const {year}=families.find(f=>f.id===a.entry.key);
  (models[year]??={})[a.entry.key]={asset:a.id};
}
for(const t of [...families,...planting]){
  assert(t.basis&&t.sources.length,t.id);
  for(const key of t.sources){
    const r=register.get(key);
    assert(r?.links.length,'Unregistered precedent '+key);
    const {label,url}=r.links[0];
    assert(url.startsWith('https://'));
    sources[key]={label,url,date:r.date};
  }
}
for(const [id,changes] of renovations){
  for(const {source} of changes)assert(register.has(source),'Unregistered local change '+id+' '+source);
}
const town=settlement(scene,{},{paint(){},clear(){}});
for(const year of [1955,2026]){
  town.select(year);
  const {architecture,accepted}=estates[year];
  // Resolve the actual world manifest, including templates whose asset ID
  // differs from the renderer key. Check the selected set in both directions.
  const village=resolveWorld('sk.zborov@'+year).scenes.find(s=>s.id==='sk.zborov.village');
  const declared=village.instances.filter(i=>i.model.kind==='buildings');
  for(const {model,asset} of declared){
    assert.deepEqual(models[year][model.entry.key],{asset},'Wrong building '+asset);
  }
  assert.deepEqual(declared.map(i=>i.model.entry.key).sort(),
    [...new Set(architecture.map(h=>h.template))].sort(),'Village templates disagree with placements in '+year);
  const ids=new Set(architecture.map(h=>h.id));
  assert.equal(ids.size,architecture.length);
  const selected={},excluded={},shrubs={};
  for(const {id,x,z,a,w,d} of accepted)if(!ids.has(id)){
    const reason=year===2026&&(byId.has(id)||sarisById.has(id)||id==='1574826700')?'individual':
      year===2026&&frontage(id,x,z,a,w,d)?.s.length?'recorded front':'other use or unsuitable fit';
    excluded[reason]=(excluded[reason]??0)+1;
  }
  let homes=0;
  for(const h of architecture){
    const {id,template,camera:{eye,target}}=h;
    assert(!byId.has(id)&&!sarisById.has(id));
    assert(h.entrance?.every(Number.isFinite),'Missing entrance '+id);
    assert([...eye,...target].every(Number.isFinite));
    if(!h.parts.service)homes++;
    if(h.planting)shrubs[h.planting]=(shrubs[h.planting]??0)+1;
    const item=selected[template]??={count:0,examples:[]};
    item.count++;
    // Prefer a clear approach for the review camera. Keep distinct streets.
    if(!reviewCamera(h,estates[year]))continue;
    const score=(h.street?2:0)+(h.planting?1:0)+(h.tag==='house'||h.tag==='detached'?2:0);
    item.examples.push({id,street:h.street,score,planting:h.planting,colour:h.origin.tone});
  }
  for(const item of Object.values(selected)){
    const streets=new Set();
    item.examples=item.examples.sort((a,b)=>b.score-a.score)
      .filter(o=>!streets.has(o.street)&&streets.add(o.street)).slice(0,3)
      .map(({score,...o})=>o);
  }
  for(const [key,item] of Object.entries(selected))assert(item.examples.length,'No clear camera for '+key);
  const total=accepted.length,assigned=architecture.length;
  assert.equal(assigned+Object.values(excluded).reduce((s,n)=>s+n,0),total);
  if(year===2026)for(const street of ['Hlavná','Bardejovská'])
    assert(architecture.some(h=>h.street===street&&!h.parts.service),'Missing held-out street '+street);
  coverage[year]={total,assigned,homes,excluded,shrubs,selected};
  console.log('Regional',year,{total,assigned,homes,excluded,shrubs});
}
for(const id of renovations.keys())assert([1955,2026].some(y=>estates[y].architecture.some(h=>h.id===id)),'Unmatched renovation '+id);
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({sources,coverage,models}));
