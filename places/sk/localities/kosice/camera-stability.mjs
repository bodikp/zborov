// One-control deletion test for a registered cathedral pose. No check
// marks, reserved images or residuals from the full fit enter a refit.
import {fileURLToPath} from 'node:url';
import {refine,residuals} from '../../../../apps/asset-lab/landmark-camera.js';
import {registerCathedral} from './register.mjs';

export function stability({points,site,start,prior,width,aspect,interior,pose}){
  if(points.length<7)return null;
  const errors=[];
  for(let i=0;i<points.length;i++){
    const subset=points.filter((_,j)=>j!==i);
    const trial={site,start,prior,width,aspect,interior,pose:start,points:subset};
    const candidate=refine(trial);
    if(!candidate)return null;
    const [offset]=residuals({...trial,pose:candidate,points:[points[i]]});
    if(!offset)return null;
    errors.push({
      mark:i+1,
      percent:100*Math.hypot(...offset)/width,
      metres:Math.hypot(...candidate.slice(0,3).map((x,j)=>x-pose[j]))
    });
  }
  return {
    mean:errors.reduce((total,p)=>total+p.percent,0)/errors.length,
    worst:errors.reduce((a,b)=>a.percent>=b.percent?a:b),
    drift:errors.reduce((a,b)=>a.metres>=b.metres?a:b)
  };
}

export function stabilityTable(views){
  const rows=['| Photo | Fit marks | Mean omitted % | Largest % | Mark | Largest eye shift, m | Mark |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |'];
  for(const view of views){
    const result=stability(view);
    const cells=result?[result.mean.toFixed(2),result.worst.percent.toFixed(2),result.worst.mark,
      result.drift.metres.toFixed(2),result.drift.mark]:['—','—','—','—','—'];
    rows.push('| '+[view.id,view.points.length,...cells].join(' | ')+' |');
  }
  return rows.join('\n');
}

if(process.argv[1]===fileURLToPath(import.meta.url))
  console.log(stabilityTable(registerCathedral()));
