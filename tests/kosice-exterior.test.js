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
