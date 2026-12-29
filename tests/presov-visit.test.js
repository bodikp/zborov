import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveFront} from '../assets/architecture/townhouse.js';
import {compose,fronts,walkingFronts} from '../assets/scenes/presov.js';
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
  model.group.updateMatrixWorld();
  checkStreetFronts(model,support);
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

function checkStreetFronts(model,support){
  const byId=new Map(walkingFronts.map(f=>[f.id,resolveFront(f)]));
  const old=id=>fronts.find(h=>h.id===id);
  const at=(id,t,d)=>{
    const {x,z,width,angle}=byId.get(id);
    return [x+t*width*Math.cos(angle)-d*Math.sin(angle),z+t*width*Math.sin(angle)+d*Math.cos(angle)];
  };
  // Retrace the west pavement in both directions, with the actual corner
  // offsets. A reversed rear wall used to intrude between Nos. 87 and 91.
  const path=[];
  for(const id of ['po-81','po-83','po-85','po-87','po-gap','po-91']){
    for(let j=0;j<=80;j++)path.push(at(id,j/80,1.6));
  }
  const walker=pedestrian(support,path[0]);
  for(const [x,z] of [...path,...path.slice().reverse()]){
    walker.move(x-walker.eye[0],z-walker.eye[2]);
    assert(Math.hypot(walker.eye[0]-x,walker.eye[2]-z)<.001,'West pavement at '+[x,z]);
  }
  const layer=model.parts['Street fronts'];
  const glazing=layer.children.find(o=>o.name.endsWith(' · glazing'));
  assert(glazing.geometry.attributes.glassInterfaces.array.includes(4));
  assert.deepEqual(byId.get('po-75-south').line[0],old('po-75').line[0]);
  assert.deepEqual(byId.get('po-75-south').line[1],byId.get('po-75').line[0]);
  assert.deepEqual(byId.get('po-75').line[1],old('po-75').line[1]);
  assert(!byId.has('po-86'));
  // A taller generic storey here would fill both surviving slots.
  const [x,z]=at('po-84',.5,1),[u,v]=at('po-84',.5,0);
  const direction=new Vector3(u-x,0,v-z).normalize();
  for(const y of [10.52,11.04,11.74,13.8]){
    const ray=new Raycaster(new Vector3(x,y,z),direction,0,1.5);
    assert.equal(ray.intersectObject(layer).length,0,'No. 84 at '+y);
  }
  // The north end of the walk needs a skyline beyond the public pavement.
  const north=new Raycaster(new Vector3(-51,eyeHeight,-47),new Vector3(0,0,-1),0,140);
  assert(north.intersectObject(layer)[0]?.distance>40);
}
