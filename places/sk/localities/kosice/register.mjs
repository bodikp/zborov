// Manual measurements in native pixel coordinates, unrectified and uncropped.
// Refit from the provisional station every time. Keep checks out of the solve.
import {readFileSync} from 'node:fs';
import {readKosice} from './inventory.mjs';
import {cathedral,refine,residuals} from '../../../../apps/asset-lab/landmark-camera.js';
import {fileURLToPath} from 'node:url';

function record(ids,id,row){
  const {date,credit,license,sourceUrl,imageUrl}=ids.get(id);
  return {...row,id,site:cathedral,date:date||'Undated',credit:[credit,license].filter(Boolean).join(' · '),
    source:sourceUrl,photo:imageUrl,aspect:row.width/row.height,pose:row.start,closed:true};
}

export function registerCathedral(){
  const {ids}=readKosice();
  const measurements=JSON.parse(readFileSync(new URL('cameras.json',import.meta.url)));
  return Object.entries(measurements).map(([id,row])=>{
    const view=record(ids,id,row);
    // Long Alžbetina approaches extend beyond the patch. On short street
    // views a loose prior can put the lens inside the palace or Urban Tower.
    const range=view.interior?4:['KE-WM-11314642','KE-WM-11395408'].includes(id)?11:1;
    // A single pulpit mark can otherwise pull the choir camera through
    // the gallery. Keep the eastward camera on the centre aisle at eye level.
    view.prior=id==='KE-WM-43591043'?[1,.083,.5,12,12,18,.045,2]:[range,.36,range,12,12,18,.045,2];
    view.pose=refine(view);
    if(!view.pose)throw Error('Check camera seed '+id);
    return view;
  });
}

// Uncalibrated diagnostic views. Never pass their photos into the fit.
// Keep the two reserved obliques separate from architectural measurements.
export function cathedralViews(){
  const {ids}=readKosice();
  const estimates=[
    ['KE-WM-130153898','South · reserved chapel view',false,5311,3694,[42,1.62,75,4.5,14,43,0,0]],
    ['KE-WM-41185467','Westward · reserved pulpit view',true,3216,2136,[53,1.62,-10.1,-99,8,52,0,0]],
    ['KE-WM-81303443','Crypt · three tombs',true,4608,3072,[45.82,-3.34,-19.2,90,-6,60,0,0]],
    ['KE-FM-335215','Bell chamber · iron supports',true,1200,800,[20,35.88,-18.91,0,19,77,0,0]],
    ['KE-FM-335230','Sanctuary · open wings',true,683,1024,[52.1,1.57,-9.5,90,23,71,0,0]],
    ['KE-WM-11314964','South gallery · joined stair',true,2816,2112,[38.6,5.36,2.97,180,-59,62,0,0]],
    // Independent checks of details occluded or cropped in the first set.
    // The gallery photograph is portrait after EXIF orientation.
    ['KE-WM-73485574','South porch · grille and pendant',false,648,1000,[38.67,1.58,28.9,0,28,72,0,0]],
    ['KE-WM-41185465','South gallery · stair screen',true,2136,3216,[40.51,1.62,-5.8,180,32,80,0,0]],
    ['KE-WM-11243155','Crypt · wider chamber',true,2816,2112,[45.21,-3.73,-19.2,90,3,61,0,0]],
    ['KE-WM-57758781','Bells · from below',true,4896,3672,[19.61,35.63,-19.01,7,36,62,0,0]]
  ];
  return [...registerCathedral(),...estimates.map(([id,title,interior,width,height,start])=>
    record(ids,id,{title,interior,width,height,start}))];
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
