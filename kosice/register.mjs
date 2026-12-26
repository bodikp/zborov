// Manual measurements in native pixel coordinates, unrectified and uncropped.
// Refit from the provisional station every time. Keep checks out of the solve.
import {readFileSync} from 'node:fs';
import {readKosice} from './inventory.mjs';
import {cathedral,refine,residuals} from '../apps/asset-lab/landmark-camera.js';
import {fileURLToPath} from 'node:url';

export function registerCathedral(){
  const {ids}=readKosice();
  const measurements=JSON.parse(readFileSync(new URL('cameras.json',import.meta.url)));
  return Object.entries(measurements).map(([id,row])=>{
    const {date,credit,license,sourceUrl,imageUrl}=ids.get(id);
    const view={...row,id,site:cathedral,date,credit:[credit,license].filter(Boolean).join(' · '),
      source:sourceUrl,photo:imageUrl,aspect:row.width/row.height,pose:row.start,closed:true};
    // Long Alžbetina approaches extend beyond the patch. On short street
    // views a loose prior can put the lens inside the palace or Urban Tower.
    const range=view.interior?4:['KE-WM-11314642','KE-WM-11395408'].includes(id)?11:1;
    view.prior=[range,.36,range,12,12,18,.045,2];
    view.pose=refine(view);
    if(!view.pose)throw Error('Check camera seed '+id);
    return view;
  });
}

export function meanError(view,points=view.points){
  const offsets=residuals({...view,points});
  if(offsets.includes(null))throw Error('Point behind camera in '+view.id);
  return offsets.reduce((sum,p)=>sum+Math.hypot(...p),0)*100/(view.width*points.length);
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  console.log('Photo | Fit n | Check n | Fit % width | Check % width | Pose');
  for(const view of registerCathedral()){
    const {id,points,checks,pose}=view;
    console.log([id,points.length,checks.length,meanError(view).toFixed(2),
      meanError(view,checks).toFixed(2),pose.map(n=>+n.toFixed(3)).join(' ')].join(' | '));
  }
}
