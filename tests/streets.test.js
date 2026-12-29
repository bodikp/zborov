import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {streetStudies} from '../assets/scenes/streets.js';
import {landscape} from '../assets/scenes/landscapes.js';
import {streetSurface} from '../assets/scenes/street-surface.js';
import {frontages} from '../assets/scenes/frontages.js';
import {createGroundCover} from '../assets/ground/field.js';

test('street profiles separate the house side, grassy shoulder and water',()=>{
  for(const d of streetStudies){
    const l=landscape(d);
    assert.deepEqual(l.lots,landscape(d).lots);
    assert.equal(l.entries.length,d.count);
    assert.ok(l.entries.every(t=>Math.abs(t.x-l.route(t.z))>d.half && Math.abs(t.x)<=d.width/2 && t.y===l.sample(t.x,t.z).height));
    assert.equal(l.sample(l.route(d.walk[1])+d.walk[0],d.walk[1]).cover,null);
    for(let j=-272;j<=272;j++){
      const z=j/4, x=l.route(z);
      const at=u=>l.sample(x+u,z);
      for(const k of [0,1]){
        const bands=l.bands(k,z);
        assert.equal(bands[0][0],d.half);
        assert.equal(bands.at(-1)[0],78);
        for(let i=1;i<bands.length;i++)assert.ok(bands[i][0]>bands[i-1][0]);
      }
      assert.equal(at(0).material,'road');
      assert.equal(at(0).cover,null);
      if(d.id==='bend')assert.equal(at(-d.half-5.6).material,'water');
      if(d.id!=='snp'){
        for(let u=d.half+.17;u<d.half+d.widths[1];u+=.17){
          assert.equal(at(u).material,d.id==='bend'?'concrete':'pavers');
          assert.equal(at(u).cover,null);
        }
      }
    }
    for(const lot of l.lots){
      const {k,from,to,drive,side}=lot;
      assert.ok(lot.lo<from&&lot.hi>to);
      assert.ok(l.cross(k,drive).rise<=.01401);
      const apron=l.sample(l.route(drive)+side*(lot.wall+.3),drive);
      assert.equal(apron.material,lot.apron);
      for(const z of [from,to]){
        const u=side*(d.half+.2);
        assert.ok(Math.abs(l.elevation(l.route(z)+u,z-1e-5)-l.elevation(l.route(z)+u,z+1e-5))<.0001);
      }
    }
  }
});

test('rendered surfaces span every road, with clear paved walks and complete verge masks',async()=>{
  for(const def of streetStudies){
    const root=new T.Group(),layout=landscape(def);
    await streetSurface(root,layout,true);
    if(def.id==='bend'){
      const water=root.getObjectByName('Street · water');
      const {position,uv,streamBed}=water.geometry.attributes;
      assert.equal(streamBed.count,position.count);
      let shallow=0,deep=0;
      for(let i=0;i<position.count;i++){
        const z=position.getZ(i),x=layout.route(z)-position.getX(i);
        const depth=position.getY(i)-layout.cross(0,z).y(x);
        assert(Math.abs(streamBed.getY(i)-depth)<.0001);
        assert(Math.abs(streamBed.getX(i)-uv.getX(i)*5.54)<.0001);
        if(depth>0&&depth<.1)shallow++;
        if(depth>.3)deep++;
      }
      assert(shallow&&deep);
      const mirror=streamReflection(root,0);
      const shader={...T.ShaderLib.phong,uniforms:{}};
      water.material.onBeforeCompile(shader);
      assert.match(shader.vertexShader,/vBed=streamBed/);
      assert.match(shader.fragmentShader,/mix\(streamBody,reflected,reflection\)/);
      mirror.dispose();
      assert.equal(water.material.customProgramCacheKey(),'stream-surface-bed');
    }
    const ray=new T.Raycaster(),hits=[];
    // Sample actual triangles, including drive thresholds and the curb lip.
    for(const z of [12.55, 1.31, -26.22, ...layout.stops.filter(z=>Math.abs(z)<21).map(z=>z+.0001)]){
      for(const dx of [-def.half-.04,-.002,def.half-.017,def.half+.011,def.half+.47,def.half+1.19]){
        ray.set(new T.Vector3(layout.route(z)+dx,4,z),new T.Vector3(0,-1,0));
        hits.length=0;
        ray.intersectObjects(root.children,false,hits);
        assert.ok(hits.length,def.id+' gap at '+[dx,z]);
        assert.ok(Math.abs(hits[0].point.y-layout.elevation(layout.route(z)+dx,z))<.032);
      }
    }
    if(def.id==='snp')assert.ok(layout.masks.has('lattice')&&layout.masks.has('track'));
    frontages(root,layout,true);
    const grass=createGroundCover({sample:layout.sample,cpu:true});
    const eye={position:new T.Vector3(...def.start.slice(0,3))};
    grass.update(eye);
    assert.ok(grass.stats.blades>0);
    for(const mesh of grass.root.children){
      const a=mesh.instanceMatrix.array;
      for(let i=0;i<mesh.count;i++)assert.ok(layout.sample(a[i*16+12],a[i*16+14]).cover);
    }
    grass.update(eye,0,0,0);
    assert.equal(grass.stats.blades,0);
    grass.dispose();
    root.traverse(m=>{
      if(!m.isMesh)return;
      assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
      if(m.isInstancedMesh)assert.ok(m.instanceMatrix.array.every(Number.isFinite));
    });
  }
});

import {views} from '../tools/street-samples.mjs';
import {streetLight} from '../assets/scenes/street-light.js';
import {streamReflection} from '../assets/scenes/stream.js';

test('mapped baseline covers all named roads with two street-aligned poses each',()=>{
  const shots=views();
  assert.deepEqual(shots,views());
  const names=new Set(shots.map(s=>s.name));
  assert.equal(names.size,21);
  for(const name of names)assert.equal(shots.filter(s=>s.name===name).length,2);
  for(const {pose:[eye,target],width,offset} of shots){
    assert.ok(offset<width/2);
    assert.ok(Math.hypot(eye[0]-target[0],eye[1]-target[1])>8);
  }
});

test('street occlusion stays local, respects rotated instances and has a live comparison control',()=>{
  const root=new T.Group();
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),1);
  mesh.name='Frontage · wall';
  mesh.setMatrixAt(0,new T.Matrix4().makeRotationY(Math.PI/2).scale(new T.Vector3(6,2,1)).setPosition(4,1,0));
  root.add(mesh);
  const volume=streetLight(root,2.45);
  const {data,width,height,depth}=volume.image;
  assert.equal(data.length,4194304);
  const voxel=(x,z)=>data[(Math.floor((z+40)*depth/80)*height+12)*width+Math.floor((x+20)*width/40)];
  assert.equal(voxel(4,2),255);
  assert.equal(voxel(2,0),0);
  const shader={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <opaque_fragment>'};
  mesh.material.onBeforeCompile(shader);
  volume.userData.amount.value=0;
  assert.equal(shader.uniforms.amount.value,0);
  assert.equal(shader.uniforms.streetVolume.value,volume);
  volume.dispose();
});

test('river pass reflects the eye, avoids feedback and restores state even when the draw fails',()=>{
  const scene=new T.Scene(),water=new T.Mesh(new T.PlaneGeometry(),new T.MeshPhongMaterial());
  assert.equal(streamReflection(scene,-2),undefined);
  water.name='Street · water';scene.add(water);
  const stream=streamReflection(scene,-2);
  const camera=new T.PerspectiveCamera(65,1.6,.055,6500);
  camera.position.set(-2,2,11);camera.lookAt(0,0,-4);
  let current=null,calls=0,broken=false;
  const r={shadowMap:{autoUpdate:true},getRenderTarget:()=>current,setRenderTarget:t=>{current=t},
    render:(sc,mirror)=>{
      assert.equal(sc,scene);
      assert.ok(current&&mirror.projectionMatrix.elements.every(Number.isFinite));
      assert.equal(water.visible,false);
      assert.equal(mirror.position.y,-6);
      calls++;
      if(broken)throw Error('interrupted');
    }};
  stream.draw(r,scene,camera,'A');stream.draw(r,scene,camera,'A');
  assert.equal(calls,1);
  stream.draw(r,scene,camera,'B');
  assert.equal(calls,2);
  camera.position.x+=1;broken=true;
  assert.throws(()=>stream.draw(r,scene,camera,'B'),/interrupted/);
  assert.ok(water.visible&&r.shadowMap.autoUpdate);
  assert.equal(current,null);
  // A failed capture has overwritten the projection. Returning to the
  // previous pose must refresh its texture, even with the same sky.
  broken=false;camera.position.x-=1;
  stream.draw(r,scene,camera,'B');
  assert.equal(calls,4);
  stream.dispose();
});

test('local water reflections track a changing level and fall back without stale imagery',()=>{
  const scene=new T.Scene(),water=new T.Mesh(new T.PlaneGeometry(),new T.MeshStandardMaterial());
  water.name='Street · water';scene.add(water);
  const stream=streamReflection(scene,0);
  const shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
  water.material.onBeforeCompile(shader);
  const {mirrorStrength,mirrorLevel}=shader.uniforms;
  const camera=new T.PerspectiveCamera(55,1.6,.05,6500);
  camera.position.set(0,4,7);camera.lookAt(0,0,0);
  const eye=[],r={shadowMap:{autoUpdate:false,needsUpdate:true},
    setRenderTarget(){},getRenderTarget(){return null},
    render:(s,c)=>{
      assert.equal(r.shadowMap.needsUpdate,false);
      eye.push(c.position.y);
    }};
  stream.draw(r,scene,camera,'summer',-1,.65);
  assert.equal(r.shadowMap.needsUpdate,true);
  assert.equal(mirrorStrength.value,.65);
  // The reflected image must cover the full viewport plus ripple displacement.
  const corner=new T.Vector3(1,-1,0).unproject(camera);
  const point=camera.position.clone().lerp(corner,(-1-camera.position.y)/(corner.y-camera.position.y));
  const uv=point.applyMatrix4(shader.uniforms.project.value);
  assert(Math.abs(Math.abs(uv.x)-.82)<1e-6&&Math.abs(Math.abs(uv.y)-.82)<1e-6);
  assert.equal(mirrorLevel.value,-1);
  stream.draw(r,scene,camera,'summer',-2);
  assert.equal(mirrorLevel.value,-2);
  assert.deepEqual(eye,[-6,-8]);
  stream.disable();
  assert.equal(mirrorStrength.value,0);
  stream.draw(r,scene,camera,'summer',-2);
  assert.equal(mirrorStrength.value,1);
  stream.draw(r,scene,camera,'summer',5);
  assert.equal(mirrorStrength.value,0);
  stream.draw(r,scene,camera,'summer',-2,0);
  assert.equal(mirrorStrength.value,0);
  assert.equal(eye.length,2);
  stream.dispose();
  assert.equal(water.material.customProgramCacheKey(),'stream-surface');
});
