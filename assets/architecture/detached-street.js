// Joint fit in one metric map frame. Each site supplies a stable key,
// its local observations and the rigid local-to-map transform from frontageFrame.
import {layoutDetached} from './detached-layout.js';
import {dot,sub,mag,perp,unit} from './site-plan.js';
import {spatial} from './sites.js';

const eps=1e-5;
const axes=ring=>ring.map((q,i)=>unit(perp(sub(q,ring[(i+1)%ring.length]))));
const high=(points,n)=>Math.max(...points.map(p=>dot(p,n)));
const low=(points,n)=>Math.min(...points.map(p=>dot(p,n)));
// The inferred parcel and each full-width approach section are convex.
// A concave surveyed parcel is conservatively protected by its convex hull.
export function overlaps(a,b){
 return [...axes(a),...axes(b)].every(n=>high(a,n)>low(b,n)+eps&&high(b,n)>low(a,n)+eps);
}

function regions(plan,map){
 const routes=[plan.walk,plan.drive].filter(Boolean);
 const verge=routes.map(({sides:[a,b]})=>[a[1],a[2],b[2],b[1]]);
 return [plan.parcel,...verge].map(ring=>ring.map(map));
}
function conflicts(a,b){
 return a.parts.some(p=>b.parts.some(q=>overlaps(p,q)));
}
function box(parts){
 const pts=parts.flat(),x=[1,0],z=[0,1];
 return {x:(high(pts,x)+low(pts,x))/2,z:(high(pts,z)+low(pts,z))/2,
  w:high(pts,x)-low(pts,x),d:high(pts,z)-low(pts,z)};
}
function pairs(sites){
 const index=spatial(),result=[];
 for(const site of sites){
  if(!site.plan.ok)continue;
  const item={...box(site.parts),site};
  const nearby=new Set();
  index.hit(item,(_,other)=>{nearby.add(other.site);return false});
  for(const other of nearby)result.push([other,site]);
  index.add(item);
 }
 return result;
}
function protectedPoints(site,access){
 const {inputs:s,plan:p,map}=site;
 const fixed=s.parcel||Array.isArray(s.fence)||s.plotWidth!=null||s.plotDepth!=null||s.plotCenter!=null;
 const pts=[...(fixed?p.parcel:p.footprint),[0,p.setback]];
 if(access){
  for(const path of [p.walk,p.drive])if(path)pts.push(...path.sides.flat());
  if(p.garage)pts.push(...p.garage.ring);
 }
 return pts.map(map);
}
// A support edge can run from a building corner all the way to a kerb
// across a rear property's approach. Include those tangents as well.
function hull(points){
 const chain=ordered=>{
  const out=[];
  for(const q of ordered){
   while(out.length>1){
    const a=out.at(-2),b=out.at(-1);
    if(dot(perp(sub(b,a)),sub(q,b))>eps)break;
    out.pop();
   }
   out.push(q);
  }
  return out.slice(0,-1);
 };
 const sorted=[...points].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 return [...chain(sorted),...chain(sorted.reverse())];
}
function cuts(a,b,access){
 const x=protectedPoints(a,access),y=protectedPoints(b,access);
 // Prefer a divider with the most clearance. Include both road and wall
 // directions so a rotated or stepped frontage can keep its whole approach.
 const normals=[unit(sub(b.map([0,0]),a.map([0,0]))),...axes(hull(x)),...axes(hull(y))];
 for(const {plan:p,map} of [a,b]){
  for(const ring of [p.footprint,p.parcel,p.road]){
   const points=ring.map(map);
   normals.push(...axes(points));
  }
 }
 const choices=[];
 for(let n of normals){
  if(dot(n,sub(y[0],x[0]))<0)n=n.map(t=>-t);
  const u=high(x,n),v=low(y,n);
  if(v-u<eps||choices.some(q=>dot(n,q.normal)>.999999))continue;
  choices.push({normal:n,offset:(u+v)/2,gap:v-u});
 }
 return choices.sort((u,v)=>v.gap-u.gap);
}
function trial(site,{normal,offset},sign,avoid){
 const {map,inputs}=site,origin=map([0,0]);
 const basis=[[1,0],[0,1]].map(q=>sub(map(q),origin));
 const local=p=>basis.map(axis=>dot(sub(p,origin),axis));
 const limits=[...site.limits,{
  normal:basis.map(axis=>sign*dot(normal,axis)),
  offset:sign*(offset-dot(normal,origin)),
  ...(avoid?{reserved:avoid.parts.map(ring=>ring.map(local))}:{})
 }];
 const plan=layoutDetached(inputs,limits);
 if(!plan.ok||site.plan.drive&&!plan.drive)return;
 return {plan,limits,parts:regions(plan,map)};
}
function divide(a,b){
 for(const access of [true,false]){
  for(const line of cuts(a,b,access)){
   let left=trial(a,line,1);
   if(!left)continue;
   let right=trial(b,line,-1);
   if(!right)continue;
   // Lots may be staggered. Beyond the gate the path may go around a
   // neighbour, provided the entire strip still clears the other layout.
   if(conflicts(left,right)){
    const alt=trial(b,line,-1,left);
    if(alt&&!conflicts(left,alt))right=alt;
    else{
     left=trial(a,line,1,right);
     if(!left||conflicts(left,right))continue;
    }
   }
   Object.assign(a,left);Object.assign(b,right);
   a.adjusted.push(b.key);b.adjusted.push(a.key);
   return;
  }
 }
}

// Independent evidence stays untouched. Only accept a split if both new
// layouts fit. Return unresolved neighbours for review, never drop a house.
export function layoutStreet(rows){
 const sites=rows.map(({key,map,inputs})=>{
  const plan=layoutDetached(inputs);
  return {key,map,inputs,plan,limits:[],adjusted:[],neighbours:[],parts:plan.ok?regions(plan,map):[]};
 });
 const ordered=[...sites].sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0);
 if(new Set(sites.map(s=>s.key)).size!==sites.length)throw Error('Duplicate street key');
 for(const [a,b] of pairs(ordered))if(conflicts(a,b))divide(a,b);
 for(const [a,b] of pairs(ordered))if(conflicts(a,b)){
  a.neighbours.push(b.key);b.neighbours.push(a.key);
 }
 return sites.map(({key,plan,limits,adjusted,neighbours})=>({key,plan,limits,adjusted,neighbours}));
}
