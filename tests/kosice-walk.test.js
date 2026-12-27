import {test} from 'node:test';
import assert from 'node:assert/strict';
import {streetPose,stops,walkLength} from '../apps/asset-lab/kosice-walk.js';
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
