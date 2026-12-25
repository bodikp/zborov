import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {assembly,defaults,disposeAsset,walkLayout} from '../assets/household/catalog.js';
import {library,subjects} from '../assets/household/recipes.js';
import {display} from '../assets/household/display.js';
import {daylightLayout} from '../assets/household/daylight.js';
import {createHash} from 'node:crypto';
import {applyDaylight,presetKey,requestDaylight,bakeMaterials,compatibleBake} from '../assets/household/lighting.js';

test('All furnished recipes round-trip and the saved room cameras are walkable',()=>{
  for(const [id,parts] of Object.entries(subjects))for(const v of [0,1,2]){
    const bank=library();
    assert.equal(bank.visited(id),false);
    bank.set(id,defaults(id,v));
    bank.populate(id,true);
    bank.set('15',defaults('15',v));
    const recipe=bank.recipe(id,true);
    const copy=library();
    copy.restore(JSON.parse(JSON.stringify(recipe)));
    assert.deepEqual(copy.recipe(id,true),recipe);
    const a=assembly(id,copy.get(id),copy.get,copy.populated(id));
    const nav=walkLayout(a);
    if(parts.includes('15')){
      const built=part=>a.items.find(o=>o.userData.asset===part);
      const box=piece=>new T.Box3().setFromObject(piece,true);
      const plate=box(built('15')),table=box(built('01'));
      assert(Math.abs(plate.min.y-table.max.y)<.001);
      assert(plate.max.y-plate.min.y<.11);
      assert(!plate.intersectsBox(box(built('16'))));
    }
    assert.deepEqual(a.items.map(q=>q.userData.asset).sort(),parts.slice().sort());
    for(const name of ['entry','inside','room'])assert(nav.clear(...a.house[name]),id+v+name);
    assert.equal(presetKey(id,recipe.config),id+'ABC'[v]);
    assert.equal(presetKey(id,{...recipe.config,seed:321}),null);
    disposeAsset(a.root);
  }
});

function fixture(){
  const root=new T.Group();
  const material=new T.MeshStandardMaterial();
  root.add(new T.Mesh(new T.BoxGeometry(4,2,3),material));
  return root;
}

test('Six non-overlapping face charts on a box, stable after reload, independent of grain UVs',()=>{
  const root=fixture(), mesh=root.children[0],g=mesh.geometry,m=mesh.material;
  const original=g.attributes.uv.array.slice();
  const layout=daylightLayout(root,true);
  assert.equal(layout.meta.charts,6);
  assert.equal(layout.meta.coverage,1);
  assert.deepEqual(daylightLayout(root).meta,layout.meta);
  assert.equal(layout.receivers.length,6*6*5);
  const boxes=[];
  for(let i=0;i<24;i+=4){
    const box=new T.Box2();
    for(let j=i;j<i+4;j++)box.expandByPoint(new T.Vector2().fromArray(layout.layers[0].uv,j*2));
    assert(!boxes.some(b=>b.intersectsBox(box)));
    boxes.push(box);
  }
  const release=applyDaylight(layout,new T.Texture());
  assert.equal(mesh.material.lightMap.channel,1);
  assert.deepEqual(g.attributes.uv.array,original);
  assert(g.attributes.uv1 && !m.lightMap);
  const program={fragmentShader:T.ShaderLib.standard.fragmentShader};
  mesh.material.onBeforeCompile(program);
  assert.match(program.fragmentShader,/texture2D\(lightMap,vLightMapUv\)/);
  assert.match(T.ShaderChunk.uv_pars_fragment,/vLightMapUv/);
  release();
  assert.equal(mesh.material,m);
  assert.equal(g.attributes.uv1,undefined);
  g.translate(0,.1,0);
  assert.notEqual(daylightLayout(root).meta.signature,layout.meta.signature);
  disposeAsset(root);
});

test('Old image requests are cancelled and stale geometry never uses the wrong atlas',async t=>{
  const model=fixture();
  const meta=daylightLayout(model).meta;
  const blob=new Blob(['daylight']);
  const image=createHash('sha256').update('daylight').digest('hex');
  const cache={image,geometry:meta.signature,materials:bakeMaterials(model),rig:'a'.repeat(64),samples:12,blender:'4.3.2'};
  const map={name:'H1A',...meta,engine:'BLENDER_CYCLES',samples:12,version:'4.3.2',cache};
  assert.ok(compatibleBake(model,meta,map));
  assert.ok(!compatibleBake(model,meta,{...map,samples:10}));
  assert.ok(!compatibleBake(model,meta,{...map,cache:{...cache,materials:'other'}}));
  const fetch=globalThis.fetch;
  let wake,started;
  const pending=new Promise(resolve=>{started=resolve});
  globalThis.fetch=async()=>({ok:true,blob:async()=>blob,json:()=>[map,{name:'H1B',signature:'other'}]});
  globalThis.Image=class { decode(){started();return new Promise(resolve=>{wake=resolve})} };
  t.after(()=>{globalThis.fetch=fetch;delete globalThis.Image;disposeAsset(model)});
  const states=[];
  const cancel=requestDaylight(model,'H1A',s=>states.push(s));
  await pending;
  cancel();
  wake();
  requestDaylight(model,'H1B',s=>states.push(s));
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(states,['stale']);
  assert.equal(model.children[0].geometry.attributes.uv1,undefined);
});
