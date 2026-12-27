import source from '../../places/sk/localities/zborov/geo/source.json' with {type:'json'};
import tones from '../../places/sk/localities/zborov/geo/roof25.json' with {type:'json'};
import audit from '../../places/sk/localities/zborov/geo/release/audit.json' with {type:'json'};
import modern from '../../places/sk/localities/zborov/geo/modern.json' with {type:'json'};
import {frontage} from '../../packages/world/frontage.js';

// Width and length are the short and long dimensions of the minimum-area
// rectangle, never a claim about the street side, ridge orientation or use.
const round = v => Math.round(100*v)/100;
function hull(points) {
  const sorted = [...points].sort(([x,y],[u,v]) => x-u || y-v);
  function half(p) {
    const out=[];
    for (const [x,y] of p) {
      while(out.length>1) {
        const [u,v]=out.at(-2),[a,b]=out.at(-1);
        if ((a-u)*(y-v) > (b-v)*(x-u)) break;
        out.pop();
      }
      out.push([x,y]);
    }
    return out.slice(0,-1);
  }
  return [...half(sorted), ...half(sorted.reverse())];
}
export function measure(ring) {
  let area=0, best=Infinity, length, width;
  for (const [i,[x,y]] of ring.entries()) {
    const [u,v]=ring.at(i-1);
    area+=x*v-y*u;
  }
  area=Math.abs(area)/2;
  const vertices=hull(ring);
  for(const [i,[x,y]] of vertices.entries()){
    const [u,v]=vertices.at(i-1), d=Math.hypot(x-u,y-v), c=(x-u)/d, s=(y-v)/d;
    const span=(a,b)=>{
      const p=vertices.map(([X,Y])=>a*X+b*Y);
      return Math.max(...p)-Math.min(...p);
    };
    const w=span(c,s), h=span(-s,c);
    if(w*h<best) { best=w*h; width=Math.min(w,h); length=Math.max(w,h); }
  }
  if (!Number.isFinite(best) || !best || !area) throw Error('Degenerate footprint');
  const ratio=length/width, fill=area/best;
  const group=(ratio<1.5?'Compact':ratio<2.5?'Long':'Narrow')+(fill<.88?' · indented':' · regular');
  return {length:round(length),width:round(width),area:round(area),ratio:round(ratio),fill:round(fill),group};
}

export function buildings() {
  const previous=new Map();
  for (const [id,x,z,w,d,a] of modern.b) {
    const values=frontage(id,x,z,a,w,d)?.s;
    if (values?.length) previous.set(id,values);
  }
  return Object.entries(source.lots).map(([id,[ring,street,number,tag]])=>({
    id,street,number,tag,...measure(ring),ring,
    tone:tones[id]?.[0]??'',match:['Review','Partial','Strong'][audit.buildings[id].v[0]],
    // Earlier modelling parameters have no source field. Keep them out of evidence counts.
    prior:previous.get(id)??[],targets:[],notes:[]
  }));
}
