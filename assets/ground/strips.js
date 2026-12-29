import { spatial } from '../architecture/sites.js';
import { clamp, patchNoise, random } from './catalog.js';

// Divide a block between two opposite headlands. Endpoints on each
// headland run in the same direction. Strips share boundaries even on
// a taper. The seed belongs to the block, independent of enumeration.
export function fieldStrips({ near, far, width, seed }) {
  const length = ([a,b]) => Math.hypot(b[0]-a[0],b[1]-a[1]);
  const at = ([a,b],t) => a.map((x,i) => x+(b[i]-x)*t);
  const span = (length(near)+length(far))/2;
  if (!(width>0 && span>0 && Number.isFinite(span/width))) throw RangeError('Invalid strip dimensions');
  const next = random(seed);
  // A separate sequence leaves the parcel widths and colours unchanged.
  const margin = random(seed ^ 0x76ef);
  const fields = [];
  let t=0;
  while (t<1) {
    let end = t+width*(.55+.9*next())/span;
    if ((1-end)*span<width*.56) end=1;
    const ring=[at(near,t),at(far,t),at(far,end),at(near,end)];
    const inset=()=>width*(.13+.90*margin()**2);
    fields.push({ring,tone:next(),strength:.58+.42*next(),ends:[inset(),inset()],outside:[t===0,end===1]});
    t=end;
  }
  return fields;
}

// Convex strips are ordered near-left, far-left, far-right, near-right.
// Keep the block envelope intact. Leave grass on the turning ground,
// an outer verge along the block, and room around paths and houses.
export function fieldCover(fields,{lots=[],paths=[],trees=[]}={}){
  const clearances=[
    ...lots.map(p=>[p,6.8]),
    ...paths.map(p=>[p,.75]),
    ...trees.map(([x,z,h])=>[{x,z,w:0,d:0,a:0},Math.max(1,h*.25)])
  ];
  const obstacles=spatial(clearances.map(([p,gap])=>({
    x:p.x,z:p.z,c:Math.cos(p.a),s:Math.sin(p.a),gap,
    w:p.w+2*gap+6,d:p.d+2*gap+6,u:p.w/2,v:p.d/2
  })));
  const plots=fields.map(({ring,tone,strength=1,ends=[0,0],outside=[true,true]})=>{
    if(ring.length!==4)throw RangeError('Expected a four-corner field strip');
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
    const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs);
    const x=(left+right)/2,z=(top+bottom)/2;
    const cx=xs.reduce((a,b)=>a+b)/4,cz=zs.reduce((a,b)=>a+b)/4;
    const edges=ring.map(([u,v],i)=>{
      const [a,b]=ring[(i+1)%4],dx=a-u,dz=b-v;
      const inv=Math.sign(dx*(cz-v)-dz*(cx-u))/Math.hypot(dx,dz);
      return {u,v,lateral:i%2===0,nx:-dz*inv,nz:dx*inv,gap:i===1?ends[1]:i===3?ends[0]:outside[i/2]?0:null};
    });
    return {x,z,w:right-left,d:bottom-top,edges,tone,strength};
  });
  const index=spatial(plots);
  return (x,z)=>{
    const point={x,z,w:0,d:0};
    let crop;
    index.hit(point,(_,plot)=>{
      if(Math.abs(x-plot.x)>plot.w/2||Math.abs(z-plot.z)>plot.d/2)return false;
      let distance=Infinity,side=Infinity;
      for(const {nx,nz,u,v,gap,lateral} of plot.edges){
        const inward=(x-u)*nx+(z-v)*nz;
        // Neighbours meet directly. A sub-texel grass margin aliases into dots.
        if(inward< -1e-8)return false;
        if(lateral)side=Math.min(side,inward);
        if(gap===null)continue;
        distance=Math.min(distance,inward-gap);
        if(distance<=0)return false;
      }
      obstacles.hit(point,(_,o)=>{
        const dx=x-o.x,dz=z-o.z;
        const a=Math.max(0,Math.abs(dx*o.c-dz*o.s)-o.u);
        const b=Math.max(0,Math.abs(dx*o.s+dz*o.c)-o.v);
        distance=Math.min(distance,Math.hypot(a,b)-o.gap);
        return distance<=0;
      });
      if(distance<=0)return false;
      const fringe=.55+1.65*patchNoise(x,z,5,19)+.85*patchNoise(x,z,1.3,83);
      const t=clamp(distance/fringe);
      // Work follows the long edge. Broad swaths vary slowly along each pass.
      const {nx,nz,u,v}=plot.edges[0];
      const along=(x-u)*nz-(z-v)*nx,across=(x-u)*nx+(z-v)*nz;
      const swath=patchNoise(across,along*.065,1.65,Math.floor(plot.tone*65536));
      // Resolve individual rows in vegetation. The metre-scale ground
      // mask carries only broader groups, with a shared meandering axis.
      const drift=.28*(patchNoise(across,along*.22,2.9,37)-.5);
      const phase=(across+drift)/(.58+.34*plot.tone)+plot.tone;
      const pass=Math.cos(2*Math.PI*(phase/7+.32*(swath-.5)));
      const vigour=clamp(.5+.72*(swath-.5)+.31*pass);
      const groundTone=clamp(plot.tone+.53*(.5-vigour));
      crop={side,swath,phase,vigour,groundTone,tone:plot.tone,
        strength:clamp(plot.strength*(.63+.74*swath)),coverage:t*t*(3-2*t)};
      return true;
    });
    return crop;
  };
}
