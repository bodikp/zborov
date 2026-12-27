// Back-project observed gallery details in three fitted photographs.
// All levels depend on the assumed screen, rail and west wall planes.
import {PerspectiveCamera,Vector3} from 'three';
import {fileURLToPath} from 'node:url';
import {place} from '../../../../apps/asset-lab/landmark-view.js';
import {registerCathedral} from './register.mjs';

const marks=[
  ['KE-FM-335233',[
    ['screen',23.86,[[302,575],[378,575],[340,552],[339,510]]],
    ['cross',17.2,[[268,549]]],
    ['lower light',17.1,[[340,374],[340,390],[328,397],[350,397]]],
    ['upper light',17.1,[[338,171],[339,201]]],
    ['pipe feet',23.95,[[295,377],[257,379]]]
  ]],
  ['KE-WM-62898223',[
    ['screen',23.86,[[1548,4081],[1532,4580]]],
    ['lower light',17.1,[[1552,2915],[1552,3062],[1462,3121],[1646,3121]]],
    ['upper light',17.1,[[1530,1690],[1530,1874],[1530,1772],[1394,1866],[1667,1866],[1530,1975]]],
    ['rail',24.99,[[480,3387],[743,3387],[1126,3387],[1354,3387],[1676,3380],[1908,3380],[2290,3380],[2555,3380]]],
    ['pipe feet',23.95,[[883,2941],[1205,2934]]]
  ]],
  ['KE-WM-43599052',[
    ['lower light',17.1,[[2238,2190]]],
    ['upper light',17.1,[[2238,810],[2238,960]]]
  ]]
];

export function measureGallery(){
  const views=registerCathedral();
  return marks.map(([id,features])=>{
    const v=views.find(v=>v.id===id),camera=new PerspectiveCamera();
    place(camera,v.site,v.pose,v.aspect);
    camera.updateMatrixWorld(true);
    const probes=[...features];
    for(const [name,x] of [['upper light',18.95],['lower light',18.55]]){
      const [, ,points]=features.find(([key])=>key===name);
      probes.push([name+' trial',x,points]);
    }
    return {id,features:Object.fromEntries(probes.map(([name,x,points])=>[name,points.map(([u,j])=>{
      const d=new Vector3(2*u/v.width-1,1-2*j/v.height,.5).unproject(camera).sub(camera.position);
      const p=d.multiplyScalar((x-camera.position.x)/d.x).add(camera.position);
      return {north:-9.5-p.z,level:p.y};
    })]))};
  });
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  console.log(JSON.stringify(measureGallery(),(_,v)=>typeof v==='number'?+v.toFixed(3):v));
}
