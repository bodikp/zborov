import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,NoColorSpace,RepeatWrapping,SRGBColorSpace} from 'three';
import {construction} from '../assets/architecture/batch.js';
import {finishLibrary,architecture} from '../assets/materials/architecture.js';
import {residentialFinishes,residentialFinish,residentialProfiles} from '../assets/materials/residential.js';

test('2026 finishes scope overrides to a part and keep pigment off the shared profile',()=>{
  assert.deepEqual(Object.keys(residentialFinishes),['wall','roof','plinth','frame','metal','paving','road','ground']);
  assert.equal(Object.values(residentialFinishes).flatMap(Object.values).length,37);
  for(const [part,list] of Object.entries(residentialFinishes))for(const [id,f] of Object.entries(list)){
    assert.equal(residentialFinish(part,id),f);
    assert.ok(f.sk&&f.name&&Number.isInteger(f.color)&&f.color>=0&&f.color<=0xffffff);
    assert.ok(Object.hasOwn(architecture,f.key),part+'/'+id);
  }
  const f=residentialFinish('wall','brick'),changed=residentialFinish('wall','brick',{color:0});
  assert.equal(changed.key,f.key);
  assert.equal(changed.color,0);
  assert.notEqual(residentialFinish('wall','brick').color,0);
  for(const fields of [['wall','pvc'],['roof','brick'],['wall','constructor'],['__proto__','earth']])
    assert.throws(()=>residentialFinish(...fields),RangeError);
  for(const color of [-1,NaN,'#fff',.52,0x1000000])
    assert.throws(()=>residentialFinish('frame','oak',{color}),RangeError);
});

test('every residential option batches by key into a metric surface with the survey export maps',()=>{
  const library=finishLibrary(true),batch=construction(),group=new Group(),unique=new Set();
  try{
    for(const {key,color} of Object.values(residentialFinishes).flatMap(Object.values)){
      unique.add(key);
      batch.quad(key,color,[0,0,0],[1.2,0,0],[1.2,1.2,0],[0,1.2,0]);
    }
    batch.finish(group,library);
    assert.equal(group.children.length,unique.size);
    for(const o of group.children){
      const key=o.name.split(' · ').pop(),{map,aoMap,roughnessMap,normalMap,normalScale}=o.material;
      assert.ok(unique.has(key));
      const uv=o.geometry.attributes.uv;
      assert.equal(Math.abs(uv.getX(1)-uv.getX(0))+Math.abs(uv.getY(1)-uv.getY(0)),1,key);
      for(const t of [map,roughnessMap,normalMap]){
        assert.equal(t.image.data.length,4*128*128);
        assert.equal(t.wrapS,RepeatWrapping);
        assert.equal(t.wrapT,RepeatWrapping);
        assert.ok(t.generateMipmaps);
        assert.equal(t.colorSpace,t===map?SRGBColorSpace:NoColorSpace);
      }
      assert.equal(roughnessMap,aoMap);
      assert.equal(map,library.get(key).map);
      assert.equal(normalScale.x,architecture[key].bump);
    }
    // The two PVC pigments share a draw, with distinct tint per opening.
    const {color}=group.getObjectByName('Regional · pvc').geometry.attributes;
    assert.equal(color.count,8);
    assert.ok(color.getX(0)>color.getX(4));
  }finally{
    library.dispose();
    for(const o of group.children){o.material.dispose();o.geometry.dispose()}
  }
});

test('new surfaces keep relief when wet, preserve seed variation and distinguish mortar, oxide and crystal grain',()=>{
  const library=finishLibrary(true);
  try{
    for(const key of Object.keys(residentialProfiles)){
      const dry=library.get(key,{seed:5,wet:0}),rain=library.get(key,{seed:5,wet:1});
      assert.deepEqual(dry.normalMap.image.data,rain.normalMap.image.data,key);
      assert.notDeepEqual(dry.map.image.data,rain.map.image.data,key);
      assert.notDeepEqual(dry.map.image.data,library.get(key,{seed:6,wet:0}).map.image.data,key);
    }
    for(const key of ['brick','weathered']){
      const data=library.get(key).map.image.data;
      const count=data.filter((r,i)=>i%4===0&&r>data[i+1]+34).length;
      assert.ok(count>100&&count<128*128-100,key);
    }
    const clean=library.get('weathered',{wear:0}).map.image.data;
    assert.ok(clean.every((v,i)=>i%4!==0||v===clean[i+1]));
    const zinc=library.get('zinc'),pvc=library.get('pvc',{wear:architecture.zinc.wear});
    assert.deepEqual(zinc.normalMap.image.data,pvc.normalMap.image.data);
    assert.notDeepEqual(zinc.roughnessMap.image.data,pvc.roughnessMap.image.data);
    assert.ok(architecture.zinc.metalness>architecture.pvc.metalness);
  }finally{library.dispose()}
});
