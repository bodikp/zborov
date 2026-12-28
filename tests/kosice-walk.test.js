import {test} from 'node:test';
import assert from 'node:assert/strict';
import {streetPose,stops,walkLength,portalFocus} from '../apps/asset-lab/kosice-walk.js';
import {Vector3} from 'three';

test('the continuous walk returns to the west front at a steady eye height',()=>{
  assert.equal(stops.at(-1).metres,walkLength);
  assert.deepEqual(streetPose(-1),streetPose(0));
  assert.deepEqual(streetPose(walkLength+1),streetPose(walkLength));
  const distance=(p,q)=>new Vector3(...p).distanceTo(new Vector3(...q));
  const first=streetPose(stops[1].metres),last=streetPose(walkLength);
  assert(distance(first.eye,last.eye)<1e-6);
  assert(distance(first.target,last.target)<1e-6);
  for(let m=.25;m<walkLength;m+=.25){
    const a=streetPose(m-.25),b=streetPose(m);
    assert(Math.abs(b.eye[1]-1.66)<1e-6);
    assert(Math.abs(distance(a.eye,b.eye)-.25)<.012);
    assert(distance(b.eye,b.target)>2);
    const dir=v=>new Vector3(...v.target).sub(new Vector3(...v.eye)).normalize();
    assert(dir(a).angleTo(dir(b))<.14);
  }
});

test('the walk narrows the shadow map only around the three doorways',()=>{
  const focus=m=>portalFocus(new Vector3(...streetPose(m).eye));
  const near=[];
  for(let m=0;m<walkLength;m+=.25){
    const p=focus(m);
    if(p&&p!==near.at(-1))near.push(p);
  }
  assert.deepEqual(near.map(p=>p.centre),[
    [16,4,-9.5],[38.7,4,-25.4],[38.6,4,11.7],[16,4,-9.5]
  ]);
  for(const i of [0,2,4,5,6,8])assert.equal(focus(stops[i].metres),undefined);
});

test('the path clears each lamp post on the two mapped approaches',async()=>{
  const {portalLamps,choirLamps,tramLamps}=await import('../places/sk/localities/kosice/plan.js');
  assert.equal(portalLamps.length,6);
  const posts=[...portalLamps,...choirLamps,...tramLamps];
  for(let m=0;m<walkLength;m+=.05){
    const [x,,z]=streetPose(m).eye;
    for(const [u,v] of posts)assert(Math.hypot(u-x,v-z)>.85);
  }
});

test('Košice focuses during a walk and restores the street for reflections and distant views',async()=>{
  const {shadowRegion}=await import('../apps/asset-lab/entrance-shadows.js');
  let walking=true;
  const model={shadowFocus:eye=>walking&&portalFocus(eye)};
  const eye=new Vector3(12,1.66,-9);
  const first=shadowRegion(model,eye);
  assert.equal(first.radius,23);
  assert.equal(shadowRegion(model,eye.setX(14)),first);
  assert.equal(shadowRegion(model,eye,true),undefined);
  assert.equal(shadowRegion(model,eye.clone().setX(-50)),undefined);
  walking=false;
  assert.equal(shadowRegion(model,eye),undefined);
});

test('the route stays outside the church chains and clear of the north planters',async()=>{
  const {northUrns}=await import('../assets/scenes/kosice.js');
  const {churchChains}=await import('../places/sk/localities/kosice/plan.js');
  for(let m=0;m<walkLength;m+=.05){
    const [x,,z]=streetPose(m).eye;
    for(const [u,v,scale] of northUrns)assert(Math.hypot(u-x,v-z)>.51*scale+.85);
    for(const run of churchChains)for(let i=1;i<run.length;i++){
      const [a,b]=run[i-1],dx=run[i][0]-a,dz=run[i][1]-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      assert(Math.hypot(x-a-t*dx,z-b-t*dz)>.85);
    }
  }
});

test('each entrance stop frames the threshold and both leaves',()=>{
  for(const [index,x,z] of [[1,16,-9.5],[3,38.7,-25.4],[7,38.6,11.9]]){
    const {eye,target,fov}=streetPose(stops[index].metres);
    const pitch=([a,b,c])=>Math.atan2(b-eye[1],Math.hypot(a-eye[0],c-eye[2]));
    for(const h of [.15,4.05]){
      const angle=Math.abs(pitch([x,h,z])-pitch(target));
      assert(angle<fov*Math.PI/360,stops[index].name+' at height '+h);
    }
  }
});
