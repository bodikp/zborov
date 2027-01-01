// Supplemental eye-level inspections. Leave the registered cameras, source
// roles, pixels and fit calculations alone. Free views carry no photo scores.
import {resolve} from 'node:path';
import {shot} from '../packages/renderer/shot.js';
import {at,angle,k} from '../packages/world/atlas.js';
import {frames} from '../packages/world/heritage.js';
import {parishGeometry} from '../packages/world/parishReconstruction.js';
import {parishCameras} from './parish-cameras.mjs';
import {writeNeutralJob} from './neutral-job.mjs';

const [u,v,h,a]=frames[2],[X,Z]=at(u,v);
const c=Math.cos(a+angle)/Math.sqrt(k),s=Math.sin(a+angle)/Math.sqrt(k);
const position=([x,y,z])=>[X+c*x+s*z,h+y,Z+c*z-s*x];
const views=parishCameras(),{roles}=views['LM-153'];
function stop(id,eye,target,fov=62,visible=roles){
  const width=1100,height=825;
  const camera=shot({eye:position(eye),target:position(target),fov,width,height});
  views[id]={camera,width,height,roles:visible,inspection:true};
}
stop('entry',[-.96,1.62,5.94],[-.84,1.42,-2]);
stop('threshold',[-.96,1.65,3.64],[-.68,1.42,-4.2]);
stop('under-gallery',[-.82,1.65,-1.65],[-.42,2.25,-18]);
stop('aisle',[-.49,1.65,-10],[-.19,2.6,-23]);
stop('pier-left',[-.59,1.66,-10.15],[-2.52,.81,-13.33],67);
stop('pier-right',[.28,1.66,-10.15],[2.31,.81,-13.33],67);
stop('front-pews',[-.28,1.65,-16.35],[0,2.64,-25]);
stop('sanctuary',[-.2,1.65,-19.55],[0,3.12,-26]);
stop('return',[-.28,1.65,-17.78],[-.88,2.06,-4]);
stop('return-left',[-.63,1.65,-17.78],[-.88,2.06,-4]);
stop('return-right',[.06,1.65,-17.78],[-.88,2.06,-4]);
stop('west-door',[-.86,1.65,-5.8],[-.96,1.4,3.18]);
stop('east-wall',[.64,1.6,-39.45],[.15,3.25,-29.2],52);

// The street set follows one door state around the west returns,
// both side approaches and the east end. The final two views expose
// roof joins that cannot be seen from the lane.
const street=(id,p,t,fov=65)=>stop(id,p,t,fov,views.M02.roles);
street('west-south',[6,1.66,12],[4,4,-1]);
street('west-north',[-11,1.66,10],[-7,4,-6]);
street('north-approach',[-11,1.65,1],[-7.5,2.84,-5]);
street('north-door',[-9,1.64,-1],[-8.55,1.29,-6.1]);
street('north-wall',[-21,1.67,-9],[-7,3,-11]);
street('north-east',[-20,1.7,-33],[-4,4,-22]);
street('east-return',[8,1.7,-42],[0,4.6,-29]);
street('south-east',[20,1.7,-31],[6,4,-20]);
street('south-porch',[15,1.65,-5],[8,2,-11]);
street('side-door',[8.1,1.63,-4.25],[8.1,1.25,-8.4]);
street('south-approach',[9.25,1.63,1],[5.1,3.45,-6.2]);
street('chapel-front',[11.7,1.14,2.85],[11.7,1.14,8.5]);
street('chapel-west',[6.5,1.14,22],[11.7,3,12]);
street('chapel-east',[22,1.14,6],[11.7,3,12]);
stop('gallery-soffit',[-.72,1.41,-2.85],[-.7,2.44,-6.62]);
stop('chancel-left',[-1.1,1.68,-19.72],[1.56,1.13,-25.94]);
stop('chancel-right',[1.41,1.68,-19.85],[-1.22,1.13,-24.38]);
street('roof-north',[-26,26,2],[-1,6,-11]);
street('roof-south',[27,28,-6],[1,6,-11]);
// Comparison surface only. Interpolate between the exterior step levels
// and the lower chapel base. This is not a survey of the churchyard.
// Give it a separate role so a diagnostic can omit it at any station.
const vertices=[],faces=[];
for(const x of [-60,4.8,8,60])for(const z of [-68,-6,-2,1,7,56]){
  const apron=x>=4.8&&z<=-6&&z>-68;
  const low=x>=8&&z>=7;
  vertices.push(...position([x,low?-.54:apron?-.022:-.074,z]));
}
for(let i=0;i<18;i++){
  if(i%6!==5)faces.push(i,i+1,i+6,i+6,i+1,i+7);
}
const meshes=parishGeometry();
meshes.push({role:'grade',name:'Comparison grade',vertices,faces});
for(const view of Object.values(views))view.roles=[...view.roles,'grade'];
await writeNeutralJob(resolve(process.argv[2]??'exports/parish-walk'),meshes,views);
