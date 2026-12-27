// Fixed, read-only comparison views for the mapped village. Locate each view
// on the fitted carriageway by proximity, nominal width and tangent agreement.
import {writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import district from '../places/sk/localities/zborov/geo/district.json' with {type:'json'};
import roads from '../places/sk/localities/zborov/geo/roads.json' with {type:'json'};

function arc(points,widths,w){
  let length=0;
  const segments=[];
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z;
    const d=Math.hypot(dx,dz);
    if(d<.001)continue;
    segments.push({x,z,dx:dx/d,dz:dz/d,d,s:length,w:widths?.[i-1]??w});
    length+=d;
  }
  function point(t){
    const a=segments.find(a=>a.s+a.d>=t)??segments.at(-1);
    const u=Math.min(a.d,Math.max(0,t-a.s));
    return {...a,x:a.x+u*a.dx,z:a.z+u*a.dz};
  }
  return {length,segments,point};
}
const paths=roads.map(([w,p,widths])=>arc(p,widths,w));
export function views(){
  return district.names.flatMap(name=>{
    const section=district.streets[name].map(([w,p])=>arc(p,null,w)).sort((a,b)=>b.length-a.length)[0];
    return [.28,.72].map((f,index)=>{
      const sample=section.point(section.length*f);
      let best;
      for(const [road,path] of paths.entries())for(const a of path.segments){
        const u=Math.min(a.d,Math.max(0,(sample.x-a.x)*a.dx+(sample.z-a.z)*a.dz));
        const distance=Math.hypot(a.x+a.dx*u-sample.x,a.z+a.dz*u-sample.z);
        const dot=a.dx*sample.dx+a.dz*sample.dz;
        const score=distance+6*(1-Math.abs(dot))+1.4*Math.abs(sample.w-a.w);
        if(!best||score<best.score)best={score,distance,road,t:a.s+u,sign:(dot>0?1:-1)*(index?-1:1)};
      }
      const {road,t,sign,distance}=best,path=paths[road];
      const p=path.point(t),q=path.point(t+sign*12);
      return {name,road,offset:distance,width:p.w,pose:[[p.x,p.z,index?4.15:1.72],[q.x,q.z,index?1.04:.54],58]};
    });
  });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const rows=views();
  if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(rows.map(x=>x.pose)));
  else console.table(rows.map(({name,road,width,offset})=>({name,road,width,offset:+offset.toFixed(2)})));
}
