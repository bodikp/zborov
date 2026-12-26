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

// Follow the silhouette of the source bob with tapered locks. Work in bind
// coordinates so the fine edges stay attached through every captured head turn.
export function hair(model,head){
 const vertices=[],indices=[],colours=[]
 const rand=i=>Math.sin(518.2*i+17)*.5+.5
 const scalp=model.getObjectsByProperty('isSkinnedMesh',true).find(o=>o.material.name.endsWith('_head'))
 // Skinned GLB positions are stored in mesh space, at a different scale
 // from the model. Cast against the posed skin in model metres.
 const surface=new T.BufferGeometry()
 const P=new T.Vector3(),positions=new Float32Array(scalp.geometry.attributes.position.count*3)
 const toModel=model.matrixWorld.clone().invert().multiply(scalp.matrixWorld)
 for(let i=0;i<positions.length/3;i++){
  scalp.getVertexPosition(i,P).applyMatrix4(toModel).toArray(positions,i*3)
 }
 surface.setIndex(scalp.geometry.index)
 surface.setAttribute('position',new T.BufferAttribute(positions,3))
 const shell=new T.Mesh(surface,scalp.material)
 // Sample the actual bind surface once per lock group. Strands grow out
 // of it even where the asymmetrical haircut turns behind the ear.
 const ray=new T.Raycaster()
 for(const s of [-1,1])for(let band=0;band<24;band++){
  const path=[],z=-.142+.0057*band
  ray.ray.direction.set(-s,0,0)
  for(let j=0;j<24;j++){
   const y=1.732-.0096*j
   ray.ray.origin.set(.25*s,y,z+.007*Math.cos(.22*j))
   const first=ray.intersectObject(shell,false)[0]
   if(!first||s*first.point.x<.038)continue
   path.push(first.point)
  }
  if(path.length<6)continue
  for(let i=0;i<9;i++){
   const r=rand(i+band*18)
   const width=.00035+.00064*rand(i*.87+band)
   const c=new T.Color(0x382820).multiplyScalar(.3+rand(i*.35+band)*1.04)
   for(let j=0;j<path.length;j++){
    const t=j/(path.length-1),p=path[j].clone()
    const edge=Math.sin(Math.PI*t)
    p.x+=s*((.0038+.0027*r)*edge-.0036+.001*Math.sin(t*7+i))
    p.z+=.005*(r-.5)+.0028*Math.sin(i*.18+band+t*6)
    p.y-=.009*t**5*rand(i*2.7+band)
    const d=width*(1-t*t)*.5
    const k=vertices.length/3
    vertices.push(p.x-d,p.y,p.z-d*s,p.x+d,p.y,p.z+d*s)
    colours.push(c.r,c.g,c.b,c.r,c.g,c.b)
    if(j)indices.push(k-2,k-1,k,k,k-1,k+1)
   }
  }
 }
 surface.dispose()
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 g.setIndex(indices);g.computeVertexNormals()
 const locks=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide}))
 locks.name='Hair strands'
 model.add(locks)
 head.attach(locks)
}
