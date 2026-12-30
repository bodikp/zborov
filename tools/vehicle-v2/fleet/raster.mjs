import {parked} from './parked.mjs';
import {localFit} from './local.js';
import {refine} from './field.js';
import {fleetStudy,shell} from './model.js';
import {finish} from './finish.js';
import {rigBody} from '../../../assets/vehicles/rig.js';
import {course,duration} from '../../../assets/vehicles/course.js';
import assert from 'node:assert/strict';
import * as study from './geometry.js';
import {vehicle} from '../../../assets/vehicles/transport.js';
import {types} from '../../../assets/vehicles/types.js';
import {bodyOffsets} from '../../../assets/vehicles/body-offsets.js';
import {raster} from '../../vehicle-raster.mjs';
import {projectPoint} from '../../../apps/asset-lab/photo-fit.js';
import {Vector3} from 'three';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {createCanvas,ImageData} from '@napi-rs/canvas';
globalThis.ImageData=ImageData;
globalThis.document={createElement:()=>createCanvas(1,1)};
globalThis.FileReader=class {async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()}};
const [root,trial]=process.argv.slice(2);
const folder=root+'/'+trial;
mkdirSync(folder,{recursive:true});
const json=p=>JSON.parse(readFileSync(p));
writeFileSync(root+'/types.json',JSON.stringify(types));
const cameras=existsSync(root+'/poses.json')?json(root+'/poses.json'):{};
const views=json(new URL('observations.json',import.meta.url));
for(const key of Object.keys(views)){
 if(process.env.ONLY&&process.env.ONLY!==key)continue;
 if(process.argv.includes('--validation')&&views[key].length<3)continue;
 if(existsSync(folder+'/fit.json'))bodyOffsets[key]=json(folder+'/fit.json')[key];
 const experiment={
   'press-focus':{...study,wrap:true,focus:true,shape:(g,t)=>study.sections(g,t,true)},
   'press-wrap':{...study,wrap:true,shape:study.sections},
   'press-roll':study
 }[trial]??{profiles:study.profiles,ends:study.ends};
 const e10=process.argv.includes("--e10");
 const paired=!e10&&!process.argv.includes("--e11");
 const sculpt=paired&&!process.argv.includes("--e12");
 const apron=sculpt&&!process.argv.includes("--e13");
 const rolled=apron&&!process.argv.includes("--e14");
 const fitment=rolled&&!process.argv.includes("--e15");
 const hatch=fitment&&!process.argv.includes("--e16");
 const rear=hatch&&!process.argv.includes("--e17");
 const pressed=rear&&!process.argv.includes("--e18");
 const cuts=pressed&&!process.argv.includes('--e19');
 const panes=cuts&&!process.argv.includes('--e21');
 const moulded=panes&&!process.argv.includes('--e22');
 const bodywork=moulded&&process.argv.includes('--e24');
 const car=process.env.PARKED?parked(process.env.PARKED,key):
   trial==="final"?fleetStudy(key,{textured:false,coach:!e10,paired,sculpt,apron,rolled,fitment,hatch,rear,pressed,cuts,panes,moulded,bodywork}):
   trial.startsWith('refine')?shell(key,{bare:process.argv.includes('--bare')}):
   vehicle(key,true,trial.startsWith('press')?{study:experiment}:{});
 for(const step of process.argv.slice(4).filter(x=>x.endsWith('.json')))refine(car,json(step)[key]);
 if(process.env.PARKED){
   assert.ok(!process.argv.some(a=>['--finish','--check','--export'].includes(a)));
   if(existsSync(root+'/nodes.json'))localFit(car,json(root+'/nodes.json')[key]);
 }
 car.updateMatrixWorld(true);
 if(process.argv.includes("--bare")){
   const {L,W}=types[key];
   raster(car,900,800,({x,y,z})=>[450+500*(x+L/2+z-W/2),800-500*y,z-x],folder+"/"+key+"-corner.f32");
 }
 const points=[];
 car.traverse(m=>{
   if(!m.isMesh)return;
   const p=m.geometry.attributes.position;
   for(let i=0;i<p.count;i+=7)points.push(...new Vector3().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).toArray());
 });
 writeFileSync(folder+'/'+key+'.xyz',new Float32Array(points));
 for(const id of views[key].map((_,i)=>key+(i+1))){
   const v=cameras[id];if(!v)continue;
   const eye=new Vector3(...v.pose),[,,,a,b]=v.pose.map(x=>x*Math.PI/180);
   const f=new Vector3(Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b));
   const file=folder+'/'+id;
   const canvas=raster(car,v.width,v.height,p=>{
     const q=projectPoint(v.pose,p.toArray(),v.width,v.width/v.height,1);
     return [...q,1/p.sub(eye).dot(f)];
   },file+'.f32',file+'-materials');
   writeFileSync(file+'.png',canvas.toBuffer('image/png'));
 }
 if(process.argv.includes('--finish')){
  const snapshot=car.children.map(m=>m.geometry.attributes.position.array.slice());
  finish(car);
  car.children.forEach((m,i)=>assert.deepEqual(m.geometry.attributes.position.array,snapshot[i]));
 }
 if(process.argv.includes('--export')){
  const bytes=await new GLTFExporter().parseAsync(car,{binary:true});
  writeFileSync(folder+'/'+key+(process.argv.includes('--finish')?'-finish':'')+'.glb',new Uint8Array(bytes));
 }
 if(process.argv.includes('--check')){
  const {root:rig,wheels,drive,kit}=rigBody(key,course(),car);
  assert.equal(wheels.length,4);
  const states=new Set();
  for(let i=0;i<=duration*5;i++){
   const p=drive(i/5);
   rig.updateMatrixWorld(true);
   for(const {joint} of wheels)assert.ok(joint.matrixWorld.elements.every(Number.isFinite));
   if(p.braking&&p.speed>.1)states.add('braking');
   if(Math.abs(p.steer)>.1)states.add(p.steer>0?'left':'right');
   states.add(Math.abs(p.speed)<.001?'stop':p.speed>0?'forward':'reverse');
  }
  assert.equal(states.size,6);
  for(const action of ['Front doors','Bonnet','Hatch',key==='t5'||key==='sprinter'?'Sliding door':'Rear doors']){
   assert.ok(kit.actions.includes(action));
   const part=car.children.find(o=>o.userData.joint?.startsWith(action+':'));
   kit.set(action,1);
   assert.ok(part.position.length()>0);
   kit.set(action,0);
   assert.equal(part.position.length(),0);
  }
  const m=car.children.find(o=>o.material.name==='enamel').material;
  const orig=m.color.getHex();
  kit.finish(0,0,{paint:'#112233'});
  assert.equal(m.color.getHex(),0x112233);
  kit.finish();
  assert.equal(m.color.getHex(),orig);
  console.log(key,'passed',kit.actions);
 }
}
