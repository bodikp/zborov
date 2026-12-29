// Common site frame. Gate x increases to the right as seen from the bridge.
export const ca=Math.cos(.363),sa=Math.sin(.363),level=-21.65
export const gate=(u,v)=>[26.7+u*ca+v*sa,91.35-u*sa+v*ca]
export const local=(x,z)=>[ca*(x-26.7)-sa*(z-91.35),sa*(x-26.7)+ca*(z-91.35)]
export const deck=v=>level-.18*Math.max(0,Math.min(1,v/16.225))
// Keep the opening clear for two gate widths in each direction.
// The wall tangent is the width axis. This is an inferred root exclusion
// for the overgrown ruin, not a reconstruction of a maintained road.
export function gateApproach({x,z,rot,width},east,south){
 const dx=east-x,dz=south-z,c=Math.cos(rot),s=Math.sin(rot)
 return Math.abs(dx*c+dz*s)<=width/2&&Math.abs(dz*c-dx*s)<=2*width
}
export const track=[
[[36,117],[27,91],[23,83],[19,77],[9,70],[-5,62],[-21,52],[-32,43],[-43,30],[-54,12],[-62,-5],[-57,-19],[-43,-30]],
[[19,76],[24,63],[26,54],[24,46],[18,40],[9,34],[6,26],[5,18],[7,12]],
[[6,27],[-4,23],[-10,21],[-14,18],[-18,14],[-20,5],[-22,-5]],
[[-10,21],[-7,14],[-5,10],[0,6],[0,0],[0,-10],[-1,-15],[-5,-22],[-9,-29]],
[[-44,29],[-34,23],[-25,19],[-18,14]],
[[-62,-5],[-46,-14],[-36,-18],[-25,-25],[-13,-29],[-4,-30],[8,-30],[15,-26],[19,-16],[20,-7],[20,8],[21,19],[21,33]],
[[8,70],[-4,68],[-17,60],[-25,53],[-31,47]],
[[-29,47],[-38,44],[-42,38],[-47,32]]
]
const dist=new Float32Array(301*301);dist.fill(20)
for(let path of track)for(let i=1;i<path.length;i++){
 const [x,z]=path[i-1],[u,v]=path[i];let dx=u-x,dz=v-z
 for(let a=Math.min(x,u)-4;a<=Math.max(x,u)+4;a++)for(let b=Math.min(z,v)-4;b<=Math.max(z,v)+4;b++){
 let k=a+150+(b+150)*301,t=Math.max(0,Math.min(1,((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz)))
 dist[k]=Math.min(dist[k],Math.hypot(a-x-dx*t,b-z-dz*t))
 }}
export function trail(x,z){
 if(Math.max(Math.abs(x),Math.abs(z))>=149)return 20
 let X=Math.floor(x),Z=Math.floor(z),i=X+150+(Z+150)*301,u=x-X,v=z-Z
 return (1-v)*((1-u)*dist[i]+u*dist[i+1])+v*((1-u)*dist[i+301]+u*dist[i+302])
}
