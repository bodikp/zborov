// Infer the height at a fixed plan position from the observed pixel row.
// Never move a fitted camera to match the proposed crossing height.
// This diagnostic reads neither separate check pixels nor reserved photos.
import {fileURLToPath} from 'node:url';
import {project,refine} from '../../../../apps/asset-lab/landmark-camera.js';
import {registerCathedral,meanError} from './register.mjs';

const previousTip=48,currentTip=55.2;

// Additional observations in full, oriented frames. These are the upper
// ends of the slender shafts, above the sloping roof and ball.
const extra=new Map([
  ['KE-WM-10959273',[113,42]],
  ['KE-WM-25282218',[1520,31]]
]);

export function crossingHeights(views){
  const rows=[];
  for(const {id,points,site,start,prior,width,aspect,interior} of views){
    if(interior)continue;
    const tips=points.filter(([x,y,z])=>Math.abs(x-38.7)<.2&&z===-9.5&&y>42);
    if(!tips.length&&!extra.has(id))continue;
    if(tips.length>1||(tips.length&&extra.has(id)))throw Error('Ambiguous tip '+id);
    const [u,v]=extra.get(id)??tips[0].slice(3);
    const control=points.filter(p=>!tips.includes(p));
    if(control.length<6)throw Error('Insufficient controls '+id);
    const trial={points:control,site,start,prior,width,aspect,interior,pose:start};
    const pose=refine(trial);
    if(!pose)throw Error('Unsolved camera '+id);
    const at=h=>project(pose,[38.7,h,-9.5],width,aspect,site);
    let low=24,high=80;
    if(!(at(low)?.[1]>=v&&at(high)?.[1]<=v))throw Error('Unbounded tip '+id);
    for(let i=0;i<24;i++){
      const middle=(low+high)/2;
      if(at(middle)[1]>v)low=middle;
      else high=middle;
    }
    const height=(low+high)/2;
    rows.push({id,u,v,omitted:tips.length>0,marks:control.length,
      fit:meanError({...trial,pose}),vertical:at(previousTip)[1]-v,
      revised:at(currentTip)[1]-v,height,horizontal:at(height)[0]-u});
  }
  return rows;
}

export function heightTable(rows){
  const lines=['| Photograph | Source of tip | Pixel x, y | Other marks | Fit % | At 48 m, down px | At 55.2 m, down px | Implied m | Remaining right px |',
    '| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |'];
  for(const p of rows){
    lines.push('| '+[p.id,p.omitted?'Omitted':'Additional',p.u+', '+p.v,p.marks,
      p.fit.toFixed(3),p.vertical.toFixed(1),p.revised.toFixed(1),p.height.toFixed(2),p.horizontal.toFixed(1)].join(' | ')+' |');
  }
  return lines.join('\n');
}

if(process.argv[1]===fileURLToPath(import.meta.url))
  console.log(heightTable(crossingHeights(registerCathedral())));
