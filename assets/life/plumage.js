import * as T from 'three'
import {group} from './actors.js'

// Keep the feather tips and wattle on their own joints, in metres at bind.
const {PI,sin,cos}=Math
function layer(rig,joint){
 const part=group(rig)
 rig.getObjectByName('chicken_'+joint).attach(part)
 return part
}
// Build cambered vanes, with a narrow leading web and broader trailing
// web. Two relative shapes change the spread and the lag at the free ends.
function vanes(white,animated=false){
 const vertices=[],uv=[],colour=[],indices=[],open=[],lag=[]
 function feather(base,end,width,bow,shade,tilt,phase){
  const from=new T.Vector3(...base),to=new T.Vector3(...end)
  const axis=to.clone().sub(from).normalize()
  const side=Math.sign(end[0])||1
  const across=new T.Vector3(side*tilt,1-tilt,0).cross(axis).normalize()
  const normal=axis.clone().cross(across)
  const tone=new T.Color(white?0xe7dccc:0xa16b47).multiplyScalar(shade)
  const tip=new T.Color(white?0xbeb9af:0x483329)
  for(let i=0;i<=20;i++){
   const u=.5-.5*cos(PI*i/20),curve=sin(PI*u)
   const centre=from.clone().lerp(to,u).addScaledVector(normal,curve*bow)
   centre.x+=side*.0025*sin(phase+u*5)*curve
   const radius=width*(.013+curve**.49)*(.67+.57*u)
   for(let j=-4;j<=4;j++){
    const v=j/4,k=vertices.length/3
    const curl=v*v*(.12+.13*u)+v*.12*sin(phase+u*4)
    const p=centre.clone().addScaledVector(across,radius*v*(1+.17*v*side))
     .addScaledVector(normal,-curl*radius)
    const c=tone.clone().lerp(tip,u**2*.77)
    const marking=.84+.18*cos(phase+u*7+v*2)+.12*cos(phase*3+v*2+u*17)
    c.multiplyScalar(marking*(1.1-.16*Math.abs(v)))
    vertices.push(p.x,p.y,p.z);uv.push(v/2+.5,u);colour.push(c.r,c.g,c.b)
    if(animated){
     const flex=u*u*(.68+.32*tilt)
     open.push(side*.018*flex,(-.016*tilt+.003*cos(phase))*flex,.003*flex)
     lag.push(.002*flex*sin(phase),(.014+.005*cos(phase))*flex,.008*flex)
    }
    if(i&&j>-4)indices.push(k-10,k-9,k,k-10,k,k-1)
   }
  }
 }
 function finish(parent){
  const g=new T.BufferGeometry()
  for(const [name,data,n] of [['position',vertices,3],['color',colour,3],['uv',uv,2]]){
   g.setAttribute(name,new T.Float32BufferAttribute(data,n))
  }
  g.setIndex(indices);g.computeVertexNormals()
  if(animated){
   g.morphTargetsRelative=true
   g.morphAttributes.position=[open,lag].map(data=>new T.Float32BufferAttribute(data,3))
  }
  const feathers=new T.Mesh(g,new T.MeshStandardMaterial({
   map:barbs(),alphaTest:.42,vertexColors:true,side:T.DoubleSide,roughness:.83
  }))
  feathers.name=animated?'Tail feathers':'Wing coverts'
  feathers.castShadow=feathers.receiveShadow=true
  parent.add(feathers)
  return feathers
 }
 return {feather,finish}
}
let vaneTexture
function barbs(){
 if(vaneTexture)return vaneTexture
 const pixels=new Uint8Array(192*384*4)
 for(let y=0;y<384;y++)for(let x=0;x<192;x++){
  const t=y/384,u=Math.abs(x-95.5)/96,index=4*(y*192+x)
  const rib=y-u*(18+27*t+9*u)+sin(t*15)*2+(x<96?15:0)
  const barb=sin(rib*2.2)*19+sin(rib*1.36)*11
  const streaks=19*sin(5*t+u*9)+14*sin(rib*.154+u*17)+11*sin(rib*.31)
  const shaft=Math.exp(-((u/(.029-.019*t))**2))
  const shade=Math.min(255,184+barb+streaks+58*shaft)
  pixels.fill(shade,index,index+3)
  const split=Math.max(0,sin(.33*rib)*cos(.17*rib))**9
  const edge=.971-.31*split+.017*sin(3*rib)
  pixels[index+3]=255*T.MathUtils.smoothstep(edge-u,0,.046)
 }
 vaneTexture=new T.DataTexture(pixels,192,384)
 vaneTexture.generateMipmaps=true;vaneTexture.minFilter=T.LinearMipmapLinearFilter
 vaneTexture.magFilter=T.LinearFilter;vaneTexture.needsUpdate=true
 return vaneTexture
}

// Sample the outer surface in bind space. Project every vane onto the
// flank, interpolating the skin weights at the contact. A
// rigid patch on the spine slips off the wing as the clavicle pitches.
function mantle(skin){
 const {position,skinIndex,skinWeight,uv}=skin.geometry.attributes
 const faces=skin.geometry.index.array,bins=new Map()
 // Hash the projections of the mesh triangles in centimetre cells.
 const cell=(y,z)=>Math.floor(y*100)*128+Math.floor(z*100)
 for(let i=0;i<faces.length;i+=3){
  const ids=[faces[i],faces[i+1],faces[i+2]]
  const [a,b,c]=ids.map(k=>new T.Vector3().fromBufferAttribute(position,k))
  const y=ids.map(k=>Math.floor(position.getY(k)*100))
  const z=ids.map(k=>Math.floor(position.getZ(k)*100))
  const ab=b.sub(a),ac=c.sub(a)
  const det=ab.y*ac.z-ac.y*ab.z
  if(Math.abs(det)<1e-10)continue
  const tri={a,ab,ac,det,ids}
  for(let h=Math.min(...y);h<=Math.max(...y);h++)for(let j=Math.min(...z);j<=Math.max(...z);j++){
   const key=h*128+j
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push(tri)
  }
 }
 function project(s,y,z){
  let x=0,best
  for(const {a,ab,ac,det,ids} of bins.get(cell(y,z))||[]){
   const b=((y-a.y)*ac.z-(z-a.z)*ac.y)/det
   const c=(ab.y*(z-a.z)-ab.z*(y-a.y))/det
   if(b<0||c<0||b+c>1)continue
   const depth=s*(a.x+ab.x*b+ac.x*c)
   if(depth>x){
    x=depth
    best={x,ids,w:[1-b-c,b,c]}
   }
  }
  return best
 }
 const vertices=[],weights=[],indices=[],bones=[],colour=[],grain=[],coords=[]
 function emit(p,centre,s){
  const {x,y,z,ids,w,u,v}=p
  const mix=new Map()
  const tex=new T.Vector2()
  for(let k=0;k<3;k++){
   tex.x+=uv.getX(ids[k])*w[k]
   tex.y+=uv.getY(ids[k])*w[k]
   for(let j=0;j<4;j++){
    const bone=skinIndex.getComponent(ids[k],j)
    mix.set(bone,(mix.get(bone)||0)+skinWeight.getComponent(ids[k],j)*w[k])
   }
  }
  const joints=[...mix].sort((a,b)=>b[1]-a[1]).slice(0,4)
  const sum=joints.reduce((v,k)=>v+k[1],0)
  for(let k=0;k<4;k++){
   bones.push(joints[k]?.[0]??0)
   weights.push((joints[k]?.[1]??0)/sum)
  }
  // Avoid sampling across a UV island when a shaft crosses a seam.
  if(tex.distanceTo(centre)>.065)tex.copy(centre)
  const ridge=.0014*(1-v*v)*sin(u*PI)
  vertices.push(s*(x-.0016+.0043*u+ridge*.69-.001*v*v),y,z)
  coords.push(tex.x,tex.y)
  grain.push(.5+.5*v,u)
  const light=(1.02+.34*u+.21*sin(PI*u))*(1-.15*v*v)
  colour.push(light,light,light)
 }
 function feather(s,y,z,angle,length,width,phase){
  const points=[]
  for(let i=0;i<=8;i++){
   const u=i/8
   for(let j=-2;j<=2;j++){
    const v=j/2
    const offset=v*width*(.035+sin(u*PI)**.56)*(.6+.6*u)+.002*sin(5*u+phase)
    const h=y+length*u*sin(angle)+offset*cos(angle)
    const d=z-length*u*cos(angle)+offset*sin(angle)
    const point=project(s,h,d)
    if(!point||point.x<.032)return
    points.push({...point,y:h,z:d,u,v})
   }
  }
  const mid=points[22],centre=new T.Vector2()
  for(let k=0;k<3;k++)centre.addScaledVector(new T.Vector2().fromBufferAttribute(uv,mid.ids[k]),mid.w[k])
  for(const [i,p] of points.entries()){
   const n=vertices.length/3
   emit(p,centre,s)
   if(i>=5&&i%5){
    if(s>0)indices.push(n-6,n-1,n,n-6,n,n-5)
    else indices.push(n-6,n,n-1,n-6,n-5,n)
   }
  }
 }
 for(const s of [-1,1])for(let r=0;r<10;r++)for(let i=0;i<12;i++){
  const phase=7.7*r+4.13*i+s,a=r/9,b=i/11
  const z=.112-.187*b+.005*sin(phase)
  const y=.24-.103*a-.015*b+.008*cos(phase)
  const angle=-.93+.9*b+.24*a+.16*sin(phase)
  feather(s,y,z,angle,.033+.008*cos(phase)+.016*b,.007+.0019*sin(phase*2),phase)
 }
 const g=new T.BufferGeometry()
 for(const [name,values,n] of [['position',vertices,3],['skinWeight',weights,4],['color',colour,3],['uv',coords,2],['vane',grain,2]]){
  g.setAttribute(name,new T.Float32BufferAttribute(values,n))
 }
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4))
 g.setIndex(indices);g.computeVertexNormals()
 const finish=new T.MeshStandardMaterial({map:skin.material.map,vertexColors:true,roughness:.91})
 finish.onBeforeCompile=shader=>{
  shader.uniforms.barbs={value:barbs()}
  shader.vertexShader='attribute vec2 vane; varying vec2 featherUV;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\nfeatherUV=vane;')
  shader.fragmentShader='uniform sampler2D barbs; varying vec2 featherUV;\n'+shader.fragmentShader.replace(
   '#include <map_fragment>',`#include <map_fragment>
    vec4 web=texture2D(barbs,featherUV);
    if(web.a<.48)discard;
    diffuseColor.rgb*=web.rgb;`)
 }
 const layer=new T.SkinnedMesh(g,finish)
 layer.name='Flank feathers'
 layer.bind(skin.skeleton,skin.bindMatrix)
 layer.frustumCulled=false;layer.receiveShadow=true
 skin.add(layer)
}

function comb(parent){
 // Rounded centre ridge with uneven lobes, tapering into the forehead.
 const pos=[],colours=[],idx=[]
 for(let i=0;i<=46;i++){
  const u=i/46,r=Math.sin(PI*u)**.45,z=.146+.06*u
  const lobe=Math.max(0,Math.sin(u*9*PI+.6))**1.6
  const half=r*(.009+.005*lobe)
  for(let j=0;j<=12;j++){
   const k=pos.length/3,a=j*PI/6
   const x=r*(.006-.002*u)*cos(a)+.0015*sin(u*6)
   pos.push(x,.393+.012*r-.012*u**6+half*(.4+sin(a)),z)
   const c=new T.Color(0xb33834).multiplyScalar(.77+.23*sin(a)+.08*cos(45*u))
   colours.push(c.r,c.g,c.b)
   if(i&&j)idx.push(k-14,k-13,k,k-14,k,k-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 g.setIndex(idx);g.computeVertexNormals()
 const ridge=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide}))
 ridge.castShadow=ridge.receiveShadow=true
 parent.add(ridge)
}
export function plumage(rig,white){
 mantle(rig.getObjectByProperty('isSkinnedMesh',true))
 const tail=vanes(white,true),cover=vanes(white)
 for(const s of [-1,1]){
  // The two halves overlap at the centre. The outer feathers drop away
  // from the spine and roll onto their sides at the edge of the fan.
  for(let i=0;i<7;i++){
   const u=i/6,p=5*i+.7*s
   tail.feather([s*.006,.215-.008*u,-.081],
    [s*(.004+.029*u),.346-.081*u**1.39+.008*sin(p),-.226+.038*u+.011*cos(p)],
    .0133+.0018*cos(p),.017-.005*u,.78+.2*sin(p),.18+.77*u,p)
  }
  // Shorter, warm coverts flush with the rump bridge the dark tip
  // feathers to the mottled texture on the skin.
  for(let i=0;i<11;i++){
   const u=i/10,p=4*i+s
   tail.feather([s*.009,.212-.034*u,-.045],
    [s*(.009+.033*u),.313-.084*u+.006*cos(p),-.196+.04*u+.011*sin(p)],
    .012+.002*cos(p),.015+.006*sin(p),1.04+.24*sin(p),.17+.74*u,p)
  }
  for(let i=0;i<16;i++){
   const u=i/15,p=i*7+s
   cover.feather([s*.022,.158+.048*u,.017],[s*(.033-.014*u),.153+.091*u+.005*sin(i*13),-.106-.01*sin(7*i)-.027*u],
    .009,.018+.002*sin(i*3),1.08+.23*sin(i*5),1,p)
  }
 }
 const tips=tail.finish(layer(rig,'Tail'))
 cover.finish(layer(rig,'Spine'))
 const face=layer(rig,'Head')
 comb(face)
 const wattle=group(face,0,.365,.18)
 const flap=new T.SphereGeometry(1,32,22)
 const p=flap.attributes.position,colours=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  p.setXYZ(i,x*(.82-.32*y+.07*sin(9*z)),y+.28*z,z*(.8-.41*y)-.45*y)
  const c=new T.Color(0x8d262a).multiplyScalar(.75+.29*Math.abs(x)+.11*sin(22*y-10*z)+.058*cos(19*z))
  colours.push(c.r,c.g,c.b)
 }
 flap.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 flap.computeVertexNormals()
 for(const s of [-1,1]){
  const lobe=new T.Mesh(flap,new T.MeshStandardMaterial({vertexColors:true,roughness:.7}))
  lobe.position.set(s*.003,-.007,.0015*s)
  lobe.scale.set(.0022,.012,.0064);lobe.rotation.z=s*.14
  lobe.castShadow=lobe.receiveShadow=true
  wattle.add(lobe)
 }
 return (d,spread,velocity)=>{
  tips.morphTargetInfluences[0]=spread
  tips.morphTargetInfluences[1]=velocity
  wattle.rotation.x=.18+.23*d
 }
}
