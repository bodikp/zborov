import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Raycaster,Vector3} from 'three';
import {vehicle} from '../assets/vehicles/transport.js';

for(const [key,length] of [['wagon',5.41],['handcart',2.39],['roadster',1.827]]){
  test(key+' is grounded, metre-scale and batched by finish',()=>{
    const root=vehicle(key);
    const {min,max}=new Box3().setFromObject(root,true);
    assert.ok(Math.abs(min.y)<.002,min.y);
    assert.ok(Math.abs(max.x-min.x-length)<.05,max.x-min.x);
    assert.ok(root.children.length<=10);
    for(const mesh of root.children){
      assert.ok(mesh.castShadow && mesh.receiveShadow);
      assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
    }
  });
}

// Compare measured contact points, not the nominal generator parameters.
const checks = [
  // body length, width (without mirrors), height, wheelbase, rear coupling allowance
  ['ro',10.4,2.5,2.97,5.4,.26],
  ['rto',10.52,2.5,2.9,5.45,.29],
  ['c734',11.055,2.5,3.165,5.6,0],
  ['tr14',11.34,2.5,3.41,5.42,0],
  ['s1203',4.52,1.8,1.9,2.32,0]
];
for(const [key,length,width,height,wheelbase,hitch] of checks){
  test(key+' meets the technical envelope with four grounded tyres',()=>{
    const root=vehicle(key);
    const {min,max}=new Box3().setFromObject(root,true);
    assert.ok(Math.abs(min.y)<.001 && Math.abs(max.y-height)<.001);
    // Allow protruding hardware such as the front bumper and pole retrievers.
    assert.ok(Math.abs(min.x+length/2+hitch)<.07 && Math.abs(max.x-length/2)<.07);
    const shell=root.children.filter(m=>['ivory','enamel'].includes(m.name));
    const halfWidth=Math.max(...shell.map(m=>new Box3().setFromObject(m,true).max.z));
    assert.ok(Math.abs(halfWidth-width/2)<.06);
    const p=root.children.find(m=>m.name==='tyres').geometry.attributes.position;
    for(const s of [-1,1]){
      const points=[];
      for(let i=0;i<p.count;i++)if(p.getZ(i)*s>0&&p.getY(i)<.0001)points.push(p.getX(i));
      assert.ok(Math.abs(Math.max(...points)-Math.min(...points)-wheelbase)<.001);
    }
    for(const mesh of root.children){
      assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
      assert.ok(mesh.geometry.attributes.normal.array.every(Number.isFinite));
      if(['headlamp lens','indicator','stop light'].includes(mesh.name)){
        // After batching identical fittings share vertices. Reject repeated
        // faces even if the second triangle starts at another vertex.
        const indices=mesh.geometry.index.array,seen=new Set();
        for(let i=0;i<indices.length;i+=3){
          const face=[indices[i],indices[i+1],indices[i+2]].sort((a,b)=>a-b);
          if(face[0]===face[1]||face[1]===face[2])continue;
          const id=face.join(',');
          assert.ok(!seen.has(id),key+' repeated '+mesh.name+' face '+id);
          seen.add(id);
        }
      }
    }
  });
}

test('unloaded cart balances between rear feet and axle under a range of assumed densities',()=>{
  const cart=vehicle('handcart');
  // Signed tetrahedral volumes give a first moment for each closed mesh.
  // This is a static proxy. It double-counts overlapping fittings, and
  // rectangular straps are solid here, so sweep a wide density ratio.
  const solids=cart.children.map(({material,geometry})=>{
    const p=geometry.attributes.position;
    let volume=0,moment=0;
    for(let i=0;i<p.count;i+=3){
      const a=new Vector3().fromBufferAttribute(p,i);
      const b=new Vector3().fromBufferAttribute(p,i+1);
      const c=new Vector3().fromBufferAttribute(p,i+2);
      const x=(a.x+b.x+c.x)/4;
      const dv=a.dot(b.cross(c))/6;
      volume+=dv;
      moment+=dv*x;
    }
    return {timber:!!material.map,volume,moment};
  });
  const support=[];
  for(const {geometry} of cart.children){
    const p=geometry.attributes.position;
    for(let i=0;i<p.count;i++)if(p.getY(i)<.002) support.push(p.getX(i));
  }
  const tyre=support.filter(x=>x>-.3);
  const foot=Math.min(...support),axle=(Math.max(...tyre)+Math.min(...tyre))/2;
  assert.ok(foot<-.5&&axle>.09);
  for(const ratio of [1,10,16]){
    let mass=0,total=0;
    for(const {timber,volume,moment} of solids){
      mass+=volume*(timber?1:ratio);
      total+=moment*(timber?1:ratio);
    }
    const center=total/mass;
    assert.ok(center>foot+.02&&center<axle-.02,JSON.stringify({ratio,center,foot,axle}));
  }
});

test('RO outer tyre leaves its recessed wheel open on both sides',()=>{
  const bus=vehicle('ro');
  bus.updateMatrixWorld(true);
  for(const s of [-1,1]){
    const depth=(x,y)=>new Raycaster(new Vector3(x,y,s*1.5),new Vector3(0,0,-s))
      .intersectObject(bus)[0].distance;
    const hub=depth(-1.61,.535);
    const well=depth(-1.61,.72);
    const lip=depth(-1.61,.843);
    assert.ok(well-hub>.12 && well-lip>.10,JSON.stringify({s,hub,well,lip}));
  }
});
