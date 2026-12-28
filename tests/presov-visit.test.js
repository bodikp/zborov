import test from 'node:test';
import assert from 'node:assert/strict';
import {compose} from '../assets/scenes/presov.js';
import {itinerary} from '../apps/visitor/presov-path.js';
import {resolveWorld} from '../tools/reconstruction.mjs';
import {visitorPlan} from '../tools/visitor-plan.mjs';
import {pedestrian,streetGround} from '../packages/world/presov.js';
import {grade,drape} from '../packages/world/presov-terrain.js';
import {eyeHeight} from '../packages/renderer/navigation.js';
import {Raycaster,Vector3} from 'three';

test('Neptune, both doors of Holy Trinity, the crossing and museum connect in both directions',()=>{
  const {routes,scenes}=resolveWorld('sk.presov@2026');
  assert.equal(scenes[0].id,routes[0].scene);
  assert.equal(visitorPlan('sk.presov').start.place,'neptune');
  const destinations=routes[0].stops;
  const model=compose({materials:false,survey:true});
  const support=streetGround(model);
  const body=pedestrian(support,destinations[0].at);
  // Index the flat assembly first, then check the actual visitor meshes.
  drape(model);
  model.group.updateMatrixWorld();
  const pavement=model.parts['Hlavná'];
  // A horizontal sightline through Sedria must clear the entire vault
  // and meet street scenery beyond it, never sky at eye level.
  const mouth=new Vector3(68.32,grade(68.32,30.06)+eyeHeight,30.06);
  const along=new Vector3(.896,0,-.445).normalize();
  const view=new Raycaster(mouth.clone().addScaledVector(along,-5),along,0,80);
  const hit=view.intersectObject(model.parts['Street fronts'])[0];
  assert(hit?.distance>50,'Metodova sightline '+hit?.distance);
  for(const {id,at:[x,z]} of destinations){
    assert.notEqual(support(x,z),null,id);
    const ray=new Raycaster(new Vector3(x,grade(x,z)+.32,z),new Vector3(0,-1,0),0,.5);
    const ground=ray.intersectObject(pavement)[0]?.point.y;
    assert(Math.abs(ground-support(x,z))<.06,id+' '+ground+' / '+support(x,z));
  }
  assert(grade(-9,-71)-grade(31,49)>2);
  assert.equal(grade(44,87),grade(55,87));
  for(const p of [[-7.81,-68.23],[49.7,86.61],[31.02,57.50],[0,200]])assert.equal(support(...p),null,String(p));
  const path=itinerary(destinations);
  for(const [x,z] of [...path,...path.slice().reverse()]){
    const [a,,b]=body.eye;
    body.move(x-a,z-b);
    const [u,y,v]=body.eye;
    assert(Math.hypot(u-x,v-z)<.001,'blocked between '+[a,b]+' and '+[x,z]+' at '+[u,v]);
    assert.equal(y,support(u,v)+eyeHeight);
  }
  body.move(10,-5);
  assert(Math.hypot(body.eye[0]-49.7,body.eye[2]-86.61)>4);
  model.dispose();
});
