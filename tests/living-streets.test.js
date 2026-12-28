import test from 'node:test';
import {Box3} from 'three';
import assert from 'node:assert/strict';
import {town,bodies,intersects,depot} from '../assets/scenes/traffic.js';
import {types,keys,roster} from '../assets/vehicles/types.js';
import {finishes} from '../assets/vehicles/options.js';
import {rig} from '../assets/vehicles/rig.js';
import {course} from '../assets/vehicles/course.js';

test('fleet identity, presets, articulation, motion',()=>{
  assert.equal(new Set(keys).size,30);
  for(const k of keys){
    assert.equal(new Set(finishes(k).map(m=>m.hex)).size,6,k);
    const car=rig(k,course());
    const spec=types[k];
    if(spec){
      // Measure the actual tyre or iron band with the axle rig at rest.
      const stations=[];
      car.root.updateMatrixWorld(true);
      for(const {joint} of car.wheels){
        const {min,max}=new Box3().setFromObject(joint,true);
        assert.ok(Math.abs(min.y)<.002,k+' wheel contact '+min.y);
        stations.push((min.x+max.x)/2);
      }
      assert.ok(Math.abs(Math.max(...stations)-spec.B)<.002,k+' front station');
      assert.ok(stations.some(x=>Math.abs(x)<.002),k+' rear station');
      const {min,max}=new Box3().setFromObject(car.root,true);
      assert.ok(min.y>-.002&&Math.abs(max.y-spec.H)<.055,k+' vertical extent '+[min.y,max.y,spec.H]);
    }
    for(const name of car.kit.actions){car.kit.set(name,1);car.kit.set(name,0)}
    for(const t of [4,17,35,41,63]){
      const p=car.drive(t);
      assert.ok(Number.isFinite(p.steer));
      car.root.updateMatrixWorld();
      car.root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),k));
    }
    assert.ok(car.wheels.length>=2,k);
    for(const m of car.body.children)if(m.geometry){
      for(const attr of Object.values(m.geometry.attributes))assert.ok(attr.array.every(Number.isFinite),k);
    }
  }
});
for(const busy of [false,true])for(const year of [1910,1955,2026])test('half hour of traffic '+year+(busy?' busy':' normal'),()=>{
  const sim=busy?town(year,7930,year===2026?30:year===1955?18:9):town(year);
  for(const c of [...sim.cars,...sim.lots])assert.ok(roster(year).includes(c.key));
  assert.equal(sim.lots.length,year===1910?10:year===1955?20:48);
  for(let tick=0;tick<36000;tick++){
    sim.step();
    const all=bodies(sim);
    for(let i=0;i<all.length;i++){
      const a=all[i];if(a.id<0)break;
      for(let j=i+1;j<all.length;j++){
        const b=all[j];
        if(a.id!==b.id&&intersects(a,b))assert.fail(JSON.stringify({tick,a,b}));
      }
    }
  }
  for(const c of sim.cars){
    assert.ok(c.visits>=1&&c.km>1);
    assert.ok(c.maxWait<45);
  }
});
test('depot pauses inside the bay and returns to its original position',()=>{
  assert.ok(depot(26).speed<0&&depot(37).speed>0);
  assert.equal(depot(31).speed,0);
  assert.ok(depot(31).z> -171&&depot(75).z< -178);
  for(const k of ['x','z','a'])assert.ok(Math.abs(depot(0)[k]-depot(83.99)[k])<.0001);
});
