import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {assembly,createAsset,defaults,disposeAsset,studies} from '../assets/household/catalog.js';
import {sources} from '../assets/household/evidence.js';
import {library} from '../assets/household/recipes.js';
import {display} from '../assets/household/display.js';

const bounds=o=>new T.Box3().setFromObject(o,true);
function fingerprint(o, kind) {
  const hash=createHash('sha256');
  o.traverse(m=>{
    if(kind==='ids')hash.update(m.name+'\n');
    if(!m.isMesh||kind==='ids')return;
    hash.update(JSON.stringify(m.matrixWorld.elements));
    const p=m.geometry.attributes[kind];
    if(p)hash.update(new Uint8Array(p.array.buffer,p.array.byteOffset,p.array.byteLength));
    if(kind==='position'&&m.geometry.index)hash.update(new Uint8Array(m.geometry.index.array.buffer));
  });
  return hash.digest('hex');
}
test('Every entry carries linked evidence, dates and explicit bilingual controls',()=>{
  assert.equal(studies.length,23);
  assert.equal(new Set(studies.map(a=>a.id)).size,23);
  for(const a of studies){
    assert(a.en&&a.sk&&a.sources.length>1);
    for(const key of a.sources) {
      assert.equal(new URL(sources[key].url).protocol,'https:');
      assert(sources[key].when.every(Boolean)&&sources[key].label.every(Boolean));
    }
    for(let i=0;i<2;i++){
      assert(a.notes[i]&&a.when[i]&&a.check[i]);
      assert.equal(new Set(a.variants[i]).size,3);
    }
    for(const [en,sk,unit,min,max,step] of Object.values(a.params))
      assert(en&&sk&&typeof unit==='string'&&max>min&&step>0);
  }
});
test('69 JSON round trips preserve dimensions, construction, part IDs, grain and compiled mesh bounds',()=>{
  for(const {id} of studies){
    const shapes=new Set();
    for(let v=0;v<3;v++){
      const recipe={version:1,id,config:defaults(id,v)};
      const bank=library();
      bank.restore(JSON.parse(JSON.stringify(recipe)));
      const orig=createAsset(id,recipe.config);
      const restored=assembly(id,bank.get(id),bank.get);
      const result=display(restored);
      const dim=bounds(orig);
      assert.deepEqual(dim,bounds(restored.root));
      assert.deepEqual(bank.recipe(id),recipe);
      for(const field of ['ids','position','uv']){
        const value=fingerprint(orig,field);
        assert.equal(fingerprint(restored.root,field),value,id+' '+field);
        if(field==='position')shapes.add(value);
      }
      const actual=bounds(result);
      for(const key of ['min','max'])assert(dim[key].distanceTo(actual[key])<.00001,id);
      assert(result.children.length<=64,id);
      for(const o of [orig,restored.root,result])disposeAsset(o);
    }
    assert.equal(shapes.size,3,id+' must change geometry');
  }
});
test('Frička edit, reload, cutaway and pick preserve the edited table',()=>{
  const store=new Map(), storage=()=>({setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)});
  const saved=library(storage);
  saved.populate('H1',true);
  saved.set('01',{...defaults('01',2,6827),length:1.7});
  const restored=library(storage);
  const doc=restored.recipe('H1',true);
  const independent=library();
  independent.restore(JSON.parse(JSON.stringify(doc)));
  const a=assembly('H1',doc.config,independent.get,independent.populated('H1'));
  const table=a.items.find(x=>x.userData.asset==='01');
  assert.equal(table.userData.config.seed,6827);
  assert(Math.abs(bounds(table).getSize(new T.Vector3()).x-1.7)<.0001);
  const plan=display(a,true);
  plan.updateMatrixWorld();
  const [x,z]=a.house.placements['01'];
  const ray=new T.Raycaster(new T.Vector3(x,10,z),new T.Vector3(0,-1,0));
  assert.equal(ray.intersectObject(plan,true)[0].object.parent.userData.item,'01');
  disposeAsset(plan);disposeAsset(a.root);
});
test('Rejected controls and nested recipes give reasons and leave the last working design intact',()=>{
  const p=defaults('01');
  for(const [value,msg] of [[{length:8},/Length/],[{seed:-1},/Seed/],[{height:NaN},/height/],
    [{boards:3.5},/steps/],[{variant:5},/variant/],[{madeUp:4},/Unknown/]]){
    assert.throws(()=>createAsset('01',{...p,...value}),msg);
  }
  const saved=library();
  saved.populate('H3',true);
  const before=saved.recipe('H3');
  const broken=structuredClone(before);
  broken.config.variant=2;broken.items[1].config.rings=666;
  assert.throws(()=>saved.restore(broken),/Rings/);
  assert.deepEqual(saved.recipe('H3'),before);
});
