import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3} from 'three';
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
