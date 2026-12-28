// Build the public study index from the same placements as the visitor.
// Run with packages/world as cwd for the terrain reader.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {records,resolveWorld} from './reconstruction.mjs';
import {scene} from '../packages/world/setup.mjs';
import {estates,settlement} from '../packages/world/valley.js';
import tones from '../places/sk/localities/zborov/geo/roof25.json' with {type:'json'};
import {nearest} from '../packages/world/streetRoute.js';
import {streetBuildings as byId,properties} from '../packages/world/duklianska2026.js';
import {sarisById} from '../packages/world/sariska.js';
import {reviewCamera,renovations} from '../packages/world/regional.js';
import {readPairs} from '../research/find.mjs';
import {families,planting} from '../assets/architecture/catalog.js';
import {frontage} from '../packages/world/frontage.js';
import {fronts} from '../packages/world/geo/fronts.js';

import {Group} from 'three';
import {landmarks,landmarkIds} from '../packages/world/heritage.js';
import {applyLandmarkFinish} from '../assets/materials/architecture.js';
import {at,grid} from '../packages/world/atlas.js';
import {bridges} from '../packages/world/ford.js';
import {planting as streetTrees} from '../packages/world/streetTrees.js';
import {choose,layers} from '../packages/world/fabric.js';
import {rooms} from '../packages/world/passage.js';
import {createRegistry} from '../packages/catalogue/registry.js';

const assets=records('asset'), registry=createRegistry([...assets.values()].map(a=>a.record));
const finish=new Map(registry.list('material').filter(a=>a.entry.export==='finishMaps').map(a=>[a.entry.key,a.id]));
const placements={},crossings={},castle={},crowns={},landmarkSurfaces={};
for (const year of [1680,1955,2026]) {
  choose(year);
  castle[year]={layers:Object.keys(layers).filter(k=>layers[k].visible),
    rooms:layers.interiors.visible ? Object.keys(rooms) : []};
}
const register=new Map(readPairs().map(({en})=>[en.id,en]));
const sources={},coverage={},models={};
for (const {record:a} of assets.values()) {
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
  // Use separate study groups so that the chapel's materials belong to the chapel.
  // The recorder receives the finish key with the very same per-mesh options.
  const groups=landmarkIds.map(()=>new Group());
  landmarks({},groups,[],year===2026,true);
  for(const [i,g] of groups.entries()){
    const id='landmark.sk.zborov.'+landmarkIds[i]+'.'+year,selection=new Map();
    const recorder={apply(mesh,name,parameters){
      const slot=mesh.name.split(' · ').at(-1);
      selection.set(slot,{asset:finish.get(name),slot,parameters});
    }};
    g.traverse(mesh=>{
      if(!mesh.isMesh)return;
      if(year===2026||mesh.geometry.userData.plaster||mesh.name.endsWith(' · metal'))
        applyLandmarkFinish(recorder,mesh,i,year);
      mesh.geometry.dispose();
    });
    landmarkSurfaces[id]=[...selection.values()];
  }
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
  // An elevation fitted directly to a surveyed shell has no house asset.
  // Keep this distinct from a fallback and expose the actual approach count.
  const links=new Map();
  for(const e of estates[year].network?.access??[]){
    assert(e.line?.length>=2,'Missing approach '+e.id);
    links.set(e.id,(links.get(e.id)??0)+1);
  }
  const yards=new Map();
  for(const {id,form,basis,x,z} of estates[year].network?.planted??[]){
    if(!yards.has(id))yards.set(id,[]);
    yards.get(id).push({form,basis,x:+x.toFixed(2),z:+z.toFixed(2)});
    shrubs[form]=(shrubs[form]??0)+1;
  }
  const recorded=(id,x,z,a,w,d)=>year===2026&&
    (fronts[id]?.views.length||frontage(id,x,z,a,w,d)?.s.length);
  for(const {id,x,z,a,w,d,attachedTo,coveredBy} of accepted)if(!ids.has(id)){
    const reason=coveredBy?'under shared roof':attachedTo?'attached wing':year===2026&&(byId.has(id)||sarisById.has(id)||id==='1574826700')?'individual':
      recorded(id,x,z,a,w,d)?'recorded front':links.has(id)?'fitted front':'other use or unsuitable fit';
    excluded[reason]=(excluded[reason]??0)+1;
  }
  // The accepted footprint and the oriented house can have different axes.
  // Keep both. Never turn a roof colour sample into a material observation.
  const built=new Map(architecture.map(h=>[h.id,h]));
  placements[year]=accepted.map(({id,x,z,w,d,a,attachedTo,coveredBy})=>{
    const h=built.get(id);
    const plot={id,x,z,w,d,a,yard:yards.get(id),...(links.has(id)?{approaches:links.get(id)}:{})};
    if(coveredBy){
      assert(year===2026&&properties.get(coveredBy)?.layout.parts.includes(id)&&!h&&!links.has(id),id)
      return {...plot,route:'part',coveredBy}
    }
    if(attachedTo){
      assert(year===2026&&built.has(attachedTo)&&!h&&!links.has(id),id);
      return {...plot,route:'wing',attachedTo};
    }
    if(!h||year===2026&&byId.has(id)) {
      const route=year===1955?'historical':byId.has(id)?'duklianska':sarisById.has(id)?'sariska':
        id==='1574826700'?'booth':recorded(id,x,z,a,w,d)?'front':links.has(id)?'fitted':'fallback';
      if(route==='duklianska'){
        const [number,,u,v,,,angle,eave,rise]=byId.get(id);
        const {s,side}=nearest(u,v);
        const {house,height,layout}=properties.get(id);
        const asset=h&&models[year][h.template].asset;
        const parameters=h&&{width:h.width,depth:h.depth,roof:finish.get(h.parts.material)};
        if(h)registry.resolve({asset,parameters});
        return {...plot,route,asset,parameters,...(layout?{views:layout.views,approaches:layout.side||layout.door!=null?1:0}:{}),tone:house?.tone,toneSource:house?.origin.tone,materialSource:h?.origin.material,number,station:s,side,angle,eave:+eave.toFixed(2),rise:+rise.toFixed(2),
          roofColour:tones[id]?.[0],surveyHeight:height,template:house?.template,finishes:house?.finishes,
          dimensionSource:house?.origin.width??'OSM/'+id};
      }
      if(route==='front'&&fronts[id])return {...plot,route,views:fronts[id].views,approaches:links.get(id)??0};
      return {...plot,route};
    }
    const asset=models[year][h.template].asset;
    const parameters={width:h.width,depth:h.depth,roof:finish.get(h.parts.material)};
    registry.resolve({asset,parameters});
    return {...plot,route:'regional',asset,parameters,materialSource:h.origin.material,
      toneSource:h.origin.tone,tone:h.tone,planting:h.planting};
  });
  assert.equal(new Set(placements[year].map(p=>p.id)).size,accepted.length);
  // The deck registry is authoritative even when a named landmark uses the same deck.
  crossings[year]=bridges.filter(b=>b.year===year).map(({id,x,z,len,w,cos,sin})=>{
    const [u,v]=grid(x-cos*len/2,z+sin*len/2),[c,d]=grid(x+cos*len/2,z-sin*len/2);
    return {id,parameters:{u,v,c,d,w,year}};
  });
  if(year===2026){
    // Species selection uses position and height only. The render batching index
    // does not affect the selection. Pilot trees are also in the full street.
    const roots=estates[year].groves.map(([u,v,h])=>{const [x,z]=at(u,v);return [x,0,z,h]});
    for(const mode of ['pilot','street']) {
      const count={};
      for(const {kind} of streetTrees([roots],mode))count[kind]=(count[kind]??0)+1;
      crowns[mode]=count;
    }
  }
  let homes=0;
  for(const h of architecture){
    const {id,template,camera:{eye,target}}=h;
    if(sarisById.has(id))assert.equal(h.profile,'fitted');
    assert(h.entrance?.every(Number.isFinite),'Missing entrance '+id);
    assert([...eye,...target].every(Number.isFinite));
    if(!h.parts.service)homes++;
    if(h.planting)shrubs[h.planting]=(shrubs[h.planting]??0)+1;
    const item=selected[template]??={count:0,examples:[]};
    item.count++;
    // Prefer a clear approach for the review camera. Keep distinct streets.
    if(!byId.has(id)&&!reviewCamera(h,estates[year]))continue;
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
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({place:'sk.zborov',sources,coverage,models,placements,crossings,castle,crowns,landmarkSurfaces}));
