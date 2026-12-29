// Metric, north-registered geometry. Only the 2026 layer uses these rings.
import * as T from 'three'
import {at,grid} from '../atlas.js'
import {H} from '../land.js'
import {frontage,dress} from '../frontage.js'
import data from '../../../places/sk/localities/zborov/geo/buildings.json' with {type:'json'}
import rowStacks from '../../../places/sk/localities/zborov/geo/terraces25.json' with {type:'json'}
import boxes from '../../../places/sk/localities/zborov/geo/boxes.json' with {type:'json'}
import roads from '../../../places/sk/localities/zborov/geo/roads.json' with {type:'json'}
import spans from '../../../places/sk/localities/zborov/geo/bridges.json' with {type:'json'}
export {data,spans}
const {hypot,cos,sin,min,max,abs}=Math
export function solved(layout){
 let ids=new Set(layout.b.map(q=>q[0]))
 for(const row of layout.b)if(boxes[row[0]])row.splice(1,6,...boxes[row[0]])
 for(const [id,values]of Object.entries(boxes))if(!ids.has(id))layout.b.push([id,...values])
 layout.r=roads.map(([w,q,v])=>[w,q,v])
}
export function spatial(items=[]){
 const cells=new Map(),key=(u,v)=>u+v*8192
 function walk(p,cb){
  const r=hypot(p.w,p.d)*.5+.6
  for(let i=Math.floor((p.x-r)/20);i<=Math.floor((p.x+r)/20);i++)
   for(let j=Math.floor((p.z-r)/20);j<=Math.floor((p.z+r)/20);j++)if(cb(key(i,j)))return true
  return false
 }
 const add=q=>walk(q,k=>{if(!cells.has(k))cells.set(k,[]);cells.get(k).push(q)})
 for(let p of items)add(p)
 return {add,hit:(p,f)=>walk(p,k=>cells.get(k)?.some(o=>f(p,o)))}
}
// Clip each ear to the lower envelope of the roof planes. The planar patches
// have the same eaves as the fitted ring, including re-entrant corners.
function clip(ring,g,tolerance=1e-7){
 const out=[]
 for(let i=0;i<ring.length;i++){
  let p=ring[i],q=ring[(i+1)%ring.length],a=g(p),b=g(q)
  if(a>=-tolerance)out.push(p)
  if((a< -tolerance)!==(b< -tolerance)){
   let t=a/(a-b)
   out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])])
  }
 }
 return out
}
// Work in the registered eaves frame. A zero inset means a gable.
function measuredPlanes(uv,X,Z,e,rise,[,start,end,offset,profile]){
 const limits=i=>[min(...uv.map(p=>p[i])),max(...uv.map(p=>p[i]))]
 const [left,right]=limits(0),[bottom,top]=limits(1)
 const atX=t=>left+(right-left)*t/100,atZ=t=>bottom+(top-bottom)*t/100
 const [near,far]=(profile?.band??[0,100]).map(atZ)
 const ridge=near+(far-near)*offset/100
 const planes=[q=>e+rise*(Z(q)-near)/(ridge-near),q=>e+rise*(far-Z(q))/(far-ridge)]
 if(start)planes.push(q=>e+rise*(X(q)-left)*100/((right-left)*start))
 if(end)planes.push(q=>e+rise*(right-X(q))*100/((right-left)*end))
 const volumes=[planes]
 for(const [x0,x1,z0,z1,low,high,ratio] of profile?.wings??[]){
   const a=atX(x0),b=atX(x1),h=rise*ratio/100
   const wing=[q=>e+h*2*(X(q)-a)/(b-a),q=>e+h*2*(b-X(q))/(b-a)]
   if(low)wing.push(q=>e+h*(Z(q)-atZ(z0))/(atZ(z0+low)-atZ(z0)))
   if(high)wing.push(q=>e+h*(atZ(z1)-Z(q))/(atZ(z1)-atZ(z1-high)))
   volumes.push(wing)
 }
 // Only a shortened main span can leave a corner below the eaves.
 if(profile?.band)volumes.push([()=>e])
 return volumes
}

// The lowest plane of each volume gives its roof. Keep the highest
// roof at each point. For every competing volume, partition the
// visible part by the first plane below h. This avoids drawing hidden
// faces and gives the fascia and chimney the same valleys as the roof.
function* roofPatches(volumes,pts){
 for(const own of volumes)for(const h of own){
   const cuts=own.filter(f=>f!==h).map(f=>q=>f(q)-h(q))
   if(volumes.length===1){yield [h,cuts];continue}
   const outline=cuts.reduce((p,f)=>clip(p,f,0),pts)
   function* expose(index,ring,limits){
     if(ring.length<3)return
     if(index===volumes.length){yield [h,limits];return}
     const other=volumes[index]
     if(other===own){yield* expose(index+1,ring,limits);return}
     // Repeated dormers can share an entire plane. Assign ties once,
     // in survey order, instead of splitting the same surface twice.
     const distinct=other.filter(f=>pts.some(q=>abs(f(q)-h(q))>1e-8))
     if(distinct.length<other.length&&volumes.indexOf(own)<index){
       yield* expose(index+1,ring,limits)
       return
     }
     for(const plane of distinct){
       const visible=q=>h(q)-plane(q)
       const hidden=q=>plane(q)-h(q)
       yield* expose(index+1,clip(ring,visible,0),[...limits,visible])
       ring=clip(ring,hidden,0)
       if(ring.length<3)break
       limits=[...limits,hidden]
     }
   }
   yield* expose(0,outline,cuts)
 }
}
function roof(P,pts,e,rise,hip,roofMat,tone,wall,cross,ridge,common,walls){
 let uv=pts.map(([x,z])=>cross?[z,x]:[x,z])
 let W=max(...uv.map(q=>abs(q[0]))),D=max(...uv.map(q=>abs(q[1])))
 const X=([x,z])=>cross?z:x,Z=([x,z])=>cross?x:z
 let planes=rise<.25?[()=>e+rise]:[q=>e+rise*(1-Z(q)/D),q=>e+rise*(1+Z(q)/D)]
 if(hip<.95&&rise>.25)for(let s of [-1,1])planes.push(q=>e+rise*(1+s*X(q)/W)/(1-hip))
 const volumes=common?[common.planes]:ridge&&rise>=.25?measuredPlanes(uv,X,Z,e,rise,ridge):[planes]
 if(common?.returnLevel!=null)volumes.push([()=>common.returnLevel])
 const height=q=>max(...volumes.map(group=>min(...group.map(f=>f(q)))))
 const up=(q,y)=>[q[0],y,q[1]]
 const ears=T.ShapeUtils.triangulateShape(pts.map(q=>new T.Vector2(...q)),[])

 for(const [h,cuts] of roofPatches(volumes,pts)){
  for(let tri of ears){
   let sub=tri.map(j=>pts[j])
   for(let g of cuts)sub=clip(sub,g,volumes.length===1?1e-7:0)
   for(let k=2;k<sub.length;k++){
    let a=sub[0],b=sub[k],c=sub[k-1]
    if(abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))<1e-5)continue
    const A=up(a,h(a)),B=up(b,h(b)),C=up(c,h(c))
    P.face(roofMat,tone,A,B,C,C,.95)
    if(walls){
      // A raking verge exposes the underside of the pitch beyond the
      // masonry. Reverse the winding and match the fascia depth.
      const inner=q=>up(q,h(q)-.13)
      P.face('plain',0x80654d,inner(a),inner(c),inner(b),inner(b))
    }
   }
  }
  // Clip the same roof planes against both rings. At a recessed
  // frontage the wall and fascia can have different numbers of edges.
  function perimeter(ring,fascia){
   for(let k=0;k<ring.length;k++){
    const a=ring[k],b=ring[(k+1)%ring.length]
    let lo=0,hi=1
    for(let cut of cuts){
     let u=cut(a),v=cut(b)
     if(u<0&&v<0){lo=1;break}
     if(u<0)lo=max(lo,u/(u-v))
     if(v<0)hi=min(hi,u/(u-v))
    }
    if(hi-lo<1e-4)continue
    const interp=t=>a.map((q,j)=>q+(b[j]-q)*t)
    const l=interp(lo),r=interp(hi)
    if(hypot(r[0]-l[0],r[1]-l[1])<.005)continue
    const A=up(l,h(l)-.13),B=up(r,h(r)-.13)
    if(fascia)P.face('oak',0x604635,A,B,up(r,h(r)),up(l,h(l)))
    if(!fascia){
      // The visible façade ends at e-.122. Butt against it and seat
      // the top of the infill just inside the roof to avoid a light leak.
      P.face('wall',wall,up(l,e-.122),up(r,e-.122),up(r,h(r)-.117),up(l,h(l)-.117),.86)
    }else if(!walls&&max(h(l),h(r))>e+.005)
      P.face('wall',wall,up(l,e-.14),up(r,e-.14),B,A,.86)
   }
  }
  perimeter(pts,true)
  if(walls)perimeter(walls,false)
 }
 if(!walls)for(let j=0;j<ears.length;j++){
  const [a,b,c]=ears[j].map(k=>up(pts[k],e-.142))
  P.face('plain',0x544639,a,b,c,c)
 }
 return height
}
// Express the surveyed pitch in the transverse coordinate of the main
// building. Attached rings may have a different rotation or ground level.
// Only the through slopes continue, never a hip at the opposite end.
export function continuedRoof(id,ridge,e,rise){
 const [x,z,,,a]=boxes[id]
 const transverse=([u,v])=>ridge[0]==='x'?(u-x)*sin(a)+(v-z)*cos(a):(u-x)*cos(a)-(v-z)*sin(a)
 const edge=data[id][1].map(q=>[0,transverse(q)])
 const slopes=measuredPlanes(edge,q=>q[0],q=>q[1],e,rise,['x',0,0,ridge[3]])[0]
 return (p,floor)=>{
  const base=transverse([p.x,p.z]),t=a-p.a
  const [u,v]=ridge[0]==='x'?[sin(t),cos(t)]:[cos(t),-sin(t)]
  const planes=slopes.map(h=>([X,Z])=>h([0,base+u*X+v*Z])-floor)
  const low=min(...data[p.id][1].map(q=>min(...slopes.map(h=>h([0,transverse(q)])))))
  return {planes,e:low-floor,rise:e+rise-low}
 }
}
export function fitted(P,fine,p,e,rise,face,tone,mat,barn,wood,detail,seed,clear,variant,regional,sampledTone,shellOnly=false,ridge,common,stacks){
 const {id,x,z,a,w,d}=p, [ring,eaves,shared]=data[id]
 const local=([u,v])=>[(u-x)*cos(a)-(v-z)*sin(a),(u-x)*sin(a)+(v-z)*cos(a)]
 const points=ring.map(local)
 const y=H(...at(x,z)),terrain=ring.map(q=>H(...at(...q))-y)
 const base=min(0,...terrain)-.65
 const F=!barn&&frontage(id,x,z,a,w,d)
 const hip=F?.s?.[3]??(!p.party&&seed<.34?.32:.99)
 const cross=ridge?ridge[0]==='z':F&&hip===1&&abs(sin(F.t))<.5
 let fav=-1,best=-1
 const axes=points.map(([u,v],i)=>{
  const [X,Z]=points[(i+1)%points.length],l=hypot(X-u,Z-v),t=Math.atan2(v-Z,X-u),mx=(u+X)/2,mz=(v+Z)/2
  if(F&&!shared.includes(i)&&l>2.26){
   const value=cos(t-F.t)>.67?l*cos(t-F.t)+.15*(mx*sin(F.t)+mz*cos(F.t)):-1
   if(value>best){fav=i;best=value}
  }
  return {l,t,mx,mz}
 })
 const skin=regional?.fitted(p,{freeEave:!shellOnly&&!common&&!stacks,wallBottom:shellOnly?undefined:base,axes,shared,terrain,F,hip,ridge,cross,eave:e,rise,mat,sampledTone,wall:face,group:common?.group})
 if(shellOnly)return skin
 if(skin?.entry)e=skin.entry.required
 if(common)P.skin((name,c,...args)=>{
   if(name!==mat)return skin?.surface(name,c,...args)
   common.group.faces.push([common.tint,...args])
   return true
 })
 else if(skin)P.skin(skin.surface)
 // Stop the projected corners at the shared wall. Preserve the
 // overhang on the garden and road sides, including on sloping rows.
 let rim=eaves
 for(const i of p.party||[]){
   const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
   const side=([a,b])=>(b-z)*(u-x)-(a-x)*(v-z)
   const sign=Math.sign(side(ring[(i+2)%ring.length]))
   rim=clip(rim,q=>sign*side(q)).filter(([a,b],j,r)=>{
     const [c,d]=r[(j+1)%r.length]
     return hypot(a-c,b-d)>.0001
   })
 }
 // Drop redundant straight-edge samples before rotating. Otherwise
 // round-off in the local frame can change the triangulation at runtime.
 if(p.party)rim=rim.filter(([x,z],i,r)=>{
   const [u,v]=r[(i+1)%r.length],[a,b]=r[(i+r.length-1)%r.length]
   return abs((x-a)*(v-b)-(z-b)*(u-a))>1e-6*hypot(u-a,v-b)
 })
 const level=roof(P,rim.map(local),e,rise,hip,mat,tone,face,cross,ridge,common,(ridge||skin?.pitchedSoffit)&&!common&&rise>=.25?points:null)
 if(common)P.skin(skin?.surface??null)
 // The closed collision prism uses the very same wall ring as the visible model.
 P.prism(points,base,e)
 for(let [i,{l,t,mx,mz}] of axes.entries()){
  const A=points[i],B=points[(i+1)%points.length],v=(q,h)=>[q[0],h,q[1]]
  if(l<.0001)continue
  // Keep the original face in the registered projection and collider.
  // Only the live shell is replaced by the common perforated facade.
  if(skin?.walls?.has(i))P.skin(()=>true)
  P.face(wood?'oak':'wall',face,v(A,base),v(B,base),v(B,e-.122),v(A,e-.122),.59)
  if(skin?.walls?.has(i))P.skin(skin.surface)
  if(shared.includes(i)||l<.48)continue
  if(skin)fine.skin(()=>true)
  const {B:box,Q}=fine.turned(mx,mz,t)
  if(variant?.edge===i){
   variant.dress(fine.turned(mx,mz,t),{e,l,base,terrain:[terrain[i],terrain[(i+1)%terrain.length]]})
   continue
  }
  if(detail||F)box('stone',0x92867a,0,(base+.43)/2,.007,l,.43-base,.032)
  if(i===fav){
   let off=mx*sin(t)+mz*cos(t),len=l
   // Position ornament on the wall plane, including offset wings.
   let shifted={...F,l:len,g:off*2,t}
   const proxy={turned:(u,r,T)=>fine.turned(mx,mz,T),endFacade:()=>{if(!skin?.garden)fine.skin(null)}}
   dress(proxy,shifted,id,e,rise,seed,v=>{
    const X=x+mx*cos(a)+mz*sin(a),Z=z-mx*sin(a)+mz*cos(a)
    return clear({x:X+sin(a+t)*v,z:Z+cos(a+t)*v,w:l,d:.4,a:a+t})
   })
   continue
  }
  if(l<1.8)continue
  let num=min(9,max(1,Math.floor(l/2.86))),floors=barn?1:min(3,max(1,Math.floor(e/2.7)))
  for(let j=0;j<num;j++)for(let k=0;k<floors;k++){
   let u=l*((j+.5)/num-.5),door=k===0&&j===Math.floor(num/2)&&i===axes.findIndex(o=>o.l===max(...axes.map(a=>a.l)))
   if(barn&&!door)continue
   const h=door?min(2.25,e-.32):min(1.42,e/floors*.5),ww=min(l/num*.68,door?(barn?2.35:1.18):1.22),yy=door?h/2:min(e-.45-h/2,1.68+k*e/floors)
   const pane=(m,c,x0,y0,v,W,H)=>Q(m,c,[x0-W/2,y0-H/2,v],[x0+W/2,y0-H/2,v],[x0+W/2,y0+H/2,v],[x0-W/2,y0+H/2,v])
   if(detail||F){
    pane('plain',wood?0xe2daba:0xf4e9ce,u,yy,.056,ww+.19,h+.18)
    if(!door){pane('plain',0xe2d8c2,u,yy,.098,.06,h);pane('plain',0xe2d8c2,u,yy+.23,.1,ww,.065);box('wall',0xddd5bf,u,yy-h/2-.1,.11,ww+.24,.095,.22)}
   }
   pane(door?'oak':'glass',door?0x6e4934:0x334453,u,yy,.078,ww,h)
  }
 }
 // Observed projections are independent of the fitted doorway and eave.
 if(p.party)stacks=rowStacks[id]??[]
 if(skin){P.skin(skin.chimney?null:()=>true);fine.skin(null)}
 function chimney([u,r]){
   if(!inside(points,u,r))return
   const h=level([u,r])
   if((skin?.chimney||stacks)&&[-.42,.42].every(dx=>[-.49,.49].every(dz=>inside(points,u+dx,r+dz))))skin?.flash?.(u,r,level)
   P.block('wall',0xa8856d,u,h+.18,r,.53,1.79,.67)
   P.block('stone',0x786352,u,h+1.07,r,.68,.15,.8)
 }
 if(stacks){
   P.skin(null)
   for(const q of stacks)chimney(local(q))
 }else if(!barn&&w>3&&d>2.5&&rise>.22){
   chimney(inside(points,-w*.19,0)?[-w*.19,0]:points[0].map(v=>v*.81))
 }
 if(skin)P.skin(null)
 return skin
}
function inside(a,x,z){
 let flag=false
 for(let i=0,j=a.length-1;i<a.length;j=i++){
  let [u,v]=a[i],[s,t]=a[j]
  if((v>z)!==(t>z)&&x<(s-u)*(z-v)/(t-v)+u)flag=!flag
 }
 return flag
}
