// Re-evaluate the captured measurements, never copy the pass flags.
// The extra sets were previously exposed and do not constitute fresh evidence.
import {readFileSync} from 'node:fs';
import {cameraRecord} from '../apps/asset-lab/landmark-view.js';
import {refine,residuals} from '../apps/asset-lab/landmark-camera.js';
import {entranceMarks} from '../packages/world/parishReconstruction.js';

export const site=new URL('../places/sk/localities/zborov/landmarks/margaret/2026/',import.meta.url);
const baseline=JSON.parse(readFileSync(new URL('accuracy/base14/stations.json',site)));
const nativeWidths={'LM-153':2304,'LM-154':3072,'LM-155':2421};
const roles=({closed,rightLeaf})=>['church','chapel','annex',closed?'leftShut':'leftFolded',
  closed||rightLeaf?'rightShut':'rightFolded',closed?'innerShut':'innerFolded'];

function measure(row,controls){
  const offsets=residuals({...row,points:controls});
  if(!offsets.every(d=>d?.every(Number.isFinite)))throw Error('Invalid projection '+row.id);
  const errors=offsets.map(d=>100*Math.hypot(...d)/row.width);
  const mean=errors.reduce((a,b)=>a+b,0)/errors.length,max=Math.max(...errors);
  return {mean,max,worst:errors.indexOf(max),pass:mean<=.5&&max<=1,controls,offsets};
}

export function parishCameras(){
  const views={};
  for(const [id,base] of Object.entries(baseline)){
    const {closed,rightLeaf}=base;
    const width=nativeWidths[id]??base.width,height=Math.round(width/base.camera.aspect);
    const scale=width/base.width;
    const native=set=>set.controls.map(([x,y,z,u,v])=>[x,y,z,u*scale,v*scale]);
    const row={id,site:'margaret',width,height,aspect:width/height,closed,rightLeaf,
      points:native(base.points),pose:base.pose};
    if(id==='LM-155'){
      // The crown, springs and feet belong to the rebuilt front opening.
      // Keep the original image readings. Exclude all extra marks from fitting.
      const indices=[2,7,8,9,10];
      entranceMarks().forEach((xyz,i)=>row.points[indices[i]].splice(0,3,...xyz));
      row.pose=refine({...row,interior:true,prior:[.13,.1,.2,2,2,3,.032,1]});
    }
    const {camera}=cameraRecord(row,row,'fitted');
    views[id]={camera,width,height,pose:row.pose,closed,rightLeaf,roles:roles(row),
      points:measure(row,row.points),checks:base.checks?measure(row,native(base.checks)):null};
  }
  return views;
}
