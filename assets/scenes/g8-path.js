export const start=183, length=120;
export const limit=(n,a,b)=>Math.max(a,Math.min(n,b));
function at(track,s){
  const i=Math.floor(s),u=s-i;
  return track[i].map((v,j)=>v+(track[i+1][j]-v)*u);
}
// Track starts at station 146. Sample both sides of each bend to avoid
// a discontinuity in angular velocity at a survey control point.
export function walkView(track,metres){
  const s=start-146+limit(metres,0,length);
  const eye=at(track,s),a=at(track,s-4),b=at(track,s+4);
  const yaw=Math.atan2(b[0]-a[0],a[2]-b[2])-1.23;
  return {eye,target:[eye[0]+Math.sin(yaw),eye[1]+.06,eye[2]-Math.cos(yaw)],fov:54};
}
export function look(source,turn=0,pitch=0,zoom=1){
  const [x,y,z]=source.eye,[a,b,c]=source.target;
  const yaw=Math.atan2(a-x,z-c)+turn;
  const angle=limit(Math.atan2(b-y,Math.hypot(a-x,c-z))+pitch,-1.35,1.35);
  return {eye:source.eye,target:[x+Math.sin(yaw),y+Math.tan(angle),z-Math.cos(yaw)],fov:limit(source.fov/zoom,13,86)};
}
export function benchmarkView(track,i,count=120){
  const t=i/(count-1);
  // A 12 m approach and return around the gate at 28, identical for both modes.
  return look(walkView(track,48-6*Math.cos(2*Math.PI*t)),.34*Math.sin(2*Math.PI*t)-.28,0,1.15);
}
export function summarize(values){
  const times=values.slice().sort((a,b)=>a-b);
  return {p95:times[Math.ceil(.95*times.length)-1],max:times.at(-1),over50:times.filter(t=>t>50).length};
}
