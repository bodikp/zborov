// Coordinates are metres on the 2026 survey grid, with north at the top.
export const agreement=['For review','Partial','Strong'];
export const colors=['#b44628','#cd902e','#1f6c59'];
export function survey(data,addresses={}) {
  const features=[], counts=[0,0,0];
  function add(type,id,record,address='') {
    const {p,v}=record, xs=p.map(a=>a[0]), ys=p.map(a=>a[1]);
    const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
    counts[v[0]]++;
    features.push({type,id,address,record,x:(l+r)/2,y:(t+b)/2,span:Math.max(60,(r-l)*1.6,(b-t)*1.6)});
  }
  for (const [id,record] of Object.entries(data.buildings))add('Building',id,record,addresses.buildings?.[id]);
  const sections=new Map();
  for (const [i,road] of data.roads.entries()) {
    // OSM way IDs can cover several separate surveyed sections.
    const n=1+(sections.get(road.k)||0);
    sections.set(road.k,n);
    add('Road',road.k+(n===1?'':'-'+n),road,addresses.roads?.[i]);
  }
  for(const bridge of data.bridges)add('Bridge',String(bridge.k),bridge);
  const summary=Object.keys(data.buildings).length.toLocaleString('en')+' buildings · '+
    data.roads.length+' road sections · '+data.bridges.length+' bridges';
  return {features,counts,summary};
}

function contains(p,x,y) {
  let hit=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [u,v]=p[i],[a,b]=p[j];
    if((v>y)!==(b>y) && x<(a-u)*(y-v)/(b-v)+u)hit=!hit;
  }
  return hit;
}
export function hitTest(features,x,y,tolerance) {
  // Walk in reverse painting order so bridges win over the road beneath them.
  for(let i=features.length-1;i>=0;i--){
    const f=features[i],{p,W}=f.record;
    if(f.type!=='Road'){
      if(contains(p,x,y))return f;
      continue;
    }
    for(let j=0;j<W.length;j++){
      const [u,v]=p[j],dx=p[j+1][0]-u,dy=p[j+1][1]-v;
      const k=Math.min(1,Math.max(0,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)));
      if(Math.hypot(x-u-k*dx,y-v-k*dy)<Math.max(tolerance,W[j]/2))return f;
    }
  }
}

export function plan(canvas, data, status, onSelect=()=>{}, index=survey(data)) {
 const ctx=canvas.getContext('2d'), B=Object.values(data.buildings);
 let x=0,y=205,scale=.3,review=false,drag,tap,selected,station;
 const points = new Map();
 const width=()=>canvas.clientWidth||innerWidth, height=()=>canvas.clientHeight||innerHeight;
 function position(e){
   const rect=canvas.getBoundingClientRect();
   return [e.clientX-rect.left-width()/2,e.clientY-rect.top-height()/2];
 }
 function path(p){
  ctx.beginPath();ctx.moveTo(...p[0]);for(let i=1;i<p.length;i++)ctx.lineTo(...p[i]);
 }
 function draw(){
  if(canvas.hidden)return;
  const d=Math.min(devicePixelRatio||1,2), w=width(),h=height();
  canvas.width=w*d;canvas.height=h*d;
  ctx.setTransform(d*scale,0,0,d*scale,d*(w/2-x*scale),d*(h/2-y*scale));
  ctx.lineJoin=ctx.lineCap='round';
  for(const r of data.roads){
   ctx.strokeStyle=review?colors[r.v[0]]:'#fffdf5';
   for(const [i,lineWidth] of r.W.entries()){
    ctx.lineWidth=Math.max(1.3/scale,lineWidth);
    path([r.p[i],r.p[i+1]]);ctx.stroke();
   }
  }
  for(const b of B){
   path(b.p);ctx.fillStyle=review?colors[b.v[0]]:'#946d58';ctx.fill();
  }
  for(const b of data.bridges){
   path(b.p);ctx.closePath();ctx.fillStyle=review?colors[b.v[0]]:'#285e68';
   ctx.fill();ctx.strokeStyle='#183f42';ctx.lineWidth=.9/scale;ctx.stroke();
  }
  if(selected){
    path(selected.record.p);
    if(selected.type!=='Road')ctx.closePath();
    ctx.lineWidth=5/scale;ctx.strokeStyle='#fff';ctx.stroke();
    ctx.lineWidth=2.6/scale;ctx.strokeStyle='#14395e';ctx.stroke();
  }
  if(station && selected) {
    const [u,v]=station.point;
    ctx.strokeStyle='#14395e';ctx.lineWidth=1.6/scale;
    ctx.setLineDash([5/scale,4/scale]);path([[selected.x,selected.y],[u,v]]);ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();ctx.arc(u,v,6/scale,0,2*Math.PI);ctx.fillStyle='#14395e';ctx.fill();
    ctx.strokeStyle='white';ctx.lineWidth=2/scale;ctx.stroke();
    ctx.font='bold '+13/scale+'px system-ui';
    ctx.lineWidth=3/scale;ctx.strokeText(station.id,u+10/scale,v+5/scale);ctx.fillText(station.id,u+10/scale,v+5/scale);
  }
  if(status)status.textContent=review?'Edges · '+index.counts.map((n,i)=>n+' '+agreement[i].toLowerCase()).reverse().join(', '):index.summary;
 }
 function zoom(k,u=0,v=0){
  const next=Math.min(33,Math.max(.05,scale*k));
  x+=u*(1/scale-1/next);y+=v*(1/scale-1/next);scale=next;draw();
 }
 function gesture(){
  const [[u,v],[a,b]=[u,v]]=points.values();
  return [(u+a)/2,(v+b)/2,Math.hypot(u-a,v-b)];
 }
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,position(e));drag=gesture();
  tap=points.size===1?drag:null;
 };
 canvas.onpointermove=e=>{
  if(!points.has(e.pointerId))return;
  points.set(e.pointerId,position(e));const next=gesture();
  if(tap && Math.hypot(tap[0]-next[0],tap[1]-next[1])>4)tap=null;
  x+=(drag[0]-next[0])/scale;y+=(drag[1]-next[1])/scale;
  if(drag[2]&&next[2])zoom(next[2]/drag[2],next[0],next[1]);else draw();
  drag=next;
 };
 canvas.onpointercancel=canvas.onpointerup=e=>{
  points.delete(e.pointerId);drag=points.size?gesture():null;
  if(tap && e.type==='pointerup'){
    const hit=hitTest(index.features,x+tap[0]/scale,y+tap[1]/scale,3/scale);
    if(hit)onSelect(hit);
  }
  tap=null;
 };
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001),...position(e))};
 return {draw,zoom,extent:()=>[x,y,scale],
   mark(feature,camera){selected=feature;station=camera},
   restore(extent,flag){[x,y,scale]=extent;review=flag;draw()},
   focus(u,v,span,flag){
     x=u;y=v;scale=Math.max(.05,Math.min(width(),height())/span);review=flag;draw();
   }};
}
