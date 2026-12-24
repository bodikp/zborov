// Interpretive c.1680 fittings only. Stations come from the existing openings,
// deck bearings and roof meshes. No alterations to masonry, terrain or collision.
import {portals,layout,layers,extra} from './fabric.js'
import {shutters} from './fortress.js'
import {bends} from './ramp.js'
import {path,segment,rooms} from './passage.js'

const {sin,cos,atan2,hypot,PI,abs,ceil,min,max}=Math
const sides=[-1,1]

export function finery(T,scene,maps={}){
 const root=new T.Group()
 root.name='1680 · Architectural details'
 root.visible=false
 scene.add(root)
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 const up=V(0,1,0),out=V(0,0,1)
 const delta=(a,b)=>b.clone().sub(a)
 const step=(p,v,d)=>p.clone().addScaledVector(v,d)
 // Rotation of the horizontal tangent in fabric coordinates (east, south).
 const frame=(x,y,z,r)=>(u,v,d)=>V(x+u*cos(r)-d*sin(r),y+v,z+u*sin(r)+d*cos(r))
 let seed=16801
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const materials=[
  new T.MeshStandardMaterial({name:'Dressed sandstone',map:maps.plaster||null,
   normalMap:maps.plastern||null,normalScale:new T.Vector2(.72,.72),
   color:maps.plaster?new T.Color(1.9,2.04,2.17):0xcdb99f,vertexColors:true,roughness:.91}),
  new T.MeshStandardMaterial({name:'Wrought iron',vertexColors:true,metalness:.48,roughness:.56}),
  new T.MeshStandardMaterial({name:'Weathered oak',map:maps.carpentryOak||null,
   normalMap:maps.wood_table_001_nor_gl||null,vertexColors:true,roughness:.83})
 ]
 const stone=0,iron=1,oak=2,oxide=0x4e4339,edge=0x897761
 const batches=[],stats={portals:0,windows:0,thresholds:0,eaves:0,leaves:0,pins:0}
 let groups
 function begin(){groups=materials.map(()=>({p:[],uv:[],c:[],i:[]}))}
 function finish(label,distance,roof=false,pivot=null){
  for(let k=0;k<groups.length;k++){
   const {p,uv,c,i}=groups[k]
   if(!i.length)continue
   const g=new T.BufferGeometry()
   for(const [name,data,n] of [['position',p,3],['color',c,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
   g.setIndex(i);g.computeVertexNormals();g.computeBoundingSphere()
   const m=new T.Mesh(g,materials[k])
   m.name=label+' · '+m.material.name
   m.receiveShadow=true;m.castShadow=k!==iron
   if(pivot)m.matrixAutoUpdate=false
   root.add(m)
   batches.push({m,roof,pivot,limit:(distance+g.boundingSphere.radius)**2})
  }
  groups=null
 }
 function face(k,points,c,factor=1,u=0,v=0){
  const {p,uv,c:colors,i}=groups[k],n=p.length/3
  const tint=new T.Color(c).multiplyScalar(factor)
  // Project in the face plane, including mitres and the narrow reveals.
  const a=points[0],b=delta(a,points[1]).normalize()
  const q=delta(a,points.at(-1));q.addScaledVector(b,-q.dot(b)).normalize()
  const scale=k===stone?.64:k===oak?.48:1
  for(let j=0;j<points.length;j++){
   const t=points[j],d=delta(a,t)
   p.push(t.x,t.y,t.z)
   uv.push(u+scale*b.dot(d),v+scale*q.dot(d))
   colors.push(tint.r,tint.g,tint.b)
   if(j>1)i.push(n,n+j-1,n+j)
  }
 }
 // Closed block with separate contact sides, cut bevels and a dressed face.
 // Input is a convex loop seen from outside. Centre the bevel on each corner's
 // angle bisector so the keystone and its neighbours share the same joint.
 function block(P,poly,back,front,bevel,tint=0xfff3df,k=stone,shade=1){
  const len=poly.length
  const inset=poly.map(([x,y],i)=>{
   const direction=j=>{
    const [a,b]=poly[(i+j+len)%len],l=hypot(a-x,b-y)
    return [(a-x)/l,(b-y)/l]
   }
   const [a,b]=direction(-1),[c,d]=direction(1)
   const cut=bevel*(k===stone?.78+rand()*.46:1)/max(.38,abs(a*d-b*c))
   return [x+cut*(a+c),y+cut*(b+d)]
  })
  const base=poly.map(([x,y])=>P(x,y,back))
  const lip=poly.map(([x,y])=>P(x,y,front-bevel*.83))
  const top=inset.map(([x,y])=>P(x,y,front))
  const u=rand(),v=rand()
  for(let j=0;j<len;j++){
   const n=(j+1)%len
   face(k,[base[j],base[n],lip[n],lip[j]],tint,shade*.62,u,v)
   face(k,[lip[j],lip[n],top[n],top[j]],tint,shade*(k===stone?.85+.2*rand():1.15),u,v)
  }
  face(k,top,tint,shade,u,v);face(k,base.reverse(),tint,shade*.52,u,v)
 }
 function box(P,x,y,w,h,d,z,b,c,k=stone,shade=1){
  const a=x-w*.5,t=y-h*.5
  block(P,[[a,t],[a+w,t],[a+w,t+h],[a,t+h]],d,z,b,c,k,shade)
 }
 function bar(k,a,b,width,height,c,guide=up){
  const axis=delta(a,b).normalize()
  if(abs(axis.dot(guide))>.998)guide=out
  const u=axis.clone().cross(guide).normalize(),v=axis.clone().cross(u)
  const ring=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>step(step(p,u,i*width/2),v,j*height/2))
  const A=ring(a),B=ring(b),s=rand(),t=rand()
  for(let j=0;j<4;j++){
   const n=(j+1)%4
   face(k,[A[j],A[n],B[n],B[j]],c,[1.03,.85,.58,.89][j],s,t)
  }
  face(k,A.reverse(),c,.73);face(k,B,c,.71)
 }
 // A four-faceted forged head, including its slightly countersunk shank.
 function pin(a,n,r,colour=edge){
  const u=n.clone().cross(abs(n.y)>.97?out:up).normalize(),v=n.clone().cross(u)
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
  const foot=corners.map(([x,y])=>step(step(step(a,n,-r*.27),u,r*x),v,r*y))
  const tip=step(a,n,r*.87)
  for(let j=0;j<4;j++)face(iron,[foot[j],foot[(j+1)%4],tip],colour, .82+rand()*.35)
  face(iron,foot.reverse(),oxide,.42)
  stats.pins++
 }
 const sandstone=[0xf1e3d4,0xe9d5bd,0xeddcc2,0xffefd8,0xf4e5cf,0xf5ebdc]
 const tone=()=>sandstone[Math.floor(rand()*sandstone.length)]
 // The same ellipse as masonry.js, with radial joints. Keep the internal width,
 // and account for the batter and instanced cut blocks already behind the face.
 function surround(p,side){
  const {hole:o,wall:w}=p,R=o.width*.5,Y=o.height-o.r
  const P=frame(p.x,p.y0+o.base,p.z,p.rot+(side<0?PI:0))
  const half=w.depth/2,back=half-.16,depth=half+(p.key==='lower'?.187:.202)
  const size=p.key==='lower'?.319:.368
  const impost=.17,count=Math.round((Y-impost)/.356),course=(Y-impost)/count
  for(const s of sides){
   for(let j=0;j<count;j++){
    const width=size*(j%2?.91:1.025),q=j/count
    box(P,s*(R+.005+width/2),(j+.5)*course,width,course-.011,back,depth+rand()*.025,
     .022,tone(),stone,(.59+.41*min(1,q*3))*(.92+rand()*.12))
   }
   box(P,s*(R+size*.55),Y-.108,size*1.09,.109,back,depth+.039,.013,0xf0debf)
   box(P,s*(R+size*.565),Y-.027,size*1.12,.046,back,depth+.071,.009,0xffefd7)
  }
  const n=15
  for(let j=0;j<n;j++){
   const key=j===(n-1)/2,a=j*PI/n+.0037,b=(j+1)*PI/n-.0037
   const width=size+(key?.104:rand()*.032)
   const arch=(t,d)=>[(R+d)*cos(t),Y+(o.r+d)*sin(t)]
   block(P,[arch(a,.008),arch(a,width),arch(b,width),arch(b,.008)],back,
    depth+(key?.079:.02+rand()*.025),.021,key?0xfff4e4:tone())
  }
 }
 // Lintels and shallow drip courses. Returns stop at the opening edges.
 function dress(P,width,h,half,door,rough,shutter){
  const W=width/2,d=half+rough,z=half-.14,s=door?.218:.147
  const reach=shutter?half+.047:d+.082
  for(const sign of sides){
   const a=sign*(W+s/2+.007),steps=door?5:2
   for(let j=0;j<steps;j++){
    box(P,a,(j+.5)*h/steps,s,h/steps-.008,z,reach,.012,tone(),stone,.95)
   }
   if(!door){
    box(P,sign*(W-.016),-.239,.174,.174,z,d+.128,.015,0xe1cdb3)
    box(P,sign*(W-.016),-.174,.202,.064,z,d+.167,.011,0xf4e1c6)
   }
  }
  if(!door)box(P,0,-.07,width+2*s+.126,.13,z,d+.221,.016,0xf7ead2)
  const cap=h+.008
  box(P,0,cap+.095,width+2*s+.04,.19,z,d+.107,.014,0xf4e6d0)
  if(door)block(P,[[-.12,cap+.012],[.12,cap+.012],[.17,cap+.196],[-.17,cap+.196]],d+.09,d+.155,.013,0xfff0dc)
  box(P,0,cap+.226,width+2*s+.12,.059,z,d+.188,.011,0xfff4e5)
  if(door)stats.thresholds++
  else stats.windows++
 }
 begin()
 for(const p of Object.values(portals)){
  for(const s of sides)surround(p,s)
  stats.portals++
 }
 // Along the palace elevations, skip returns where a surround would bridge a corner.
 for(const i of [0,2,4,6,8,10,13,28,44]){
  const row=layout[i]
  for(const o of row.holes){
   if(o.kind!=='glass')continue
   const t=row.len*o.frac,p=row.at(t),reach=o.width*.5+.243
   if(row.at(t-reach).j!==row.at(t+reach).j||t<reach||t+reach>row.len)continue
   const side=(p.x+7)*-sin(p.rot)+p.z*cos(p.rot)
   const P=frame(p.x,p.y0+o.base,p.z,p.rot+(side<0?PI:0))
   dress(P,o.width,o.height,row.depth/2,false,.09,false)
  }
 }
 // The conjectural palace walls and gate returns are in the extra registry.
 // Use their cuts directly. Pick the courtyard side for the unglazed doors.
 for(const row of extra){
  const {a,b,depth,cut,top,tag}=row
  if(tag!=='Conjectural wall'||!cut.length)continue
  const dx=b[0]-a[0],dz=b[1]-a[1],r=atan2(dz,dx)
  const court=top>=10&&top<12&&abs(a[0])<14&&abs(a[1])<20
  const lower=top===-9.46,old=top===-12.28,middle=top===1.59&&cut.some(c=>c[1]>3)
  if(!(court||lower||old||middle))continue
  for(const [f,width,base,h,glass] of cut){
   if(base+h+.3>top)continue
   const x=a[0]+dx*f,z=a[1]+dz*f
   const view=glass||((lower||old)?-1:middle?1:(x)*sin(r)-(z+5)*cos(r))
   if(court&&!glass&&abs(x)>3.4&&z>-13)continue
   const P=frame(x,base,z,r+(view<0?PI:0))
   dress(P,width,h,depth/2,!glass,0,!!glass)
  }
 }
 finish('Gates & palace surrounds',170)

 // Gate rings, lozenge backplates and hinge butts. Each leaf already carries
 // straps. An actual torus leaves daylight through the ring from any view.
 function pull(P,x,y,d){
  const ring=(r,a)=>P(x+r*cos(a),y-.099+r*sin(a),d+.074)
  const sections=16,facets=6
  const loops=Array.from({length:sections},(_,j)=>{
   const a=2*PI*j/sections
   return Array.from({length:facets},(_,l)=>{
    const t=2*PI*l/facets
    return step(ring(.102+.017*cos(t),a),delta(P(0,0,0),P(0,0,1)),.017*sin(t))
   })
  })
  for(let j=0;j<sections;j++){
   const a=loops[j],b=loops[(j+1)%sections]
   for(let l=0;l<facets;l++){
    const m=(l+1)%facets
    face(iron,[a[l],b[l],b[m],a[m]],l<3?0x907962:0x6e5b49)
   }
  }
  block(P,[[x-.126,y],[x,y-.179],[x+.126,y],[x,y+.179]],d-.016,d+.019,.011,oxide,iron)
  for(const j of sides)pin(P(x,y+j*.11,d+.019),delta(P(0,0,0),P(0,0,1)),.013)
  bar(iron,P(x,y,d),P(x,y,d+.1),.058,.056,0x705c44)
 }
 // Gate leaves are siblings under fittings. Locate their hinge by station, not
 // by the order in which the gates happen to be built.
 const leaves=layers.fittings.children.filter(o=>o.name==='Oak leaf')
 for(const p of Object.values(portals)){
  begin()
  const wide=p.width*.965
  for(const s of sides){
   const centre=frame(p.x,p.key==='old'?rooms.passage[2]+.029:p.y0+p.hole.base+.52,p.z,p.rot)(s*wide/2,0,0)
   const leaf=leaves.find(o=>o.position.distanceToSquared(centre)<1e-6)
   if(!leaf)continue
   const P=frame(centre.x,centre.y,centre.z,PI-leaf.rotation.y)
   const d=.062
   pull(P,s*wide*(p.key==='lower'?.313:.397),1.19,d)
   for(const y of [.18,2.62*.55,2.4]){
    const x=s*wide*.463
    block(P,[[x-.093,y],[x,y-.087],[x+.093,y],[x,y+.087]],.062,.097,.009,oxide,iron)
    pin(P(x,y,.097),delta(P(0,0,0),P(0,0,1)),.018)
    bar(iron,P(s*.038,y-.081,.09),P(s*.038,y+.081,.09),.084,.088,0x564536)
   }
   stats.leaves++
  }
  finish(p.key+' gate · ironwork',34)
 }
 // Deck-local coordinates follow fortress.bridge. Drawbridge fastenings are
 // transformed by the live pivot matrix, including when the bridge is raised.
 function crossing(a,b,width,tail,handrail,moving,stairs=false){
  const [x,z,h]=a,dx=b[0]-x,dz=b[1]-z,dy=b[2]-h,len=hypot(dx,dz)
  const P=moving?V:frame(x,h,z,-atan2(dx,dz))
  const bend=bends.get(a)
  const deck=bend?(u,d,v)=>V(...bend.at(u,d,v)):(u,d,v)=>P(u,d*dy/len+v,d)
  const pitchCount=stairs?ceil(abs(dy)/.233):ceil((len+tail)/.256),pitch=(len+tail)/pitchCount
  const n=ceil(len/1.72)
  for(const s of sides){
   for(let j=0;j<pitchCount;j++){
    const pos=-tail+(j+.5)*pitch
    pin(deck(width*.34*s+(rand()-.5)*.034,pos+(rand()-.5)*.057,.005),up,.015+rand()*.005,j%5?0x6a5848:0x58463a)
   }
   if(moving){
    // End shoes at the lifting chains, following the very same attachment
    // points as changeBridge. The cylinder terminates within each iron pad.
    const u=s*(width/2-.11)
    const foot=deck(u,len-.19,dy*.19/len)
    bar(iron,deck(u,len-.71,.012),deck(u,len-.027,.012),.101,.03,oxide)
    bar(iron,step(foot,up,-.044),step(foot,up,.061),.158,.151,0x625243)
    for(const j of [.11,.28,.46,.64])pin(deck(u,len-j,.031),up,.016)
    bar(iron,deck(u,len-.026,-.138),deck(u,len-.026,.024),.1,.043,oxide)
   }
   if(!handrail)continue
   const w=s*(width/2-.11),normal=delta(P(0,0,0),P(-s,0,0))
   for(let j=0;j<=n;j++){
    if(bend&&!j&&bend.index>18)continue
    const pos=j*len/n
    // At inside corners the end post of one span can sit close to the next
    // centreline. Do not add a projecting cap or spike in the walking lane.
    const post=deck(w,pos,0)
    if(path.some((a,i)=>i>0&&segment(post.x,post.z,path[i-1],a)[0]<.78))continue
    // Forged saddle straps lap both sides of the horizontal rail. Return the
    // short heel under the cap and pin through the post from the inside.
    for(const k of sides){
     const u=w+k*.075
     bar(iron,deck(u,pos,.83),deck(u,pos,1.077),.021,.072,oxide,delta(P(0,0,0),P(0,0,1)))
    }
    bar(iron,deck(w-.082,pos,1.073),deck(w+.082,pos,1.073),.073,.015,0x675444)
    for(const y of [.889,.998])pin(deck(w-s*.086,pos,y),normal,.016)
    pin(deck(w-s*.068,pos,.229),normal,.019)
   }
  }
 }
 for(const leaf of shutters){
  begin()
  crossing(leaf.start,leaf.finish,leaf.width,leaf.tail,false,true)
  finish('Pivoting leaf · chain shoes & spikes',43,false,leaf.pivot)
 }
 const entry=shutters.find(s=>s.tail>0)
 if(entry){
  begin();crossing(entry.finish,path[0],2.68,0,true,false)
  // Bearings where the two lifting chains enter the gate. Carry the fixed
  // clevis cheeks up into the soffit, retaining the moving tether between them.
  const bearing=entry.pivot.parent
  const P=frame(...bearing.position.toArray(),-bearing.rotation.y)
  const d=delta(P(0,0,0),P(0,0,1))
  for(const {w,above} of entry.chains){
   bar(iron,P(w-.129,above,0),P(w+.129,above,0),.089,.088,0x6b5440)
   for(const side of sides){
    const u=w+side*.074
    bar(iron,P(u,above-.051,0),P(u,above+.415,0),.057,.146,oxide,d)
    pin(P(u,above+.015,.073),d,.021)
   }
  }
  finish('Lower bridge · straps & spikes',55)
 }
 begin()
 for(let i=18;i<=22;i++)crossing(path[i],path[i+1],2.76,0,true,false)
 const middle=shutters.find(s=>s.start===path[24])
 if(middle)crossing(path[23],middle.finish,2.76,0,true,false)
 finish('Old road · straps & spikes',49)
 begin()
 crossing(path[25],path[26],2.37,0,true,false,true)
 crossing(path[32],path[33],1.67,0,true,false,true)
 finish('Stair · straps & spikes',36)

 // Read the packed hip triangles. A lower horizontal edge with its third
 // vertex above it is an eave. Its winding determines the outboard direction.
 function trough(a,b){
  const length=a.distanceTo(b),e=delta(a,b).normalize(),n=e.clone().cross(up)
  const P=(x,y,z)=>step(step(step(a,e,x),up,y-.165-.005*x),n,z)
  const first=.21,last=length-.19
  // Open timber channel. The inside is darker than the dry edges.
  for(const [d,y,w,h,c] of [[.134,-.098,.195,.053,0x65452c],[.051,-.014,.041,.118,0x84634a],[.217,-.011,.052,.134,0x9b7752]]){
   bar(oak,P(first,y,d),P(last,y,d),w,h,c)
  }
  bar(oak,P(first,-.037,.051),P(first,-.037,.216),.043,.164,0x7b6044)
  // The downstream end is deliberately open beyond the last bracket.
  const count=ceil((last-first)/1.32)
  for(let i=0;i<count;i++){
   const u=first+(i+.42)*(last-first)/count
   bar(iron,P(u,-.134,-.086),P(u,-.134,.252),.044,.023,0x584535)
   bar(iron,P(u,-.145,.252),P(u,.026,.252),.02,.044,oxide,e)
   bar(iron,P(u,-.14,-.045),P(u,.137,-.045),.023,.046,oxide,e)
   pin(P(u,-.024,.265),n,.012)
  }
  stats.eaves++
 }
 begin()
 const roofRay=new T.Raycaster()
 for(const mesh of layers.roofs.children){
  if(!mesh.isMesh||!/(Fired clay|Lapped shingles)/.test(mesh.name))continue
  const g=mesh.geometry,index=g.index.array
  const pos=i=>V().fromBufferAttribute(g.attributes.position,index[i])
  for(let i=0;i<index.length;i+=3){
   const p=[pos(i),pos(i+1),pos(i+2)]
   for(let j=0;j<3;j++){
    const a=p[j],b=p[(j+1)%3],peak=p[(j+2)%3]
    if(abs(a.y-b.y)>.0001||peak.y-a.y<2||a.distanceToSquared(b)<30)continue
    const clay=mesh.name.includes('Fired clay')
    const gateRoof=Object.values(portals).some(g=>hypot(g.x-(a.x+b.x)/2,g.z-(a.z+b.z)/2)<7&&a.y>g.y0+g.hole.base+8)
    if(!clay&&!gateRoof&&a.y<20)continue
    // Keep clear of adjoining volumes. Only collect on a free eave, never
    // where a higher roof covers its centre or either end.
    const N=delta(a,b).normalize().cross(up)
    let covered=false
    for(const f of [.05,.5,.95]){
     const q=step(a.clone().lerp(b,f),N,.16)
     q.y+=.05
     roofRay.set(q,up)
     if(layers.roofs.children.some(o=>o.isMesh&&/(Fired clay|Lapped shingles)/.test(o.name)&&roofRay.intersectObject(o,false).length)){
      covered=true;break
     }
    }
    if(!covered)trough(a,b)
   }
  }
 }
 finish('Eaves · open rain channels',98,true)
 root.userData.details=stats
 function update(year,enabled,cut,position){
  root.visible=year===1680&&enabled&&layers.fittings.visible
  if(!root.visible)return
  for(const {m,roof,pivot,limit} of batches){
   if(pivot){
    pivot.updateWorldMatrix(true,false)
    m.matrix.copy(pivot.matrixWorld)
    m.matrixWorldNeedsUpdate=true
   }
   const centre=pivot?pivot.parent.position:m.geometry.boundingSphere.center
   m.visible=!(cut&&roof)&&(!position||position.distanceToSquared(centre)<limit)
  }
 }
 return {root,update}
}
