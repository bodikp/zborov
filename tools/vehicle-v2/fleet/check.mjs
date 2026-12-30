import assert from 'node:assert/strict';
import {fleetStudy} from './model.js';
import {offsets} from './offsets.js';
import {bodyOffsets} from '../../../assets/vehicles/body-offsets.js';
import {rigBody} from '../../../assets/vehicles/rig.js';
import {course} from '../../../assets/vehicles/course.js';

const initial=JSON.stringify(bodyOffsets);
for(const key of Object.keys(offsets)){
  const car=fleetStudy(key);
  const body=fleetStudy(key,{textured:false});
  assert.equal(body.children.length,car.children.length);
  for(const [i,m] of car.children.entries()){
    const a=m.geometry.attributes,b=body.children[i].geometry.attributes;
    for(const attr of ['position','normal']){
      assert.deepEqual(a[attr].array,b[attr].array);
      assert.ok(a[attr].array.every(Number.isFinite));
    }
    if(m.material.name==='enamel')assert.ok(m.material.roughnessMap);
    if(m.material.name==='tyres')assert.ok(m.material.map);
  }
  const {drive,wheels,root}=rigBody(key,course(),car);
  assert.equal(wheels.length,4);
  for(const t of [0,10,20,33,41]){
    drive(t);
    root.updateMatrixWorld(true);
    root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
  }
  console.log(key,'geometry and rig OK');
}
assert.equal(JSON.stringify(bodyOffsets),initial);
