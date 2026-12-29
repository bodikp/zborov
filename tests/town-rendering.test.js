import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {cameraMotion,motionFrame} from '../packages/renderer/diagnostics.js';
import {streetDaylight} from '../packages/renderer/lighting.js';
import {streetShadows} from '../packages/renderer/entrance-shadows.js';
import {settlementCover} from '../assets/ground/settlement.js';
import {applyVisibility,groundVisibility} from '../assets/materials/ground-visibility.js';

test('walk timing excludes pauses and stationary refinement, including after a lens change',()=>{
  const camera=new T.PerspectiveCamera(),changed=cameraMotion();
  assert.equal(changed(camera),false);
  camera.position.x+=2;
  camera.updateMatrixWorld();
  assert.equal(changed(camera),true);
  assert.equal(changed(camera),false);
  camera.fov=26;
  camera.updateProjectionMatrix();
  assert.equal(changed(camera),true);
  const metrics={frames:[]};
  for(const args of [[true,40],[true,56],[false,72],[true,1500],[true,2500,true],
    [true,9500],[true,9518]])motionFrame(metrics,...args);
  assert.deepEqual(metrics.frames,[16,18]);
});

test('daylight follows the same sky as reflections and stays fixed when shadows move',()=>{
  const scene=new T.Scene(),renderer={shadowMap:{}};
  const lighting=streetDaylight(renderer,scene,{settings:{software:false}},{centre:[3,4,5]});
  const sun=scene.children.find(o=>o.isDirectionalLight);
  const direction=()=>sun.position.clone().sub(sun.target.position);
  const morning=direction();
  assert.ok(morning.x>0);
  lighting.focus([171,11,-400],65);
  assert.ok(direction().equals(morning));
  renderer.shadowMap.needsUpdate=false;
  lighting.set(true);
  assert.ok(direction().x<0);
  assert.ok(renderer.shadowMap.needsUpdate);
  assert.notEqual(scene.backgroundRotation.y,0);
  assert.equal(scene.environmentRotation.y,scene.backgroundRotation.y);
  lighting.set(false);
  assert.ok(direction().equals(morning));
  assert.equal(scene.environmentRotation.y,0);
  const compact=new T.Scene();
  streetDaylight({shadowMap:{}},compact,{settings:{software:false},small:true},{centre:[0,0,0]}).focus([0,0,0],65);
  const shadow=compact.children.find(o=>o.isDirectionalLight).shadow;
  assert.equal(shadow.normalBias*shadow.mapSize.x,sun.shadow.normalBias*sun.shadow.mapSize.x);
});

test('stable shadow regions follow local elevations, entrances and oblique streets',()=>{
  const entrance={centre:[4,304,6],radius:18};
  const focus=streetShadows({entrances:[entrance],grade:(x,z)=>300+z/10});
  assert.equal(focus({x:3,y:303,z:6}),entrance);
  const eye={x:95,y:302,z:40};
  const first=focus(eye);
  assert.deepEqual(first.centre,[108,303.6,36]);
  assert.equal(focus({...eye,x:96}),first);
  assert.equal(focus(eye,true),undefined);
  assert.equal(focus({...eye,y:750}),undefined);
  const avenue=streetShadows({axis:{offset:5,slope:.5,height:2}});
  assert.deepEqual(avenue({x:20,y:4,z:61}).centre,[35,2,60]);
});

test('settlement planting follows survey coordinates and keeps roads, water and walls clear',()=>{
  const sample=settlementCover({
    height:(x,z)=>x/10,grid:(x,z)=>[x-100,z],noise:()=>.5,
    water:[{a:[0,0],b:[0,8],r:2}],roads:[{a:[10,0],b:[10,20],r:2}],
    lots:[{at:[22,2],width:4,depth:10,yaw:Math.PI/2}],
    trees:[{x:50,z:2,h:8}],beds:[[9,3]],blocked:({x})=>x===15
  });
  assert.equal(sample(101,2).cover,undefined);
  assert.equal(sample(103,2).cover,'bank');
  assert.equal(sample(109,2).cover,undefined);
  assert.equal(sample(115,2).cover,undefined);
  assert.equal(sample(126,2).cover,undefined);
  assert.equal(sample(128,2).cover,'yard');
  assert.equal(sample(128,2).height,12.8-.005);
  assert.equal(sample(150,2).cover,undefined);
  assert.equal(sample(151,2).cover,'forest');
  assert.equal(sample(165,2).cover,undefined);
});

test('indirect ground shade respects metre scale and repeated edges do not compound',()=>{
  const grid={width:40,height:40,x0:-10,z0:-10,scaleX:2,scaleZ:2,slope:.25};
  const {shade,map}=groundVisibility(grid);
  const point=[1.25+.25*3.25,3.25];
  shade(point,point,2,.6);
  const pixels=map.image.data;
  assert.equal(pixels[22+26*40],102);
  shade(point,point,2,.6);
  assert.equal(pixels[22+26*40],102);
  assert.equal(pixels[28+26*40],255);
  const mesh=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial());
  mesh.geometry.setAttribute('position',new T.Float32BufferAttribute([point[0],4,point[1]],3));
  applyVisibility(mesh,map,grid);
  const uv=mesh.geometry.attributes.uv1;
  assert.ok(Math.abs(uv.getX(0)*40-22.5)<1e-5);
  assert.ok(Math.abs(uv.getY(0)*40-26.5)<1e-5);
  assert.equal(mesh.material.aoMap,map);
  mesh.geometry.dispose();mesh.material.dispose();map.dispose();
});
