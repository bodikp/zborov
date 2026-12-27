// Diagnostic measurements on the nominal paving. The cameras remain fixed
// and none of these aisle or paving marks participates in registration.
import {PerspectiveCamera,Vector3} from 'three';
import {fileURLToPath} from 'node:url';
import {place} from '../../../../apps/asset-lab/landmark-view.js';
import {registerCathedral} from './register.mjs';

const west='KE-FM-335233',east='KE-WM-43591043';
const rows=[
  [west,[[63,1020],[110,945],[165,861],[202,793],[243,731],[284,667]],
    [[680,1020],[617,940],[560,868],[494,792],[442,730],[395,667]]]
];
// Two crossing joint lines per photograph. Native pixels are recovered
// from the crop origin and the native pixels per display pixel.
const cuts=[
  [west,130,666,.5,
    [[155,250],[204,277],[250,302],[304,335],[367,372],[441,414],[527,465],[635,526],[767,601]],
    [[165,335],[247,302],[314,277],[377,250],[434,227],[482,207],[528,190],[567,175]]],
  [east,625,3635,2,
    [[337,456],[429,430],[514,405],[594,381],[672,358],[742,336]],
    [[755,384],[672,358],[595,336],[528,312],[465,292],[405,272],[349,255]]]
];

export function measureNave(){
  const views=registerCathedral();
  function plane(id){
    const v=views.find(v=>v.id===id),camera=new PerspectiveCamera();
    place(camera,v.site,v.pose,v.aspect);
    camera.updateMatrixWorld(true);
    return ([x,y])=>{
      const d=new Vector3(2*x/v.width-1,1-2*y/v.height,.5).unproject(camera).sub(camera.position);
      if(d.y>=0)throw Error('Above the horizon in '+id);
      return d.multiplyScalar((.055-camera.position.y)/d.y).add(camera.position);
    };
  }
  const aisle=rows.flatMap(([id,south,north])=>{
    const hit=plane(id);
    return south.map((p,i)=>{
      const a=hit(p),b=hit(north[i]);
      return {station:(a.x+b.x)/2,offset:(a.z+b.z)/2+9.5,width:a.z-b.z};
    });
  });
  const flags=cuts.map(([id,u,v,step,...lines])=>{
    const hit=plane(id);
    const edges=lines.map(line=>{
      const corners=line.map(([x,y])=>hit([u+x*step,v+y*step]));
      return corners.slice(1).map((p,i)=>p.distanceTo(corners[i]));
    });
    return {id,edges};
  });
  return {aisle,flags};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  console.log(JSON.stringify(measureNave(),(_,v)=>typeof v==='number'?+v.toFixed(4):v));
}
