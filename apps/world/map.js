// North-up plan from the actual 2026 roof projections and road widths.
export function plan(canvas, data, status) {
 const ctx=canvas.getContext('2d'), B=Object.values(data.buildings);
 let x=0,y=205,scale=.3,review=false,drag;
 const points = new Map();
 const position=e=>[e.clientX-innerWidth/2,e.clientY-innerHeight/2];
 function path(p){
  ctx.beginPath();ctx.moveTo(...p[0]);for(let i=1;i<p.length;i++)ctx.lineTo(...p[i]);
 }
 function draw(){
  if(canvas.hidden)return;
  const d=Math.min(devicePixelRatio||1,2);
  canvas.width=innerWidth*d;canvas.height=innerHeight*d;
  ctx.setTransform(d*scale,0,0,d*scale,d*(innerWidth/2-x*scale),d*(innerHeight/2-y*scale));
  const colors=['#ac3f22','#c49742','#1f6c59'];
  ctx.lineJoin=ctx.lineCap='round';
  for(const r of data.roads){
   ctx.strokeStyle=review?colors[r.v[0]]:'#faf8eb';
   for(const [i,w] of r.W.entries()){
    ctx.lineWidth=Math.max(1/scale,w);
    path([r.p[i],r.p[i+1]]);ctx.stroke();
   }
  }
  for(const b of B){
   path(b.p);ctx.fillStyle=review?colors[b.v[0]]:'#926855';ctx.fill();
  }
  for(const b of data.bridges){
   path(b.p);ctx.closePath();ctx.fillStyle=review?colors[b.v[0]]:'#285e68';
   ctx.fill();ctx.strokeStyle='#183f42';ctx.lineWidth=.9/scale;ctx.stroke();
  }
  status.textContent=review?'Edges · green 913 strong, amber 679 partial, red 383 for review':'North up · 1,718 buildings · 244 road sections · 13 bridges';
 }
 function zoom(k,u=0,v=0){
  const next=Math.min(33,Math.max(.075,scale*k));
  x+=u*(1/scale-1/next);y+=v*(1/scale-1/next);scale=next;draw();
 }
 function gesture(){
  const [[u,v],[a,b]=[u,v]]=points.values();
  return [(u+a)/2,(v+b)/2,Math.hypot(u-a,v-b)];
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,position(e));drag=gesture()};
 canvas.onpointermove=e=>{
  if(!points.has(e.pointerId))return;
  points.set(e.pointerId,position(e));const next=gesture();
  x+=(drag[0]-next[0])/scale;y+=(drag[1]-next[1])/scale;
  if(drag[2]&&next[2])zoom(next[2]/drag[2],next[0],next[1]);else draw();
  drag=next;
 };
 canvas.onpointercancel=canvas.onpointerup=e=>{points.delete(e.pointerId);drag=points.size?gesture():null};
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001),...position(e))};
 return {draw,zoom,focus(u,v,width,flag){
   x=u;y=v;scale=Math.max(.09,Math.min(innerWidth,innerHeight*.83)/width);review=flag;draw();
 }};
}
