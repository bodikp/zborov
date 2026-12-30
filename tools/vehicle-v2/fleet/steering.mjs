// Inspect the front wheels at opposite ends of the course curvature range.
// Keep the original GLB mesh and material buffers. Rotate each front
// assembly in place about its own wheel joint using the rig's steering law.
import {Matrix4} from 'three';
import {readFileSync,writeFileSync} from 'node:fs';
import {course} from '../../../assets/vehicles/course.js';
import {types} from '../../../assets/vehicles/types.js';
import assert from 'node:assert/strict';
const root=process.argv[2],poses={};
const curvatures=course().samples.map(p=>p.k);
for(const key of ['fabia','kodiaq','sprinter','t5']){
  const {B,L,H}=types[key];
  const bytes=readFileSync(root+'/'+key+'-finish.glb');
  const end=20+bytes.readUInt32LE(12);
  const a=28*Math.PI/180;
  poses[key]={frame:'asset',status:'inspection',width:640,height:420,exposure:1.15,environmentYaw:100,
    pose:[1.58*L*Math.cos(a),.39*H,1.58*L*Math.sin(a),-62,1.9,29,0,0]};
  for(const [direction,k] of [['left',Math.min(...curvatures)],['right',Math.max(...curvatures)]]){
    const data=JSON.parse(bytes.toString('utf8',20,end)),seen=new Set();
    for(const node of data.nodes){
      const id=node.extras?.joint;
      if(!id?.startsWith('wheel:'))continue;
      const [,x,y,z]=id.split(':').map(Number);
      if(x<0)continue;
      assert.ok(!node.matrix&&!node.rotation&&!node.translation&&!node.scale);
      seen.add(id);
      const angle=-Math.atan2(B*k,1-z*k);
      node.matrix=new Matrix4().makeTranslation(x,y,z)
        .multiply(new Matrix4().makeRotationY(angle))
        .multiply(new Matrix4().makeTranslation(-x,-y,-z)).toArray();
    }
    assert.equal(seen.size,2);
    const json=Buffer.from(JSON.stringify(data));
    const pad=Buffer.alloc((4-json.length%4)%4,32);
    const glb=Buffer.concat([bytes.subarray(0,20),json,pad,bytes.subarray(end)]);
    glb.writeUInt32LE(glb.length,8);
    glb.writeUInt32LE(json.length+pad.length,12);
    writeFileSync(root+'/'+key+'-'+direction+'.glb',glb);
  }
}
writeFileSync(root+'/steering.json',JSON.stringify(poses,null,1));
