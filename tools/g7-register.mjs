// Recompute from the signed-off public sheets. No guessed address or household.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {modern} from '../packages/world/rooftops.js';
import {byId} from '../packages/world/duklianska.js';
import {sarisById} from '../packages/world/sariska.js';
import {frontage} from '../packages/world/frontage.js';
import {hash} from '../packages/world/land.js';

const raw=k=>readFileSync(new URL('../places/sk/localities/zborov/geo/'+k+'.json',import.meta.url));
const get=k=>JSON.parse(raw(k)),audit=get('release/audit'),review=get('release/review');
const rings=get('buildings'),boxes=Object.fromEntries(modern.b.map(([id,...rest])=>[id,rest])),{lots}=get('source'),roads=get('roads');
const digest=k=>createHash('sha256').update(raw(k)).digest('hex');
const {hypot,abs,cos,sin,min,max}=Math;
const dist=([x,z],[u,v])=>hypot(x-u,z-v);
const sub=([x,z],[u,v])=>[x-u,z-v],dot=([x,z],[u,v])=>x*u+z*v;
const ids=Object.keys(boxes);
const segments=roads.flatMap(([w,p,width,k,kind,name],i)=>p.slice(1).map((q,j)=>{
 const a=p[j],d=sub(q,a),len=dist(a,q);
 return {a,q,len,t:d.map(x=>x/len),r:(width?.[j]??w)/2,k,name,kind,v:audit.roads[i].v[0]};
})).filter(s=>s.len>.001);
function project(pt,s){
 const h=min(s.len,max(0,dot(sub(pt,s.a),s.t))),p=s.a.map((x,i)=>x+h*s.t[i]);
 return {p,d:dist(pt,p),s};
}
// Separating axes for convex work envelopes vs each surveyed polygon.
// For a concave outline this can only add conservative refusals.
export function apart(a,b,gap=0){
 for(const ring of [a,b])for(const [i,p] of ring.entries()){
  const [x,z]=sub(p,ring[(i+1)%ring.length]),l=hypot(x,z);
  if(l<1e-6)continue;
  const project=([u,v])=>(x*v-z*u)/l,A=a.map(project),B=b.map(project);
  if(max(...A)+gap<min(...B)||max(...B)+gap<min(...A))return true;
 }
 return false;
}
function rect([x,z],[u,v],w,y0,y1){
 return [[-1,y0],[1,y0],[1,y1],[-1,y1]].map(([s,d])=>[x+d*u+s*w*v/2,z+d*v-s*w*u/2]);
}
const roofs=Object.entries(audit.buildings).map(([id,b])=>({id,p:b.p}));
const crossings=audit.bridges.map(b=>b.p);
export function clear(work,owner){
 const [x,z]=work[0];
 for(const {id,p} of roofs)if(id!==owner&&!apart(work,p,.09))return false;
 for(const p of crossings)if(!apart(work,p,.45))return false;
 for(const {a,q,t,r,len} of segments){
  if(abs(x-a[0])+abs(z-a[1])>2*len+48)continue;
  if(!apart(work,rect(a,t,2*r,-.04,len+.04),.08))return false;
 }
 return true;
}
function assess(id,scope,occupied){
 const [x,z,w,d,a,h]=boxes[id],pt=[x,z], [ring,,shared]=rings[id];
 const [,name,number,use]=lots[id],b=audit.buildings[id],v=b.v[0];
 const named=segments.filter(s=>s.name===name&&name);
 const near=(named.length?named:segments).map(s=>project(pt,s)).sort((a,b)=>a.d-b.d)[0];
 const {p,s}=near,authored=byId.has(id)||sarisById.has(id)||frontage(id,x,z,a,w,d)?.s?.length>0;
 const record={id,scope,street:name||s.name||'—',number,x,z,epoch:[2026,2026],seed:Number(id),road:s.k,roadRank:s.v,aim:p,
  confidence:{outline:v,roof:b.v[2],use,facade:authored?'catalogue':'unknown',interior:'unknown'},
  residual:b.v[3],source:b.why,review:review.features['b'+id][3],household:null,edits:{}};
 const keep=reason=>({...record,reason});
 if(!v)return keep('review');
 if(id==='51103544'&&name==='Šarišská'&&number==='29'&&sarisById.has(id)){
  // Address-level evidence for finishes. The longitudinal elevation is inferred.
  const c=[x+sin(a)*d/2,z+cos(a)*d/2],n=[sin(a),cos(a)];
  const work=rect(c,n,w-.24,.015,.27);
  if(!clear(work,id))return keep('clearance');
  occupied.push(work);
  return {...record,reason:'photo',confidence:{...record.confidence,facade:'address'},
   fit:{edge:null,c,n,l:w,work,gate:null,style:1},reference:'SK29'};
 }
 if(authored)return keep('authored');
 if(!['detached','house','bungalow'].includes(use))return keep('use');
 if(!s.v||near.d>29)return keep('road');
 if(h<3.5||h>10||w*d>350)return keep('scale');
 const front=ring.map(([u,v],edge)=>{
  const [U,V]=ring[(edge+1)%ring.length],l=hypot(U-u,V-v);
  const c=[(u+U)/2,(v+V)/2],n=[(v-V)/l,(U-u)/l];
  const facing=dot(n,sub(p,c))/dist(p,c),score=l*facing*facing;
  return {edge,c,n,l,facing,score};
 }).filter(f=>!shared.includes(f.edge)&&f.l>4.65&&f.facing>.63).sort((a,b)=>b.score-a.score)[0];
 if(!front)return keep('angle');
 const {c,n,l,edge,facing}=front,work=rect(c,n,l-.24,.015,.27);
 if(!clear(work,id)||occupied.some(q=>!apart(work,q,.18)))return keep('clearance');
 occupied.push(work);
 let gate=null;
 const axis=[s.t[1],-s.t[0]];
 if(dot(axis,sub(p,pt))<0)axis.forEach((v,i)=>axis[i]=-v);
 // Offset a side entrance toward the return wall. Search both hands.
 search:for(const margin of [.56,2.74,3.45])for(const width of [10,7.6,5.6])for(const shift of [l*.48,-l*.48,0]){
  const depth=margin>.8?1:1.75,origin=p.map((x,i)=>x-axis[i]*(s.r+depth+margin)+s.t[i]*shift);
  const area=rect(origin,axis,width+.1,-.60,depth);
  if(clear(area)&&occupied.every(q=>apart(area,q,.18))){
   gate={origin,axis,width,depth,area};occupied.push(area);break search;
  }
 }
 return {...record,confidence:{...record.confidence,facade:'analogue'},reason:'study',
  fit:{edge,c,n,l,facing,work,gate,style:Number(id)%3}};
}
export function register(){
 for(const file of ['buildings','boxes','roads','bridges','source'])
  if(digest(file)!==audit.files[file+'.json'])throw Error('Survey changed '+file);
 if(digest('release/audit')!==review.audit)throw Error('Stale review');
 const block=Array.from({length:10},(_,i)=>ids.find(k=>lots[k][1]==='Hlavná'&&+lots[k][2]===i+11));
 // Two addresses per named street, then eight guard cases near the western footbridge.
 const sample=[],streets=JSON.parse(readFileSync(new URL('../places/sk/localities/zborov/geo/district.json',import.meta.url))).names;
 for(const street of streets){
  const group=ids.filter(k=>lots[k][1]===street&&!block.includes(k))
   .sort((a,b)=>hash(+a,7)-hash(+b,7));
  const first=street==='Šarišská'?'51103544':group.find(k=>audit.buildings[k].v[0]&&['house','detached'].includes(lots[k][3]))||group.find(k=>['house','detached'].includes(lots[k][3]))||group[0];
  if(first)sample.push(first);
  const second=group.find(k=>k!==first&&!audit.buildings[k].v[0])||group.find(k=>k!==first);
  if(second)sample.push(second);
 }
 const west=audit.bridges.find(b=>b.k==='1375895718');
 const near=k=>dist(boxes[k],west.p[0]);
 const rest=ids.filter(k=>![...sample,...block].includes(k)).sort((a,b)=>near(a)-near(b));
 sample.push(...rest.slice(0,50-sample.length));
 const occupied=[],entries=[...block,...sample].map((id,i)=>assess(id,i<10?'block':'sample',occupied));
 if(new Set(entries.map(e=>e.id)).size!==60)throw Error('Duplicate feature');
 return {audit:review.audit,bridge:west.k,entries};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const book=register();mkdirSync('dist/world',{recursive:true});
 writeFileSync('dist/world/g7.json',JSON.stringify(book));
 for(const e of book.entries)console.log(e.street,e.number,e.id,e.reason,e.fit?.l.toFixed(1)??'',e.fit?.gate?.width??'');
}
