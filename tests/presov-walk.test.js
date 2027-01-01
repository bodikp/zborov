import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,Triangle,Box3,Raycaster} from 'three';
import {compose} from '../assets/scenes/presov.js';
import {trees} from '../places/sk/localities/presov/plan.js';
import {distance,stops,walkAt} from '../packages/world/presov-walk.js';

test('Hlavná walk reaches both churches and the palace without clipping the street',()=>{
  assert.equal(stops.at(-1).at,distance);
  assert.ok(distance>280);
  for(const s of stops){
    const {eye}=walkAt(s.at);
    assert.ok(new Vector3(...eye).distanceTo(new Vector3(s.x,s.y,s.z))<1e-6);
  }
  // Sample the centreline every 20 cm. Bin the lower meshes against
  // samples in plan, then check the clearance in three dimensions.
  const bins=new Map(),key=(x,z)=>Math.floor(x)*1000+Math.floor(z);
  let prev;
  for(let n=0;n<=Math.ceil(distance*5);n++){
    const {eye:[x,y,z],target}=walkAt(n/5);
    const dir=new Vector3(...target).sub(new Vector3(x,y,z)).normalize();
    assert.ok(!prev||prev.angleTo(dir)<.16,'Sharp turn at '+n/5);
    prev=dir;
    for(const [a,b] of trees)assert.ok(Math.hypot(x-a,z-b)>.62,'Tree at '+n/5);
    const id=key(x,z);
    if(!bins.has(id))bins.set(id,[]);
    for(const h of [.45,1,1.55])bins.get(id).push({p:new Vector3(x,h,z),m:n/5});
  }
  const model=compose({materials:false});
  try{
    const tri=new Triangle(),box=new Box3(),near=new Vector3(),verts=[tri.a,tri.b,tri.c];
    const blocked=new Map();
    for(const group of Object.values(model.parts)){
      if(group===model.parts.Trees)continue;
      group.updateMatrixWorld(true);
      group.traverse(o=>{
        if(!o.isMesh)return;
        const g=o.geometry;
        for(let i=0;i<g.index.count;i+=3){
          for(let k=0;k<3;k++)verts[k].fromBufferAttribute(g.attributes.position,g.index.getX(i+k)).applyMatrix4(o.matrixWorld);
          box.setFromPoints(verts);
          if(box.min.y>1.85||box.max.y<.15)continue;
          box.expandByScalar(.3);
          for(let x=Math.floor(box.min.x);x<=box.max.x;x++)for(let z=Math.floor(box.min.z);z<=box.max.z;z++){
            for(const {p,m} of bins.get(key(x,z))??[]){
              if(!box.containsPoint(p)||tri.closestPointToPoint(p,near).distanceTo(p)>=.3)continue;
              blocked.set(o.name+' '+Math.round(m),near.toArray().map(v=>v.toFixed(2)));
            }
          }
        }
      });
    }
    assert.deepEqual([...blocked],[]);
    // The opening view and entrance stops should look past the lamps,
    // trees and frontage props to the intended building.
    const targets=new Map([
      ['Južný park','mikulas'],['Sv. Mikuláš · Juh','mikulas'],
      ['Sv. Mikuláš · Západ','mikulas'],['Svätá Trojica','trojica'],
      ['Hlavná · 86','palac'],['Rákociho palác','palac']
    ]);
    model.group.updateMatrixWorld(true);
    for(const [name,id] of targets){
      const {eye,target}=walkAt(stops.find(s=>s.name===name).at);
      const from=new Vector3(...eye),direction=new Vector3(...target).sub(from).normalize();
      const hit=new Raycaster(from,direction,.075,120).intersectObject(model.group,true)[0];
      assert.equal(hit?.object.parent.userData.assetId,'landmark.sk.presov.'+id,name);
    }
  }finally{model.dispose()}
});
