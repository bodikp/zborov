import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {course,pose,duration,tests} from '../assets/vehicles/course.js';
import {rig} from '../assets/vehicles/rig.js';

const near=(a,b,epsilon=1e-6)=>assert.ok(Math.abs(a-b)<epsilon,a+' vs '+b);
test('trajectory closes, holds and changes gear only at rest',()=>{
  const t=course();
  for(const k of ['x','z','a','speed'])near(pose(t,0)[k],pose(t,duration)[k]);
  for(const [,start] of tests.slice(1)){
    for(const k of ['x','z','a','speed'])near(pose(t,start-.00001)[k],pose(t,start)[k],.001);
  }
  for(let i=0;i<=720;i++){
    const p=pose(t,i/10);
    assert.ok(Math.abs(p.k)<.115);
    assert.ok(Math.abs(p.x)<60&&Math.abs(p.z)<27);
    if([5,7,10].includes(p.phase))near(p.speed,0);
    else if(p.phase===6)assert.ok(p.speed<=0);
    else assert.ok(p.speed>=0);
  }
  assert.ok(pose(t,27).acceleration<-1.8);
});
for(const [key,scale] of Object.entries({ro:1,rto:1,tr14:1,c734:1,s1203:.68,wagon:.48,roadster:.36,handcart:.19})){
  test(key+' steers, rolls, reverses, parks and seeks deterministically',()=>{
    const t=course(scale),car=rig(key,t);
    assert.equal(car.wheels.length,key==='roadster'||key==='handcart'?2:4);
    const angles=time=>{car.drive(time);return car.wheels.map(w=>w.joint.rotation.z)};
    const before=angles(30),park=angles(40);
    assert.deepEqual(park,angles(42));
    assert.ok(park.every((v,i)=>v>before[i]));
    assert.deepEqual(angles(30),before);
    const turn=car.drive(17.5);
    if(key!=='handcart')assert.ok(turn.steer>0&&car.drive(62).steer<0);
    else assert.ok(turn.k>0&&car.drive(62).k<0);
    if(key==='roadster')assert.ok(car.root.rotation.x<0&&car.joints.crank.rotation.z<0);
    else if(key==='wagon')assert.ok(car.joints.axle.rotation.y>0);
    else if(key!=='handcart'){
      const front=car.wheels.filter(w=>w.b);
      assert.equal(front.length,2);
      assert.ok(front.every(w=>w.joint.rotation.y>0));
      assert.notEqual(front[0].joint.rotation.y,front[1].joint.rotation.y);
    }
    for(let i=0;i<=duration*4;i++){
      car.drive(i/4);
      for(const w of car.wheels){
        const centre=w.joint.getWorldPosition(new Vector3());
        const normal=w.joint.getWorldDirection(new Vector3());
        const support=key==='roadster'?.33*Math.sqrt(1-normal.y**2)+.02:w.r;
        near(centre.y,support,.0001);
      }
    }
    const end=angles(duration);
    car.drive(0,1);
    car.wheels.forEach((w,i)=>near(w.joint.rotation.z,end[i]));
  });
}
