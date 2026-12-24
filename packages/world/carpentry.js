// Makovica, 1680. The earlier documents support both roof tiles and wood shingles.
// Exact roof lines, attic vents, cap profiles and colours are interpretations.
// All dimensions in the scene's local metre frame, Y up. No renderer dependencies.
import * as T from 'three'
const {abs, min, max, floor, sqrt, sin, cos, hypot, PI} = Math
const clamp=(x,a=0,b=1)=>min(b,max(x,a))
const mix=(a,b,t)=>a+(b-a)*t
const smooth=t=>t*t*(3-2*t)
function random(x,y,k=0){
 let h=Math.imul(x+4637*k,0x165667b1)^Math.imul(y+8191*k,0x9e3779b9)
 h=Math.imul(h^(h>>>15),0x7feb352d);h=Math.imul(h^(h>>>16),0x846ca68b)
 return ((h^(h>>>16))>>>0)/4294967296
}
// Offline texture synthesis. Buildless viewer only loads the finished, mipmapped maps.
// Call patterns((name,n,rgb)=>...) to regenerate with any RGB8 WebP encoder. In order,
// packed colour and tangent-space normals for two pitched roof finishes and oak colour.
export function patterns(write){
 const wrap=(n,w)=>n-w*floor(n/w)
 function noise(u,v,w,h,k){
  let x=u*w,y=v*h,a=floor(x),b=floor(y)
  const s=smooth(x-a),t=smooth(y-b)
  let i=wrap(a,w),j=wrap(b,h),r=(i+1)%w,o=(j+1)%h
  return mix(mix(random(i,j,k),random(r,j,k),s),mix(random(i,o,k),random(r,o,k),s),t)
 }
 for(let mode of ['Shake','Tile','Oak']){
  const tile=mode==='Tile',wood=mode==='Oak',n=wood?512:768
  const cols=tile?24:28, rows=tile?20:14
  const rgb=new Uint8ClampedArray(n*n*3),normal=new Uint8ClampedArray(n*n*3),H=new Float32Array(n*n)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=y*n+x,u=x/n,v=y/n
   const large=noise(u,v,5,5,1)*.47+noise(u,v,10,11,5)*.28+noise(u,v,31,31,8)*.15+noise(u,v,76,72,1)*.10
   const small=noise(u,v,118,119,6)*.55+noise(u,v,255,261,15)*.25+random(x,y,14)*.2
   const fibre=u+.005*noise(u,v,15,4,3)+.001*noise(u,v,42,23,5)
   const woodgrain=.43*noise(fibre,v,140,5,9)+.18*noise(fibre,v,390,11,4)+.2*noise(fibre,v,213,39,3)+.19*noise(fibre,v,41,7,15)
   if(wood){
    const cut=clamp((noise(fibre,v,115,3,27)-.75)*8)
    const val=222+49*(large-.5)+91*(woodgrain-.5)+35*(small-.5)+22*(random(x,y)-.5)-112*cut
    rgb[3*i]=val;rgb[3*i+1]=val*.98;rgb[3*i+2]=val*.945;continue
   }
   // Scan two overlapping courses. Each shingle has its own uneven lower edge,
   // colour, width of grain checks and underside shadow. All functions wrap.
   let rowPos=v*rows+.032*(noise(u,v,9,11,19)-.5)+.014*(small-.5)
   let r=floor(rowPos),d,c,dn,seed,j
   for(let pass=0;pass<2;pass++){
    let q=wrap(r,rows),shift=tile?.5*(q%2):random(q,9,10)
    const col=(u+.0014*(noise(u,v,66,19,1)-.5)+.00055*(small-.5))*cols+shift
    j=wrap(floor(col),cols);c=col-floor(col);seed=random(j,q,2)
    dn=.004+.046*seed+.017*(c-.5)*(random(j,q,12)-.5)
    if(tile)dn+=.35*(1-sqrt(max(0,1-(2*c-1)**2)))
    d=rowPos-r-dn
    if(d>=0||pass===1)break
    r--
   }
   const edge=min(c,1-c),q=wrap(r,rows),age=random(j,q,4),colour=random(j,q,5)
   const joint=clamp(edge*30),butt=clamp(d*36)
   const shadow=(1-.42*Math.exp(-d*16))*(.59+.41*joint)*(.77+.23*butt)
   let dust=(large-.5)*.58+(small-.5)*.28+(random(x,y,12)-.5)*.145
   let check=0,grain=0
   if(!tile){
    const gap=abs(c-(random(j,q,16)*.77+.14)+.029*(woodgrain-.5)+.019*d*(seed-.5))
    check=clamp(1-gap*32)*clamp(1-d*2.6)*clamp(3*(age-.42))
    grain=(woodgrain-.5)*.81
   }else grain=clamp((noise(u,v,223,209,13)-.81)*6)*-.24
   const value=(1+dust+grain+.34*(age-.5)-.45*check)*shadow
   const moss=clamp((large-.59+small*.11+age*.06-.1)*6)*.52
   let base=tile?[166+19*colour,75+25*colour,49+21*colour]:[99+16*colour,87+19*colour,76+20*colour]
   for(let b=0;b<3;b++)rgb[3*i+b]=value*mix(base[b],[76,79,48][b],moss)
   H[i]=(tile?2.15:1.79)*(1-d)-.67*(1-joint)-.31*(1-butt)-.41*check+
       (tile?.46:.18)*(4*c*(1-c))+.32*(small-.5)+grain*.46+.24*age
  }
  if(!wood)for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   let i=3*(x+y*n)
   let dx=H[(x+n-1)%n+n*y]-H[(x+1)%n+n*y],dy=H[(y+1)%n*n+x]-H[(y+n-1)%n*n+x]
   let s=127/hypot(dx,dy,1.64)
   normal[i]=128+dx*s;normal[i+1]=128+dy*s;normal[i+2]=128+1.64*s
  }
  write('carpentry'+mode,n,rgb)
  if(!wood)write('carpentry'+mode+'N',n,normal)
 }
}


const V=(x,y,z)=>new T.Vector3(x,y,z)
const up=V(0,1,0),across=V(1,0,0),out=V(0,0,1)
const delta=(p,q)=>q.clone().sub(p)
const lerp=(p,q,t)=>p.clone().lerp(q,t)
const step=(a,b,v)=>a.clone().addScaledVector(b,v)
const riseBy=(a,h)=>step(a,up,h)
const horizontal=([x,z],y=0)=>V(x,y,z)
const uvQuad=(w=1,h=1,a=0,b=0)=>[[a,b],[a+w,b],[a+w,b+h],[a,b+h]]
const oak=0x936e4c, beamBrown=0x6d513d, iron=0x3e4142, bronze=0xe5ad56
const tint=(c,k=1)=>new T.Color(c).multiplyScalar(k)

// One draw per surface material per element. All solids retain outward winding and
// flat normals at corners, including sawn timber ends, eave soffits and the hip cuts.
function batch(root){
 const meshData=new Map()
 function face(mat,points,colour,uv=uvQuad(),scale=1){
  let g=meshData.get(mat)
  if(!g)meshData.set(mat,g={position:[],uv:[],index:[],color:[]})
  const i=g.position.length/3,c=tint(colour,scale)
  for(let j=0;j<points.length;j++){
   g.position.push(...points[j].toArray());g.uv.push(...uv[j]);g.color.push(c.r,c.g,c.b)
   if(j>=2)g.index.push(i,i+j-1,i+j)
  }
 }
 function bar(mat,a,b,w,h,col,guide=up){
  const u=delta(a,b),l=u.length()
  if(l<.0001||min(w,h)<.0001)return
  u.multiplyScalar(1/l)
  if(abs(u.dot(guide))>.995)guide=abs(u.z)<.95?out:across
  const x=guide.clone().cross(u).normalize(),y=u.clone().cross(x)
  const loop=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>p.clone().addScaledVector(x,i*w/2).addScaledVector(y,j*h/2))
  const p=loop(a),q=loop(b),offset=abs(sin(a.x*1.18+b.z+3*a.y))
  face(mat,p.slice().reverse(),col,uvQuad(w/1.1,h/2.1),.65)
  face(mat,q,col,uvQuad(w/1.1,h/2.1),.7)
  for(let j=0;j<4;j++){
   let k=(j+1)%4
   face(mat,[p[j],p[k],q[k],q[j]],col,uvQuad((j%2?h:w)/1.1,l/2.1,offset,offset*.63),[.68,1,1.04,.97][j])
  }
 }
 function box(mat,p,w,h,d,c){bar(mat,step(p,up,-h/2),step(p,up,h/2),w,d,c,out)}
 function lathe(mat,p,rings,col,n=8){
  let prev
  for(let [y,r,shade=1] of rings){
   const next=Array.from({length:n},(_,i)=>{
    let a=2*PI*i/n;return V(p.x+cos(a)*r,p.y+y,p.z+sin(a)*r)
   })
   if(prev){
    for(let i=0;i<n;i++){
     let k=(i+1)%n
     face(mat,[prev[i],next[i],next[k],prev[k]],col,uvQuad(.3,.45),shade)
    }
   }else for(let i=1;i<n-1;i++)face(mat,[next[0],next[i],next[i+1]],col,undefined,.55)
   prev=next
  }
  for(let i=1;i<n-1;i++)face(mat,[prev[0],prev[i+1],prev[i]],col,undefined,1.08)
 }
 function finish(name){
  const meshes=[]
  for(let [mat,data] of meshData){
   const geom=new T.BufferGeometry()
   for(let key of ['position','color','uv'])geom.setAttribute(key,new T.Float32BufferAttribute(data[key],key==='uv'?2:3))
   geom.setIndex(data.index);geom.computeVertexNormals();geom.computeBoundingSphere()
   const mesh=new T.Mesh(geom,mat)
   mesh.name=name+' · '+mat.name
   mesh.castShadow=!mat.transparent;mesh.receiveShadow=true;root.add(mesh)
   meshes.push(mesh)
  }
  return meshes
 }
 return {bar,box,lathe,face,finish}
}

// Use the supplied wall perimeter, not an axis-aligned bounding box. Outset the
// eaves perpendicular to each original edge, limiting mitres at acute corners.
function outlineRing(points,offset){
 let raw=points.map(p=>horizontal(p)),ring=raw.filter((p,i)=>p.distanceTo(raw[(i+1)%raw.length])>.002)
 if(ring.length<3)throw new Error('A roof needs a polygon')
 const area=ring.reduce((s,a,i)=>{const b=ring[(i+1)%ring.length];return s+a.x*b.z-b.x*a.z},0)
 if(area<0)ring.reverse()
 if(!offset)return ring
 return ring.map((p,i)=>{
  const a=ring[(i+ring.length-1)%ring.length],b=ring[(i+1)%ring.length]
  const n1=up.clone().cross(delta(a,p)).normalize(),n2=up.clone().cross(delta(p,b)).normalize()
  const n=n1.clone().add(n2).normalize()
  return step(p,n,offset/max(.56,n.dot(n1)))
 })
}
function hip(ring,rise,options){
 const explicit=options.ridge
 if(explicit?.length===2)return explicit.map(p=>horizontal(p,rise))
 const centre=ring.reduce((t,p)=>t.add(p),V(0,0,0)).divideScalar(ring.length)
 let best=Infinity,axis,mid,span
 for(let i=0;i<ring.length;i++){
  let u=delta(ring[i],ring[(i+1)%ring.length]).normalize(),v=up.clone().cross(u)
  let xs=ring.map(p=>p.dot(u)),ys=ring.map(p=>p.dot(v)),W=max(...xs)-min(...xs),D=max(...ys)-min(...ys)
  if(W*D<best){
   best=W*D
   mid=u.clone().multiplyScalar(.5*(min(...xs)+max(...xs))).addScaledVector(v,.5*(min(...ys)+max(...ys)))
   axis=W>D?u:v
   span=abs(W-D)
  }
 }
 const apex=riseBy(centre,rise)
 if(options.spike||span<.7)return [apex,apex]
 let a=riseBy(mid.lerp(centre,.28),rise)
 // Stop the crest short of both actual ends, even for a tapering wing.
 let lo=Infinity,hi=Infinity
 for(let j=0;j<ring.length;j++){
  let p=ring[j],q=ring[(j+1)%ring.length],n=up.clone().cross(delta(p,q)).normalize()
  let s=n.dot(axis)
  if(abs(s)<.002)continue
  let t=min(n.dot(delta(a,p))/abs(s)*.76,span*.5)
  if(s>0)hi=min(hi,t);else lo=min(lo,t)
 }
 if(!Number.isFinite(lo+hi)||min(lo,hi)<.08)return [apex,apex]
 return [step(a,axis,-lo),step(a,axis,hi)]
}

export function carpenter(maps={}){
 const standard=(name,map,opts={})=>Object.assign(new T.MeshStandardMaterial({
  vertexColors:true,side:T.DoubleSide,map:map||null,roughness:.89,...opts
 }),{name})
 const matOak=standard('Split oak',maps.carpentryOak)
 const matHard=standard('Paint, lime and ironwork',null,{roughness:.69})
 const matLime=standard('Flue limewash',maps.plaster,{normalMap:maps.plastern||null,
  normalScale:new T.Vector2(.57,.57),color:maps.plaster?new T.Color(2.28,2.21,2.13):0xffffff})
 const pitch=(key,name)=>{
  const bump=maps['carpentry'+key+'N']
  if(bump)bump.colorSpace=T.NoColorSpace
  return standard(name,maps['carpentry'+key],{normalMap:bump||null,normalScale:new T.Vector2(.84,.84)})
 }
 const matClay=pitch('Tile','Fired clay'),matShake=pitch('Shake','Lapped shingles')
 const glass=standard('Crown glass',null,{transparent:true,opacity:.32,roughness:.16,metalness:.15,depthWrite:false})
 glass.forceSinglePass=true
 if(maps.sky){
  // Sky reflected on small imperfections. Dim the reflection on the interior face.
  glass.onBeforeCompile=s=>{
   s.uniforms.carpSky={value:maps.sky}
   s.fragmentShader='uniform sampler2D carpSky;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 eye=normalize(vViewPosition);
    vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    vec2 env=vec2(atan(ray.z,ray.x)/6.283185+.5,asin(clamp(ray.y,-1.,1.))/3.14159+.5);
    float fres=pow(1.-abs(dot(normal,eye)),4.);
    vec3 gleam=texture2D(carpSky,env).rgb;
    outgoingLight=outgoingLight*.36+gleam*(gl_FrontFacing?.76:.28)*(.29+.71*smoothstep(-.24,.16,ray.y));
    diffuseColor.a+=.42*fres;
    #include <opaque_fragment>`)
  }
 }


 function ridgeCap(B,a,b,tile){
  if(a.distanceTo(b)<.025)return
  if(!tile){
   B.bar(matOak,riseBy(a,.034),riseBy(b,.034),.24,.137,0x7f6852)
   B.bar(matOak,riseBy(a,.11),riseBy(b,.11),.14,.041,0x99816b)
   return
  }
  // Tapered half-round tiles with raised collars. The upper tile laps over its neighbour.
  const len=a.distanceTo(b),count=max(1,Math.round(len/.42)),f=delta(a,b).normalize()
  let side=up.clone().cross(f).normalize(),normal=f.clone().cross(side)
  function loop(p,k){
   return [[-1,0],[-.73,.73],[0,1],[.73,.73],[1,0]].map(([s,u])=>p.clone().addScaledVector(side,s*k).addScaledVector(normal,u*k-.018))
  }
  for(let j=0;j<count;j++){
   let p=loop(lerp(a,b,(j-.04)/count),.166),q=loop(lerp(a,b,(j+1)/count),.138)
   let c=tint(0xac5836,.77+random(j,count,8)*.45)
   for(let i=0;i<5;i++){
    let k=(i+1)%5
    B.face(matHard,[p[k],p[i],q[i],q[k]],c,undefined,i===4?.48:.95)
   }
   for(let i=1;i<4;i++){
    B.face(matHard,[p[0],p[i],p[i+1]],c,undefined,.67)
    B.face(matHard,[q[0],q[i+1],q[i]],c,undefined,.87)
   }
  }
 }
 function dormer(B,base,right,depth,tile,s){
  // This small gabled opening is a ventilation louvre in a rain hood.
  let inward=right.clone().cross(up)
  const P=(x,y,z)=>base.clone().addScaledVector(right,x*s).addScaledVector(up,y*s).addScaledVector(inward,z*s)
  const batten=(a,b,w,h,col=oak)=>B.bar(matOak,P(...a),P(...b),s*w,s*h,col)
  const m=tile?matClay:matShake
  const D=1.64*depth,L=.86*depth
  const a=P(-.6,-.092,0),b=P(.6,-.092,0),c=P(.6,.88,0),d=P(-.6,.88,0),f=P(0,1.50,0)
  const rearR=P(.6,.88,.972*depth),rearL=P(-.6,.88,.972*depth),tip=P(0,1.50,1.592*depth)
  B.face(matOak,[b,a,d,c],beamBrown)
  B.face(matOak,[c,d,f],beamBrown)
  B.face(matOak,[b,c,rearR],beamBrown)
  B.face(matOak,[d,a,rearL],beamBrown)
  B.face(matOak,[c,f,tip,rearR],beamBrown)
  B.face(matOak,[f,d,rearL,tip],beamBrown)
  B.face(matOak,[a,b,rearR,rearL],beamBrown)
  B.face(matOak,[rearL,rearR,tip],beamBrown)
  for(let k of [-1,1]){
   batten([.55*k,-.12,-.02],[.55*k,.9,-.02],.113,.123)
   batten([.13*k,1.31,-.04],[.69*k,.78,-.04],.09,.105,0xa3815d)
   const patch=[P(.76*k,.76,-.19),P(0,1.54,-.19),P(0,1.54,D),P(.76*k,.76,L)]
   const v=-1.1*s/4.48
   const uvs=[[0,0],[0,v],[(D+.19)*s/4.8,v],[(L+.19)*s/4.8,0]]
   if(k<0){patch.reverse();uvs.reverse()}
   B.face(m,patch,0xffffff,uvs)
   const lower=patch.map(p=>riseBy(p,-.083*s))
   B.face(matOak,lower.slice().reverse(),beamBrown)
   for(let i=0;i<4;i++){
    let j=(i+1)%4
    B.face(matOak,[patch[j],patch[i],lower[i],lower[j]],oak)
   }
   batten([.74*k,.71,-.18],[0,1.49,-.18],.11,.13,0x8c663f)
   batten([.70*k,.70,-.23],[.70*k,.70,L],.094,.081)
  }
  B.bar(matHard,P(-.42,.445,-.022),P(.42,.445,-.022),.034*s,.69*s,0x271e18)
  for(let i=0;i<5;i++){
   let y=.115+.128*i
   B.bar(matOak,P(-.41,y+.058,-.095),P(.41,y+.058,-.095),.154*s,.018*s,0x826346,up.clone().addScaledVector(inward,-1.15).normalize())
  }
  batten([0,.08,-.16],[0,.82,-.16],.057,.049)
  batten([-.64,.075,-.06],[.64,.075,-.06],.16,.123)
  batten([-.64,.86,-.065],[.64,.86,-.065],.17,.10)
  ridgeCap(B,P(0,1.54,-.21),P(0,1.54,D),tile)
 }
 function standardFlag(B,p,rise){
  // An illustrative pennon, without an attributed coat of arms.
  let size=clamp(rise*.16,.76,1.34)
  let peak=riseBy(p,3.35*size)
  B.bar(matOak,riseBy(p,-.18),peak,.071,.071,beamBrown)
  B.lathe(matHard,p,[[0,.22],[.36,.16],[.45,.19],[.55,.11],[.64,.13],[.73,.06]],0x724b2b)
  B.lathe(matHard,peak,[[-.13,.046],[0,.133],[.075,.148],[.157,.107],[.2,.038],[.55,.008]],bronze,10)
  const sample=(x,v)=>{
   const u=x*(2.48-.83*(1-abs(v-.5)*2))
   return peak.clone().addScaledVector(V(u+.18*sin(3*u),-.18-1.3*v-.21*sin(u*1.7)+.14*x*sin(1.2*v+4*u),-.39*u+.25*sin(4.8*u+.7*v)*x),size)
  }
  const folds=[0,.042,.45,.5,.55,.958,1]
  for(let k=1;k<folds.length;k++)for(let j=0;j<13;j++){
   let x=j/13,y=(j+1)/13,l=folds[k-1],t=folds[k]
   B.face(matHard,[sample(x,l),sample(y,l),sample(y,t),sample(x,t)],k===1||k===6||j===0||j===12?0xdab365:0xa32f23)
  }
 }
 function roof(root,outline,rise,options={}){
  const ring=outlineRing(outline,options.overhang??.46),B=batch(root),tile=!!options.tile
  const [lo,hi]=hip(ring,rise,options),thick=.16,low=p=>riseBy(p,-thick)
  const nearest=p=>p.distanceToSquared(lo)<=p.distanceToSquared(hi)?lo:hi
  const topper=tile?matClay:matShake,perimeter=ring.reduce((l,p,i)=>l+p.distanceTo(ring[(i+1)%ring.length]),0)
  const roofSeed=floor(perimeter*13)
  const wash=.94+.2*random(roofSeed,19)
  // Key the sample coordinates to the eave so all courses are level.
  for(let i=0;i<ring.length;i++){
   let a=ring[i],b=ring[(i+1)%ring.length],A=nearest(a),C=nearest(b)
   let s=delta(a,b),len=s.length();s.normalize()
   let inward=s.clone().cross(up),width=p=>inward.dot(delta(a,p))
   let face=A===C?[a,b,A]:[a,b,C,A]
   let u0=random(i,roofSeed,1),v0=floor(random(i,roofSeed,2)*(tile?20:14))/(tile?20:14)
   let profile=p=>[u0+delta(a,p).dot(s)/4.8,v0-hypot(width(p),p.y)/4.48]
   const coords=face.map(profile),t=tint(0xffffff,wash*(.93+.12*random(i,roofSeed,5)))
   // Reverse about the same diagonal for exact matching of upper and lower planes.
   const reverse=face.length===4?[0,3,2,1]:[0,2,1]
   B.face(topper,reverse.map(k=>face[k]),t,reverse.map(k=>coords[k]))
   B.face(matOak,face.map(low),0x574539,coords)
   B.face(matOak,[a,b,low(b),low(a)],0x80634c,uvQuad(len/1.2,.14))
   B.bar(matOak,riseBy(a,-.124),riseBy(b,-.124),.095,.127,beamBrown)
   B.bar(matOak,riseBy(a,-.025),riseBy(b,-.025),.118,.057,tile?0x9f5737:0x927d68)
   let count=max(1,Math.round(len/.82))
   const depthA=width(A),depthC=width(C)
   // Rafters are fixed to the underside of the pitch. Stop them well inside the wall.
   for(let k=0;k<count;k++){
    let u=(k+.5)/count,anchor=lerp(a,b,u),depth=mix(depthA,depthC,u)
    if(depth<.15)continue
    let end=lerp(anchor,lerp(A,C,u),min(.52,1.24/depth))
    B.bar(matOak,riseBy(anchor,-.206),riseBy(end,-.206),.136,.155,tint(oak,.65+random(k,i)*.48))
   }
   ridgeCap(B,a,A,tile)
   if(options.dormers&&len>5.7&&min(depthA,depthC)>1.6&&rise>2.46){
    let ct=clamp(floor(len/5.2),1,5)
    for(let j=0;j<ct;j++){
     let u=(j+1)/(ct+1)
     const depth=mix(depthA,depthC,u)
     let y=clamp(.25*rise,.85,1.75)
     let base=lerp(lerp(a,b,u),lerp(A,C,u),y/rise)
     dormer(B,base,s,depth/rise,tile,clamp(rise/4.3,.67,1.04))
    }
   }
  }
  ridgeCap(B,lo,hi,tile)
  if(options.spike&&!options.flag)B.lathe(matHard,lo,[
   [-.32,.235],[.06,.16],[.18,.12],[.27,.15],[.37,.068],[.52,.14],[.62,.11],[.67,.041],[1.09,.01]
  ],0xb69765)
  if(options.flag)standardFlag(B,lerp(lo,hi,.49),rise)
  return B.finish(options.spike?'Tower roof':tile?'Tiled hip roof':'Shingled hip roof')
 }


 function window(root,w,h,{shutters=false,hex=false}={}){
  const B=batch(root),W=w/2,rail=clamp(.08*w,.042,.082)
  const stile=(x,y,dx,dy,dz=.122,z=0,c=oak)=>B.box(matOak,V(x,y,z),dx,dy,dz,c)
  const cross=(y,width,thick,d,z=0,c=oak)=>{
   B.bar(matOak,V(-width/2,y,z),V(width/2,y,z),d,thick,c)
  }
  // Rebated timber frame. The opening is centred on x=0 at the sill.
  for(let k of [-1,1]){
   stile((W-rail*.5)*k,h*.5,rail,h)
   stile((W-rail)*k,h*.5,rail*.42,h-.065,.074,.03,0xb0875f)
  }
  cross(rail*.5,w-rail*2,rail,.124)
  cross(h-rail*.5,w-rail*2,rail,.124)
  cross(.03,w+.105,.082,.30,.034,0x806146)
  cross(h+.008,w+.089,.056,.17,.026,0x856042)
  if(w>.82)stile(0,h*.5,.054,h-rail*2,.11,0,0x89613f)
  if(h>1.19)cross(h*.615,w-rail*2,.055,.094)
  let left=-W+rail,right=W-rail,base=rail,top=h-rail
  function clip(polygon,axis,start,sign){
   let result=[]
   for(let i=0;i<polygon.length;i++){
    const a=polygon[i],b=polygon[(i+1)%polygon.length]
    const da=(a[axis]-start)*sign,db=(b[axis]-start)*sign
    if(da>=0)result.push(a)
    if(da*db<0)result.push(lerp(a,b,da/(da-db)))
   }
   return result
  }
  function pane(cells,i,j){
   let cut=clip(clip(clip(clip(cells,'x',left,1),'x',right,-1),'y',base,1),'y',top,-1)
   if(cut.length<3)return
   const centre=cut.reduce((c,p)=>c.add(p),V(0,0,0)).divideScalar(cut.length)
   let dx=(random(i,j,31)-.5)*.061,dy=(random(i,j,33)-.5)*.055
   const tone=tint(random(i,j,1)>.4?0xa2b9b1:0xb4b7a1,.71+random(i,j,34)*.54)
   for(let p of cut)p.z=(p.x-centre.x)*dx+(p.y-centre.y)*dy
   for(let k=1;k<cut.length-1;k++){
    let a=cut[0],b=cut[k],c=cut[k+1]
    if(delta(a,b).cross(delta(a,c)).lengthSq()>1e-13)B.face(glass,[a,b,c],tone)
   }
   // One slender solder line per shared edge. Both faces remain visible.
   for(let k=0;k<cut.length;k++){
    let a=cut[k].clone(),b=cut[(k+1)%cut.length].clone();a.z=b.z=0
    if(b.y<a.y-1e-6||abs(a.y-b.y)<1e-6&&b.x<a.x||a.distanceToSquared(b)<1e-8)continue
    let u=delta(a,b).normalize().multiplyScalar(.006)
    let n=out.clone().cross(u)
    a.sub(u);b.add(u)
    B.face(matHard,[a.clone().sub(n),b.clone().sub(n),b.add(n),a.add(n)],0x55564f)
   }
  }
  if(hex){
   let R=.112,D=sqrt(3)*R
   let N=Math.ceil(W/(1.5*R)),M=Math.ceil(h/(2*D))+1
   for(let i=-N;i<=N;i++)for(let j=-M;j<=M;j++){
    let x=1.5*R*i,y=h*.5+D*(j+.5*(i&1))
    pane([0,1,2,3,4,5].map(k=>V(x+R*cos(k*PI/3),y+R*sin(k*PI/3),0)),i,j)
   }
  }else{
   let X=max(2,Math.round(w/.215)),Y=max(2,Math.round(h/.29))
   for(let i=0;i<X;i++)for(let j=0;j<Y;j++){
    let x=mix(left,right,i/X),y=mix(base,top,j/Y),a=mix(left,right,(i+1)/X),b=mix(base,top,(j+1)/Y)
    pane([V(x,y,0),V(a,y,0),V(a,b,0),V(x,b,0)],i,j)
   }
  }
  if(shutters){
   const leaf=W-.012,boards=max(2,Math.round(W/.145)),b=leaf/boards
   for(let k of [-1,1]){
    let x=(W+.03)*k
    for(let j=0;j<boards;j++){
     let c=tint(0x496052,.81+random(k,j)*.45)
     stile(x+k*(j+.5)*b,h*.5,b-.003,h-.073,.049,.126,c)
    }
    // Hammered pintles, straps with a spear point and side pegs.
    for(let y of [.19*h,.81*h]){
     const p=V(x,y,.165),q=V(x+k*leaf*.73,y,.165)
     B.bar(matHard,p,q,.021,.048,iron)
     B.box(matHard,p,.033,.15,.043,iron)
     B.face(matHard,[riseBy(q,-.046),riseBy(q,.046),step(q,across,k*.082)],iron)
     for(let j of [.16,.47,.68])B.box(matHard,V(x+k*leaf*j,y,.18),.019,.019,.012,0x776b53)
    }
   }
  }
  return B.finish(hex?'Hexagonal panes':'Leaded window')
 }
 function chimney(root,height=3.4){
  const B=batch(root),w=.91,d=.77
  const box=(lo,hi,s,c)=>B.box(matHard,V(0,(lo+hi)/2,0),w*s,hi-lo,d*s,c)
  let Y=height-.79
  B.box(matLime,V(0,(Y+.048)/2,0),w,Y+.048,d,0xead9bd)
  for(let [a,b,s,c]of [[-.18,-.12,1.057,0xcaac8f],[-.12,-.055,1.12,0x96715c],[-.055,.035,1.2,0xb78662],[.035,.098,1.25,0x954d38],[.098,.14,1.09,0x775144]]){
   box(Y+a,Y+b,s,c)
  }
  box(Y+.14,Y+.148,1.08,0x2d2320)
  for(let k of [-1,1])for(let j of [-1,1]){
   const p=V(k*(w/2-.08),Y+.31,j*(d/2-.08))
   B.box(matHard,p,.166,.364,.17,0x8d5944)
   B.box(matHard,riseBy(p,.124),.2,.072,.19,0xac785b)
  }
  box(Y+.476,Y+.54,1.08,0x8a5944)
  box(Y+.54,Y+.62,1.26,0xb06443)
  let loop=[[-1,-1],[1,-1],[1,1],[-1,1]]
  const p=([u,v],s,y)=>V(w*u*s/2,Y+y,d*v*s/2)
  B.face(matHard,loop.map(t=>p(t,1.26,.62)),0x7b4231)
  B.face(matHard,loop.map(t=>p(t,.68,.767)).reverse(),0x9b644b)
  for(let i=0;i<4;i++){
   let a=loop[i],b=loop[(i+1)%4]
   B.face(matHard,[p(a,1.26,.62),p(a,.68,.767),p(b,.68,.767),p(b,1.26,.62)],0x99553b)
  }
  box(Y+.765,Y+.79,.69,0xaa6e51)
  return B.finish('Chimney and rain cap')
 }
 function pack(root){
  // Only compact our material instances. Keep transparent windows in different
  // ward and façade clusters, preserving depth sorting through opposite façades.
  root.updateWorldMatrix(true,true)
  let inverse=root.matrixWorld.clone().invert(),clusters=new Map()
  const owned=new Set([matOak,matHard,matClay,matShake,matLime,glass])
  root.traverse(o=>{
   if(o.isMesh&&owned.has(o.material)&&!o.userData.packedCarpentry){
    let key=o.material
    if(key===glass){
     const m=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)
     const n=out.clone().transformDirection(m),p=new T.Vector3().setFromMatrixPosition(m)
     const dir=abs(n.x)>abs(n.z)?n.x>0?0:2:n.z>0?1:3
     key=[Math.round(p.x/33),Math.round(p.z/33),dir].join('/')
    }
    if(!clusters.has(key))clusters.set(key,[])
    clusters.get(key).push(o)
   }
  })
  let merged=[]
  for(let items of clusters.values()){
   const material=items[0].material
   const total=items.reduce((n,o)=>n+o.geometry.attributes.position.count,0)
   const faces=items.reduce((n,o)=>n+o.geometry.index.count,0)
   const geom=new T.BufferGeometry()
   for(let key of ['position','normal','color','uv']){
    let n=key==='uv'?2:3
    geom.setAttribute(key,new T.BufferAttribute(new Float32Array(n*total),n))
   }
   const idx=total>65534?new Uint32Array(faces):new Uint16Array(faces)
   let a=0,b=0
   for(let o of items){
    let g=o.geometry
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld))
    for(let [key,attr] of Object.entries(g.attributes))geom.attributes[key].array.set(attr.array,attr.itemSize*a)
    for(let id of g.index.array)idx[b++]=id+a
    a+=g.attributes.position.count
    o.removeFromParent();g.dispose()
   }
   geom.setIndex(new T.BufferAttribute(idx,1));geom.computeBoundingSphere()
   const m=new T.Mesh(geom,material)
   m.name='1680 · '+material.name;m.userData.packedCarpentry=items.length
   m.castShadow=!material.transparent;m.receiveShadow=true;merged.push(m);root.add(m)
  }
  return merged
 }
 return {roof,window,chimney,pack}
}

