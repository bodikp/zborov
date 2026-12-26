import * as T from 'three'
import {group} from './actors.js'

// Keep the feather tips and wattle on their own joints, in metres at bind.
const {PI,sin,cos}=Math
function layer(rig,joint){
 const part=group(rig)
 rig.getObjectByName('chicken_'+joint).attach(part)
 return part
}
function vanes(white){
 const vertices=[],uv=[],colour=[],indices=[]
 function feather(base,end,width,bow,shade,tilt){
  const from=new T.Vector3(...base),to=new T.Vector3(...end)
  const axis=to.clone().sub(from).normalize()
  const across=new T.Vector3(tilt,1-tilt,0).cross(axis).normalize()
  const normal=axis.clone().cross(across)
  const tone=new T.Color(white?0xe2d8c4:0x94603d).multiplyScalar(shade)
  const tip=new T.Color(white?0xaaa69d:0x382922)
  for(let i=0;i<=12;i++){
   const u=i/12,curve=sin(PI*u)
   const centre=from.clone().lerp(to,u).addScaledVector(normal,curve*bow)
   for(let j=-2;j<=2;j++){
    const v=j/2,k=vertices.length/3
    const radius=width*(.04+Math.pow(curve,.53))*(.8+.3*u)
    const p=centre.clone().addScaledVector(across,radius*v)
     .addScaledVector(normal,-v*v*radius*.19)
    const c=tone.clone().lerp(tip,u*u*.88).multiplyScalar(1.08-.22*Math.abs(v))
    vertices.push(...p.toArray());uv.push(v/2+.5,u);colour.push(c.r,c.g,c.b)
    if(i&&j>-2)indices.push(k-6,k-5,k,k-6,k,k-1)
   }
  }
 }
 function finish(parent){
  const g=new T.BufferGeometry()
  for(const [name,data,n] of [['position',vertices,3],['color',colour,3],['uv',uv,2]]){
   g.setAttribute(name,new T.Float32BufferAttribute(data,n))
  }
  g.setIndex(indices);g.computeVertexNormals()
  const feathers=new T.Mesh(g,new T.MeshStandardMaterial({
   map:barbs(),alphaTest:.45,vertexColors:true,side:T.DoubleSide,roughness:.86
  }))
  feathers.name='Overlapping feathers'
  feathers.castShadow=feathers.receiveShadow=true
  parent.add(feathers)
 }
 return {feather,finish}
}
let vaneTexture
function barbs(){
 if(vaneTexture)return vaneTexture
 const pixels=new Uint8Array(128*256*4)
 for(let y=0;y<256;y++)for(let x=0;x<128;x++){
  const t=y/256,u=Math.abs(x-63.5)/64,index=4*(y*128+x)
  const rib=y-u*(19+12*t)+sin(t*23)*1.6
  const grain=sin(rib*3.1)*15+sin(1.43*rib)*8
  const streaks=14*sin(5*t+u*9)+12*sin(rib*.154+u*17)+9*sin(rib*.31)
  const shade=u<.025?244:198+grain+streaks
  pixels.fill(shade,index,index+3)
  pixels[index+3]=u>.91+.06*sin(rib*3.7)||u>.55&&sin(rib*.69)>.981?0:255
 }
 vaneTexture=new T.DataTexture(pixels,128,256)
 vaneTexture.generateMipmaps=true;vaneTexture.minFilter=T.LinearMipmapLinearFilter
 vaneTexture.magFilter=T.LinearFilter;vaneTexture.needsUpdate=true
 return vaneTexture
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
 const mount=layer(rig,'Tail'),tail=vanes(white)
 const fan=group(mount,0,.23,-.105)
 const plumes=group(fan,0,-.23,.105)
 for(let i=-6;i<=6;i++){
  const x=i/6,a=Math.abs(x)
  tail.feather([.006*x,.212,-.079],[.029*x,.335-.044*a+.012*sin(i*7),-.228+.021*a+.007*cos(i*3)],
   .012+.0015*cos(i),.014-.003*a,.99+.25*cos(i*5),.06+.54*a)
 }
 tail.finish(plumes)
 const body=layer(rig,'Spine'),cover=vanes(white)
 for(const s of [-1,1]){
  for(let i=0;i<14;i++){
   const t=i/13
   cover.feather([s*.022,.158+.048*t,.017],[s*(.034-.015*t),.153+.091*t+.005*sin(i*13),-.106-.01*sin(7*i)-.027*t],
    .009,(.018+.002*sin(i*3))*s,1.07+.24*sin(i*5),1)
  }
 }
 cover.finish(body)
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
 return d=>{
  fan.rotation.x=.07*d
  wattle.rotation.x=.18+.23*d
 }
}
