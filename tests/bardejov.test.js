import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import cameras from '../worlds/sk/bardejov/2026/cameras.json' with {type:'json'};
import {resolveWorld} from '../tools/reconstruction.mjs';
import {visitorPlan} from '../tools/visitor-plan.mjs';
import {compose} from '../assets/scenes/bardejov.js';
import {route,streetGround,grade} from '../packages/world/bardejov.js';
import {pedestrian} from '../packages/renderer/street-ground.js';
import survey from '../places/sk/localities/bardejov/survey.json' with {type:'json'};
import {houses} from '../places/sk/localities/bardejov/houses.js';

test('Bardejov survey assigns every footprint once and keeps both house runs',()=>{
  const rows=[...survey.fronts,...survey.lots];
  assert.equal(rows.length,250);
  assert.equal(new Set(rows.map(r=>r.id)).size,250);
  const custom=rows.filter(r=>r.level==='L2');
  assert.equal(custom.length,17);
  assert.deepEqual(custom.filter(r=>r.street==='Kpt. Nálepku').map(r=>r.no).sort(),Object.keys(houses).sort());
});

test('Bardejov connects both sides of the square, bridge and residential loop in both directions',()=>{
  const {routes,scenes}=resolveWorld('sk.bardejov@2026');
  assert.equal(scenes[0].id,routes[0].scene);
  assert.equal(visitorPlan('sk.bardejov').start.place,'egidia');
  const model=compose({textured:false});
  try{
    const ground=streetGround(model);
    for(const {at,id} of routes[0].stops)assert.notEqual(ground(...at),null,id);
    assert.equal(ground(51,-26),null);
    assert.equal(ground(-100,0),null);
    assert.ok(ground(-12,245.6)-grade(-12,245.6)>5);
    // A passing deck test previously hid walls across two arch mouths.
    model.group.updateMatrixWorld();
    const eye=new Vector3(...cameras['Most-01'].pose.slice(0,3));
    assert.ok(eye.z>249&&eye.y-grade(eye.x,eye.z)>1);
    for(let i=-2;i<=2;i++){
      const offset=i*6.35;
      const mouth=new Vector3(-11.905+offset,-2.2,248.51-offset*.02126);
      const ray=new Raycaster(eye,mouth.clone().sub(eye).normalize(),0,eye.distanceTo(mouth)+.2);
      assert.equal(ray.intersectObject(model.group).length,0,'Blocked arch '+i);
    }
    assert.deepEqual(route[0],route.at(-1));
    const body=pedestrian(ground,route[0]);
    for(const [x,z] of [...route,...route.slice().reverse()]){
      const [a,,b]=body.eye;
      body.move(x-a,z-b);
      const [u,,v]=body.eye;
      assert.ok(Math.hypot(u-x,v-z)<.001,'Blocked from '+[a,b]+' to '+[x,z]+' at '+[u,v]);
    }
  }finally{model.dispose()}
});
