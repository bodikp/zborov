import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {landmarks,landmarkIds} from '../packages/world/heritage.js';
import {charts,resolution} from '../assets/lighting/panels.js';
import register from '../assets/lighting/register.js';
import {metricUV,finishLibrary} from '../assets/materials/architecture.js';

const groups=landmarkIds.map(()=>new T.Group());
landmarks({},groups,[],true,true);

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
