// Room-local working reconstructions. +Z is the entrance. All dimensions in metres.
// Explicitly separate historic quantities from illustrated settings. The March goods
// belong to a storeroom study, not to the table in the February scene.
import * as T from 'three'
const {sin,cos,PI,abs,min,max,round,floor,sqrt,hypot}=Math,tau=PI*2
const V=T.Vector3
const oak=0x935c35, wood=0x714124, nut=0x582e1b, pale=0xc78f53, pitch=0x301d17,
 iron=0x433732, brass=0xdcae56, gold=0xfed381, silver=0xcabfb1, linen=0xfeebc5,
 red=0xab3333, wine=0x791c25, green=0x345b4a, blue=0x325e75, dark=0x1f1511
function rng(n){return ()=>((n=Math.imul(1664525,n)+1013904223|0)>>>0)/4294967296}
function atlas(style){
 const R=rng(23454),n=256,a=new Uint8Array(n*n*4)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const u=i/n*tau,v=j/n*tau, r=R(),q=i+n*j
  let c=[1,1,1]
  if(style==='oak'){
   const knot=hypot(sin(u/2)*.75,sin(v/2)*3)
   const f=v*12+2*sin(u+.4*sin(v*3))+.9*cos(u*2+v*4)+sin(u-v*3)+5*Math.exp(-knot*knot*1.5)
   let k=.96+.122*sin(f)+.064*cos(f*3)+.073*cos(f*.25)-.33*max(0,sin(f*2+.7))**8-.17*r-.45*Math.exp(-knot*knot*67)
   c=[k,k*.99,k*.95]
  }else if(style==='rug'){
   const x=abs(i-128)/128,y=abs(j-128)/128,p=x+y,h=max(x,y),m=min(x,y)
   let sh=.79+r*.15+.06*(i%2)-.07*(j%2)
   c=p>.96?[41,73,70]:[148,43,34]
   if(abs(p-.97)<.08||abs(p-.79)<.038||abs(h-.84)<.03||abs(h-.9)<.02||p<.18)c=[248,184,91]
   if(h<.31&&m<h*.48||h>.59&&h<.75&&m<.13||abs(p-1.32)<.045)c=[240,222,177]
   if(h<.1||abs(h-.48)<.04&&m<.09)c=[32,59,66]
   c=c.map(v=>v*sh/255)
  }else if(style==='glow'){
   const r=hypot(2*i/n-1,2*j/n-1)
   c=[1,.63,.18,max(0,1-r)**3]
  }else{
   const shade=max(0,min(1,1-hypot(2*i/n-1,2*j/n-1)))
   c=[0,0,0,shade**1.22]
  }
  for(let k=0;k<4;k++)a[q*4+k]=round(max(0,min(1,c[k]??1))*255)
 }
 let t=new T.DataTexture(a,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipMapLinearFilter;t.magFilter=T.LinearFilter;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true
 return t
}
let library
function materials(maps){
 if(library)return library
 const basic=(m={})=>new T.MeshBasicMaterial({vertexColors:true,...m})
 const pbr=(m={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.83,...m})
 return library={
 w:pbr({map:atlas('oak')}),r:pbr({map:atlas('rug'),side:T.DoubleSide}),
 f:pbr({side:T.DoubleSide}),m:pbr({metalness:.38,roughness:.38,side:T.DoubleSide}),
 s:pbr({map:maps.plaster||null,normalMap:maps.plastern||null,side:T.DoubleSide}),
 g:pbr({metalness:.08,roughness:.25,side:T.DoubleSide}),
 e:basic({toneMapped:false}),
 a:basic({map:atlas('shadow'),transparent:true,depthWrite:false,opacity:.83,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),
 h:basic({map:atlas('glow'),transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,toneMapped:false,side:T.DoubleSide})
 }
}
const boxG=new T.BoxGeometry(),plane=new T.PlaneGeometry()
const cache=new Map()
function cached(k,fn){if(!cache.has(k))cache.set(k,fn());return cache.get(k)}
function sphere(n){return cached('sphere'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.62)))}
function cylinder(n){return cached('cyl'+n,()=>new T.CylinderGeometry(1,1,1,n,1))}
const sign=[-1,1],Q=()=>new T.Quaternion(),Y=new V(0,1,0),X=new V(1,0,0),Z=new V(0,0,1)
const rot=(u,a)=>Q().setFromAxisAngle(u,a)
function lathe(profile,n=12){
 return new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),n)
}
const legG=lathe([[.51,0],[.78,.035],[1,.087],[1,.125],[.7,.175],[.54,.24],[.64,.59],[1,.68],[1,.76],[.69,.8],[.8,1]],10)
const flute=lathe([[0,0],[.06,0],[.055,.008],[.017,.021],[.01,.065],[.03,.08],[.047,.099],[.055,.163],[.049,.163],[.038,.107],[0,.09]],12)
const jugG=lathe([[0,0],[.075,0],[.07,.024],[.095,.055],[.111,.14],[.093,.195],[.057,.22],[.048,.27],[.065,.29],[.054,.292],[.042,.269],[.041,.235],[0,.204]],14)
const plateG=lathe([[0,0],[.11,0],[.16,.029],[.16,.038],[.13,.029],[.1,.015],[0,.015]],16)
const seedG=lathe([[0,0],[.05,0],[.07,.047],[.071,.11],[.056,.13],[.08,.14],[.076,.15],[0,.115]],12)
// Batches group all surface primitives of one room by material. No room creates a light.
export function furnish(root,kind,w,d,h,maps={}){
 const mats=materials(maps),parts={},R=rng(kind.charCodeAt(0)*733+kind.length),sources=[],solids=[]
 let group=new T.Group();group.name=kind+' · furnishings';root.add(group)
 let mat=new T.Matrix4(),M=new T.Matrix4(),N=new T.Matrix3(),v=new V(),c=new T.Color()
 const W=w/2,D=d/2
 const captured=root.userData.audit=[], counts={}
 let who=null
 function track(key,fn){
   const prev=who
   if(prev?.startsWith("cask-stand-")&&key==="cask")return fn()
   who=key+'-'+(counts[key]=(counts[key]||0)+1)
   try{return fn()}finally{who=prev}
 }
 function batch(k){return parts[k]??=( {p:[],n:[],u:[],c:[],i:[]} )}
 function sub(x,y,z,angle,fn){
  const parent=mat;mat=parent.clone().multiply(new T.Matrix4().compose(new V(x,y,z),typeof angle==='number'?rot(Y,angle):angle,new V(1,1,1)))
  fn();mat=parent
 }
 function solid(x,z,sx,sz){
  const e=mat.elements
  v.set(x,0,z).applyMatrix4(mat)
  ;(root.userData.tags??=[]).push(who);solids.push([v.x,v.z,abs(sx*e[0])+abs(sz*e[8]),abs(sx*e[2])+abs(sz*e[10])])
 }
 function add(k,g,color,x,y,z,sx=1,sy=sx,sz=sx,rotation=null,uv=null,tint=1){
  const b=batch(k),start=b.p.length/3
  M.compose(new V(x,y,z),rotation||Q(),new V(sx,sy,sz)).premultiply(mat);N.getNormalMatrix(M)
  c.set(color);const f=tint*(k==='w'?1.33+R()*.29:k==='s'?2:1)
  const {position:p,normal:n,uv:t}=g.attributes
  for(let j=0;j<p.count;j++){
   v.fromBufferAttribute(p,j).applyMatrix4(M);b.p.push(v.x,v.y,v.z)
   const low=min(1,.7+max(0,v.y)*.85)
   v.fromBufferAttribute(n,j).applyNormalMatrix(N);b.n.push(v.x,v.y,v.z)
   const shade=k==='a'||k==='h'||k==='e'?1:low*(.88+.12*v.y)
   b.c.push(c.r*f*shade,c.g*f*shade,c.b*f*shade)
   let u=t.getX(j),q=t.getY(j)
   if(uv){
    if(uv[4])[u,q]=[q,u]
    u=u*uv[0]+uv[2];q=q*uv[1]+uv[3]
   }
   b.u.push(u,q)
  }
  if(who&&!['a','h','e'].includes(k))captured.push([who,k,b.i.length,g.index?g.index.count:p.count])
  if(g.index)for(let i of g.index.array)b.i.push(start+i)
  else for(let i=0;i<p.count;i++)b.i.push(start+i)
 }
 function box(k,col,x,y,z,a,b,e,rotation=null){
  if(typeof rotation==='number')rotation=rot(Y,rotation)
  let uv=k==='w'?[max(a,b,e)*.7,min(.64,max(min(a,e),min(a,b),min(b,e)))*1.17,R(),R(),b>max(a,e)]:k==='s'?[max(.19,a*.81),max(.16,b*.63,e*.75),R(),R()]:k==='r'?[max(1,round(a*1.85)),max(1,round(max(e,b)*1.85)),0,0]:null
  add(k,boxG,col,x,y,z,a,b,e,rotation,uv)
 }
 const board=(...p)=>box('w',...p)
 const cloth=(...p)=>box('f',...p)
 const gild=(...p)=>box('m',...p)
 const stone=(...p)=>box('s',...p)
 function orb(k,col,x,y,z,a,b=a,e=a,n=8){add(k,sphere(n),col,x,y,z,a,b,e)}
 function pole(k,col,x,y,z,r,h,n=10,rotation=null){add(k,cylinder(n),col,x,y,z,r,h,r,rotation,k==='w'?[h,2*r,R(),R(),true]:null)}
 function joint(k,col,p,q,r,n=8){
  let a=new V(...p),b=new V(...q),v=b.clone().sub(a),mid=a.clone().lerp(b,.5)
  pole(k,col,mid.x,mid.y,mid.z,r,v.length(),n,Q().setFromUnitVectors(Y,v.normalize()))
 }
 function ring(k,col,x,y,z,r,size=.008,turn=PI/2,stretch=1){
  let geo=cached('t'+r+'/'+size,()=>new T.TorusGeometry(r,size,5,16))
  add(k,geo,col,x,y,z,1,stretch,1,typeof turn==='number'?rot(X,turn):turn)
 }
 const shade=(x,z,sx,sz,y=.009)=>add('a',plane,0xffffff,x,y,z,sx,sz,1,rot(X,-PI/2))
 function warm(x,y,z,gain,size=.39){
  v.set(x,y,z).applyMatrix4(mat);sources.push([v.x,v.y,v.z,gain])
  add('h',plane,0xffb851,x,y,z,size,size,1)
  add('h',plane,0xffb851,x,y,z,size,size,1,rot(Y,PI/2))
 }
 function candle(x,y,z,length=.24){
  pole('m',brass,x,y+.021,z,.083,.035,14)
  pole('m',brass,x,y+.108,z,.021,.16)
  for(let [o,r] of [[.057,.04],[.153,.03],[.188,.065]])pole('m',gold,x,y+o,z,r,.017,14)
  pole('f',linen,x,y+.19+length*.5,z,.025,length)
  pole('f',dark,x,y+.19+length,z,.004,.04)
  orb('e',0xffaa28,x,y+.236+length,z,.017,.042,.016)
  orb('e',0xffefd0,x,y+.23+length,z+.01,.009,.027,.009)
  warm(x,y+.23+length,z,.16,.42)
 }
 function bench(...args){return track('bench',()=>emit_bench(...args))}
 function emit_bench(x,z,len,depth=.41,height=.46){
  board(oak,x,height-.041,z,len,.082,depth)
  for(let s of sign){
   board(wood,x+s*(len*.5-.17),height*.5-.036,z,.089,height-.07,depth*.89)
   shade(x+s*(len*.5-.17),z,.6,depth*2.2)
  }
  board(nut,x,.19,z,len-.18,.085,.063)
  shade(x,z,len*1.43,depth*2.31);solid(x,z,len,depth)
 }
 function table(...args){return track('table',()=>emit_table(...args))}
 function emit_table(x,z,len,breadth=.88,h=.82){
  const boards=max(3,round(breadth/.21))
  for(let j=0;j<boards;j++)board(oak,x,h-.043,z-breadth/2+breadth*(j+.5)/boards,len,.086,breadth/boards-.003)
  for(let s of sign){
   board(nut,x,h-.137,z+s*(breadth*.5-.102),len-.11,.132,.074)
   let q=x+s*(len*.5-.143)
   for(let t of sign){
    let p=z+t*(breadth*.5-.13)
    add('w',legG,wood,q,0,p,.083,h-.074,.083)
    shade(q,p,.52,.52)
   }
   board(wood,q,.206,z,.081,.073,breadth-.21)
   board(nut,q,h-.129,z,.109,.11,breadth-.17)
  }
  board(wood,x,.184,z,len-.25,.065,.079)
  shade(x,z,len*1.48,breadth*1.68);solid(x,z,len,breadth)
  return h
 }
 function jug(x,y,z,col=green,f=1){
  add('g',jugG,col,x,y,z,f);ring('g',col,x+.098*f,y+.172*f,z,.054,.012,0,1.32)
  ring('g',linen,x,y+.154*f,z,.107*f,.004)
  shade(x,z,.35,.28,y+.003)
 }
 function bowl(x,y,z,col=0x8f4425,s=1){
  add('g',seedG,col,x,y,z,s)
  pole('f',0x4b231b,x,y+.14*s,z,.063*s,.012,10)
 }
 function bread(x,y,z,s=1){
  orb('f',0xd99142,x,y+.061*s,z,.173*s,.081*s,.094*s,11)
  for(let i of [-1,0,1])joint('f',0xffcc7c,[x+(i*.063-.014)*s,y+(.13-abs(i)*.011)*s,z-.031*s],[x+(i*.063+.014)*s,y+(.13-abs(i)*.011)*s,z+.031*s],.008)
  shade(x,z,.5*s,.32*s,y+.002)
 }
 function shelf(...args){return track('shelf',()=>emit_shelf(...args))}
 function emit_shelf(x,z,len,height,depth=.45){
  for(let s of sign)for(let f of sign)board(nut,x+s*(len*.5-.046),height/2,z+f*(depth/2-.034),.083,height,.067)
  for(let y=.16;y<=height+.01;y+=.46)board(oak,x,y-.032,z,len,.064,depth)
  joint('w',wood,[x-len*.5,.23,z-depth*.5],[x+len*.5,height-.11,z-depth*.5],.039)
  shade(x,z,len*1.46,depth*2.2);solid(x,z,len,depth)
 }
 function cask(...args){return track('cask',()=>emit_cask(...args))}
 function emit_cask(x,z,scale=1,y=0,upright=false,colour=oak){
  const p=[[0,0],[.325,0],[.332,.076],[.37,.266],[.386,.516],[.37,.766],[.334,.978],[.325,1.023],[0,1.023]]
  sub(x,y+(upright?0:.407*scale),z+(upright?0:-.51*scale),upright?0:rot(X,PI/2),()=>{
   add('w',cached('barrel',()=>lathe(p,16)),colour,0,0,0,scale,scale,scale,null,[1,.74,R(),R(),true])
   for(let [a,b]of [[.065,.334],[.217,.365],[.811,.366],[.946,.344]])pole('m',iron,0,a*scale,0,b*scale,.052*scale,16)
   // Flat dark stave joints share vertices along each stave. This avoids dozens of
   // cylinders per barrel and keeps a true radial seam all the way over the belly.
   const seams=cached('seams',()=>{
    const q=[],n=[],t=[],ix=[]
    for(let i=0;i<16;i++){
     let a=i*tau/16
     for(let j=1;j<=7;j++){
      let e=q.length/3
      for(let da of [-.007,.007]){
       q.push((p[j][0]+.0016)*sin(a+da),p[j][1],(p[j][0]+.0016)*cos(a+da))
       n.push(sin(a),0,cos(a));t.push(i*.1,p[j][1])
      }
      if(j>1)ix.push(e-2,e-1,e,e-1,e+1,e)
     }
    }
    const seam=new T.BufferGeometry()
    seam.setAttribute('position',new T.Float32BufferAttribute(q,3));seam.setAttribute('normal',new T.Float32BufferAttribute(n,3));seam.setAttribute('uv',new T.Float32BufferAttribute(t,2));seam.setIndex(ix)
    return seam
   })
   add('f',seams,pitch,0,0,0,scale)
   ring('w',wood,0,1.023*scale,0,.317*scale,.021*scale)
   pole('w',wood,0,1.028*scale,.16*scale,.039*scale,.022*scale)
   for(let j of [-2,-1,0,1,2])board(nut,j*.106*scale,1.025*scale,0,.003,.004,2*sqrt(.094-(j*.106)**2)*scale)
  })
  if(!y){shade(x,z,1.36*scale,(upright?1.36:1.84)*scale);solid(x,z,.75*scale,(upright?.75:1.04)*scale)}
 }
 function chest(...args){return track('chest',()=>emit_chest(...args))}
 function emit_chest(x,z,width=1.13,sealed=false){
  const sz=.59
  box('w',wood,x,.354,z,width,.56,sz)
  board(oak,x,.67,z,width+.04,.083,sz+.02)
  for(let s of sign){
   const q=x+s*(width*.5-.173)
   for(let u of sign)board(nut,q,.073,z+u*.195,.11,.146,.092)
   gild(iron,q,.39,z+.302,.051,.623,.012)
   gild(iron,q,.718,z,.051,.012,.61)
   for(let i=0;i<5;i++)orb('m',brass,q,.152+i*.127,z+.315,.012)
  }
  for(let y of [.11,.59,.652])gild(iron,x,y,z+.302,width+.026,.036,.016)
  gild(brass,x,.53,z+.315,.095,.175,.027);orb('m',dark,x,.552,z+.329,.011,.02,.01)
  if(sealed){
   joint('f',linen,[x-.041,.546,z+.34],[x+.04,.28,z+.342],.005)
   joint('f',linen,[x+.044,.546,z+.34],[x+.04,.28,z+.342],.005)
   pole('g',red,x+.04,.28,z+.346,.05,.024,12,rot(X,PI/2))
  }
  shade(x,z,width*1.5,1.13);solid(x,z,width,.64)
 }

 function view(position,target,fov=59){root.userData.chamberCamera={position,target,fov}}
 function rug(x,z,sx,sz){
  box('r',0xffffff,x,.009,z,sx,.014,sz)
  for(let side of sign){
   for(let [o,size,col]of [[.022,.032,wine],[.065,.026,0xeab053],[.098,.016,green]]){
    cloth(col,x+side*(sx/2-o),.018,z,size,.004,sz)
    cloth(col,x,.019,z+side*(sz/2-o),sx,.004,size)
   }
   for(let i=0;i<sx/.048;i++)cloth(0xb99561,x-sx/2+(i+.49)*.048,.007,z+side*(sz/2+.02),.025,.009,.07+R()*.046)
  }
 }
 function tapestry(x,y,z,sx,sy){
  board(nut,x,y+sy/2+.062,z,sx+.29,.057,.06)
  for(let a of sign){
   orb('m',brass,x+a*(sx/2+.164),y+sy/2+.061,z,.069)
   for(let b of [0,.026,.071])cloth(b===.026?gold:green,x+a*(sx*.5-.023-b),y,z+.027,.043,sy,.015)
  }
  for(let i=0;i<8;i++){
   let q=x+sx*(-.43+.86*i/7)
   cloth(wine,q,y+sy/2+.038,z,.071,.125,.064)
  }
  // Pleated hanging in vertical bands with continuous woven design.
  const g=new T.PlaneGeometry(sx,sy,42,9),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   let f=g.attributes.uv.getX(i),t=g.attributes.uv.getY(i)
   p.setZ(i,sin(f*tau*8)*sin(PI*f)*(.036+t*.024)+.01*sin(t*tau+f*23))
   p.setY(i,p.getY(i)+.019*cos(14*f*PI)*(1-t))
  }
  g.computeVertexNormals()
  add('r',g,0xffe5ba,x,y,z,1,1,1,null,[3,4,0,0])
  for(let i=0;i<28;i++)joint('f',i%2?0xbf8239:wine,[x+sx*(i/28-.478),y-sy*.5+.012,z],[x+sx*(i/28-.478),y-sy*.5-.08,z],.015,5)
 }
 function chair(...args){return track('chair',()=>emit_chair(...args))}
 function emit_chair(x,z,angle=0,carved=false){
  sub(x,0,z,angle,()=>{
   const back=carved?1.38:1.08
   for(let s of sign){
    for(let j of sign)add('w',legG,nut,s*.212,0,.201*j,.039,.467,.039)
    board(nut,s*.205,.208,0,.04,.047,.434)
    board(wood,s*.212,back*.5+.205,-.209,.049,back-.38,.063)
    orb(carved?'m':'w',carved?brass:oak,s*.212,back+.027,-.209,.041,.065,.042)
    for(let b of [.579,.856])gild(brass,s*.208,b,-.175,.056,.017,.012)
    if(carved){
     board(oak,s*.245,.691,-.029,.065,.048,.51)
     add('w',legG,wood,s*.245,.472,.143,.036,.201,.036)
    }
   }
   board(wood,0,.158,.036,.43,.046,.042)
   board(wood,0,.442,0,.522,.057,.489)
   board(wood,0,back-.12,-.209,.455,.135,.047)
   for(let i=-1;i<=1;i++)board(wood,.11*i,(back+.33)/2,-.212,.056,back-.511,.036)
   if(carved)box('r',0xffe9ce,0,.487,0,.479,.056,.445)
   for(let i=-2;i<=2;i++)orb('m',brass,.073*i,back-.123,-.18,.012,.012,.009)
   shade(0,0,1.02,.91,.022);solid(0,0,.55,.5)
  })
 }
 function plate(x,y,z,col=0xfcedc9,s=1){
  add('g',plateG,col,x,y,z,s)
  ring('g',blue,x,y+.034*s,z,.145*s,.004)
  shade(x,z,.42*s,.42*s,y+.002)
 }
 function goblet(x,y,z,col=0xd3dcce,s=1){
  add('g',flute,col,x,y,z,s)
  ring('m',brass,x,y+.161*s,z,.053*s,.003)
  pole('g',0x551924,x,y+.133*s,z,.047*s,.007,12)
  shade(x,z,.172,.172,y+.003)
 }
 function fruit(x,y,z){
  plate(x,y,z,linen,1.1)
  for(let j=0;j<2;j++)for(let i=0;i<(j?3:7);i++){
   const a=i*tau/(j?3:7)+j*.74
   const u=x+(j?.041:.091)*sin(a),v=z+(j?.041:.091)*cos(a),t=y+.055+.058*j
   orb('g',[0xb52e16,0xb0581a,0x969439,0xe4a849][(i+j)%4],u,t,v,.039,.034+R()*.014,.039)
   joint('w',nut,[u,t+.023,v],[u+.007,t+.047,v],.004,5)
  }
 }
 function cupboard(...args){return track('cupboard',()=>emit_cupboard(...args))}
 function emit_cupboard(x,z,width=1.56,glass=false){
  const sx=width/2
  board(nut,x,1.06,z-.157,width,2.046,.131)
  for(let j of sign){
   board(wood,x+j*(sx-.04),1.062,z,.08,2.05,.47)
   board(wood,x+j*(sx-.075),.06,z,.11,.12,.406)
   if(!glass){
    for(let f of sign)board(oak,x+j*(sx-.15),1.282+f*.48,z+.211,.093,.094,.064)
   }
   board(wood,x+j*(sx-.055),1.373,z+.201,.073,1.232,.081)
   for(let k of [.848,1.942])gild(brass,x+j*(sx-.052),k,z+.214,.086,.036,.077)
   board(wood,x+j*sx*.5,.414,z+.187,sx-.081,.545,.069)
   board(nut,x+j*sx*.5,.404,z+.223,sx-.157,.432,.019)
   board(oak,x+j*sx*.5,.402,z+.238,sx-.206,.381,.022)
   orb('m',brass,x+j*.142,.515,z+.271,.018)
   for(let l of [.19,.634])gild(iron,x+j*(sx-.193),l,z+.261,.31,.047,.017)
  }
  for(let y of [.141,.717,1.011,1.328,1.637,1.955,2.037])board(oak,x,y-.029,z,width+.049,.066,.495)
  board(nut,x,2.064,z,width+.147,.075,.56)
  board(oak,x,2.107,z,width+.205,.034,.611)
  if(glass){
   // 1671 comparator, 37 Venetian glasses and 18 covers. Shapes inferred.
   for(let i=0;i<37;i++){
    const u=x+(i%10-4.5)*(width-.291)/9, q=.726+.307*floor(i/10), p=z+.064*sin(i*1.6)
    goblet(u,q,p,[0x8ab1ab,0xd5d1ae,0x91a89e][i%3],.87)
    if(i<18){pole('g',0xacccc2,u,q+.151,p,.057,.008,10);orb('g',0xbad3c8,u,q+.161,p,.017)}
   }
  }else{
   for(let i=0;i<6;i++)jug(x+(i%3-1)*(sx-.19),.727+(i>2?.31:0),z,[green,linen,0xb5612f,0x5a4540][i%4],.85)
   for(let i of sign)for(let j=0;j<4;j++)plate(x+i*.19,1.349+j*.026,z,linen,.85)
   for(let i=-2;i<=2;i++)bowl(x+i*.23,1.644,z,i%2?blue:0xbd925b)
  }
  shade(x,z,width*1.46,1.27);solid(x,z,width,.5)
 }
 function stove(...args){return track('stove',()=>emit_stove(...args))}
 function emit_stove(x,z,luxury=true){
  const base=luxury?.98:.86
  stone(0xafa592,x,.146,z,base+.123,.292,base+.123)
  for(let j=0;j<9;j++){
   const b=j<4?base:base-.195
   const y=.429+j*.205
   box('g',luxury?0x274338:0x502b1a,x,y,z,b,.216,b)
   for(let a=0;a<4;a++)sub(x,y,z,a*PI/2,()=>{
    const n=j<4?5:4
    for(let k=0;k<n;k++){
     let u=b*((k+.5)/n-.5)
     const f=luxury?[0x386051,0x3e6655,0x436654,0x44735d]:[0x995837,0x844c2d,0x8d4f26,0x9e5d35]
     box('g',f[(a+j+k)%4],u,0,b*.5,b/n-.008,.193,.018)
     box('g',f[(a+j+k+2)%4],u,0,b*.5+.009,.107,.107,.014,rot(Z,.785))
     if(luxury)orb('g',0x8a904c,u,0,b*.5+.027,.024,.024,.018,6)
    }
   })
  }
  for(let [y,b] of [[.285,base+.066],[1.136,base+.091],[2.18,base-.069],[2.117,base-.166]])box('g',luxury?0x3e5b40:0x663e2f,x,y,z,b,.083,b)
  pole('m',iron,x,2.18+(h-2.18)*.5,z,.144,h-2.18,12)
  for(let y of [2.386,h-.156])pole('m',iron,x,y,z,.167,.062,12)
  shade(x,z,1.89,1.92);solid(x,z,base+.153,base+.153)
 }
 function hall(){
  view([1.188,1.57,D-2.73],[-.938,1.18,-.584],61)
  const tx=-.98,z=-.8
  rug(tx,z,3.79,8.98)
  // Two trestles end to end under a fringed damask-edged cloth.
  for(let j of sign)sub(tx,0,z+j*1.751,PI/2,()=>table(0,0,3.473,1.261,.798))
  cloth(linen,tx,.807,z,1.28,.024,7.06)
  box('r',0xffebbb,tx,.823,z,.419,.014,7.036)
  for(let s of sign){
   // The fabric pools slightly where it overhangs each table end.
   sub(tx,0,z+s*3.532,s===1?0:PI,()=>{
    const g=new T.PlaneGeometry(1.279,.483,32,6),a=g.attributes.position
    for(let j=0;j<a.count;j++){
     let u=g.attributes.uv.getX(j),r=1-g.attributes.uv.getY(j)
     a.setZ(j,.022*r*cos(22*PI*u)+r*.028)
     a.setY(j,a.getY(j)+.01*r*cos(16*PI*u))
    }
    g.computeVertexNormals()
    add('f',g,linen,0,.577,0)
    box('r',0xffe3c1,0,.572,.059,.419,.505,.019)
    for(let i=0;i<16;i++)joint('f',brass,[i*.026-.195,.332,.063],[i*.026-.195,.274,.065],.006)
   })
   cloth(linen,tx+s*.633,.748,z,.021,.14,7.055)
   cloth(wine,tx+s*.643,.711,z,.008,.027,7.055)
   for(let j=-2;j<=2;j++){
    const k=z+j*1.28+.019*R()
    chair(tx+s*(1.017+.062*R()),k,-s*PI/2+R()*.082-.044,j===0)
    const x=tx+s*.424,y=.822
    plate(x,y,k,0xeee2cc)
    goblet(tx+s*.298,y,k+.243*s,j===0?gold:0xa1b9ae)
    const px=x+s*.023,pz=k-.224*s
    gild(silver,px-.059*s,y+.007,pz,.162,.008,.023)
    board(nut,px+.082*s,y+.011,pz,.112,.019,.026)
    gild(silver,px+.056*s,y+.009,k+.2*s,.172,.012,.009)
    orb('m',silver,px-.04*s,y+.011,k+.2*s,.043,.009,.022)
    if((j+s)%2===0)orb('f',0xd49d53,x,y+.05,k,.087,.045,.06,10)
   }
  }
  for(let i=-2;i<=2;i++){
   let v=z+i*1.37
   if(i%2===0)fruit(tx,.832,v)
   else {jug(tx,.832,v,green,1.31);bowl(tx,.832,v+.293,linen)}
   candle(tx,.833,v-.427,.201+R()*.12)
  }
  for(let u of sign)bread(tx,.834,z+u*3.229,.94)
  // Suspended copper chandelier. Real chain links and S-curved arms.
  sub(tx,2.43,z,0,()=>{
   for(let j=0;j<floor((h-2.714)/.075);j++)ring('m',iron,0,.283+j*.075,0,.026,.006,j%2?rot(Y,PI/2):0,1.82)
   pole('m',brass,0,.131,0,.043,.35)
   orb('m',brass,0,.076,0,.153,.202,.153,12)
   orb('m',gold,0,-.172,0,.059,.084,.059)
   ring('m',brass,0,.09,0,.51,.026)
   for(let j=0;j<8;j++)sub(0,0,0,j*tau/8,()=>{
    joint('m',brass,[.023,.19,0],[.329,.035,0],.024)
    joint('m',brass,[.329,.035,0],[.51,.093,0],.022)
    candle(.51,.088,0,.143)
   })
  })
  sub(W-.722,0,-3.82,-PI/2,()=>cupboard(0,0,1.92))
  sub(-W+.241,0,-1.38,PI/2,()=>tapestry(0,2.13,0,1.898,2.41))
  stove(-W+1.223,D-1.21)
  chest(-W+1.256,-D+.655,1.43)
  sub(W-.729,0,3.54,-PI/2,()=>{
   table(0,0,2.22,.731)
   jug(-.624,.827,0,brass,1.16);plate(.31,.828,0,silver,1.54);candle(.862,.829,.046)
   for(let i=0;i<4;i++)goblet(i*.211-.372,.83,.179)
  })
 }
 function bedroom(){
  view([.61,1.51,D-.63],[-.328,1.248,-1.199],66)
  rug(-.146,-.287,2.17,4.59)
  stove(W-1.09,D-1.07)
  sub(W-.334,0,-.57,-PI/2,()=>cupboard(0,0,2.049,true))
  sub(-W+1.03,0,-D+1.502,0,()=>{
   track('bed',()=>{const sx=.785,sz=1.16
   solid(0,0,1.64,2.416);shade(0,0,2.87,3.96)
   board(nut,0,.357,0,1.556,.215,2.272)
   cloth(linen,0,.531,0,1.522,.261,2.249)
   board(wood,0,.729,-sz,1.592,.889,.084)
   for(let j of sign){
    orb('f',linen,j*.374,.724,-.869,.353,.147,.244,12)
    board(oak,j*sx,.458,0,.086,.17,sz*2)
    board(wood,j*sx,2.366,0,.097,.177,sz*2)
    board(wood,0,2.366,j*sz,sx*2,.177,.097)
    board(pale,0,2.337,j*(sz+.052),sx*2,.019,.018)
    for(let t of sign){
     add('w',legG,oak,j*sx,0,sz*t,.084,.676,.084)
     pole('w',nut,j*sx,1.505,sz*t,.045,1.797)
     for(let u of [.64,.726,2.17,2.599])orb('m',brass,j*sx,u,sz*t,.068,.072,.068)
     for(let i=0;i<7;i++)orb('f',i%2?wine:red,j*(sx+.06+.016*sin(i*2)),1.417,t*(sz-i*.052),.048+.012*sin(i*1.8),.891,.064)
     gild(brass,j*(sx+.1),1.365,t*(sz-.15),.079,.071,.468)
    }
   }
   box('r',0xffd393,0,.674,.278,1.704,.049,1.851)
   box('r',0xffd393,0,.441,1.206,1.69,.487,.031)
   for(let a of sign)box('r',0xffd393,a*.849,.472,.213,.039,.418,1.75)
   cloth(wine,0,2.479,0,1.716,.083,2.445)
   cloth(linen,0,.716,-.593,1.652,.067,.153)})
  })
  sub(-W+.604,0,1.58,PI/2,()=>{
   table(0,0,1.82,.751)
   candle(-.713,.827,.01)
   board(nut,.318,.861,0,.433,.074,.292);cloth(linen,.325,.877,.003,.436,.041,.306)
   bowl(-.444,.825,.047,green,.9)
   joint('f',linen,[-.44,.901,.04],[-.521,1.162,.056],.011)
   orb('f',linen,-.52,1.15,.054,.021,.101,.036)
   chair(.162,.769,PI-.117)
  })
  chest(1.14,-D+1.19,1.43)
 }

 // Mason's arch bricks are full blocks. The old soot rests deep behind the fire.
 function hearth(...args){return track('hearth',()=>emit_hearth(...args))}
 function emit_hearth(oven){
  const bw=2.06,span=oven?.49:.77,y0=oven?.956:1.11
  shade(0,.25,3.31,2.8);solid(0,.02,bw,1.47)
  function brick(x,y,z,sx,sy,sz,i){
   stone([0x914431,0xb45339,0xac6950,0x9e5739,0xc86844][(i+17)%5],x,y,z,sx,sy,sz)
  }
  stone(0xa49278,0,.106,.102,bw+.204,.212,1.67)
  if(oven){
   stone(0xa78c71,0,.395,.035,bw,.75,1.218)
   stone(0xd4be9d,0,.774,.056,bw+.094,.092,1.334)
  }
  let y=oven?.837:.212
  stone(0x34241c,0,.919,-.48,1.97,1.615,.236)
  let HT=oven?1.63:2.055
  for(let s of sign){
   const side=(bw/2+span)/2
   stone(0xb6a58d,s*side,(HT+y)/2,-.049,bw/2-span,HT-y,1.217)
   for(let i=0;i<floor((y0-y)/.136);i++)brick(s*(span+.101),y+.069+.136*i,.546,.214,.128,.142,i+3*s)
  }
  const N=13
  for(let i=0;i<N;i++){
   const a=(i+.5)*PI/N
   let p=(span+.086)*cos(a),q=y0+(span+.086)*sin(a)
   sub(p,q,.031,rot(Z,a-PI/2),()=>{
    brick(0,0,.019,(span+.02)*PI/N,.227,1.187,i)
    brick(0,.073,.044,(span+.107)*PI/N,.116,1.184,i)
   })
  }
  cloth(0x251b17,0,HT-.055,-.188,bw-.046,.136,.892)
  stone(0xc9b698,0,HT+.066,-.016,bw,.223,1.184)
  const hood=new T.CylinderGeometry(.364,1.083,1.02,4,1,false,PI/4)
  add('s',hood,0xd2bd96,0,HT+.667,-.048,1.35,1,.79)
  board(pitch,0,HT+.148,.018,bw+.35,.147,1.287)
  board(oak,0,HT+.181,.635,bw+.289,.079,.081)
  for(let s of sign)board(nut,s*(bw/2-.119),HT+.008,.437,.106,.214,.277)
  if(h>HT+1.154)stone(0xc0aca0,0,(h+HT+1.15)/2,-.064,.683,h-HT-1.15,.426)
  const t=oven?.828:.221, ox=oven?-.15:.19
  for(let i=0;i<14;i++){
   let x=ox+(R()-.5)*(oven?.5:.891),z=.057+R()*.327
   orb('e',0xcb2502,x,t+.034,z,.094,.034,.058)
   orb('f',dark,x,t+.049,z+.009,.071,.029,.057)
   let top=(oven?.077:.127)+R()*(oven?.202:.374)
   orb('e',0xe03c0d,x,t+top*.338,z,.053,top*.536,.05)
   orb('e',0xff9f1d,x+.012,t+top*.296,z+.033,.036,top*.401,.034)
   orb('e',0xffed99,x,t+top*.144,z+.064,.03,top*.198,.023)
  }
  for(let s of sign)joint('w',0x35170b,[ox-.301,t+.098,.188*s+.19],[ox+.336,t+.104,-s*.201+.209],.065)
  warm(ox,t+.183,.411,1.077,1.648)
  if(!oven){
   joint('m',iron,[-.826,1.57,.315],[.826,1.57,.315],.022)
   for(let i=0;i<8;i++)ring('m',iron,.208,1.537-i*.068,.319,.026,.005,i%2?rot(Y,PI/2):0,1.519)
   add('m',lathe([[0,0],[.115,.01],[.206,.079],[.248,.22],[.227,.31],[.241,.34],[.21,.36],[.194,.287],[0,.191]],16),0x332824,.207,.566,.319)
   ring('m',iron,.207,.876,.319,.226,.013,0)
   pole('g',0x7c4420,.207,.867,.319,.209,.009,17)
   for(let k=0;k<4;k++){
    let x=-.693+.205*k
    joint('m',iron,[x,1.571,.326],[x,1.154+.042*k,.329],.011)
    orb('m',iron,x,1.094+.042*k,.314,.055,.069,.022)
   }
  }else bread(.241,.813,.536,.8)
  for(let k=0;k<3;k++){
   for(let l=0;l<4-k;l++){
    let x=.132*(l+k/2)-.822,y=.277+k*.125
    joint('w',nut,[x,y,.659],[x,y,.09],.068)
    pole('w',pale,x,y,.654,.057,.019,9,rot(X,PI/2))
   }
  }
 }
 function bag(...args){return track('bag',()=>emit_bag(...args))}
 function emit_bag(x,z,s=.8){
  const g=cached('hemp',()=>lathe([[0,0],[.191,0],[.233,.073],[.217,.29],[.172,.38],[.087,.474],[.046,.559],[.099,.614],[0,.602]],11))
  add('f',g,[0xc6b189,0xdcbf98,0xbc9b6c][floor(R()*3)],x,0,z,s)
  ring('w',wood,x,.543*s,z,.064*s,.014)
  solid(x,z,.425*s,.425*s);shade(x,z,.89*s,.88*s)
 }
 function kitchen(oven){
  view([1.071,1.501,D-.615],[-1.178,1.071,-1.314],62)
  sub(-W+1.166,0,-1.535,PI/2,()=>hearth(oven))
  sub(W-.746,0,-D+1.528,-PI/2,()=>cupboard(0,0,1.846))
  sub(W-1.634,0,.163,-PI/2,()=>{
   const H=table(0,0,3.48,1.194,.831)+.01
   if(oven){
    for(let i=-1;i<=1;i++)for(let j of sign)bread(.417*i-.452,H,j*.23,.955+.149*R())
    for(let i=0;i<3;i++)orb('f',linen,.698+i*.329,H+.06,-.25,.139,.068,.097)
    pole('w',oak,1.025,H+.065,.228,.055,.661,12,rot(Z,PI/2))
    joint('w',wood,[.539,H+.059,.228],[1.522,H+.059,.228],.027)
    orb('f',0xdcc9a7,1.056,H+.002,.083,.399,.003,.261)
   }else{
    jug(-1.126,H,-.193,0x916143,1.367)
    plate(-.527,H,-.179,linen,1.331)
    for(let i=0;i<7;i++){
     const a=tau*i/7
     orb('f',i%2?0xd9c082:0x9c6940,-.523+.125*cos(a),H+.085,-.175+.117*sin(a),.072,.069,.059)
    }
    board(oak,.384,H+.025,.156,.824,.05,.49)
    gild(silver,.489,H+.081,.202,.232,.046,.024);board(wood,.704,H+.094,.202,.18,.035,.031)
    for(let i=0;i<5;i++)orb('f',0xc8863a,.132,.085+H,-.053+.076*i,.113,.031,.032)
    bowl(1.194,H,.088,green,2.1)
    joint('w',oak,[1.194,H+.228,.077],[1.453,H+.457,.02],.022)
    for(let i=0;i<3;i++)bowl(-1.306+.30*i,H,.241,0xca7035)
   }
  })
  for(let i=0;i<4;i++)bag(-W+.734+.585*(i%2),D-.774-floor(i/2)*.68-.08*(i%2),.928+.224*R())
  cask(W-.759,D-.803,.987,0,true)
  sub(-W+.382,0,.584,PI/2,()=>{
   board(oak,0,1.77,0,1.616,.112,.09)
   for(let k=0;k<4;k++){
    let x=(k-1.5)*.367
    joint('m',iron,[x,1.77,0],[x,1.78,.142],.028)
    if(oven){
     board(wood,x,1.354,.084,.052,.818,.047)
     board(oak,x,.877,.094,.281,.432,.052)
    }else{
     for(let i=0;i<14;i++){
      let u=x+.051*sin(i*3),y=1.719-i*.036
      orb('f',k%2?0xad8250:0xd6c19b,u,y,.117+.039*cos(i*3),.059,.049,.053)
     }
    }
   }
  })
  for(let a of sign){
   const x=-W+1.729,z=-1.509+a*1.115
   joint('w',wood,[x,.018,z],[x-.161,1.52,z],.022)
   pole('w',oak,x-.131,1.318,z,.146,.041,10,rot(Z,PI/2))
  }
 }
 function stores(vinegar){
  let count=0
  view([.067,1.467,D-.56],[vinegar?.6:-.163,.939,-1.495],68)
  if(vinegar){
   // 14 in the 1684 comparison. The exact number in 1680 remains unknown.
   for(let j of sign)for(let i=0;i<7;i++){
    const x=j*(W-.851+(i%2)*.078),z=(i-3)*.741
    let scale=.87+R()*.07
    cask(x,z,scale,0,true,i%2?0x81452a:oak);count++
    if(i===2||i===4)jug(x,scale*1.023,z,[0xd2a262,green][(j+1)/2],.84)
   }
   sub(.775,0,-D+.727,0,()=>{
    table(.14,0,1.524,.686);candle(-.339,.83,-.031);jug(.341,.83,0,green,1.074)
    bowl(.645,.83,.132,linen)
   })
   bag(-1.33,-D+.695,1.12);bag(-1.44,-D+1.343,1.164)
  }else{
   // The shared polygonal bastion intersects the rear of this conjectural bay.
   // The rack stays wholly between the bastion face and the standing access door.
   view([.158,1.512,D-.572],[-.617,1.012,.132],68)
   sub(-.315,0,.317,0,()=>{
    track('cask-stand',()=>{for(let j of sign){
     board(nut,0,.091,.274*j,4.369,.182,.195)
     for(let i=0;i<=6;i++)board(wood,(i-3)*.684,.135,j*.274,.115,.239,.157)
    }
    for(let row=0;row<3;row++)for(let i=0;i<6-row;i++){
     if(row===2&&i===2)continue
     let x=(i-2.5+row/2)*.684,z=R()*.052-.019
     cask(x,z,.888,.139+row*.591,false,[0x97603b,0x77402a,0x996139][floor(R()*3)])
     count++
    }
    solid(0,0,4.29,1.079)})
    for(let i=-1;i<=1;i++)shade(i*1.361,0,2.954,2.03)
    lamp(-1.26,2.499,.556)
   })
   cask(-2.208,1.622,1.096,0,true)
   cask(1.637,1.413,.964,0,true)
   count+=2
   jug(-2.211,1.127,1.568,green)
   bag(-1.649,1.848,.846);bag(1.361,1.979,.94)
  }
  root.userData.barrels=count
 }
 function lamp(x,y,z){
  let hang=max(0,h-y-.192)
  if(hang>0)joint('m',iron,[x,h,z],[x,y+.181,z],.008)
  for(let a of sign){
   pole('m',iron,x,y+a*.151,z,.125,.044,8)
   for(let b of sign)joint('m',iron,[x+a*.074,y-.15,z+b*.074],[x+a*.074,y+.15,z+b*.074],.009)
  }
  orb('e',0xffdf8b,x,y,z,.045,.093,.046)
  warm(x,y,z,.302,.709)
 }
 function passage(){
  view([.053,1.59,D-.512],[-.339,1.348,-D-.484],77)
  for(let i of sign){
   // Keep the seat and its collision proxy clear of both open leaves.
   const x=i*(W-.476),near=-D+.417,end=D-1.23,len=end-near,mid=(near+end)/2
   track('seat',()=>{shade(x,mid,1.525,len*1.59)
   for(let k=0;k<5;k++){
    let z=mid+(k-2)*len/5
    stone(0x9d8567,x,.217,z,.483,.434,len/5-.01)
    stone(k%2?0xd9c6a0:0xc6b492,x,.458,z,.566,.108,len/5-.01)
   }
   solid(x,mid,.598,len)})
   for(let k of sign){
    const z=k>0?end-.17:k*(D-.51)
    joint('m',iron,[i*(W-.184),2.2,z],[i*(W-.394),2.487,z],.035)
    joint('m',iron,[i*(W-.184),2.487,z],[i*(W-.396),2.487,z],.033)
    ring('m',iron,i*(W-.396),2.237,z,.222,.023,0,1.136)
   }
  }
  lamp(-W+.395,2.248,0)
 }
 function guards(watch){
  view(watch?[-.023,1.516,D-.69]:[.255,1.55,D-.462],watch?[-.78,1.029,-.477]:[-.738,.943,-.677],72)
  const a=watch?-1.868:-.549
  sub(-W+(watch?2.21:.88),0,a,watch?0:PI/2-.30,()=>{
   let y=table(0,0,watch?1.931:1.715,.715,.772)+.011
   candle(.539,y,.039,.173)
   jug(-.526,y,.016,green);bowl(.046,y,.116,0xac592e)
   if(watch){
    cloth(linen,-.122,y-.003,.036,.629,.015,.391,.143)
    for(let i=0;i<6;i++)cloth(0x92684a,-.299+.03*(i%2),y+.008,.024*i-.123,.181,.002,.003)
    orb('g',iron,.22,y+.037,-.124,.049)
    joint('f',linen,[.242,y+.047,-.13],[.412,y+.277,-.156],.013)
   }else{
    for(let i=0;i<3;i++){
     const u=-.34+i*.256
     joint('f',0xd4bda3,[u,y,.157],[u+.276,y,-.126],.012)
     bowl(u,y,.157,i===2?0x974231:linen,.329)
    }
   }
  })
  if(watch)sub(1.62,0,-1.865,0,()=>bench(0,0,1.082,.43))
  else sub(-W+.312,0,D-.934,PI/2,()=>bench(0,0,1.283,.43))
  sub(watch?-1.894:W-.26,0,watch?-1.417:1.32,-PI/2,()=>{
   track('rack',()=>{board(wood,0,.225,0,1.328,.156,.179);board(oak,0,1.418,0,1.328,.129,.147)
   for(let i=0;i<5;i++){
    let x=(i-2)*.256
    const height=2.133+R()*.342
    joint('w',oak,[x,.001,.133],[x+.046,height,.061],.026)
    const head=cached('tip',()=>new T.ConeGeometry(.082,.267,5))
    add('m',head,silver,x+.046,height+.113,.061,1,1,.417)
    pole('m',iron,x+.039,height-.056,.064,.036,.144)
    if(i%3===0){orb('m',iron,x+.142,height-.082,.061,.146,.152,.024);joint('m',iron,[x-.021,height+.031,.066],[x-.144,height-.109,.066],.036)}
   }
   solid(0,.061,1.33,.293)})
  })
  if(watch){
   stove(1.77,-.57,false)
   sub(.927,0,.735,-PI/2,()=>chest(0,0,1.145))
   // Side drum with two skins, hoops, tension ropes and crossed sticks.
   track('drum',()=>{let x=.692,z=-.797
   pole('w',wine,x,.275,z,.324,.54,14)
   for(let j of [0,.56]){
    pole('f',linen,x,j+.018,z,.327,.033,16)
    ring('w',wood,x,j+.027,z,.338,.028)
   }
   for(let i=0;i<12;i++){
    const t=i*tau/12,u=(i+1)*tau/12
    joint('f',linen,[x+.354*cos(t),i%2?.563:.042,z+.354*sin(t)],[x+.354*cos(u),i%2?.034:.557,z+.354*sin(u)],.011)
   }
   for(let r of sign)joint('w',pale,[x+r*.174,.61,z-.214],[x-r*.156,.608,z+.235],.012)
   shade(x,z,1.362,1.331);solid(x,z,.715,.719)})
   chair(-.319,-.904,-.13)
   lamp(-.028,2.541,-.885)
  }else{
   lamp(-.68,2.242,-.832)
   cask(-W+1.38,-D+.717,.609,0,true)
  }
 }

 function treasury(){
  view([.477,1.608,1.552],[-1.217,1.247,-2.35],65)
  const inventory=[]
  // Printed paragraphs keyed to the 21 March list. Grouped packages are labelled.
  function entry(first,last,label,mode='shown'){
   const p=mat.elements
   for(let i=first;i<=last;i++)inventory.push({id:i,label,mode,centre:[p[12],p[13],p[14]]})
  }
  function folded(x,y,z,col,sx=.51,d=.362,s=.083){
   const g=cached('quilt',()=>{
    const mesh=new T.BoxGeometry(1,1,1,7,3,5)
    let v=mesh.attributes.position
    for(let i=0;i<v.count;i++){
      let u=v.getX(i),a=v.getY(i),b=v.getZ(i)
      v.setXYZ(i,u*(1-.31*a*a)+.014*sin(b*24),a*(1-.73*(u*u+b*b))+.028*sin(42*u+7*b),b*(1-.37*a*a)+.011*sin(u*43))
    }
    mesh.computeVertexNormals();return mesh
   })
   add('f',g,col,x,y+s/2,z,sx,s,d)
   cloth(col,x,y+.44*s,z+.429*d,sx*.89,.018,.023)
  }
  function book(x,y,z,s,rich=false){
   board(0xd8c399,x,y+.044*s,z,.351*s,.071*s,.256*s)
   const cover=rich?0x552f24:wine
   for(let a of [0,.088])cloth(cover,x,y+a*s,z,.374*s,.019*s,.267*s)
   cloth(cover,x,y+.042*s,z+.135*s,.371*s,.096*s,.029*s)
   for(let i of [-2,-1,1,2])gild(rich?silver:gold,x+i*.061*s,y+.044*s,z+.147*s,.012*s,.095*s,.009*s)
   if(rich){
    for(let k of sign)for(let j of sign)gild(silver,x+k*.157*s,y+.099*s,z+j*.105*s,.06*s,.008,.049*s)
    gild(silver,x,y+.102*s,z,.023*s,.012,.172*s);gild(silver,x,y+.102*s,z+.028*s,.105*s,.012,.025*s)
   }
  }
  function dial(x,y,z,r){
   const face=(col,rad,off)=>pole('m',col,x,y,z+off,rad,.019,24,rot(X,PI/2))
   face(brass,r,0);face(0xffedd1,r*.921,.013)
   ring('m',wood,x,y,z+.023,r*.725,.003,0)
   for(let k=0;k<12;k++){
    const a=tau*k/12
    gild(dark,x+sin(a)*r*.834,y+cos(a)*r*.834,z+.024,.043*r,.143*r,.005,rot(Z,-a))
   }
   for(let [a,t]of [[1,.4],[5,.653]])joint('m',iron,[x,y,z+.028],[x+r*t*sin(a),y+r*t*cos(a),z+.028],.006)
   orb('m',gold,x,y,z+.039,.014)
  }
  function bridle(x,y,z,r=.116,gilt=false){
   const col=gilt?0xa66828:0x593421
   ring('w',col,x,y,z,r,.017,0,1.781)
   ring('w',col,x-.041,y-.169,z-.029,r*.87,.008,0,2.418)
   joint('w',col,[x-r,y+.009,z],[x+r,y+.009,z],.014)
   for(let side of sign){
    ring('m',gilt?gold:silver,x+side*r,y+.009,z+.012,.027,.006,0)
    ring('m',brass,x+side*.028,y-r*1.78,z+.006,.026,.005,0)
   }
   if(gilt)orb('g',0x229791,x,y,z+.017,.028,.041,.018)
  }
  function pistol(x,y,z,wheel=false){
   board(wood,x,y,z,.462,.047,.065)
   joint('w',nut,[x-.173,y,z],[x-.279,y,z+.112],.045)
   joint('m',iron,[x-.137,y+.036,z],[x+.288,y+.036,z],.021)
   for(let a of [.198,.056,-.121])gild(brass,x+a,y+.033,z,.016,.061,.063)
   orb('m',brass,x-.282,y,z+.12,.042,.037,.041)
   if(wheel)pole('m',silver,x-.159,y+.057,z+.039,.037,.019,12)
  }
  // Blind recess on the pond side. A solid back is retained behind the four pieces.
  sub(-2.146,0,-D+.341,0,()=>{
   stone(0x513d30,0,1.649,-.085,1.614,1.514,.114)
   for(let a of sign){
    stone(0xc6b08c,a*.829,1.618,.099,.122,1.596,.458)
    stone(0xdfcca2,0,1.647+a*.791,.099,1.84,.119,.46)
   }
   for(let j=0;j<9;j++)stone(j%2?0xb59272:0xb69779,(j-4)*.191,2.427,.304,.184,.145,.062)
   for(let i of sign)for(let j of sign){
    const x=i*.374,y=1.664+j*.318
    sub(x,y,.006,0,()=>{
     const s=new T.Shape()
     s.moveTo(-.207,.214);s.lineTo(.207,.214);s.bezierCurveTo(.221,-.029,.118,-.18,0,-.239);s.bezierCurveTo(-.111,-.18,-.221,-.041,-.207,.214)
     add('m',new T.ExtrudeGeometry(s,{depth:.021,bevelThickness:.007,bevelSize:.011,bevelSegments:1,curveSegments:4}),0xbfc1ae,0,0,0)
     gild(0x647274,0,.063,.046,.419,.052,.026)
     gild(0x647274,0,-.01,.044,.051,.401,.026)
     ring('m',silver,0,.023,.076,.081,.012,0)
     orb('m',0xd9cfb7,0,.031,.068,.052,.05,.041)
    })
   }
   entry(50,50,'Four silver heraldic pieces. The devices are unresolved.')
  })
  sub(2.221,0,-D+.281,0,()=>{
   board(wood,0,2.136,0,2.416,.111,.121)
   for(let j=0;j<7;j++){
    const x=(j-3)*.348
    joint('w',oak,[x,2.121,0],[x,2.163,.24],.023)
    bridle(x,1.9,.128,.139,j===2)
    if(j<2){
     ring('w',nut,x,1.486,.092,.142,.028,0,2.85)
     ring('w',nut,x,1.434,.053,.165,.009,0,3.68)
    }else if(j===3||j===6){
     for(let i=0;i<6;i++)orb('m',silver,x-.11+.044*i,1.908,.145,.014)
    }else if(j===5){
     for(let side of sign){
      const u=x+side*.092
      board(wood,u,1.576,.055,.025,.557,.017)
      ring('m',silver,u,1.233,.061,.063,.012,0,1.519)
      gild(silver,u,1.15,.069,.14,.025,.071)
     }
    }
   }
   entry(29,34,'Harness rack beside the town window')
   for(let i=0;i<15;i++){
    const x=(i-7)*.15
    joint('m',i<12?iron:silver,[x-.05,2.451,.06],[x+.05,2.451,.06],.012)
    for(let k of sign)ring('m',i<12?iron:silver,x+k*.046,2.441,.073,.032,.006,0)
   }
   entry(36,37,'Horse bits on the rail')
  })
  sub(-W+.565,0,-1.575,PI/2,()=>{
   for(let i=-1;i<=1;i++)chest(i*1.171,0,1.076,true)
   entry(68,68,'Three sealed Barkóczy chests')
   board(oak,0,1.274,-.011,3.598,.08,.479)
   for(let i=-1;i<=1;i++){
    joint('w',wood,[1.46*i,.833,-.232],[1.46*i,1.249,.211],.039)
    board(wood,1.46*i,1.313,-.269,.081,1.27,.087)
   }
   for(let i=0;i<7;i++)folded((i%4-1.5)*.731,1.31+floor(i/4)*.116,-.029,[0x836956,wine,0x8b643e,0xc8a24c][i%4],.701,.425,.122)
   entry(28,28,'Seven folded horse blankets above the chests')
   joint('w',oak,[-1.76,2.621,-.146],[1.724,2.62,-.14],.046)
   for(let x of [-1.415,1.413])joint('m',iron,[x,2.441,-.39],[x,2.622,-.16],.039)
   // Two hanging lengths folded across the first rod.
   for(let i of sign){
    const g=new T.PlaneGeometry(1.12,.92,20,9),p=g.attributes.position
    for(let k=0;k<p.count;k++){
     const v=g.attributes.uv.getY(k),u=g.attributes.uv.getX(k)
     p.setZ(k,.065*sin(u*tau*4)*(.44+v*.41)+.04)
     p.setY(k,p.getY(k)+(i>0?(.093+.079*sin(u*25))*(1-v)**4:0))
    }
    g.computeVertexNormals()
    add(i>0?'w':'r',g,i>0?0xd79954:0xffe3ba,i*.731,2.182,-.103,1,1,1,null,[2,2,0,0])
   }
   entry(53,54,'Deerskin and silk bed textile on first rod')
  })
  sub(W-.598,0,1.445,-PI/2,()=>{
   shelf(0,0,3.258,2.11,.671)
   for(let i=0;i<4;i++)sub(-1.18+.257*i,.161,-.044,0,()=>{
    orb('w',wood,0,.071,.103,.091,.062,.174)
    pole('w',nut,0,.222,0,.081,.411,11)
    pole('w',wood,0,.414,0,.092,.039,11)
    if(i<2){ring('m',gold,0,.142,0,.081,.012);joint('m',silver,[0,.132,-.084],[0,.094,-.172],.01)}
   })
   entry(1,1,'Leather boots')
   for(let k=0;k<6;k++)orb('w',k%2?nut:wood,.149+.196*k,.212,.042,.084,.048,.16)
   for(let i=0;i<3;i++)folded(-1.035,.623+i*.052,.038,linen,.567,.46,.054)
   entry(2,3,'Slippers and folded shirts')
   for(let j=0;j<3;j++){
    folded(.866,.622+.083*j,0,j%2?0x826347:0xb49564,.973,.578,.088)
    for(let i of sign)board(pale,.87+i*.34,.763,0,.047,.291,.601)
   }
   entry(4,4,'Provision of horse cloth, represented by a tied bale','bundled')
   orb('w',nut,-.41,.704,0,.132,.076,.125)
   for(let i=0;i<4;i++){
    let x=-.204+.116*i
    joint('f',linen,[x,.636,.16],[x+.094,.64,-.169],.012)
    bowl(x,.636,.16,linen,.382)
   }
   entry(5,5,'Tobacco pouch and pipes')
   for(let j=0;j<6;j++)folded(-1.017+(j%2)*.724,1.088+floor(j/2)*.097,0,[0xa7906c,0xb06537,0x995235][j%3],.627,.521,.112)
   entry(6,8,'Skins and linings, folded together','bundled')
   for(let j=0;j<5;j++)folded(.365+.719*(j%2),1.088+floor(j/2)*.092,.015,[blue,linen,wine,0xe7b85b,0xa34132][j],.658,.533,.098)
   entry(11,15,'Satin, quilts, cordovan and leather','bundled')
   for(let j=0;j<6;j++){
    const x=-1.294+j*.277
    pole('f',[0x908c7f,0xdb909e,0xa17c43,0x9e2631][min(j,3)],x,1.671,0,.129,.539,10,rot(X,PI/2))
    ring('f',linen,x,1.671,.272,.072,.007,0)
   }
   entry(17,20,'Bolts of continental and English cloth and coach fabrics')
   for(let j=0;j<4;j++)folded(.935,1.553+j*.076,.021,red,.769,.515,.084)
   entry(22,22,'Red horse trappings')
   joint('w',nut,[-1.325,2.059,.216],[.245,2.062,.216],.019)
   for(let i=0;i<8;i++)joint('f',i%2?wine:red,[-1.211,2.074,.222],[-.208,2.032+.122*sin(i),.131+.09*cos(i)],.041)
   entry(16,16,'Folded damaged parasol')
   for(let j=0;j<3;j++)orb('w',red,.572+j*.322,2.161,.041,.129,.148,.156)
   entry(57,57,'Three red leather bags')
  })
  sub(-W+.532,0,1.856,PI/2,()=>{
   track('clothing-stand',()=>{joint('w',pale,[-1.482,2.546,-.107],[1.423,2.546,-.107],.046)
   for(let i of sign)board(wood,i*1.442,1.28675,-.144,.088,2.5735,.099)
   for(let i=-1;i<=1;i++){
    const x=i*.883,y=i===0?2.138:1.898,c=i===0?0x836248:(i<0?0x5e2528:0x8c7750)
    joint('w',wood,[x,2.541,-.091],[x,2.343,-.034],.028)
    cloth(c,x,y,-.072,.429,i===0?.588:.991,.155)
    for(let k of sign)joint('f',c,[x+.212*k,2.263,-.037],[x+.327*k,1.919,-.004],.072)
    if(i===0)for(let j=0;j<14;j++)orb('m',silver,x-.064+.129*(j%2),2.299-floor(j/2)*.061,.011,.014)
    cloth(linen,x,2.398,-.027,.2,.042,.113)
   }
   entry(9,9,'Child’s dolman with fourteen silver buttons')
   entry(58,58,'Dark red cloak')
   entry(60,60,'Worn caftan')
   for(let i=0;i<4;i++)orb('f',blue,-.833,.122+.164*i,.014,.406,.122,.287)
   entry(63,63,'Four blue cushions')
   folded(.385,.019,0,blue,1.412,.544,.29)
   entry(64,64,'Blue bedding')
   for(let j=0;j<6;j++)folded(.402+.692*(j%2),.306+floor(j/2)*.091,0,[linen,linen,0x836c64,0xd6913b,0xb18f63,0xa88d53][j],.632,.536,.102)
   entry(59,59,'Folded linen garments','bundled')
   entry(61,62,'Folded cloth and horse cover','bundled')
   entry(49,49,'Two camel-hair saddle textiles','bundled')
   board(wood,0,1.077,0,2.823,.071,.609)
   for(let j=0;j<5;j++)cloth(linen,-1.24+j*.16,1.143,.021,.151,.062,.131)
   for(let j of sign)joint('f',0xefbe75,[-.21,1.149,.104*j],[.643,1.147,.104*j],.041)
   entry(65,66,'Soap and wax torches beneath the second rod')
   board(nut,1.056,1.152,.094,.413,.075,.241)
   for(let j of sign)for(let i=0;i<9;i++)gild(linen,.929+.033*i,1.202,.094+j*.051,.013,.018,.083)
   entry(10,10,'Case and combs')
   solid(0,0,2.842,.626)})
  })

  sub(W-.583,0,-1.632,-PI/2,()=>{
   shelf(0,0,2.815,2.106,.663)
   for(let j=0;j<16;j++)pistol((j%4-1.5)*.607,(j<8?.212:.675),j%8>3?.108:-.175,j>11)
   entry(23,24,'Eight pairs of pistols, schematic hardware')
   for(let j=0;j<4;j++){
    board(wood,0,1.119+j*.081,-.03,1.926,.066,.413)
    for(let i of sign)gild(iron,.686*i,1.117+j*.081,-.03,.042,.068,.431)
   }
   entry(26,26,'Long gun cases in bound packs','bundled')
   for(let i of sign)folded(i*1.142,1.087,-.021,i>0?wine:0xc37630,.357,.467,.242)
   entry(27,27,'Red leather')
   entry(38,38,'Folded sling','bundled')
   for(let i=0;i<3;i++)folded(.269,1.557+.09*i,.041,i===2?wine:0xb89162,1.096,.482,.101)
   entry(51,52,'Table velvet and Polish trim','bundled')
   for(let i=0;i<3;i++)folded(-.789,1.557+.078*i,.024,red,.811,.516,.089)
   entry(55,56,'Folded coach trims','bundled')
   pole('f',dark,1.055,1.614,.075,.203,.033,12)
   pole('f',dark,1.055,1.703,.075,.123,.162,12)
   entry(48,48,'Black hat')
   orb('m',silver,-1.12,2.183,.007,.137,.197,.116)
   for(let i of sign)orb('f',wine,-1.105+i*.173,2.072,.001,.062,.096,.067)
   entry(25,25,'Standard fitting and tassels')
   for(let j=0;j<5;j++){
    joint(j===0?'f':'w',j===0?linen:nut,[-.814,2.057+j*.12,-.152],[.145+R()*.583,2.085+j*.12,-.143],.021)
    if(j===0||j>2)orb('m',j===4?brass:iron,-.762,2.05+j*.12,-.13,.113,.068,.032)
    else orb('m',silver,-.757,2.063+j*.12,-.146,.03)
   }
   entry(39,43,'Axe, whip, cane and pick-like tools')
   jug(.961,2.009,0,brass,1.337)
   entry(44,44,'Fitted flask')
  })
  bag(-1.66,2.8,1.249)
  entry(45,45,'Silk nets inside a sack','bundled')
  track('saddles',()=>{orb('f',0xc19a69,2.26,.372,2.794,.722,.371,.381)
  for(let j of sign)ring('w',nut,2.26+j*.211,.384,2.788,.367,.017,rot(Y,PI/2),1)
  shade(2.26,2.794,2.264,1.328);solid(2.26,2.794,1.44,.781)})
  entry(69,69,'Blanket-wrapped saddles','bundled')
  sub(-1.456,0,-1.239,.084,()=>{
   table(0,0,2.535,1.236,.872)
   // Elaborate, lacquered, brass-glazed table clock. Its mechanism remains encased.
   sub(.548,.887,-.122,0,()=>{
    for(let i of sign)for(let j of sign){
     orb('m',brass,i*.14,.047,j*.14,.039,.069,.039)
     pole('m',brass,i*.149,.302,j*.149,.014,.467)
     orb('m',gold,i*.149,.552,j*.149,.032,.047,.032)
    }
    for(let y of [.079,.516]){
     board(nut,0,y,0,.378,.059,.378)
     gild(gold,0,y+.023,0,.397,.016,.397)
    }
    box('g',0x53777a,0,.299,0,.278,.39,.278)
    for(let i=0;i<4;i++)sub(0,0,0,i*PI/2,()=>{
     gild(brass,.105,.283,.143,.011,.327,.012)
     gild(brass,-.105,.283,.143,.011,.327,.012)
     if(!i)dial(0,.321,.155,.139)
     else for(let j of sign)ring('m',brass,.012*j,.306+.064*j,.152,.069,.011,0)
    })
    orb('m',brass,0,.543,0,.123,.075,.123)
    ring('m',gold,0,.664,0,.058,.009,0)
   })
   entry(46,46,'Four-glazed-side table clock')
   // An unmounted wall clock leaned on a tabletop rest for the study.
   sub(-.572,.889,-.259,-.06,()=>{
    pole('w',nut,0,.347,0,.369,.169,24,rot(X,PI/2))
    dial(0,.347,.102,.336)
    for(let i of sign)board(wood,i*.192,.034,0,.082,.069,.336)
   })
   entry(47,47,'Round wall clock in storage')
   book(-.376,.89,.284,1.369,true);entry(67,67,'Old Bible with silver mounts')
   sub(.127,.881,.293,0,()=>{
    cloth(wine,.562,.087,0,.836,.181,.337)
    cloth(red,.562,.278,-.159,.838,.326,.029)
    for(let i=0;i<10;i++){
     let x=.209+.078*i
     cloth([nut,oak,green,red,pitch][i%5],x,.161,.039,.072,.293,.182)
     gild(brass,x,.271,.127,.065,.011,.01)
     cloth(linen,x,.31,.039,.061,.014,.165)
    }
   })
   entry(21,21,'Velvet case containing ten books')
   sub(-.997,.889,.253,0,()=>{
    add('m',lathe([[.165,0],[.145,.047],[.146,.138],[.113,.223],[.067,.258],[0,.283]],18),iron,0,0,0)
    ring('m',brass,0,.035,0,.159,.013)
    for(let i=0;i<5;i++)gild(silver,.044,.142,.138,.011,.093,.009,rot(Z,tau*i/5))
    ring('m',silver,-.056,.147,.132,.042,.008,0)
    pole('m',iron,-.046,.149,.136,.035,.014,11,rot(X,PI/2))
    pole('m',brass,0,.29,0,.021,.079)
   })
   entry(35,35,'Helmet with silver star and moon')
  })
  lamp(-1.217,2.442,-1.053);lamp(1.962,2.631,.277)
  inventory.sort((a,b)=>a.id-b.id)
  root.userData.inventory=inventory
 }
 switch(kind){
  case 'hall':hall();break
  case 'chamber':bedroom();break
  case 'guard':guards(false);break
  case 'watch':guards(true);break
  case 'passage':passage();break
  case 'cellar':stores(false);break
  case 'vinegar':stores(true);break
  case 'bakery':kitchen(true);break
  case 'kitchen':kitchen(false);break
  case 'treasury':treasury();break
 }
 root.userData.solids=solids
 root.userData.hearths=sources
 for(let [k,b]of Object.entries(parts)){
  const glow=k==='a'||k==='h'||k==='e'
  // Diffuse warm bounce around candle and ember sources baked at vertices.
  if(!glow)for(let i=0;i<b.p.length;i+=3){
   const x=b.p[i],y=b.p[i+1],z=b.p[i+2]
   let heat=0
   for(let [a,t,u,f]of sources){
    const dx=a-x,dy=t-y,dz=u-z,dd=dx*dx+dy*dy+dz*dz
    if(dd>7)continue
    const facing=(b.n[i]*dx+b.n[i+1]*dy+b.n[i+2]*dz)/sqrt(dd+.008)
    heat+=f*(.29+.71*max(0,facing))/(.146+dd)
   }
   const q=min(1.911,heat)
   b.c[i]=b.c[i]*(1.116+q)+.06*q
   b.c[i+1]=b.c[i+1]*(1.061+.415*q)+.021*q
   b.c[i+2]=b.c[i+2]*(1.031+.061*q)+.004*q
  }
  const g=new T.BufferGeometry()
  for(let [key,list,n]of [['position',b.p,3],['normal',b.n,3],['uv',b.u,2],['color',b.c,3]])g.setAttribute(key,new T.Float32BufferAttribute(list,n))
  g.setIndex(b.i);g.computeBoundingBox();g.computeBoundingSphere()
  const mesh=new T.Mesh(g,mats[k]);mesh.name=kind+' · '+({w:'joinery',a:'contacts',g:'ceramics',s:'stone',e:'flames',h:'warm light',f:'cloth',m:'metalwork',r:'tapestries'}[k])
  mesh.userData.materialKey=k;mesh.castShadow=!glow;mesh.receiveShadow=!glow;group.add(mesh)
 }
 return group
}

