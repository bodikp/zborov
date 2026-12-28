// Measure the outer contour independently of which way the panel faces.
// Optional JSON files are alternate cameras from check-octavia-front.py.
import {readFileSync} from 'node:fs';
import {vehicle} from '../assets/vehicles/transport.js';
import {projectPoint} from '../apps/asset-lab/photo-fit.js';

const locked=JSON.parse(readFileSync(new URL('../assets/object/vehicle/octavia/cameras.json',import.meta.url)));
const body=vehicle('octavia',true);
const views=[
  ['front-high',290,765,1],
  ['front-low',210,728,1],
  ['rear-right',280,161,-1],
  ['front-left',410,31,-1],
  ['rear-left',219,907,1],['rear-left',350,989,1]
];
for(const [i,[key,row,photo,sign]] of views.entries()){
  const alt=process.argv[Math.min(i,4)+2];
  const v=alt&&alt!=='-'?JSON.parse(readFileSync(alt)):locked[key];
  let edge=-Infinity,part,point;
  for(const mesh of body.children){
    if(!mesh.visible)continue;
    const p=mesh.geometry.attributes.position;
    for(let j=0;j<p.count;j++){
      const xyz=[p.getX(j),p.getY(j),p.getZ(j)];
      const [x,y]=projectPoint(v.pose,xyz,v.width,v.width/v.height,1,v.shiftX);
      if(Math.abs(y-row)>2.5||sign*x<=edge)continue;
      edge=sign*x;
      part=mesh.material.name;
      point=xyz.map(n=>+n.toFixed(4));
    }
  }
  console.log(key,{row,photo,model:+(sign*edge).toFixed(1),outside:+(edge-sign*photo).toFixed(1),part,point});
}
