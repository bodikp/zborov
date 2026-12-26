import * as T from 'three'

// One local subdivision pass on the rig, before skinning. Keep the production
// vertex IDs for contact probes. Smooth over UV seams using welded neighbours,
// but keep separate copies of UVs, colours and split normals.
export function refine(skin,amount,tone){
 const {attributes:a,index}=skin.geometry
 const count=a.position.count,points=[],weights=[],strength=[],colours=[],weld=new Map()
 const key=(i,j)=>Math.min(i,j)*count+Math.max(i,j)
 const neighbours=[],opposites=new Map()
 for(let i=0;i<count;i++){
  const pos=new T.Vector3().fromBufferAttribute(a.position,i)
  const id=pos.toArray().map(x=>x.toFixed(4)).join('/')
  if(!weld.has(id))weld.set(id,i)
  points.push({pos,vertex:weld.get(id)})
  const name=skin.skeleton.bones[a.skinIndex.getX(i)].name
  strength.push(amount(name))
  const c=tone?.(name,i)??[1,1,1]
  if(a.color)for(let j=0;j<3;j++)c[j]*=a.color.getComponent(i,j)
  colours.push(...c)
  neighbours.push(new Set())
  weights.push(Array.from({length:4},(_,j)=>[a.skinIndex.getComponent(i,j),a.skinWeight.getComponent(i,j)]))
 }
 function edge(i,j,k){
  const u=points[i].vertex,v=points[j].vertex,w=points[k].vertex
  neighbours[u].add(v);neighbours[v].add(u)
  const e=key(u,v)
  if(!opposites.has(e))opposites.set(e,[])
  opposites.get(e).push(w)
 }
 const ids=index.array
 for(let i=0;i<ids.length;i+=3){
  const [u,v,w]=ids.subarray(i,i+3)
  edge(u,v,w);edge(v,w,u);edge(w,u,v)
 }
 const positions=[],bones=[],values=[],uv=[],normals=[],triangles=[],midpoints=new Map()
 function emit(stencil,i,j=i){
  const p=new T.Vector3(),combined=new Map()
  for(const [k,f] of stencil){
   p.addScaledVector(points[k].pos,f)
   for(const [bone,w] of weights[k])combined.set(bone,(combined.get(bone)??0)+w*f)
  }
  positions.push(...p.toArray())
  const top=[...combined].sort((a,b)=>b[1]-a[1]).slice(0,4)
  const sum=top.reduce((s,e)=>s+e[1],0)
  for(let k=0;k<4;k++){
   bones.push(top[k]?.[0]??0)
   values.push((top[k]?.[1]??0)/sum)
  }
  const n=new T.Vector3().fromBufferAttribute(a.normal,i).add(new T.Vector3().fromBufferAttribute(a.normal,j))
  normals.push(...n.normalize().toArray())
  uv.push((a.uv.getX(i)+a.uv.getX(j))/2,(a.uv.getY(i)+a.uv.getY(j))/2)
  if(i!==j)for(let c=0;c<3;c++)colours.push((colours[3*i+c]+colours[3*j+c])/2)
  return positions.length/3-1
 }
 for(let i=0;i<count;i++){
  const v=points[i].vertex,ring=[...neighbours[v]]
  const smooth=strength[v]&&ring.length>2&&ring.every(u=>opposites.get(key(u,v)).length===2)
  const beta=smooth?strength[v]*(ring.length===3?3/16:3/(8*ring.length)):0
  emit(beta?[[i,1-beta*ring.length],...ring.map(j=>[j,beta])]:[[i,1]],i)
 }
 function middle(i,j){
  const u=points[i].vertex,v=points[j].vertex
  const s=Math.min(strength[u],strength[v])
  if(!s)return null
  const e=key(i,j)
  if(!midpoints.has(e)){
   const ends=opposites.get(key(u,v))
   const q=ends.length===2?s/8:0
   midpoints.set(e,emit([[i,.5-q],[j,.5-q],...ends.map(k=>[k,q])],i,j))
  }
  return midpoints.get(e)
 }
 for(let k=0;k<ids.length;k+=3){
  const [i,j,l]=ids.subarray(k,k+3)
  const x=middle(i,j),y=middle(j,l),z=middle(l,i)
  // An edge splits only when both end points belong to the same active patch.
  if(x!==null&&y!==null&&z!==null)triangles.push(i,x,z,j,y,x,l,z,y,x,y,z)
  else if(x!==null)triangles.push(i,x,l,x,j,l)
  else if(y!==null)triangles.push(j,y,i,y,l,i)
  else if(z!==null)triangles.push(l,z,j,z,i,j)
  else triangles.push(i,j,l)
 }
 const g=new T.BufferGeometry()
 for(const [name,data,n] of [['position',positions,3],['normal',normals,3],['uv',uv,2],['skinWeight',values,4],['color',colours,3]]){
  g.setAttribute(name,new T.Float32BufferAttribute(data,n))
 }
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4))
 g.setIndex(triangles)
 skin.geometry=g
 skin.material.vertexColors=true
}

export function sleeves(skin,farmer){
 const hand=/_Hand|_Finger/,sleeve=/_Forearm|_UpperArm/
 refine(skin,name=>hand.test(name)?.68:sleeve.test(name)?.88:0,name=>{
  if(!hand.test(name))return [1,1,1]
  return farmer?[.57,.53,.5]:[.87,.84,.84]
 })
}

// A cut felt crown with a lengthwise dent, front pinches and turned brim.
// Coordinates in metres before the head transform is applied.
export function felt(hat){
 const {sin,cos,exp,PI}=Math
 const count=96
 function rings(profile,colour,roughness,nap){
  const vertices=[],colours=[],indices=[],uv=[]
  for(const [j,[radius,h]] of profile.entries())for(let i=0;i<=count;i++){
   const a=2*PI*i/count,x=sin(a),z=cos(a)
   const rim=T.MathUtils.smoothstep(radius,.105,.158)
   const top=T.MathUtils.smoothstep(h,.04,.098)
   const crease=exp(-((Math.abs(x)-.57)**2)/.042)*Math.max(0,z)
   const r=radius*(1-.14*crease*top)+.0014*sin(3*a+.6)*rim
   const y=h+.009*rim*(x*x-.86*z+.36*sin(3*a))-
     .024*top*exp(-((r*x/.035)**2))*(1-.28*z*z)+.0012*sin(4*a)*top
   vertices.push(r*x,y,r*z*1.12)
   uv.push(i/count,j/(profile.length-1))
   const shade=.9+.05*sin(a*4)+.04*sin(7*a+2)+.09*rim-.22*top*crease
   colours.push(shade,shade,shade)
   if(i&&j){
    const k=j*(count+1)+i,b=k-count-1
    indices.push(b-1,k-1,b,b,k-1,k)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals()
  const material=new T.MeshStandardMaterial({color:colour,roughness,side:T.DoubleSide,vertexColors:true,map:nap})
  const part=new T.Mesh(g,material)
  part.castShadow=part.receiveShadow=true
  hat.add(part)
 }
 let r=317
 const texture=new Uint8Array(512*192*4)
 for(let i=0;i<texture.length;i+=4){
  r=Math.imul(1664525,r)+1013904223|0
  texture.fill(159+(r>>>24)*.37,i,i+3)
  texture[i+3]=255
 }
 const nap=new T.DataTexture(texture,512,192)
 nap.generateMipmaps=true;nap.minFilter=T.LinearMipmapLinearFilter
 nap.magFilter=T.LinearFilter;nap.needsUpdate=true
 rings([[.0001,.096],[.023,.1],[.046,.102],[.062,.101],[.076,.095],[.083,.087],
  [.087,.074],[.091,.055],[.095,.036],[.098,.014],[.1,.006],[.105,.003],
  [.119,.001],[.137,-.002],[.151,-.004],[.156,-.003],[.157,-.004],[.157,-.006],
  [.155,-.007],[.147,-.007],[.118,-.003],[.096,0]],0x604b38,.96,nap)
 rings([[.096,.037],[.0965,.036],[.097,.034],[.1,.012],[.101,.009],[.101,.007]],0x37281f,.76,nap)
 rings([[.101,.009],[.1011,.0077]],0x76604e,.81,nap)
}

// The original fringe uses four intersecting strips and their back faces.
// Keep the tucked sides, nape and lashes. Replace just those strips.
export function trimFringe(skin){
 const g=skin.geometry
 const keep=[]
 const fringe=i=>i>=437&&i<499||i>=782&&i<844
 const ids=g.index.array
 for(let j=0;j<ids.length;j+=3){
  if(!fringe(ids[j]))keep.push(ids[j],ids[j+1],ids[j+2])
 }
 g.setIndex(keep)
}

// Trace layered locks over the actual skin in model metres. Each lock
// has a shallow curved cross-section and a tapered, freely moving end.
export function hair(model,head){
 const {cos,sin,PI}=Math
 const vertices=[],indices=[],colours=[],strandUV=[],swing=[]
 const random=i=>.5+.5*sin(i*147.37+12)
 const scalp=model.getObjectsByProperty('isSkinnedMesh',true).find(o=>o.material.name.endsWith('_head'))
 const surface=new T.BufferGeometry()
 const P=new T.Vector3(),positions=new Float32Array(scalp.geometry.attributes.position.count*3)
 const toModel=model.matrixWorld.clone().invert().multiply(scalp.matrixWorld)
 for(let i=0;i<positions.length/3;i++){
  scalp.getVertexPosition(i,P).applyMatrix4(toModel).toArray(positions,i*3)
 }
 surface.setIndex(scalp.geometry.index)
 surface.setAttribute('position',new T.BufferAttribute(positions,3))
 const shell=new T.Mesh(surface,scalp.material)
 const centre=new T.Vector3(-.004,1.621,-.053)
 function lock(path,width,number,front=false){
  const base=new T.Color(0x332723).multiplyScalar(.71+.41*random(number))
  const spline=new T.CatmullRomCurve3(path)
  const N=26
  for(let j=0;j<=N;j++){
   const t=j/N,p=spline.getPoint(t),direction=spline.getTangent(t)
   const out=p.clone().sub(centre).normalize()
   const across=direction.clone().cross(out).normalize()
   const normal=across.clone().cross(direction)
   const radius=width*(.003+(1-t**2)**.88)*(.21+.79*sin(PI*t)**.62)
   const light=.65+.24*t+.28*sin(t*PI)+.09*cos(12*t+number)
   for(let i=-1;i<=1;i++){
    const d=vertices.length/3
    const point=p.clone().addScaledVector(across,radius*i).addScaledVector(normal,-.31*radius*i*i)
    vertices.push(point.x,point.y,point.z)
    const shade=light*(1-.14*i*i)
    colours.push(base.r*shade,base.g*shade,base.b*shade)
    strandUV.push(.5+.5*i,t)
    const free=t**3*(.65+.35*random(number+1))
    swing.push(.001*free,0,free*(front?.0016:.0047))
    if(i>-1&&j)indices.push(d-4,d-3,d,d-4,d,d-1)
   }
  }
 }
 // Swept shorter layers bridge the visible parting and temple.
 for(let i=0;i<24;i++){
  const u=i/23,h=.003*cos(4*i)
  const points=[
   [-.016,1.718+.012*u,.003-.035*u],
   [-.026,1.716+.012*u,.026-.038*u],
   [-.049,1.697+.011*u,.031-.038*u],
   [-.071,1.666+.014*u,.02-.035*u],
   [-.08,1.633+h,.008-.029*u],
   [-.08,1.603+h,-.009-.02*u]
  ]
  lock(points.map(([x,y,z])=>new T.Vector3(x,y+h,z)),.00075+.0018*random(i*3),i+170)
 }
 const ray=new T.Raycaster()
 for(const side of [-1,1])for(let i=0;i<76;i++){
  const path=[],u=i/75,angle=.91+u*2.24,seed=side*(i+13)
  for(let j=0;j<=22;j++){
   const t=j/22,phi=side*(angle-.24*(1-t)*sin(angle)+.053*sin(6*t+seed))
   const arc=.09+t*(2.07+.15*random(seed))
   ray.ray.direction.set(sin(phi)*sin(arc),1.22*cos(arc),cos(phi)*sin(arc)).normalize()
   ray.ray.origin.copy(centre).addScaledVector(ray.ray.direction,.32)
   ray.ray.direction.negate()
   const hit=ray.intersectObject(shell,false)[0]
   if(!hit||hit.distance>.245)break
   const height=.0004+.0024*random(seed)+.0011*sin(8*t+seed)
   const p=hit.point.addScaledVector(ray.ray.direction,-height)
   if(j===0)p.y-=.005
   if(p.y<1.511)break
   if(path.length>1&&p.distanceTo(path.at(-1))>.032)break
   path.push(p)
  }
  if(path.length<12)continue
  // Vary the ends instead of drawing a level line across the nape.
  const end=path.at(-1).clone()
  end.y-=.003+.01*random(seed*.32)
  end.x*=.95;end.z+=.004*sin(seed)
  path.push(end)
  lock(path,.0015+.0032*random(seed*.7),seed)
 }
 // The front part sweeps to the wearer's left above the brow. Narrow
 // flyaways overlap the larger locks and finish at different heights.
 for(let i=0;i<24;i++){
  const u=i/23,a=random(i*.68),h=.006*sin(i)
  const knots=[
   [-.017,1.711+.007*u,.027],
   [.001,1.698+.012*u,.053-.01*u],
   [.031,1.681+.015*u,.061-.007*u],
   [.055+.004*u,1.666+.015*u,.047-.008*u],
   [.068+.007*u,1.642+.012*u+h,.031-.01*u],
   [.074+.005*a,1.619+.021*u+h,.012-.013*u]
  ]
  const points=knots.map(([x,y,z],j)=>new T.Vector3(x+.002*cos(j+i),y,z+.0025*sin(j*.7+i)))
  lock(points,i%4?.0015+.0014*a:.00065,i+250,true)
 }
 surface.dispose()
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(strandUV,2))
 g.morphTargetsRelative=true
 g.morphAttributes.position=[new T.Float32BufferAttribute(swing,3)]
 g.setIndex(indices);g.computeVertexNormals()
 const data=new Uint8Array(128*256*4)
 for(let i=0;i<256;i++)for(let j=0;j<128;j++){
  const a=j+2*sin(i/70+j/18),tone=185+22*sin(1.33*a)+27*cos(a*.47)+14*sin(a*2.8)
  data.fill(tone,4*(128*i+j),4*(128*i+j)+3)
  data[4*(128*i+j)+3]=255
 }
 const grain=new T.DataTexture(data,128,256)
 grain.generateMipmaps=true;grain.minFilter=T.LinearMipmapLinearFilter
 grain.magFilter=T.LinearFilter;grain.needsUpdate=true
 const locks=new T.Mesh(g,new T.MeshStandardMaterial({
  map:grain,vertexColors:true,roughness:.74,side:T.DoubleSide
 }))
 locks.name='Hair strands'
 locks.receiveShadow=true
 model.add(locks)
 head.attach(locks)
 // Small inertial follow-through at the two changes of direction.
 return t=>{
  const settle=(a,w)=>{const x=(t-a)/w;return x*Math.exp(-x*x)}
  locks.morphTargetInfluences[0]=1.8*(settle(1.69,.39)-settle(11.97,.32)+.35*settle(6.61,.55))
 }
}
