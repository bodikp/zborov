import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Raycaster,Vector3} from 'three';
import {construction} from '../assets/architecture/batch.js';
import {southSteps,landingEdges} from '../assets/architecture/ke-elisabeth-steps.js';
import {elisabethRoof} from '../assets/materials/elisabeth-roof.js';

test('the east street meets the foot of the pierced rail above the lower court',()=>{
  const batch=construction(),group=new Group();
  southSteps(batch);
  landingEdges(batch);
  batch.finish(group);
  group.updateMatrixWorld();
  const x=75.19,z=.87,dx=2.43,dz=9.52,length=Math.hypot(dx,dz);
  const ray=(t,y,d,dir)=>new Raycaster(
    new Vector3(x+t*dx+d*dz/length,y,z+t*dz-d*dx/length),dir,0,2
  ).intersectObject(group);
  const down=new Vector3(0,-1,0),inward=new Vector3(-dz/length,0,dx/length);
  for(const i of [3,10,17]){
    const t=(i+.5)/21;
    assert(Math.abs(ray(t,1,.46,down)[0].point.y)<.001);
    assert(Math.abs(ray(t,1,-.46,down)[0].point.y+.9)<.001);
    assert(ray(t,.84,.46,inward).length);
    assert.equal(ray(t,.38,.46,inward).length,0);
    assert(ray(t,-.39,.46,inward).length);
  }
});

test('the cross and three-dot shield alternate on the same course',()=>{
  const n=512,field=()=>new Uint8ClampedArray(n*n*4);
  const {rgb}=elisabethRoof({n,rgb:field(),normal:field(),ormh:field()});
  const sample=(u,v)=>{
    const i=4*(Math.round(n*(v+.51)/60)*n+Math.round(n*(u+(v%2)*.5)/96));
    return rgb.slice(i,i+3);
  };
  for(const [u,v] of [[0,24],[0,31],[2,33],[3,29]])assert(Math.min(...sample(u,v))>140);
  const [r,,b]=sample(48,31);
  assert(b>r);
  const [gold,,blue]=sample(46,32);
  assert(gold>blue*2);
});

test('cathedral ashlar keeps the original tower lining independent',async()=>{
  const {civicLibrary}=await import('../assets/materials/civic.js');
  const {partAt}=await import('../assets/architecture/batch.js');
  const batch=construction({exteriorFinishes:new Set(['dressedCourse'])});
  const wall=(path,z)=>{
    batch.part('cathedral.'+path);
    batch.quad('dressedCourse',0xffffff,[0,0,z],[4.8,0,z],[4.8,4,z],[0,4,z]);
  };
  wall('exterior.apse',0);
  wall('interior.tower.sigismund',1);
  wall('exterior.west',2);
  const group=new Group(),library=civicLibrary();
  group.name='St Elisabeth';
  batch.finish(group);
  try{
    library.apply(group);
    const [outer,inner]=group.children;
    assert.equal(group.children.length,2);
    assert.equal(partAt({object:outer,faceIndex:2}),'cathedral.exterior.west');
    assert.equal(partAt({object:inner,faceIndex:0}),'cathedral.interior.tower.sigismund');
    assert.notEqual(outer.material.map,inner.material.map);
    assert.equal(inner.material.map.image.width,512);
    for(const [m,repeat] of [[outer,.25],[inner,1]]){
      assert.equal(m.geometry.attributes.uv.getX(1),repeat);
    }
  }finally{
    library.dispose();
  }
});
