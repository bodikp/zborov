import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,NoColorSpace,RepeatWrapping,SRGBColorSpace} from 'three';
import {construction} from '../assets/architecture/batch.js';
import {frame,facade} from '../assets/architecture/components.js';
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

for(const wall of ['skim','limewash'])test(wall+' façades keep sill height and splash local to the wall and leave trim dry',()=>{
  const batch=construction(),library=finishLibrary(true),root=frame(batch);
  for(const h of [0,18]){
    const t=root.at(h,h,h,Math.PI/4);
    facade(t,5,-.2,3,[{x:0,y:1.6,w:1.3,h:1,skip:true},{x:1.7,y:2,w:.7,h:.8}],{
      wall,base:.4,exterior:true,grade:()=>0,seed:String(h),weatherSpacing:.58
    });
    t.pane(wall,0xffffff,0,3.1,.1,5,.2);
  }
  const group=batch.finish(new Group(),library);
  const mesh=group.getObjectByName('Regional · '+wall);
  const {coatPosition,sillRange,coatSettings,position}=mesh.geometry.attributes;
  const wet=new Set(),grain=new Map();
  for(let i=0;i<position.count;i++){
    const y=position.getY(i);
    if(coatSettings.getZ(i)>0){
      const level=y>10?18:0;
      // Both rotated walls use the actual distance along the face, with
      // a single grain setting on both sides of every opening.
      const x=position.getX(i)-level,z=position.getZ(i)-level;
      assert(Math.abs(Math.abs(sillRange.getX(i))-Math.hypot(x,z))<.00001);
      if(!grain.has(level))grain.set(level,coatSettings.getX(i));
      assert.equal(coatSettings.getX(i),grain.get(level));
    }
    if(sillRange.getW(i)<0){
      assert(Math.abs(coatPosition.getW(i)-(2-.4-.086-.4))<.0001);
      assert(Math.abs(sillRange.getY(i)-1.24)<.0001);
      assert(Math.abs(sillRange.getZ(i)-2.16)<.0001);
      wet.add(y>10);
    }
    if(Math.abs(y%18-3.2)<.0001)assert.equal(coatSettings.getZ(i),0);
  }
  assert.equal(wet.size,2);
  assert.equal(new Set(grain.values()).size,2);
  const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>',uniforms:{}};
  mesh.material.onBeforeCompile(shader);
  assert(!shader.uniforms.sillEnds);
  assert.match(shader.fragmentShader,/sillTrace/);
  assert.equal(shader.fragmentShader.includes('float tide='),wall==='limewash');
  assert.equal(shader.fragmentShader.includes('float flow='),wall==='limewash');
  assert.equal(mesh.material.normalScale.x,wall==='limewash'?.3:architecture.skim.bump);
  assert.equal(shader.fragmentShader.includes('float broken='),wall==='limewash');
  group.children.forEach(o=>{o.geometry.dispose();o.material.dispose()});
  library.dispose();
});

test('shed planks align over wall cuts and retain the opening',()=>{
  const batch=construction();
  facade(frame(batch),4,0,3,[{x:0,y:1.4,w:1,h:1,skip:true}],{
    wall:'joinery',exterior:true,base:.22,grade:()=>0,seed:'cladding'
  });
  const group=batch.finish(new Group());
  const {position:p,uv}=group.getObjectByName('Regional · upright').geometry.attributes;
  const joints=new Map();
  for(let i=0;i<p.count;i+=4){
    const l=p.getX(i),r=p.getX(i+1),y=(p.getY(i)+p.getY(i+2))/2;
    if(y>.9&&y<1.9)assert(r<=-.49999||l>=.49999);
    if(l<-.5&&r<-.5)assert(Math.abs((uv.getX(i)-uv.getX(i+1))*10-1)<1e-5);
    const k=r.toFixed(4);
    if(!joints.has(k))joints.set(k,new Set());
    joints.get(k).add(y<.9?'below':y>1.9?'above':'middle');
  }
  assert([...joints.values()].filter(s=>s.size===3).length>12);
  group.children.forEach(o=>{o.geometry.dispose();o.material.dispose()});
});
