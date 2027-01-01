// Render the measured yard independently of house style. A worn border
// follows each path, the wall base, and the actual near edge of the road.
import {patchNoise} from './catalog.js';
import {marginWear} from './lawn.js';
import {coverAt} from '../architecture/detached-layout.js';
import {distance} from '../architecture/site-plan.js';

const {abs,min,max,ceil,hypot}=Math;
export function propertyGround(t,p,f,point,street,left,right,rear){
 const paths=[p.walk,p.drive].filter(Boolean);
 const trees=p.trees??(p.tree?[p.tree]:[]);
 const seed=[...p.id].reduce((n,c)=>Math.imul(31,n)+c.charCodeAt(0)|0,0);
 const noise=(x,z,m)=>patchNoise(x,z,m,seed);
 const w=right-left,n=min(160,ceil(w/.52));
 const d=min(190,ceil((max(street(left),street(right))-rear)/.52));
 const grass=f.ground,road=f.road;
 function vertex(x,z){
  const at=[x,z];
  let edge=abs(street(x)-z);
  for(const {path:[a,b,c],width} of paths)edge=min(edge,distance(at,a,b)-width/2,distance(at,b,c)-width/2);
  let near=Infinity;
  for(const [i,a] of p.footprint.entries())near=min(near,distance(at,a,p.footprint[(i+1)%p.footprint.length]));
  let trunk=Infinity;
  for(const [u,v] of trees)trunk=min(trunk,hypot(x-u,z-v));
  const wall=max(0,1-near/.86),shade=max(0,1-trunk/3.1);
  const light=.63+.52*noise(x,z,4.8)+.22*noise(x,z,1.1)+.14*noise(x,z,.4);
  const wear=marginWear(x,z,min(near-.05,edge,trunk-.2));
  // Soften the metre samples into continuous boundaries. Unknown or
  // occluded cells cannot create a paved area unaided.
  let hard=0;
  if(p.cover)for(const dx of [-.38,0,.38])for(const dz of [-.38,0,.38])
   if(coverAt(p.cover,x+dx,z+dz)==='p')hard++;
  const paving=hard/9-.5;
  const turf=light*(1-.51*wall-.32*shade)*(1-.32*wear);
  return {q:point(x,z),paving,turf,slab:(.84+.24*noise(x,z,2))*(1-.4*wall)};
 }
 function draw(poly,paved){
  const finish=paved?f.paving:grass,shade=paved?'slab':'turf';
  const quad=(a,b,c,d=c)=>t.quad(finish.key,finish.color,a.q,b.q,c.q,d.q,[a[shade],b[shade],c[shade],d[shade]]);
  if(poly.length===4)quad(...poly);
  else for(let i=2;i<poly.length;i++)quad(poly[0],poly[i-1],poly[i]);
 }
 function clipped(triangle){
  const hard=[],soft=[];
  for(let i=0;i<3;i++){
   const a=triangle[i],b=triangle[(i+1)%3];
   (a.paving>0?hard:soft).push(a);
   if(a.paving*b.paving>=0)continue;
   const k=a.paving/(a.paving-b.paving);
   const mix=(u,v)=>u+(v-u)*k;
   const cut={q:a.q.map((v,j)=>mix(v,b.q[j])),slab:mix(a.slab,b.slab),turf:mix(a.turf,b.turf)};
   hard.push(cut);soft.push(cut);
  }
  draw(hard,true);draw(soft,false);
 }
 let prev;
 for(let i=0;i<=n;i++){
  const x=left+i*w/n,z=street(x);
  const row=Array.from({length:d+1},(_,j)=>vertex(x,rear+(z-rear)*j/d));
  if(i)for(let j=0;j<d;j++){
   const quad=[prev[j],prev[j+1],row[j+1],row[j]];
   const count=quad.filter(v=>v.paving>0).length;
   if(!count||count===4)draw(quad,count===4);
   else{clipped([quad[0],quad[1],quad[2]]);clipped([quad[2],quad[3],quad[0]])}
  }
  prev=row;
 }
 // Worn aggregate at the road edge transitions into the asphalt. Keep
 // both ends flush with the approaches, even on a skewed, sloping street.
 const apron=x=>paths.some(a=>abs(a.gate[0]-x)<a.width*.5+.12);
 function edge(x){
  const z=street(x),v=noise(x,z,1.25),depth=p.roadWidth;
  return [point(x,z-(apron(x)?0:.12+.28*v),.007),point(x,z,.008),point(x,z+depth*.07),
   point(x,z+depth*.54),point(x,z+depth*.93),point(x,z+depth)];
 }
 prev=edge(left);
 for(let i=1;i<=n;i++){
  const x=left+i*w/n,next=edge(x);
  for(let j=0;j<5;j++){
   const key=j?road.key:'courtyard',color=j?road.color:0x998e75;
   const a=.78+.28*noise(x,0,2),b=j===1?1.18:j===4?.85:.96;
   t.quad(key,color,prev[j],prev[j+1],next[j+1],next[j],[a*b,.9,.94,a*b]);
  }
  prev=next;
 }
}
