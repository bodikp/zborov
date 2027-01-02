// Cathedral geometry and registered lenses share the local survey frame.
// Optional square paving closes the street over the crypt. No reference pixels or material inputs.
import {resolve} from 'node:path';
import {shot} from '../packages/renderer/shot.js';
import {squarePaving} from '../assets/architecture/ke-elisabeth-steps.js';
import {buildStElisabethCathedral} from '../assets/architecture/ke-elisabeth.js';
import {registerCathedral} from '../places/sk/localities/kosice/register.mjs';
import {cameraRecord} from '../apps/asset-lab/landmark-view.js';
import {writeNeutralJob} from './neutral-job.mjs';

const parts=new Map();
let part;
const batch={
  part(name){
    if(!parts.has(name))parts.set(name,{name,role:'church',vertices:[],faces:[],ids:new Map()});
    part=parts.get(name);
  },
  quad(material,colour,a,b,c,d){
    // Index shared positions within each part at WebGL float precision.
    function index(point){
      const x=Math.fround(point[0]),y=Math.fround(point[1]),z=Math.fround(point[2]);
      const key=x+','+y+','+z;
      if(!part.ids.has(key)){
        part.ids.set(key,part.vertices.length/3);
        part.vertices.push(x,y,z);
      }
      return part.ids.get(key);
    }
    const A=index(a),B=index(b),C=index(c);
    part.faces.push(A,B,C);
    if(c!==d&&(c[0]-d[0])**2+(c[1]-d[1])**2+(c[2]-d[2])**2>1e-10)part.faces.push(A,C,index(d));
  }
};
buildStElisabethCathedral(batch);
const approach=process.argv.includes('--square');
if(approach){
  batch.part('Square · paving');
  part.role='ground';
  squarePaving(batch);
}
const groups=[...parts.values()].filter(p=>p.faces.length);
for(const group of groups)delete group.ids;
const stations={},roles=approach?['church','ground']:['church'];
const limit=Number(process.argv[3]||Infinity);
for(const view of registerCathedral()){
  const {id,width:w,height:h}=view;
  const scale=Math.min(1,limit/Math.max(w,h));
  const camera=cameraRecord(view,view,'Fitted').camera;
  stations[id]={camera,width:Math.round(w*scale),height:Math.round(h*scale),roles};
}
if(approach){
  // Adjacent eye positions for masonry, sills and approach continuity.
  // They do not use photo marks or take a camera score.
  const stop=(id,eye,target,fov)=>{
    const width=960,height=800;
    stations[id]={camera:shot({eye,target,fov,width,height}),width,height,roles,inspection:true};
  };
  stop('north-west',[34.92,1.65,-30.4],[38.7,2.7,-25.91],67);
  stop('north-east',[42.48,1.65,-30.4],[38.7,2.7,-25.91],67);
  stop('north-sills',[38.7,1.62,-29.26],[38.7,1.2,-25.67],63);
  stop('north-inside',[38.7,1.65,-18.65],[38.7,2.35,-24.6],62);
}
await writeNeutralJob(resolve(process.argv[2]??'exports/elisabeth-walk'),groups,stations);
