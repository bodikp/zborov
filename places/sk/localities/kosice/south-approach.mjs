// Project the nosings of the stair in MP-180 way 917207771 into existing
// camera fits. The marked rows are observations, never camera controls.
// © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright
import {fileURLToPath} from 'node:url';
import {project} from '../../../../apps/asset-lab/landmark-camera.js';
import {registerCathedral} from './register.mjs';

const upper=[[24.01,17.55],[44.65,16.77],[52.73,16.47]];
const lower=[[24.83,19.15],[45.17,18.28],[53.74,17.91]];
const marks=[
  // Original width, pixel column and rows counted from the upper edge.
  ['KE-WM-73485574',648,[[160,[986,994]],[316,[979,987,996]],[422,[973,981,990,998]]]],
  ['KE-WM-25282218',3150,[[1980,[2226,2238,2250,2261,2273]],
    [2100,[2224,2236,2248,2259,2271]],[2200,[2222,2234,2246,2257,2269]]]]
];

// Five equal risers as at way 918269128. Four equal goings between
// the first and last nosings. The lower landing is one riser below the last.
function edge(i,j,drop){
  const t=i/4,[x,z]=upper[j],[X,Z]=lower[j];
  return [x+t*(X-x),-drop*i/5,z+t*(Z-z)];
}

function rowAt(v,column,i,drop){
  for(let j=0;j+1<upper.length;j++){
    const [a,b]=[j,j+1].map(k=>project(v.pose,edge(i,k,drop),v.width,v.aspect,v.site));
    if(!a||!b||column<Math.min(a[0],b[0])||column>Math.max(a[0],b[0])||a[0]===b[0])continue;
    return a[1]+(b[1]-a[1])*(column-a[0])/(b[0]-a[0]);
  }
  throw Error(v.id+' column outside the mapped flight');
}

export function checkApproach(views=registerCathedral(),drop=.90){
  return marks.flatMap(([id,width,cols])=>{
    const v=views.find(v=>v.id===id);
    if(!v||v.width!==width)throw Error('Unexpected frame for '+id);
    return cols.map(([column,seen])=>{
      const rows=seen.map((_,i)=>rowAt(v,column,i,drop));
      const spacing=a=>(a.at(-1)-a[0])/(a.length-1);
      return {id,column,seen,rows,offset:rows[0]-seen[0],
        spacing:spacing(seen),projected:spacing(rows)};
    });
  });
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  console.log('Photo | x | Marked rows | Projected rows | First offset | Spacing seen / projected (px)');
  for(const {id,column,seen,rows,offset,spacing,projected} of checkApproach())
    console.log([id,column,seen.join(', '),rows.map(y=>y.toFixed(1)).join(', '),
      offset.toFixed(1),spacing.toFixed(1)+' / '+projected.toFixed(1)].join(' | '));
}
