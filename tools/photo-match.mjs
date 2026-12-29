// Resolve existing registers in place. Only asset-local records can drive
// the generic preview. Survey and building views keep their original frames.
import {readFileSync,existsSync} from 'node:fs';
import {join,resolve,sep} from 'node:path';
import {registerLandmarks} from './landmark-register.mjs';
import {registerCathedral} from '../places/sk/localities/kosice/register.mjs';
import {studies} from '../assets/scenes/heritage.js';
import {k} from '../packages/world/atlas.js';
import {fitPose,measure} from '../apps/asset-lab/photo-fit.js';
import {records} from './reconstruction.mjs';

let village,cathedral;
const read=path=>JSON.parse(readFileSync(path,'utf8'));
const deg=180/Math.PI;
function heritage(v){
  const [x,y,z]=v.target.map((n,i)=>n-v.eye[i]);
  const pose=[...v.eye,Math.atan2(x,-z)*deg,Math.atan2(y,Math.hypot(x,z))*deg,v.fov,v.shift??0,v.roll??0];
  const marks=check=>v.points.filter(p=>!!p[6]===check).map(p=>p.slice(1,6));
  return {width:v.size[0],height:v.size[1],credit:v.credit,photo:v.photo,original:v.crop?.slice(4),crop:v.crop?.slice(0,4),pose,points:marks(false),checks:marks(true)};
}

export function cameraView(dir,register,id){
  if(!register.register)return register[id];
  const path=resolve(dir,register.register).split(sep).join('/');
  const subject=register.subject;
  if(path.endsWith('/scenes/heritage.js')){
    const item=studies.find(s=>s.id===subject)?.views.find(v=>v.id===id);
    if(item?.points)return heritage(item);
  }else if(path.endsWith('/kosice/register.mjs')){
    cathedral??=registerCathedral();
    return cathedral.find(v=>v.id===id&&v.site===subject);
  }else if(path.endsWith('/landmark-register.mjs')){
    village??=registerLandmarks();
    const row=village.find(v=>v.id===id&&v.site===subject);
    if(row?.points)return {...row,scale:Math.sqrt(k)};
  }
  throw Error('Missing measured view '+subject+'/'+id);
}

export function validateLocal(v){
  const vector=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
  const positive=x=>Number.isInteger(x)&&x>0;
  if(!positive(v.width)||!positive(v.height)||!vector(v.pose,8)||
     v.pose[5]<=0||v.pose[5]>=180||!Number.isFinite(v.shiftX??0))
    throw Error('Expected registered dimensions and an eight-value camera pose');
  if((v.aspect!=null&&Math.abs(v.aspect-v.width/v.height)>1e-6)||(v.scale!=null&&v.scale!==1))
    throw Error('Camera coordinates require the registered aspect ratio and local metres');
  if(v.original&&(!vector(v.original,2)||!v.original.every(positive)))throw Error('Invalid original size');
  if(v.crop&&(!v.original||!vector(v.crop,4)||v.crop.some(n=>n<0)||
     v.crop[2]<=0||v.crop[3]<=0||v.crop[0]+v.crop[2]>v.original[0]||v.crop[1]+v.crop[3]>v.original[1]))
    throw Error('Invalid camera crop');
  for(const points of [v.points,v.checks??[]]){
    if(!Array.isArray(points)||!points.every(p=>Array.isArray(p)&&p.length===5&&
       p.slice(0,3).every(Number.isFinite)&&p.slice(3).some(Number.isFinite)&&
       p.slice(3).every(x=>x===null||Number.isFinite(x))))throw Error('Invalid camera marks');
  }
  if(!v.points.length)throw Error('Missing camera controls');
}

export function measurements(v){
  if(['asset','world'].includes(v.frame))validateLocal(v);
  function stats(points){
    if(!points?.length)return null;
    const {count,mean,percent,max}=measure(v,points);
    return {count,mean,percent,max};
  }
  return {fit:stats(v.points),check:stats(v.checks)};
}

if(import.meta.main){
  const args=process.argv.slice(2);
  const [subject,key]=args.filter(s=>!s.startsWith('--'));
  const fit=args.includes('--fit');
  const folder=(records('asset').get(subject)??records('world').get(subject))?.folder;
  const path=folder?join(folder,'cameras.json'):subject;
  if(!path||!existsSync(path))throw Error('Usage: node tools/photo-match.mjs <asset ID, world ID@era or cameras.json path> [camera ID] [--fit]');
  const file=read(path);
  const rows={};
  for(const id of key?[key]:file.ids??Object.keys(file)){
    if(file.ids&&!file.ids.includes(id))throw Error('Unassigned camera '+id);
    const v=cameraView(resolve(path,'..'),file,id);
    if(!v)throw Error('Unknown camera '+id);
    if(fit){
      if(!['asset','world'].includes(v.frame))throw Error('Refit a survey in its owning register');
      validateLocal(v);
      const pose=fitPose(v.frame==='world'&&v.start?{...v,pose:v.start}:v);
      if(!pose)throw Error('Check starting pose and supply at least six well-spread pairs');
      // Return a candidate only. The agent checks the pose before accepting it.
      rows[id]={...v,pose,status:'estimated'};
      console.error(id,measurements(rows[id]));
    }else{
      rows[id]={pose:v.pose,...measurements(v),errors:measure(v)?.errors,checkErrors:measure(v,v.checks??[])?.errors};
    }
  }
  console.log(JSON.stringify(rows,null,2));
}
