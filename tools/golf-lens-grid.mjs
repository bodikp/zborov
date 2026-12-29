// Project the near housing's actual UV lattice at the registered front pose.
// This is an offline material authoring step. The game only needs the UV map.
import {readFileSync} from 'node:fs';
import {vehicle} from '../assets/vehicles/transport.js';
import {projectPoint} from '../apps/asset-lab/photo-fit.js';
import {subjects} from '../apps/asset-lab/photo-subjects.js';
import {Vector3} from 'three';

const {front:v}=JSON.parse(readFileSync('assets/object/vehicle/golf/cameras.json'));
const car=vehicle('golf',false,subjects[v.source]);
car.updateMatrixWorld(true);
const rows=37,cols=91,grid=new Array(rows*cols);
car.traverse(m=>{
  if(m.material?.name!=='headlamp lens')return;
  const {position,uv}=m.geometry.attributes;
  const point=new Vector3();
  for(let i=0;i<position.count;i++){
    point.fromBufferAttribute(position,i).applyMatrix4(m.matrixWorld);
    if(point.z<0)continue;
    const col=Math.round(uv.getX(i)*(cols-1)),row=Math.round(uv.getY(i)*(rows-1));
    const index=row*cols+col;
    if(grid[index])throw Error('Duplicate lens UV');
    grid[index]=projectPoint(v.pose,point.toArray(),v.width,v.width/v.height,1,v.shiftX);
  }
});
if(grid.includes(undefined))throw Error('Incomplete lens UV grid');
console.log(JSON.stringify({width:v.width,height:v.height,cols,rows,grid}));
