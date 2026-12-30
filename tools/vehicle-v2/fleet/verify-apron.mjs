// Validate the exported study, including the new trim after normal transport.
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {types} from '../../../assets/vehicles/types.js';
import {parked} from './parked.mjs';

for(const key of ['fabia','kodiaq','sprinter','t5']){
  const car=parked(process.argv[2],key);
  const {L,H}=types[key];
  const size=new Box3().setFromObject(car).getSize(new Vector3());
  assert.ok(Math.abs(size.x-L)<.002&&Math.abs(size.y-H)<.002,key);
  for(const name of ['intake vane','intake rim','lower intake']){
    const mesh=car.children.find(m=>m.material.name===name);
    assert.ok(mesh,key+' missing '+name);
    const {position,normal}=mesh.geometry.attributes;
    assert.ok(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite));
    const {min,max}=mesh.geometry.boundingBox;
    assert.ok(max.x<=L/2+.001&&min.x>L/2-.55,key+' '+name+' exceeds front apron');
    assert.ok(Math.abs(min.z+max.z)<.001,key+' '+name+' asymmetric span');
    for(let i=0;i<position.count;i+=3){
      const a=position.getX(i),b=position.getX(i+1),c=position.getX(i+2);
      assert.ok(Math.max(a,b,c)-Math.min(a,b,c)<.06,key+' '+name+' depth jump');
    }
  }
  console.log(key,'apron and exported length and height OK');
}
