import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {studyLots,threshold} from '../assets/scenes/threshold.js';
import {streetLayout,streetStudies} from '../assets/scenes/streets.js';

const snp=streetLayout(streetStudies[0]);
const close=(a,b,eps=1e-5)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b);
test('20 unique SNP intervals cover six G5 shells and both arrangements',()=>{
  assert.equal(studyLots.length,20);
  assert.equal(new Set(studyLots.map(l=>l.k+'-'+l.i)).size,20);
  assert.equal(new Set(studyLots.map(l=>l.id+'-'+l.style)).size,12);
  assert.equal(studyLots[0].id,'H3');
  assert.equal(studyLots[0].style,0);
  assert.throws(()=>threshold(20),RangeError);
  for(const lot of studyLots) {
    close(lot.drive,(lot.from+lot.to)*.5);
    assert.ok(lot.from>lot.lo && lot.to<lot.hi);
    assert.equal(snp.lotAt(lot.k,lot.drive).seed,lot.seed);
  }
});

function replay(model,route){
  const pos=new T.Vector3(...route[0]);
  let rise=0;
  for(const p of route.slice(1)){
    const end=new T.Vector3(...p),direction=end.clone().sub(pos);
    direction.y=0;
    const length=direction.length(), steps=Math.ceil(length/.025);
    direction.normalize();
    for(let j=0;j<steps;j++){
      const y=pos.y;
      model.step(pos,direction,length/steps);
      assert.ok(model.clear(pos.x,pos.z),'obstructed route');
      rise=Math.max(rise,Math.abs(pos.y-y));
    }
    assert.ok(pos.distanceTo(end)<1e-5,'failed to reach '+end.toArray()+' from '+pos.toArray());
  }
  assert.ok(rise<=.17,'unexpected riser '+rise);
}

// Check what the visitor actually stands on, independently of the route.
function support(model,meshes,x,z) {
  const y=model.height(x,z)-1.65;
  const ray=new T.Raycaster(new T.Vector3(x,y+.063,z),new T.Vector3(0,-1,0),0,.2);
  const hit=ray.intersectObjects(meshes,false)[0];
  assert.ok(hit,'no support at '+[x,y,z]);
  close(hit.point.y,y,.01);
}

for(const [index,lot] of studyLots.entries()){
  test('continuous round trip at gate '+lot.seed+' · '+lot.id+' '+(lot.style+1),()=>{
    const m=threshold(index);
    try{
      const shell=m.root.getObjectByName(m.id);
      m.root.updateMatrixWorld(true);
      const bounds=new T.Box3().setFromObject(shell,true);
      assert.ok(bounds.min.z>lot.lo&&bounds.max.z<lot.hi,'roof over parcel line');
      close(m.gate[2],lot.drive);
      close(m.gate[0],snp.route(lot.drive)+lot.side*lot.wall);
      close(m.gate[1],snp.elevation(m.gate[0],m.gate[2])+1.65);
      assert.ok(m.frame.clearWidth>.5&&m.frame.clearWidth<=m.frame.width&&m.frame.treads.length===2);
      assert.ok(!m.clear(snp.route(lot.to+.2)+lot.side*lot.wall,lot.to+.2));
      replay(m,m.route);
      replay(m,m.route.slice().reverse());
      for(const dest of Object.values(m.destinations)){
        assert.ok(m.route.some(v=>v.every((n,k)=>Math.abs(n-dest[k])<1e-5)));
      }
      const street=m.root.getObjectByName('SNP');
      for(const [x,,z] of [m.start,m.gate,...m.route.slice(2,4)])support(m,[street],x,z);
      const surfaces=[];
      shell.traverse(o=>{
        if(o.isMesh&&['stone','oak','pine','dirt','wood'].includes(o.material.name))surfaces.push(o);
      });
      const [x,,z]=m.frame.centre;
      support(m,surfaces,x,z);
      for(const tread of m.frame.treads){
        const p=shell.localToWorld(new T.Vector3(shell.worldToLocal(new T.Vector3(...m.entry)).x,0,
          tread.start+(tread.end-tread.start)*.7));
        support(m,surfaces,p.x,p.z);
      }
      if(index===0){
        // Sample both ends of the short infill joint at the H3 stair head.
        const local=shell.worldToLocal(new T.Vector3(...m.entry));
        for(let z=4.491;z<=4.554;z+=.004){
          const p=shell.localToWorld(new T.Vector3(local.x,0,z));
          support(m,surfaces,p.x,p.z);
        }
      }
    }finally{
      m.dispose();
    }
  });
}
