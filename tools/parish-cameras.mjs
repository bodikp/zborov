// Re-evaluate the captured measurements, never copy the pass flags.
// The extra sets were previously exposed and do not constitute fresh evidence.
import {readFileSync} from 'node:fs';
import {cameraRecord} from '../apps/asset-lab/landmark-view.js';
import {refine,residuals,project} from '../apps/asset-lab/landmark-camera.js';
import {vestibuleMarks,lampMarks,portalMarks,vaultProfiles} from '../packages/world/parishReconstruction.js';

export const site=new URL('../places/sk/localities/zborov/landmarks/margaret/2026/',import.meta.url);
const baseline=JSON.parse(readFileSync(new URL('accuracy/base14/stations.json',site)));
const originals={'LM-153':[2304,3072],'LM-154':[3072,2304],'LM-155':[2421,2298]};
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
    const [width,height]=originals[id]??[base.width,Math.round(base.width/base.camera.aspect)];
    // A rounded thumbnail can have a slightly different aspect ratio.
    const sx=width/base.width,sy=height/Math.round(base.width/base.camera.aspect);
    const native=set=>set.controls.map(([x,y,z,u,v])=>[x,y,z,u*sx,v*sy]);
    const row={id,site:'margaret',width,height,aspect:width/height,closed,rightLeaf,
      points:native(base.points),pose:base.pose};
    const extra=base.checks?native(base.checks):null;
    if(id==='LM-154'){
      const {cups,stem}=lampMarks();
      cups.forEach((xyz,i)=>row.points[i].splice(0,3,...xyz));
      stem.forEach((xyz,i)=>extra[i].splice(0,3,...xyz));
      // Rim fit initialized by the transverse arch and six-light tier.
      // The stem is exposed development evidence. Do not fit its pixels.
      row.pose=refine({...row,interior:true,pose:[-.8016,1.1539,-1.7663,186.2826,33.9204,31.5097,.05906,-.3342],
        prior:[.06,.09,.09,1,1,1,.02,.6]});
    }
    if(id==='LM-155'){
      // The crown, springs and feet belong to the rebuilt front opening.
      // Keep the original image readings. Exclude all extra marks from fitting.
      vestibuleMarks().forEach((xyz,i)=>row.points[i].splice(0,3,...xyz));
      row.pose=refine({...row,interior:true,prior:[.13,.1,.2,2,2,3,.032,1]});
    }
    const {camera}=cameraRecord(row,row,'fitted');
    views[id]={camera,width,height,pose:row.pose,closed,rightLeaf,roles:roles(row),
      points:measure(row,row.points),checks:extra?measure(row,extra):null};
  }
  return views;
}

// Independent readings from the full-size photograph, taken after the
// pose and geometry freeze. Never feed these observations into refine().
export function portalChecks(view){
  const row={...view,id:'LM-MARG-08',site:'margaret',aspect:view.width/view.height};
  const {shelf,imposts,frame,lip}=portalMarks();
  const observed=[[591,943],[1849,946],[1305,2667],[1595,2667]];
  const check=pair=>measure(row,[...shelf,...pair].map((xyz,i)=>[...xyz,...observed[i]]));
  // Both imposts are already in the fit. Preserve the re-readings only.
  const repeats=imposts.map((xyz,i)=>({fitIndex:i+5,xyz,observed:[[581,1518],[1852,1514]][i]}));
  return {
    id:row.id,width:row.width,height:row.height,
    marks:['shelf left','shelf right','lower board field left','lower board field right'],
    repeats,declared:check(frame),visibleLipDiagnostic:check(lip),
    webglReadings:[[593,956],[1845,960],[1303,2670],[1603,2672]],
  };
}

// Sampled points on smooth edges have no unique 3D correspondence.
// Report distances to the projected polyline, separate from registration.
export function vaultChecks(views){
  const profiles=vaultProfiles();
  const rows=[];
  function trace(id,edge,w,h,observations){
    const {pose,width,height}=views[id];
    const lines=profiles.map(side=>side.map(pair=>project(pose,pair[edge],width,width/height,'margaret')));
    for(const [u,v] of observations){
      const x=u*width/w,y=v*height/h;
      let best;
      for(const line of lines)for(let i=1;i<line.length;i++){
        const [a,b]=line[i-1],[c,d]=line[i],dx=c-a,dy=d-b;
        // Clip the comparison to the portion inside the photo, including
        // cases where the edge reaches the top or side of the frame.
        let lo=0,hi=1;
        for(const [pos,delta,limit] of [[a,dx,width],[b,dy,height]]){
          if(!delta){
            if(pos<0||pos>limit)hi=-1;
            continue;
          }
          const u=-pos/delta,v=(limit-pos)/delta;
          lo=Math.max(lo,Math.min(u,v));
          hi=Math.min(hi,Math.max(u,v));
        }
        if(lo>hi||(!dx&&!dy))continue;
        const t=Math.min(hi,Math.max(lo,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
        const X=a+dx*t,Y=b+dy*t,distance=Math.hypot(X-x,Y-y);
        if(!best||distance<best.distance)best={X,Y,distance};
      }
      if(!best)throw Error('No projected vault edge for '+id);
      const round=n=>Number(n.toFixed(2));
      rows.push({id,edge:edge?'wall':'groin',photo:[round(x),round(y)],
        model:[round(best.X),round(best.Y)],pixels:round(best.distance)});
    }
  }
  trace('LM-154',0,1536,1152,[
    [0,536],[115,423],[210,336],[330,240],[420,183],[530,111],[620,64],[674,43],
    [724,51],[803,110],[860,157],[926,214],[992,270],[1098,373],[1190,471],
    [1290,586],[1364,697],[1420,789],[1480,905],[1525,1011],[1536,1040],
  ]);
  trace('LM-154',1,1536,1152,[
    [0,821],[60,765],[129,718],[232,664],[411,614],[492,603],
    [1030,716],[1152,803],[1260,914],[1315,980],[1370,1075],[1413,1152],
  ]);
  trace('LM-155',1,760,721,[[0,136],[12,76],[40,0],[714,0],[745,77],[754,127]]);
  return rows;
}
