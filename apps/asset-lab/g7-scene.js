import * as T from 'three';
import {settlement} from '../../packages/world/valley.js';
import {at,k,angle} from '../../packages/world/atlas.js';
import {H,makeHeight,noise,hash} from '../../packages/world/land.js';
import ways from '../../places/sk/localities/zborov/geo/roads.json' with {type:'json'};
import trees from '../../places/sk/localities/zborov/geo/tree25.json' with {type:'json'};
import {shot} from '../../packages/renderer/shot.js';
import {gateway} from '../../assets/scenes/gate.js';
import {finishFor} from '../../assets/scenes/reveals.js';
import {Strips,point as P,tint as C} from '../../assets/ground/geometry.js';
import {random} from '../../assets/vegetation/geometry.js';

const {hypot,cos,sin,abs,min,max}=Math,unit=1/Math.sqrt(k);
export function mountSurvey(arrays){
 globalThis.assets={};
 for(const [i,key] of ['ground','valley'].entries()){
  const bytes=new Uint8Array(arrays[i]);let b='';
  for(let k=0;k<bytes.length;k+=8192)b+=String.fromCharCode(...bytes.subarray(k,k+8192));
  globalThis.assets[key+'.bin']=','+btoa(b);
 }
 makeHeight(arrays[2]);
}
function patch(group,strip,name,roughness=.86){
 if(!strip.indices.length)return;
 const mesh=new T.Mesh(strip.geometry(),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness}));
 mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
 return mesh;
}
const place=(u,v,h=0)=>{const [x,z]=at(u,v);return P(x,H(x,z)+h,z)};
const length=(p,q)=>hypot(p[0]-q[0],p[1]-q[1]);
const rad=(a,r,y)=>P(r*cos(a),y,r*sin(a));
function foliage(stand,twig,root,h,rand,near){
 const dark=C(0x51412f),base=root.y;
 const light=C(0x80933b).lerp(C(0x41582c),rand()),jitter=h*.022;
 const fork=root.clone().add(P(jitter,h*.39,0));
 twig.stem(root,fork,h*.019,dark,base);
 for(let i=0;i<19;i++){
  const a=2.4*i,start=root.clone().lerp(fork,rand(.56,1));
  const node=fork.clone().add(rad(a,h*rand(.07,.23)*(1-i*.022),h*(i*.023+rand(-.07,.08))));
  twig.stem(start,node,h*.007,dark,base,.22);
  for(let j=0;j<7;j++){
   const t=a+j*2.4,end=node.clone().add(rad(t,h*rand(.04,.105),h*rand(.03,.14)));
   if(near)twig.stem(node,end,h*.0029,dark,base,.16);
   const color=light.clone().multiplyScalar((.67+i*.026)*rand(.62,1.37));
   for(let l=0;l<(near?37:5);l++){
    const r=t+l*2.4,delta=h*(near?.023:.051);
    const p=end.clone().add(rad(r,h*rand(.002,.078),h*rand(-.075,.053)));
    const c=color.clone().multiplyScalar(rand(.65,1.41));
    if(near){
     stand.leaf(p,p.clone().add(rad(r,delta*1.39,delta*rand(-.95,.78))),delta*.37,c,base,rand(-1.51,1.51));
     continue;
    }
    const o=stand.vertex(p,c);
    stand.vertex(p.clone().add(rad(r+.84,delta,delta*rand(-.9,.78))),c);
    stand.vertex(p.add(rad(r-.45,delta,delta*rand(-.9,.78))),c.multiplyScalar(.64));
    stand.face(o,o+1,o+2);
   }
  }
 }
}
function landscape(group,c,enhanced,entries){
 const rand=random(793),soil=new Strips(),asphalt=new Strips(),edges=new Strips(),grass=new Strips();
 const stand=new Strips(),twig=new Strips(),blocks=new Strips();
 const paving=random(5306);
 const streets=[],axis=[0];
 for(let i=.4;i<=133;i+=i<21?.4:i<56?1.35:4)axis.push(i);
 for(let i=146;i<2280;i*=1.126)axis.push(i);
 axis.unshift(...axis.slice(1).reverse().map(x=>-x));
 for(const [i,a] of axis.entries()){
  const begin=soil.xyz.length/3;
  for(const b of axis){
   const u=c[0]+a,v=c[1]+b;
   const y=noise(u*.38,v*.38),t=noise(u*.047,v*.047);
   const point=place(u,v,-.026),far=hypot(a,b);
   const color=C(0x405324).lerp(C(0x999a4b),t*.57+y*.34)
    .multiplyScalar(enhanced?(.47+y*.68)*rand(.73,1.18):1);
   if(far>99)color.lerp(C(0x8ba6a9),min(.91,(far-99)/1130));
   soil.vertex(point,color);
  }
  if(i)soil.join(begin-axis.length,begin,axis.length);
 }
 const gates=entries.flatMap(e=>e.fit?.gate?[e.fit.gate]:[]);
 const occupied=(x,z)=>gates.some(({origin:[a,b],axis:[u,v],width,depth})=>
  abs((x-a)*v-(z-b)*u)<width/2+.1&&abs((x-a)*u+(z-b)*v)<depth+.36);
 const off=(u,v,dx,dz,l)=>[u+dz*l,v-dx*l];
 for(const [w,path,widths,id,kind] of ways){
  const street=['primary','secondary','tertiary','residential'].includes(kind);
  const primary=['primary','secondary'].includes(kind),paved=['footway','steps'].includes(kind);
  const road=street?0x797775:paved?0xc3b8a7:0x9c927f;
  let station=0,prev;
  for(let j=1;j<path.length;j++){
   const [x,z]=path[j-1],[X,Z]=path[j],len=hypot(X-x,Z-z);
   if(len<.001)continue;
   if(hypot(x-c[0],z-c[1])>106+len){prev=null;station+=len;continue}
   const r=(widths[j-1]??w)/2,dx=(X-x)/len,dz=(Z-z)/len;
   if(hypot(x-c[0],z-c[1])<len+32)streets.push({x,z,dx,dz,len,r});
   const n=Math.ceil(len/.61);
   const cross=street?[-1,-.97,-.65,-.42,-.20,0,.2,.42,.65,.97,1]:[-1,0,1];
   for(let q=prev?1:0;q<=n;q++){
    const u=x+(X-x)*q/n,v=z+(Z-z)*q/n,dist=station+len*q/n;
    const begin=asphalt.xyz.length/3;
    const color=C(enhanced&&paved?0x665f58:road).multiplyScalar(.86+.21*noise(u*.42,v*.42));
    const row=cross.map(f=>{
     const [a,b]=off(u,v,dx,dz,f*r);
     const tone=abs(f)===1?1.26:abs(f)===.65||abs(f)===.2?.86:1;
     const p=place(a,b,(street?.026:paved?.05:.012)+.028*(1-abs(f)));
     asphalt.vertex(p,color.clone().multiplyScalar(enhanced?tone*rand(.94,1.06):1));
     return p;
    });
    if(prev){
     asphalt.join(prev.begin,begin,cross.length);
     if(primary&&dist%6.1<2.23&&q){
      const mid=(cross.length-1)/2,t=prev.row[mid],b=row[mid],i=edges.xyz.length/3;
      for(const p of [t,b])for(const sign of [-1,1])edges.vertex(p.clone().add(P(sign*dz*.065,.008,-sign*dx*.065)),C(0xdedac8,rand(.75,1)));
      edges.join(i,i+2);
     }
    }
    if(enhanced&&paved&&prev&&hypot(u-c[0],v-c[1])<35){
     const prevA=prev.row[0],prevB=prev.row[2],N=Math.max(3,Math.round(2*r/.308));
     const quad=(a,b,d,e,color)=>{
      const i=blocks.vertex(a,color);
      for(const p of [b,d,e])blocks.vertex(p,color);
      blocks.face(i,i+1,i+2);blocks.face(i,i+2,i+3);
     };
     const at=(s,f,h)=>prevA.clone().lerp(prevB,s).lerp(row[0].clone().lerp(row[2],s),f).add(P(0,h+.028*(1-Math.abs(s*2-1)),0));
     for(let f=0;f<3;f++)for(let i=0;i<N;i++){
      const a=(i+.012)/N,b=(i+.988)/N,m=(f+.02)/3,n=(f+.98)/3;
      quad(at(a,m,.052),at(a,n,.052),at(b,n,.052),at(b,m,.052),C(0xb3ab9d,paving(.79,1.17)));
     }
     for(const side of [0,1]){
      const end=side+(side?-1:1)*.131/(2*r);
      const col=C(0xbfb9aa,paving(.81,1.04));
      quad(at(side,.005,.063),at(side,.995,.063),at(end,.995,.063),at(end,.005,.063),col);
      quad(at(side,0,.063),at(side,1,.063),at(side,1,-.12),at(side,0,-.12),col.multiplyScalar(.68));
     }
    }
    prev={begin,row};
    if(!enhanced||!street||hypot(u-c[0],v-c[1])>32||q===0)continue;
    for(const s of [-1,1])for(let t=0;t<20;t++){
     const d=rand(-.59,.04),[a,b]=off(u+dx*d,v+dz*d,dx,dz,s*(r+rand(.06,.95)));
     if(occupied(a,b))continue;
     const p=place(a,b,-.032);
     const col=C(0x546525).lerp(C(0xadab54),rand());
     for(let g=0;g<5;g++){
      const h=rand(.052,.181),m=grass.vertex(p,col);
      grass.vertex(p.clone().add(P(.008,0,.011)),col);
      grass.vertex(p.clone().add(rad(rand(0,6.28),h*.46,h)),col.clone().multiplyScalar(1.34));
      grass.face(m,m+1,m+2);
     }
    }
   }
   station+=len;
  }
 }
 if(enhanced){
  const streetAt=(x,z)=>streets.some(s=>{
   const u=x-s.x,v=z-s.z,t=max(0,min(s.len,u*s.dx+v*s.dz));
   return (u-t*s.dx)**2+(v-t*s.dz)**2<(s.r+.08)**2;
  });
  // Patchy tufts between walls and pavement, with explicit vehicle clearances.
  for(let j=0;j<23500;j++){
   const x=c[0]+rand(-16,16),z=c[1]+rand(-16,16);
   if(streetAt(x,z)||occupied(x,z))continue;
   const m=noise(x*.55,z*.55),p=place(x,z,-.034);
   const col=C(0x44532b).lerp(C(0xc0af54),rand()*.81);
   for(let i=0;i<5;i++){
    const h=rand(.044,.086)+m*.104,v=p.clone().add(rad(i*2.4,rand(.01,.097),0));
    const a=grass.vertex(v,col.clone().multiplyScalar(.55));
    grass.vertex(v.clone().add(P(.011,0,.009)),col);
    grass.vertex(v.clone().add(rad(i*2.4,h*.43,h)),col.clone().multiplyScalar(1.27));
    grass.face(a,a+1,a+2);
   }
  }
  const nearby=trees.filter(q=>length(q,c)<83).sort((a,b)=>length(a,c)-length(b,c));
  for(const [i,[x,z,h]] of nearby.slice(0,84).entries()){
   if(occupied(x,z))continue;
   foliage(stand,twig,place(x,z,-.16),h,random(i*751+19),i<7);
  }
 }
 patch(group,soil,'Meadow');patch(group,asphalt,'Pavement');patch(group,edges,'Paint');
 patch(group,blocks,'Kerbs');patch(group,grass,'Blades');patch(group,stand,'Canopy');patch(group,twig,'Twigs');
}
export function village(book,id,enhanced=true){
 const current=book.entries.find(e=>e.id===id),c=current.fit?.c??[current.x,current.z];
 const include=(x,z)=>hypot(x-c[0],z-c[1])<104;
 const entries=book.entries.filter(r=>include(r.x,r.z)&&r.fit),details=new Map();
 const root=new T.Group();
 if(enhanced)for(const r of entries){
  const datum=H(...at(r.x,r.z));
  details.set(r.id,{...finishFor(r),offset:(x,z)=>H(x,z)-datum});
  const gate=r.fit.gate;
  if(!gate)continue;
  const {origin,axis:[u,v],width,depth}=gate;
  const [x,z]=at(...origin),a=Math.atan2(u,v)+angle,co=cos(a)*unit,si=sin(a)*unit;
  const grade=(s,t)=>H(x+co*s+si*t,z-si*s+co*t);
  const model=gateway({width,depth,grade,seed:r.seed});
  model.rotation.y=a;model.position.set(x,0,z);model.scale.set(unit,1,unit);
  root.add(model);
 }
 const study={include,variant:id=>details.get(id)};
 const town=settlement(root,{surveyOnly:true,study},{paint(layer){
  layer.gardens.visible=false;
  // The viewer loads only the local survey window. Distant landmark groups
  // remain in the world overview and in the survey integrity checks.
  for(const o of layer.layer)o.visible=false;
 }});
 town.select(2026);
 landscape(root,c,enhanced,entries);
 for(const o of root.children)o.updateMatrixWorld();
 root.traverse(o=>{
  if(!o.isMesh||!o.material.userData.village)return;
  const key=o.name.split(' · ').pop();
  const gain={wall:.305,worn:.35,metal:.53,stone:.63,oak:.65,tile:.81,ceramic:.45,slate:.66};
  o.material.color.setScalar(gain[key]??1);
  if(key==='glass'){
   o.material.onBeforeCompile=()=>{};
   o.material.roughness=.16;o.material.metalness=.23;
  }
 });
 const p=current.aim;
 const tangent=current.fit?.n??[(p[0]-c[0])/length(p,c),(p[1]-c[1])/length(p,c)];
 const side=[tangent[1],-tangent[0]],aim=place(...c,2.82);
 function camera(mode='front'){
  const offset=current.id==='51103143'&&mode==='front'?-4.7:current.reference&&mode==='front'?-4.3:mode==='street'?10.8:mode==='aerial'?12:mode==='detail'?1.8:3.25;
  const origin=current.reference&&mode==='front'?c.map((v,i)=>v+tangent[i]*9.2):mode==='detail'?c.map((x,i)=>x+tangent[i]*min(length(c,p),7.7)):p;
  const up=mode==='aerial'?20:mode==='detail'?1.6:1.74;
  const eye=place(...origin.map((x,i)=>x+side[i]*offset),up);
  const target=aim.clone();
  if(mode==='street')target.lerp(place(p[0]-side[0]*14,p[1]-side[1]*14,1.7),.49);
  if(mode==='detail')target.y-=.67;
  if(current.reference&&mode==='front')target.y-=.87;
  return shot({eye:eye.toArray(),target:target.toArray(),aspect:1.6,fov:mode==='detail'?39:mode==='street'?54:46});
 }
 return {root,camera,current};
}
