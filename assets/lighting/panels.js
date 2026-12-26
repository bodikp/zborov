// One inset light chart per paintable quad. UV0 stays in surface metres.
// The baker writes full rectangles, including one guard texel at either edge.
// Stable tie order is important. A stale bake must never land on another wall.
import {BufferAttribute,Vector3} from 'three';

export const resolution=1280;
export function charts(group,density=group.userData.lightDensity??8){
  const panels=[],a=new Vector3(),b=new Vector3();
  let hash=2166136261;
  const mix=n=>{hash=Math.imul(hash^n,16777619)};
  group.traverse(({isMesh,geometry:g})=>{
    if(!isMesh)return;
    const p=g.attributes.position;
    if(p.count%4)throw Error('Expected four independent vertices per panel');
    const uv=new Float32Array(p.count*2).fill(-1);
    g.setAttribute('uv1',new BufferAttribute(uv,2));
    const length=(i,j)=>a.fromBufferAttribute(p,i).distanceTo(b.fromBufferAttribute(p,j));
    const strips=new Map(g.userData.strips);
    for(let i=0;i<p.count;i+=4){
      const run=strips.get(i);
      if(run){
        const edges=[0];
        let height=0;
        for(let j=0;j<run;j++){
          const k=i+4*j;
          edges.push(edges[j]+Math.max(length(k,k+1),length(k+2,k+3)));
          height=Math.max(height,length(k,k+3),length(k+1,k+2));
        }
        panels.push({uv,i:i*2,w:Math.ceil(edges[run]*density)+2,h:Math.ceil(height*density)+2,edges});
        i+=(run-1)*4;
        continue;
      }
      const w=Math.max(length(i,i+1),length(i+2,i+3)),h=Math.max(length(i,i+3),length(i+1,i+2));
      if(Math.min(w,h)<.045||w*h<.025)continue;
      panels.push({uv,i:i*2,w:Math.ceil(w*density)+2,h:Math.ceil(h*density)+2});
    }
    for(const x of p.array)mix(Math.round(x*1000));
    for(const c of g.attributes.color.array)mix(Math.round(c*1000));
    for(const v of g.index.array)mix(v);
  });
  let x=0,y=0,row=0;
  for(const panel of panels.sort((a,b)=>b.h-a.h)){
    const {w,h,uv,i}=panel;
    if(x+w>resolution){x=0;y+=row;row=0}
    if(y+h>resolution)throw Error('Landmark exceeds the light atlas');
    const l=(x+.55)/resolution,r=(x+w-.55)/resolution,b=(y+.55)/resolution,t=(y+h-.55)/resolution;
    if(panel.edges){
      const at=j=>l+(r-l)*panel.edges[j]/panel.edges.at(-1);
      for(let j=1;j<panel.edges.length;j++){
        const u=at(j-1),v=at(j);
        uv.set([u,b,v,b,v,t,u,t],i+8*(j-1));
      }
    }else uv.set([l,b,r,b,r,t,l,t],i);
    for(const v of [i,x,y,w,h])mix(v);
    panel.x=x;panel.y=y;
    row=Math.max(row,h);
    x+=w;
  }
  return {signature:(hash>>>0).toString(16),panels,height:y+row};
}
