// Near vegetation is illustrative. All three dates sample the same ground and
// use the same planting coordinates. This module never consumes the site RNG.
import {gate,local} from './geography.js'
import {path,road,localPt,rooms} from './passage.js'
const {sin,cos,PI,hypot}=Math,tau=2*PI
function random(seed){
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)|0;return (seed>>>0)/4294967296}
}

// A single indexed mesh for all the limbs, another for all the leaf sprays.
// Local axes follow each fork so every branch has thickness even from above.
function tree(T,seed,small){
 const rand=random(seed),V=T.Vector3,up=new V(0,1,0)
 const ray=(a,d,y)=>new V(sin(a)*d,y,cos(a)*d)
 function buffer(){
  const p=[],n=[],uv=[],c=[],idx=[],rad=[]
  return {
   vertex(v,N,u,w,b,t=1,r=0){
    rad.push(r)
    const k=p.length/3
    p.push(v.x,v.y,v.z);n.push(N.x,N.y,N.z)
    uv.push(u,w);c.push(b*t,b,b*(1.1-.15*t))
    return k
   },
   quad(a,b,c,d){idx.push(a,b,c,b,d,c)},
   tri(a,b,c){idx.push(a,b,c)},
   finish(){
    const g=new T.BufferGeometry()
    for(const [key,arr] of Object.entries({position:p,normal:n,uv,color:c}))
      g.setAttribute(key,new T.Float32BufferAttribute(arr,key==='uv'?2:3))
    if(rad.some(r=>r>0))g.setAttribute('limbRadius',new T.Float32BufferAttribute(rad,1))
    g.setIndex(idx)
    g.computeBoundingSphere()
    return g
   }
  }
 }
 const wood=buffer(),foliage=buffer()
 function limb(P,R,sides,b){
  let U=new V(1,0,0),length=rand()*3,offset=rand(),wrap=Math.max(.15,tau*R[0]/.84)
  for(let i=0;i<P.length;i++){
   const tangent=P[Math.min(i+1,P.length-1)].clone().sub(P[Math.max(0,i-1)]).normalize()
   if(Math.abs(U.dot(tangent))>.95)U.set(0,1,0)
   U.addScaledVector(tangent,-U.dot(tangent)).normalize()
   const W=tangent.clone().cross(U)
   if(i)length+=P[i].distanceTo(P[i-1])
   for(let j=0;j<=sides;j++){
    const a=tau*j/sides,n=U.clone().multiplyScalar(cos(a)).addScaledVector(W,sin(a))
    const scale=(1+.063*sin(3*a+offset*8+i*.3)+.038*cos(5*a+i*.25))*R[i]
    const point=P[i].clone().addScaledVector(n,scale)
    const shade=b*(.69+.31*Math.min(1,Math.max(0,point.y)/2.8))*(.86+.14*cos(3*a+i*.39))
    const k=wood.vertex(point,n,offset+wrap*j/sides,length*.43,shade,1,scale)
    if(i&&j)wood.quad(k-sides-2,k-sides-1,k-1,k)
   }
  }
 }
 function spur(A,B,r){
  const D=B.clone().sub(A).normalize(),U=D.clone().cross(up).normalize(),W=D.clone().cross(U)
  // Both ends have a cross section. A cone collapsing to a single point
  // at the tip used to drop in and out of raster coverage during a pan.
  const start=[],end=[]
  for(let i=0;i<3;i++){
   let a=i*tau/3,N=U.clone().multiplyScalar(cos(a)).addScaledVector(W,sin(a)),t=r*.36
   start.push(wood.vertex(A.clone().addScaledVector(N,r),N,(i+1)*.025,0,.64,1,r))
   end.push(wood.vertex(B.clone().addScaledVector(N,t),N,(i+1)*.025,.21,.72,1,t))
  }
  for(let i=0;i<3;i++){
    const j=(i+1)%3
    wood.quad(start[i],start[j],end[i],end[j])
  }
  wood.tri(end[0],end[1],end[2])
 }
 // Each spray starts at a fork. The scanned oak texture has its stem at u=.48.
 function spray(A,a,d,elev){
  let twist=.98*(rand()-.5)
  let L=ray(a,cos(elev),sin(elev)),U=ray(a+PI*.5,1,0),N=U.clone().cross(L)
  U.multiplyScalar(cos(twist)).addScaledVector(N,sin(twist))
  N=U.clone().cross(L).normalize()
  const light=(.58+.46*rand())*(.61+.4*Math.min(1,A.y/9)),tint=.93+.48*rand()
  let k
  for(let i=0;i<4;i++){
   const s=i%2,t=i>>1
   const P=A.clone().addScaledVector(L,t*d).addScaledVector(U,(s-.48)*d*.98)
   k=foliage.vertex(P,N,s,t,light*(t?1.35:.61),tint)
  }
  foliage.quad(k-3,k-2,k-1,k)
 }
 const trunk=[new V(0,-.72,0),new V(),new V(.05,.55,.03)],radii=[.44,.35,.26]
 const lean=rand()*tau,spread=.8+rand()*.37,count=small?9:11
 for(let j=0;j<=count;j++){
  const f=j/count
  trunk.push(ray(lean+.6*sin(j*.7),f*(.6+rand()*.38),2+f*7.5+rand()*.26)
    .add(ray(j*3.1,rand()*.14,0)))
  radii.push(.217*(1-f)**.72+.019)
 }
 limb(trunk,radii,small?7:9,1.12)
 for(let j=0;j<6;j++){
  const a=j*2.399+.28*rand(),length=.72+rand()*.58
  limb([ray(a,.07,.53),ray(a,.38,.11),ray(a+.14,length,-.36),ray(a+.22,length+.18,-.95)],
    [.172,.13,.054,.008],4,.93)
 }
 const phase=tau*rand()
 for(let j=0;j<count;j++){
  const f=j/count,origin=trunk[j+3],a=j*2.399+phase+.54*rand()
  const reach=spread*(1.86+rand()*1.3)*(1-.66*f*f)
  const lift=.67+rand()*1.02+.84*f
  const P=[origin]
  for(let i=1;i<=4;i++){
   const t=i*.25
   P.push(origin.clone().add(ray(a+.31*(rand()-.5),t*reach,lift*(.56*t+.44*t*t)+rand()*.35)))
  }
  const r=.111-.066*f
  limb(P,[r,r*.82,r*.61,r*.34,.009],small?4:5,.91)
  for(let i=1;i<=4;i++){
   const dir=a+(i%2?1:-1)*(.36+.97*rand()),d=.69+rand()*.66,dy=.44+rand()*1.14
   const A=P[i],B=A.clone().add(ray(dir,.59*d,.44*dy)),C=A.clone().add(ray(dir+.37*rand(),d,dy))
   limb([A,B,C],[r*.42,r*.26,.008],3,.78)
   for(let k=0;k<3;k++){
    const D=k===2?B:C,angle=dir+(k-1)*1.27+.5*rand()
    let tilt=rand()*1.32-.09
    const E=D.clone().add(ray(angle,.71*cos(tilt),.71*sin(tilt)))
    spur(D,E,.014+rand()*.007)
    if(!small||k!==2)spur(D.clone().lerp(E,.5),E.clone().add(ray(angle+1.3,.41,.13)),.009)
    spray(D,angle,1.19+rand()*.66,tilt)
   }
   spray(A,dir-.5,1.4+rand()*.43,.24+rand()*.77)
   if(!small)spray(B,dir+1.7,1.38+rand()*.49,.4+rand()*.81)
  }
 }
 return [wood.finish(),foliage.finish()]
}

function tuft(T){
 const rand=random(19552),p=[],c=[],idx=[]
 for(let j=0;j<14;j++){
  const a=j*2.3999,d=rand()*.16,w=.018+rand()*.036,l=.52+rand()*.59
  const bend=.15+.82*rand()**1.7,shade=.68+rand()*.62,k=p.length/3
  function point(t,width){
   let x=d+t*t*bend
   p.push(sin(a)*x+cos(a)*w*width,l*t*(1-.35*bend*t),cos(a)*x-sin(a)*w*width)
   const b=shade*(.37+.85*t)
   c.push(b*(.78+.59*t),b,b*(.61+.48*t))
  }
  point(-.18,-1);point(-.18,1);point(.54,-.68);point(.54,.68);point(1,0)
  idx.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}

export function grove(T,scene,{H,crest,outside,trail,small=false,maps={},settings={}}){
 const root=new T.Group(),obj=new T.Object3D(),crowns=[]
 root.name='Near woodland and verge';scene.add(root)
 // Interpolate the same two triangles as landMesh. H has finer relief than
 // the rendered surface, so using H directly can leave small pebbles afloat.
 function floor(x,z){
  const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
  return H(i,j)*(1-Math.max(u,v))+H(i+1,j+1)*Math.min(u,v)+
   (u>v?H(i+1,j)*(u-v):H(i,j+1)*(v-u))
 }
 function batch(name,g,m,count,shadow){
  const mesh=new T.InstancedMesh(g,m,count)
  mesh.name=name;mesh.castShadow=shadow;mesh.receiveShadow=true
  root.add(mesh);return mesh
 }
 // Group by hillside sector for automatic frustum culling, including
 // during shadow passes. Reuse three tree meshes across all sectors.
 const rand=random(89771),stands=Array.from({length:9},()=>[]),all=[]
 function plant(x,z,h){
  const y=floor(x,z)
  const k=all.length<10?all.length%2:2+Math.floor((PI+Math.atan2(z-11,x+16))*7/tau)%7
  const entry={x,y,z,h,a:rand()*tau,b:.78+rand()*.53,d:.8+.29*rand()}
  all.push(entry);stands[k].push(entry)
 }
 // The main bridge and the oblique approach from the west both need
 // unbroken sightlines. These are all to the sides of those two axes.
 for(const [u,v,h] of [[-15,4,12.8],[-17,8,8.4],[-13,12,9.2],[-18,14,11.8],
   [12,2,9.1],[15,5,12.4],[9.6,9,10.1],[16,12,8.3],[13,17,10.7],[8,18,6.4]]){
  plant(...gate(u,v),h)
 }
 for(let j=0;j<4200&&all.length<39;j++){
  const x=-92+149*rand(),z=-81+176*rand(),edge=outside(x,z)
  if(edge<5.1||edge>10.65||trail(x,z)<4.4||road(x,z)[0]<6.4)continue
  const [u,v]=local(x,z)
  if(v>-17&&Math.abs(u)<25||crest(x,z)>H(x,z)-.54)continue
  if(all.some(p=>hypot(x-p.x,z-p.z)<6.8))continue
  plant(x,z,6.2+rand()*6.4)
 }
 // The moss and crevices in the shared cliff scan work as ridged bark when
 // wrapped at trunk scale and stretched vertically along the limb.
 const bark=new T.MeshStandardMaterial({map:maps.cliff||null,normalMap:maps.cliffn||null,
   normalScale:new T.Vector2(.74,.56),roughness:.96,color:0xa3a6c0,vertexColors:true})
 // Keep a subpixel limb continuous by bounding its projected radius.
 // Only the display mesh is widened, by at most a few cm. Centres,
 // planting points and shadow silhouettes are independent of view.
 const screenHeight={value:900}
 bark.onBeforeCompile=S=>{
   S.uniforms.woodHeight=screenHeight
   S.vertexShader='uniform float woodHeight;attribute float limbRadius;\n'+S.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec4 woodP=modelViewMatrix*instanceMatrix*vec4(position,1.);
     float pixelScale=2.*max(.02,-woodP.z)/(woodHeight*projectionMatrix[1][1]);
     float smallAxis=min(min(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz)),length(instanceMatrix[2].xyz));
     float desired=min(.042,pixelScale*.83/max(.2,smallAxis));
     transformed+=normal*max(0.,desired-limbRadius);
   `)
 }
 const leaf=new T.MeshLambertMaterial({map:maps.oak||null,alphaTest:.21,alphaToCoverage:!!settings.samples,
   color:0xe3efca,emissive:0x111608,side:T.DoubleSide,vertexColors:true})
 leaf.shadowSide=T.DoubleSide
 const shapes=[0,1,2].map(i=>tree(T,7615+i*3179,small))
 stands.forEach((list,i)=>{
  if(!list.length)return
  const [stem,sprays]=shapes[i%3]
  const wood=batch('Branches '+i,stem,bark,list.length,true)
  const crown=batch('Oak sprays '+i,sprays,leaf,list.length,true)
  crowns.push(crown)
  list.forEach(({x,y,z,h,a,b,d},j)=>{
   obj.position.set(x,y-.045,z);obj.rotation.set(0,a,0);obj.scale.set(d*h/11,h/11,d*h/11)
   obj.updateMatrix()
   wood.setMatrixAt(j,obj.matrix);crown.setMatrixAt(j,obj.matrix)
   wood.setColorAt(j,new T.Color(b,b,b*.92))
   crown.setColorAt(j,new T.Color(b,b*.95+.06,.95))
  })
 })
 const occupied=Object.values(rooms)
 const grass=[],stones=[],dice=random(360071)
 function scatter(x,z,r,type){
  if(Math.max(Math.abs(x),Math.abs(z))>=111.9)return
  const y=floor(x,z),[u,v]=local(x,z)
  if(crest(x,z)>y-.05||Math.abs(u)<2.25&&v>-8&&v<26)return
  if(occupied.some(p=>{
    if(Math.abs(x-p[0])>10||Math.abs(z-p[1])>10)return false
    const [a,b]=localPt(p,x,z)
    return Math.abs(a)<p[4]*.5+.55&&Math.abs(b)<p[5]*.5+.55
  }))return
  const d=Math.min(trail(x,z),road(x,z)[0])
  if(type&&d<1.23||!type&&d<.82)return
  if(d<1.6)r=Math.min(r,type?.14:.065)
  const target=type?grass:stones
  target.push({x,y,z,r,a:dice()*tau,b:.59+dice()*.88,w:.51+dice()*.66,t:dice()})
 }
 function patch(x,z,s){
  let rock=dice()>.55
  for(let j=0;j<8;j++){
   const a=dice()*tau,l=dice()**1.7*1.92,h=s*(.41+dice()*.84)*(1-.21*l)
   const type=rock?dice()>.78:dice()>.23
   scatter(x+sin(a)*l,z+cos(a)*l,h*(type?1:.19+.63*dice()**2),type)
  }
 }
 for(let i=1;i<=24;i++){
  let [x,z]=path[i-1],[u,v]=path[i],len=hypot(x-u,z-v)
  for(let j=0;j<len*1.6;j++){
   const f=dice(),d=(dice()>.5?1:-1)*(1.45+dice()**2*3.7)/len
   patch(x+f*(u-x)+d*(v-z),z+f*(v-z)-d*(u-x),.105+.22*dice()**2)
  }
 }
 for(let j=0;j<194;j++){
  const v=-7+30*dice(),u=(dice()>.5?1:-1)*(2.1+12*dice())
  patch(...gate(u,v),.13+dice()**2*.34)
 }
 const rock=new T.IcosahedronGeometry(1,0),p=rock.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  p.setXYZ(i,x*(1+.3*z),y*(1+.32*x)+.15*z,z*(1+.22*y))
  rock.attributes.uv.setXY(i,x*.24+y*.15,z*.24-y*.15)
 }
 rock.computeVertexNormals()
 const stoneMat=new T.MeshStandardMaterial({map:maps.cliff||null,normalMap:maps.cliffn||null,roughness:.98})
 const bladeMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 // Only the nearest stones and tufts are submitted, in two draw calls. They
 // receive shadows but do not invalidate the viewer's cached sun shadow map.
 const cover=batch('Verge',tuft(T),bladeMat,grass.length,false)
 const scree=batch('Scree',rock,stoneMat,stones.length,false)
 const last=new T.Vector3(1e5,1e5,1e5),tint=new T.Color()
 for(const mesh of [cover,scree]){
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.setColorAt(0,tint);mesh.instanceColor.setUsage(T.DynamicDrawUsage)
  mesh.count=0
 }
 function nearby(mesh,items,position,blade){
  const far=small?29:40
  let k=0
  for(let i=0;i<items.length;i++){
   const {x,y,z,r,a,b,w,t}=items[i]
   const d=(x-position.x)**2+(y-position.y)**2+(z-position.z)**2
   if(d>=far*far||small&&i%3===2)continue
   const size=r*Math.min(1,(far-Math.sqrt(d))*.105)
   obj.position.set(x,y-(blade?.01:size*.12),z)
   obj.rotation.set(blade?0:.33*(t-.5),a,blade?0:.65*(w-.87),'YXZ')
   obj.scale.set(size*(blade?1:1.48),size*(blade?1:.43+.36*t),size*w)
   obj.updateMatrix()
   mesh.setMatrixAt(k,obj.matrix)
   if(blade)tint.setRGB(b*(.7+.62*t),b*(1.16-.27*t),b*.93)
   else tint.setRGB(.74*b,.82*b,1.47*b)
   mesh.setColorAt(k++,tint)
  }
  mesh.count=k
  mesh.visible=k>0
  if(!k)return
  mesh.boundingSphere=null
  for(let attr of [mesh.instanceMatrix,mesh.instanceColor]){
   attr.clearUpdateRanges();attr.addUpdateRange(0,k*attr.itemSize);attr.needsUpdate=true
  }
 }
 let winter
 function update(year,enabled,position){
  screenHeight.value=settings.pixelsHigh||900
  root.visible=!!enabled
  if(!enabled)return
  if(winter!==(year===1680)){
   winter=year===1680
   for(const crown of crowns)crown.visible=!winter
   bladeMat.color.set(winter?0x9e855b:0x819349)
  }
  if(position&&last.distanceToSquared(position)>3.24){
   nearby(cover,grass,position,true);nearby(scree,stones,position,false)
   last.copy(position)
  }
 }
 return {root,update}
}
