import test from 'node:test';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import * as T from 'three';
import {finishes, getFinish} from '../assets/materials/catalog.js';
import {makeTile} from '../assets/materials/tile.js';
import {civicFinishes,civicLibrary,civicTile} from '../assets/materials/civic.js';
import {buildSurface} from '../assets/materials/mesh.js';
import {mapPixels} from '../assets/materials/map-export.js';

test('finish recipes have stable seeds, valid maps and matching vegetation',()=>{
  assert.equal(new Set(finishes.map(f=>f.id)).size,59);
  const n=128;
  for(const f of finishes){
    assert.ok(f.sk && f.en && getFinish(f.neighbor)!==f);
    const t=makeTile(f.id,{n});
    const b=makeTile(f.id,{n,seed:53});
    assert.notDeepEqual(t.rgb,b.rgb);
    assert.equal(t.cover.length,n*n);
    assert.equal(t.cover.some(Boolean),!!f.cover,f.id);
    for(const field of [t.rgb,t.normal,t.ormh])assert.equal(field.length,n*n*4);
    for(let i=0;i<t.normal.length;i+=4*31){
      const [x,y,z]=t.normal.subarray(i,i+3);
      assert.ok(z>=127 && Math.abs(Math.hypot(x-127.5,y-127.5,z-127.5)-127.5)<1);
      assert.equal(t.ormh[i+3],255);
      assert.ok(t.ormh[i+1]>0);
    }
    assert.deepEqual(makeTile(f.id,{n}).rgb,t.rgb);
  }
  assert.throws(()=>makeTile('pavers',{n:251}),RangeError);
  assert.throws(()=>makeTile('road',{wet:-1}),RangeError);
  assert.throws(()=>makeTile('unknown'),RangeError);
});

test('hard transitions have clean roots, loose transitions wander and wetness preserves placement',()=>{
  const n=256,opts={n,partner:'grass',width:.5};
  const p=makeTile('pavers',opts),d=makeTile('dirt',opts);
  const wet=makeTile('pavers',{...opts,wet:1});
  assert.deepEqual(wet.cover,p.cover);
  assert.deepEqual(wet.normal,p.normal);
  assert.notDeepEqual(wet.rgb,p.rgb);
  let soft=0,hard=0;
  for(let i=0;i<n*n;i++){
    if(p.edge[i]!==255 && p.edge[i]!==0)hard++;
    if(d.edge[i]!==255 && d.edge[i]!==0)soft++;
    if(p.edge[i]<244)assert.equal(p.cover[i],0);
    assert.ok(wet.ormh[4*i+1]<=p.ormh[4*i+1]);
    if(i%n===0||i%n===n-1)assert.equal(p.edge[i],255);
    if(i%n===n/2)assert.equal(p.edge[i],0);
  }
  assert.ok(hard>0&&soft>hard*4);
  assert.ok(p.cover.some(Boolean));
});

test('sample relief, channel switching, disposal and PNG row order',()=>{
  const n=128,root=new T.Group();
  for(const id of ['kerb','lattice','road','track']){
    const tile=makeTile(id,{n});
    const patch=buildSurface(tile,{cpu:true});
    root.add(patch.root);
    assert.equal(patch.count>0,!!getFinish(id).cover);
    assert.ok(Math.abs(new T.Box3().setFromObject(patch.root.getObjectByName('Surface')).getSize(new T.Vector3()).x-(id==='kerb'?.15:1.2))<.00001);
    const src=patch.root.children[0].material;
    const disposals=new Set();
    for(const t of [src.map,src.normalMap,src.roughnessMap])t.addEventListener('dispose',()=>disposals.add(t));
    const data=new Uint8ClampedArray(n*n*4);
    for(const key of ['normal','height','color','roughness','ao','roots']){
      patch.channel(key);
      mapPixels(tile,key,data);
      const j=n*n-n;
      const expected=key==='roots'?tile.cover[j]:key==='color'?tile.rgb[j*4]:
        key==='normal'?tile.normal[j*4]:tile.ormh[4*j+{height:2,ao:0,roughness:1}[key]];
      assert.equal(data[0],expected);
      assert.equal(data[3],255);
    }
    patch.channel('lit');assert.equal(patch.root.children[0].material,src);
    patch.dispose();
    assert.equal(disposals.size,3);
    assert.equal(root.children.length,0);
  }
});


test('honed squares keep the diagonal bond with larger slabs and a quieter colour range',()=>{
  const pale=civicTile('limestoneFlags',128),polished=civicTile('diagonalFlags',128);
  // Retain every channel of the honed stone before the two recipes split.
  assert.equal(createHash('sha256').update(pale.normal).update(pale.ormh).update(pale.rgb).digest('hex'),
    '7aef13173b90a6266a84b5ad47472c6c3c1aaedeabc70fdd2613ab2eee81e8cc');
  assert.notDeepEqual(pale.normal,polished.normal);
  assert.notDeepEqual(pale.ormh,polished.ormh);
  const range=tile=>{
    const reds=tile.rgb.filter((_,i)=>i%4===0&&tile.ormh[i+2]>100);
    return Math.max(...reds)-Math.min(...reds);
  };
  assert(range(pale)<range(polished)/2);
  const {repeat,rough}=civicFinishes.limestoneFlags;
  assert(Math.abs(repeat/(4*Math.SQRT2)-.636)<.001);
  const library=civicLibrary(),group=new T.Group();
  for(const name of ['Landing','Hall']){
    const m=new T.Mesh(new T.PlaneGeometry(),new T.MeshStandardMaterial());
    m.name=name+' · limestoneFlags';
    group.add(m);
  }
  try{
    library.apply(group);
    const [a,b]=group.children;
    assert(a.material.map&&a.material.normalMap);
    assert.equal(a.material.map,b.material.map);
    assert.equal(a.material.userData.finishId,"material.paving.limestone.honed");
    assert.equal(a.material.normalMap,b.material.normalMap);
    assert.equal(a.material.roughness,rough);
    assert(Math.abs(a.geometry.attributes.uv.getX(1)-1.2/repeat)<1e-6);
  }finally{
    library.dispose();
    for(const m of group.children){m.geometry.dispose();m.material.dispose()}
  }
});
