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
function stop(id,eye,target,fov=62){
  const width=1100,height=825;
  const camera=shot({eye:position(eye),target:position(target),fov,width,height});
  views[id]={camera,width,height,roles,inspection:true};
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

await writeNeutralJob(resolve(process.argv[2]??'exports/parish-walk'),parishGeometry(),views);
