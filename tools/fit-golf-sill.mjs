// Check the lower rocker against all three traced segments between the wheels.
// Coordinates are in metres before bodyFit and golfPanelFit. The scan only
// proposes a section. Validate the final rolled surface with vehicle-pixels.
import {readFileSync} from 'node:fs';
import {BufferGeometry,BufferAttribute} from 'three';
import {bodyOffsets} from '../assets/vehicles/body-offsets.js';
import {bodyFit} from '../assets/vehicles/body-fit.js';
import {golfPanelFit} from '../assets/vehicles/golf-panel-fit.js';
import {types} from '../assets/vehicles/types.js';
import {projectPoint} from '../apps/asset-lab/photo-fit.js';

const views=JSON.parse(readFileSync(new URL('../assets/object/vehicle/golf/cameras.json',import.meta.url)));
const fits=[bodyFit(types.golf,bodyOffsets.golf),golfPanelFit()];
const g=new BufferGeometry();
for(const name of ['position','normal'])g.setAttribute(name,new BufferAttribute(new Float32Array(3),3));
// Endpoints of the straight segments in photo-subjects.js, in camera pixels.
const traces=[
  [views.profile,284,341,617,331],
  [views.front,111,339,287,431],
  [views.rear,547,431,726,354]
];

function errors(x,y,z){
  const {position,normal}=g.attributes;
  position.setXYZ(0,x,y,z);
  normal.setXYZ(0,0,0,1);
  for(const fit of fits)fit(g);
  return traces.map(([v,u0,y0,u1,y1])=>{
    const [u,b]=projectPoint(v.pose,position.array,v.width,v.width/v.height,1,v.shiftX);
    const line=y0+(u-u0)*(y1-y0)/(u1-u0);
    return (b-line)*v.original[1]/v.height;
  });
}

console.log('X mm,base height mm,half width mm,profile px,front px,rear px');
for(let x=-840;x<=760;x+=100){
  let best=Infinity,section;
  for(let y=190;y<=228;y++)for(let z=799;z<=857;z+=2){
    const e=errors(x/1000,y/1000,z/1000);
    // Discourage widening the lower body just to fit perspective.
    const loss=e.reduce((sum,n)=>sum+n*n,0)+.035*(z-818)**2;
    if(loss<best){
      best=loss;
      section=[x,y,z,...e.map(Math.round)];
    }
  }
  console.log(section.join(','));
}
