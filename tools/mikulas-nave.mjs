// The study frame has east along X, up along Y and south along Z.
// Undo the site transform in buildMikulas once for the entire church.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {buildMikulasStudy} from '../assets/architecture/mikulas-study.js';
import {writeNeutralJob} from './neutral-job.mjs';
import {projectPoint} from '../apps/asset-lab/photo-fit.js';
import {shot} from '../packages/renderer/shot.js';

const groups=new Map(),c=Math.cos(.096),s=Math.sin(.096);
let group;
buildMikulasStudy({
  part(name){
    if(!groups.has(name))groups.set(name,{name,role:'church',vertices:[],faces:[]});
    group=groups.get(name);
  },
  quad(m,color,a,b,d,e){
    const {vertices,faces}=group,i=vertices.length/3;
    const triangle=d.every((v,j)=>v===e[j]);
    for(const [x,y,z] of triangle?[a,b,d]:[a,b,d,e]){
      vertices.push(c*x-s*(z+2.95),y,s*x+c*(z+2.95));
    }
    faces.push(i,i+1,i+2);
    if(!triangle)faces.push(i,i+2,i+3);
  }
},{southDoorOpen:process.argv.includes('--south-door-open')});
const output=resolve(process.argv[2]??'exports/mikulas');
const file=process.argv[3]??'places/sk/localities/presov/landmarks/mikulas/2026/accuracy/nave/walk/controls.json';
const controls=JSON.parse(readFileSync(file,'utf8'));
const stations={};
for(const [id,{size,pose}] of Object.entries(controls)){
  const k=Math.min(1,Number(process.argv[4]||Infinity)/Math.max(...size));
  const [width,height]=size.map(x=>Math.round(x*k));
  const [x,y,z,azimuth,pitch,fov,shift,roll]=pose;
  const a=azimuth*Math.PI/180,t=pitch*Math.PI/180;
  const target=[x+Math.sin(a)*Math.cos(t),y+Math.sin(t),z-Math.cos(a)*Math.cos(t)];
  stations[id]={width,height,roles:['church'],camera:shot({eye:[x,y,z],target,fov,roll,shift,width,height})};
}
// Free visitor positions use the same local metres and door state as
// the registered views. They have no corresponding source or fit score.
if(process.argv.includes('--entrance')){
  const stop=(id,eye,target,fov)=>{
    const width=900,height=750;
    stations[id]={camera:shot({eye,target,fov,width,height}),width,height,roles:['church'],inspection:true};
  };
  stop('gallery-return',[-14.81,1.81,.18],[-11.39,2.21,5.11],71);
  stop('turn-south',[-5.94,1.82,.03],[-5.27,4.53,12.58],75);
  stop('south-aisle',[-6.01,1.82,8.76],[-5.52,2.46,13.58],86);
  stop('inner-door',[-6.11,1.82,12.14],[-6.11,1.43,16.42],78);
  stop('sill',[-4.93,.64,15.2],[-6.11,.24,13.45],63);
  stop('porch-out',[-5.39,1.82,13.94],[-5.27,2.18,17.61],72);
  stop('porch-return',[-6.11,1.82,16.36],[-5.74,1.82,12.4],76);
  stop('outer-door',[-5.91,1.61,23.91],[-5.27,2.94,17.77],68);
}
const save=await writeNeutralJob(output,[...groups.values()],stations);

// Residuals use native source width even when rendering a small preview.
// Both sets have already been inspected. They cannot be used as holdouts.
const diagnostics={};
for(const [id,{pose,size:[w,h],fit,exposed}] of Object.entries(controls)){
  function errors(marks){
    if(!marks||Object.keys(marks).length===0)return null;
    const offsetsPx={};
    let sum=0,max=-1,worst;
    for(const [key,point] of Object.entries(marks)){
      const uv=projectPoint(pose,point,w,w/h);
      if(!uv)throw Error(id+' behind lens '+key);
      const delta=uv.map((v,i)=>v-point[3+i]);
      offsetsPx[key]=delta.map(n=>Number(n.toFixed(2)));
      const pct=Math.hypot(...delta)*100/w;
      sum+=pct;
      if(pct>max){max=pct;worst=key;}
    }
    return {meanPct:+(sum/Object.keys(marks).length).toFixed(4),maxPct:+max.toFixed(4),worst,offsetsPx};
  }
  diagnostics[id]={status:'estimate',fit:errors(fit),exposed:errors(exposed),withheld:null};
}
save('residuals.json',JSON.stringify(diagnostics,null,2)+'\n');
