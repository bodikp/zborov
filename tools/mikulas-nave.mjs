// The study frame has east along X, up along Y and south along Z.
import {stNicholasFrame} from '../assets/architecture/mikulas-frame.js';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {buildStNicholasCoCathedral} from '../assets/architecture/po-mikulas.js';
import {stNicholasDetail} from '../assets/architecture/mikulas-detail.js';
import {writeNeutralJob} from './neutral-job.mjs';
import {projectPoint} from '../apps/asset-lab/photo-fit.js';
import {shot} from '../packages/renderer/shot.js';

const groups=new Map();
let group;
buildStNicholasCoCathedral({
  part(name){
    if(!groups.has(name))groups.set(name,{name,role:'church',vertices:[],faces:[]});
    group=groups.get(name);
  },
  quad(m,color,a,b,d,e){
    const {vertices,faces}=group,i=vertices.length/3;
    const triangle=d.every((v,j)=>v===e[j]);
    for(const [x,y,z] of triangle?[a,b,d]:[a,b,d,e]){
      vertices.push(...stNicholasFrame.toLocal(x,y,z));
    }
    faces.push(i,i+1,i+2);
    if(!triangle)faces.push(i,i+2,i+3);
  }
},stNicholasDetail({southDoorOpen:process.argv.includes('--south-door-open')}));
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
function stop(id,eye,target,fov){
  const width=Math.min(900,Number(process.argv[4]||900)),height=Math.round(width*5/6);
  stations[id]={camera:shot({eye,target,fov,width,height}),width,height,roles:['church'],inspection:true};
}
if(process.argv.includes('--entrance')){
  stop('gallery-return',[-14.81,1.81,.18],[-11.39,2.21,5.11],71);
  stop('turn-south',[-5.94,1.82,.03],[-5.27,4.53,12.58],75);
  stop('south-aisle',[-6.01,1.82,8.76],[-5.52,2.46,13.58],86);
  stop('inner-door',[-6.11,1.82,12.14],[-6.11,1.43,16.42],78);
  stop('sill',[-4.93,.64,15.2],[-6.11,.24,13.45],63);
  stop('porch-out',[-5.39,1.82,13.94],[-5.27,2.18,17.61],72);
  stop('porch-return',[-6.11,1.82,16.36],[-5.74,1.82,12.4],76);
  stop('outer-door',[-5.91,1.61,23.91],[-5.27,2.94,17.77],68);
}
if(process.argv.includes('--north')){
  stop('arcade-east',[13.1,1.61,-14.92],[6.1,2.4,-14.92],70);
  stop('arcade-west',[3.4,1.61,-15.05],[9.6,2.43,-14.88],68);
  stop('north-landing',[8.5,1.61,-22.8],[8.5,3.1,-15.7],58);
  stop('north-gate',[8.55,1.84,-15.97],[8.5,1.87,-13.5],80);
  stop('small-east',[-.6,1.62,-18.75],[-5.56,2.14,-14.81],63);
  stop('small-west',[-10.43,1.61,-18.49],[-5.56,2.14,-14.81],63);
  stop('roof-return',[29,25,-31],[10.85,13.54,-7.67],57);
  stop('tribune',[10.11,2.2,3.16],[10.41,5.63,-4.32],69);
  stop('north-aisle',[-5.56,1.82,-10.38],[-5.56,2.06,-13.46],77);
}
if(process.argv.includes('--visitor')){
  stop('west-approach',[-32,1.64,.5],[-25.6,2.56,0],63);
  stop('west-in',[-12.41,1.81,.05],[-19.99,2.85,0],81);
  stop('passage',[-23.89,1.81,.22],[-14.11,2.16,0],71);
  stop('organ',[-3.43,1.82,.35],[-13.54,7.14,0],76);
  stop('west-jambs',[-12.66,1.82,.07],[-16.51,2.18,0],72);
  stop('gallery',[-13.84,7.11,3.86],[8.79,4.61,0],73);
  stop('choir-steps',[2.01,1.81,.05],[16.7,5.84,0],79);
  stop('choir-back',[16.61,2.16,1.32],[-14.51,6.82,0],69);
  stop('choir-north',[4.27,1.84,1.26],[10.65,5.88,-3.97],74);
  stop('north-east',[-11.49,1.84,-7.96],[4.65,4.63,-8.8],74);
  stop('panels',[-2.21,1.84,-8.52],[4.47,3.59,-8.95],67);
  stop('north-west',[-4.84,1.84,-7.34],[-16.4,4.51,-8.35],70);
  stop('south-stalls',[4.34,1.84,6.59],[13.51,3.02,10.01],69);
  stop('south-west',[11.32,1.85,7.44],[-9,5.7,8.71],69);
  stop('rear-north',[-8.14,1.84,-7.23],[-13.58,1.86,-7.33],62);
  stop('shrine-west',[-9.19,1.8,-7.12],[-9.31,3.05,-12.58],62);
  stop('shrine-east',[-1.22,1.8,-7.12],[-1.47,3.05,-12.58],62);
  stop('tower-base',[-20.31,1.59,10.46],[-20.15,1.82,6.04],68);
  stop('spiral',[-20.85,1.98,5.35],[-20.06,.41,5.81],94);
  stop('spiral-out',[-20.48,12.41,4.61],[-20.36,11.82,3.02],85);
  stop('platform-1',[-23.05,12.51,3.45],[-18.04,14.52,.21],71);
  stop('platform-2',[-19.46,18.73,-.98],[-24.1,19.98,0],77);
  stop('platform-3',[-19.76,24.57,-3.04],[-23.1,25.48,3.07],76);
  stop('platform-4',[-20.51,30.69,3.68],[-20.66,31.13,.11],74);
  stop('bell-return',[-20.98,30.64,-3.51],[-20.74,31.45,-.33],72);
  stop('platform-5',[-23.12,37.77,3.47],[-18.04,39.33,.8],77);
  stop('platform-6',[-17.12,44.28,-2.56],[-24.62,43.87,4.38],68);
  stop('upper-down',[-18.04,44.27,-2.69],[-18.04,40.21,-.74],78);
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
