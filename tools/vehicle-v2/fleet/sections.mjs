// Sample the outermost 275 mm of each end in transverse strips.
// This is a vertex-based diagnostic. It excludes wheels, glass and plates.
import {parked} from './parked.mjs';
import {types} from '../../../assets/vehicles/types.js';

const report={};
for(const key of ['fabia','kodiaq','sprinter','t5']){
  const body=parked(process.argv[2],key),{L,W}=types[key];
  const sample=end=>{
    const heights=Array(11).fill(Infinity);
    for(const mesh of body.children){
      if(!['enamel','steel','seals','chrome'].includes(mesh.material.name))continue;
      const p=mesh.geometry.attributes.position;
      for(let i=0;i<p.count;i++){
        if(end*p.getX(i)<L/2-.275)continue;
        const j=Math.round(20*Math.abs(p.getZ(i))/W);
        if(j<=10)heights[j]=Math.min(heights[j],Math.round(p.getY(i)*1000));
      }
    }
    return heights.map(h=>Number.isFinite(h)?h:null);
  };
  report[key]={front:sample(1),rear:sample(-1)};
}
console.log(JSON.stringify(report,null,1));
