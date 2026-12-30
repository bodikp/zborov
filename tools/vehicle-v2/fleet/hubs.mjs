import {fitments} from './running-gear.js';
// Compare near-side wheel centres using each parked GLB's axle metadata.
// Project the outer face of the centre cap, not the midpoint of the tyre.
import {parked} from './parked.mjs';
import {projectPoint} from '../../../apps/asset-lab/photo-fit.js';
import {readFileSync} from 'node:fs';
const observations=JSON.parse(readFileSync(new URL('observations.json',import.meta.url)));
const root=process.argv[2];
const poses=JSON.parse(readFileSync(root+'/poses.json'));
const report={};
for(const [key,views] of Object.entries(observations)){
  const car=parked(root+'/final',key);
  const wheels=car.children.filter(m=>m.material.name==='tyres');
  for(const [i,[w,h,side,front,rear]] of views.entries()){
    const id=key+(i+1),pose=poses[id].pose;
    const record=report[id]={};
    for(const m of wheels){
      const [,x,r,z]=m.userData.joint.split(':').map(Number);
      if(side*z<0)continue;
      const [u,v]=projectPoint(pose,[x,r,z+side*(process.argv.includes("--e15")?.126:fitments[key].cap)],w,w/h);
      const [tx,ty]=x>0?front:rear;
      const round=n=>+n.toFixed(2);
      record[x>0?'front':'rear']={trace:[tx,ty],projected:[round(u),round(v)],error:round(Math.hypot(u-tx,v-ty))};
    }
  }
}
console.log(JSON.stringify(report,null,1));
