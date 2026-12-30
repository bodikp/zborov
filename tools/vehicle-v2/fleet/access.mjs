// Exercise the scene control on parked exports and bake its transforms
// into temporary inspection GLBs. Leave each source GLB untouched.
import {readFileSync,writeFileSync} from 'node:fs';
import {equipment} from '../../../assets/vehicles/options.js';
import {parked} from './parked.mjs';
import assert from 'node:assert/strict';

const root=process.argv[2];
for(const key of ['fabia','kodiaq','sprinter','t5']){
  if(process.env.ONLY&&process.env.ONLY!==key)continue;
  const bytes=readFileSync(root+'/'+key+'-finish.glb');
  const end=20+bytes.readUInt32LE(12);
  const data=JSON.parse(bytes.toString('utf8',20,end));
  const car=parked(root,key),kit=equipment(car);
  const nodes=data.nodes.filter(n=>n.mesh!==undefined);
  const ids=new Set();
  let minY=Infinity;
  assert.equal(nodes.length,car.children.length);
  for(const t of [.25,.5,.75,1,0]){
    kit.set('Hatch',t);
    car.updateMatrixWorld(true);
    for(const [i,m] of car.children.entries()){
      const joint=m.userData.joint;
      if(!joint?.startsWith('Hatch:')||!t){
        assert.equal(m.position.length(),0);
        assert.equal(m.quaternion.w,1);
        continue;
      }
      if(t!==1)continue;
      ids.add(joint);
      assert.ok(nodes[i].extras.joint===joint);
      assert.ok(m.position.length()>0);
      nodes[i].matrix=m.matrix.toArray();
      m.geometry.computeBoundingBox();
      const {min,max}=m.geometry.boundingBox;
      minY=Math.min(minY,min.y);
      if(key==='sprinter'){
        assert.ok(m.rotation.y>0?min.z>=-1e-6:max.z<=1e-6);
        assert.ok(m.matrix.elements[8]*m.rotation.y>0);
      }
    }
  }
  assert.equal(ids.size,key==='sprinter'?2:1);
  assert.ok(minY>({fabia:.43,kodiaq:.60,sprinter:.48,t5:.52})[key]);
  const json=Buffer.from(JSON.stringify(data));
  const pad=Buffer.alloc((4-json.length%4)%4,32);
  const glb=Buffer.concat([bytes.subarray(0,20),json,pad,bytes.subarray(end)]);
  glb.writeUInt32LE(glb.length,8);
  glb.writeUInt32LE(json.length+pad.length,12);
  writeFileSync(root+'/'+key+'-open.glb',glb);
  console.log(key,ids.size,'hinge axes, lowest moving point (m)',minY.toFixed(3));
}
