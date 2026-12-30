import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {types} from '../../../assets/vehicles/types.js';
import {fleetStudy} from './model.js';
import {offsets} from './offsets.js';
import {bodyOffsets} from '../../../assets/vehicles/body-offsets.js';
import {rigBody} from '../../../assets/vehicles/rig.js';
import {course} from '../../../assets/vehicles/course.js';

const initial=JSON.stringify(bodyOffsets);
for(const key of Object.keys(offsets)){
  const car=fleetStudy(key);
  const size=new Box3().setFromObject(car).getSize(new Vector3());
  assert.ok(Math.abs(size.x-types[key].L)<.002,key+' overall length '+size.x);
  assert.ok(Math.abs(size.y-types[key].H)<.002,key+' overall height '+size.y);
  const plates=car.children.filter(o=>o.material.name==='plate');
  assert.equal(plates.length,2);
  for(const m of plates){
    const width=m.geometry.boundingBox.getSize(new Vector3()).z;
    const rear=m.userData.joint?.startsWith('Hatch:');
    assert.ok(Math.abs(width-(rear&&key==='t5'?.37:.52))<.0001);
  }
  if(key==='fabia'){
    const hatch=car.children.filter(o=>o.userData.joint?.startsWith('Hatch:'));
    assert.ok(hatch.some(o=>o.material.name==='safety glass'));
    assert.ok(hatch.find(o=>o.material.name==='plate').geometry.boundingBox.getSize(new Vector3()).x<.025);
    const lenses=car.children.filter(o=>o.material.name==='clear optic');
    assert.ok(lenses.length>0&&lenses.every(o=>!o.userData.joint));
  }
  if(key==='kodiaq'){
    const hatch=car.children.filter(o=>o.userData.joint?.startsWith('Hatch:'));
    const reflector=car.children.find(o=>o.material.name==='rear reflector');
    assert.ok(reflector&&!reflector.userData.joint,'Reflectors stay on the fixed bumper');
    const badge=hatch.find(o=>o.material.name==='chrome');
    const frame=hatch.find(o=>o.material.name==='frame');
    assert.ok(badge.geometry.boundingBox.min.y>frame.geometry.boundingBox.max.y,'Hatch badge clears frame');
    assert.ok(hatch.every(o=>o.geometry.boundingBox.min.y>.60),'Bumper must stay off hatch');
  }
  if(key==='t5'){
    const hatch=car.children.filter(o=>o.userData.joint?.startsWith('Hatch:'));
    assert.ok(hatch.every(m=>m.geometry.boundingBox.min.y>.54));
    for(const name of ['safety glass','stop light','frame','plate']){
      assert.ok(hatch.some(m=>m.material.name===name),name+' missing from T5 hatch');
    }
    assert.ok(car.children.some(m=>!m.userData.joint&&m.material.name==='rear reflector'));
  }
  if(key==='sprinter'){
    const apron=car.children.find(o=>o.material.name==='bumper polymer'&&o.geometry.boundingBox.min.x>0);
    assert.ok(apron&&!apron.userData.joint);
    const {min,max}=apron.geometry.boundingBox;
    assert.ok(min.x<2.4&&max.z>.99&&min.z<-.99,'Return must reach both wheel openings');
  }
  if(key==='t5'||key==='sprinter'){
    const guides=car.children.filter(o=>o.material.name==='guide channel');
    assert.equal(guides.length,2);
    for(const m of guides){
      const size=m.geometry.boundingBox.getSize(new Vector3());
      assert.ok(size.x>1&&size.y<.017&&!m.userData.joint);
    }
  }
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
