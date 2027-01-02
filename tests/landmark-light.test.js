import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {buildZborovLandmarks,landmarkIds,frames,closedDoors} from '../packages/world/heritage.js';
import {at,angle,k} from '../packages/world/atlas.js';
import {charts,resolution} from '../assets/lighting/panels.js';
import register from '../assets/lighting/register.js';
import {metricUV,finishLibrary} from '../assets/materials/architecture.js';

const groups=buildZborovLandmarks({year:2026});

test('each isolated building matches its own Cycles receivers, colour, topology and atlas',async()=>{
  for(const [i,id] of landmarkIds.entries()){
    const {signature,panels,height}=charts(groups[i]);
    assert.deepEqual(register[id],{signature,charts:panels.length,resolution},id+' needs npm run bake:landmarks');
    assert.ok(height<=resolution);
    const image=await loadImage('assets/lighting/'+id+'.png');
    assert.equal(image.width,resolution);
    assert.equal(image.height,resolution);
    const ctx=createCanvas(resolution,resolution).getContext('2d');
    ctx.drawImage(image,0,0);
    const pixels=ctx.getImageData(0,0,resolution,resolution).data;
    const used=new Uint8Array(resolution*resolution);
    let lit=0,dark=0;
    for(const {x,y,w,h,i,uv} of panels){
      assert.ok(uv[i]*resolution>x+.5 && uv[i+4]*resolution<x+w-.5);
      assert.ok(uv[i+1]*resolution>y+.5 && uv[i+5]*resolution<y+h-.5);
      for(let r=y;r<y+h;r++)for(let c=x;c<x+w;c++){
        const k=r*resolution+c;
        assert.equal(used[k]++,0,'overlapping light charts');
        if(pixels[4*k]>100)lit++;
        if(pixels[4*k]<60)dark++;
      }
    }
    assert.ok(lit>50000&&dark>50000,'missing illumination range in '+id);
  }
});

test('parish doors transmit light and the swept carving and brass have finite surface normals',()=>{
  for(const i of [2,3]){
    const door=closedDoors(frames[i],i);
    const pane=door.children.find(o=>o.name.endsWith(' · glass'));
    assert.ok(pane.material.transparent && !pane.material.depthWrite);
    assert.ok(pane.material.opacity>0 && pane.material.opacity<1);
    assert.equal(pane.material.userData.clearPane,i===2);
  }
  const strips=new Set();
  groups[2].traverse(m=>{
    if(!m.isMesh||!m.geometry.userData.strips)return;
    const {normal,position}=m.geometry.attributes;
    assert.equal(normal.count,position.count);
    assert.ok(normal.array.every(Number.isFinite)&&position.array.every(Number.isFinite));
    strips.add(m.name.split(' · ').pop());
  });
  assert.ok(strips.has('gilt')&&strips.has('plain'));
});

test('the closed chapel door clears the marble threshold at its first board seam',()=>{
  const [u,v,h,a]=frames[3],[x,z]=at(u,v);
  const front=new T.Vector3(0,0,1).applyAxisAngle(new T.Vector3(0,1,0),angle+a);
  const eye=new T.Vector3(x,h+.16,z).addScaledVector(front,5/Math.sqrt(k));
  const ray=new T.Raycaster(eye,front.clone().negate());
  const [hit]=ray.intersectObject(closedDoors(frames[3],3));
  assert.ok(hit&&5-hit.distance*Math.sqrt(k)>3.55*Math.cos(Math.PI/8));
});

test('St Sophia separates trim, paving and gallery without splitting a daylight chart',()=>{
  const mesh=groups[1].children.find(m=>m.geometry.attributes.surfaceRole);
  const {surfaceRole:role,position}=mesh.geometry.attributes;
  assert.equal(role.count,position.count);
  assert.deepEqual(new Set(role.array),new Set([0,1,2]));
  for(let i=0;i<role.count;i+=4){
    for(let j=1;j<4;j++)assert.equal(role.getX(i+j),role.getX(i));
  }
});

test('the tile height follows the slope and does not include lateral hip taper',()=>{
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0, 6,0,0, 4,3,4, 2,3,4],3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(8),2));
  metricUV(geo);
  assert.equal(geo.attributes.uv.getX(1),5);
  for(const i of [2,3])assert.ok(Math.abs(1.2*geo.attributes.uv.getY(i)-5)<1e-6);
});

test('physical surface maps keep survey paint, shader details and lighting coordinates',()=>{
  const kit=finishLibrary(true);
  const roofs=groups.slice(0,2).map(g=>g.children.find(m=>m.name.endsWith(' · tile')));
  for(const m of roofs){
    const before=m.geometry.attributes.color,prior=m.material.onBeforeCompile;
    kit.apply(m,'clay');
    assert.equal(m.geometry.attributes.color,before);
    assert.equal(m.material.onBeforeCompile,prior);
    assert.equal(m.material.map.colorSpace,T.SRGBColorSpace);
    assert.equal(m.material.normalMap.colorSpace,T.NoColorSpace);
    assert.equal(m.material.roughnessMap,m.material.aoMap);
    assert.equal(m.material.normalMap.image.width,128);
  }
  assert.equal(roofs[0].material.map,roofs[1].material.map);
  let releases=0;
  roofs[0].material.normalMap.addEventListener('dispose',()=>releases++);
  kit.dispose();
  assert.equal(releases,1);
});

test('loading one Zborov landmark preserves its camera index and baked light charts',()=>{
  for(const [i,id] of landmarkIds.entries()){
    const selected=buildZborovLandmarks({year:2026,ids:[id]});
    assert.equal(selected.length,landmarkIds.length);
    assert.deepEqual(selected.map(Boolean),landmarkIds.map(key=>key===id));
    const {signature,panels}=charts(selected[i]);
    assert.deepEqual({signature,charts:panels.length,resolution},register[id],id);
  }
});

test('the village uses the calibrated parish with folded doors and the same static receivers',async()=>{
  const village={groups:[]};
  assert.throws(()=>buildZborovLandmarks({year:2026,village,ids:['chapel']}),/complete landmark set/);
  await import('../packages/world/setup.mjs');
  village.groups=Array.from({length:3},()=>new T.Group());
  buildZborovLandmarks({year:2026,village});
  const {church,chapel,doors}=village.parish;
  assert.deepEqual(new Set(doors.children.map(m=>m.userData.role)),new Set(['leftFolded','innerFolded','rightFolded']));
  for(const [i,root] of [[2,church],[3,chapel]]){
    assert.equal(root.parent,village.groups[2]);
    assert.equal(charts(root).signature,charts(groups[i]).signature);
    const batches=g=>{
      const rows=[];
      g.traverse(m=>{if(m.isMesh)rows.push([m.name,m.geometry.attributes.position.array,m.geometry.index.array,m.geometry.attributes.color.array])});
      return rows;
    };
    assert.deepEqual(batches(root),batches(groups[i]));
  }
  assert.throws(()=>buildZborovLandmarks({year:2026,ids:['other']}),/Unknown Zborov landmark/);
});
