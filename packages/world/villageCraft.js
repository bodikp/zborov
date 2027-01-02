import * as T from 'three'
import {at,angle,k} from './atlas.js'
import {H} from './land.js'
const {cos,sin,hypot,PI}=Math,unit=1/Math.sqrt(k)
const C=new T.Color(),p=new T.Vector3(),q=p.clone(),r=p.clone()
const color=new Map()
export function tint(c,f=1){
 if(Array.isArray(c))return c.map(a=>a*f)
 if(!color.has(c))color.set(c,C.set(c).toArray())
 return color.get(c).map(a=>a*f)
}
export function painter(maps,group,bodies,tag){
 let x0=0,z0=0,y0=0,rot=0,scale=unit
 const mats={},g=new Map()
 const spec={
  lampCase:[null,1,1],opal:[null,1,1],polychrome:[null,1,1],
  votivePainting:[null,1,1],panRoof:[null,1,1],hipCap:[null,1,1],
  gilt:[null,1,1],runner:[null,1,1],
  worn:['plaster',5.2,2.96],wall:['plaster',3.2,3.35],stone:['stones',3.4,1.62],slate:['carpentryShake',3.8,1.52],tile:['carpentryTile',3.9,1.33],oak:['carpentryOak',2.7,1.65],ceramic:['carpentryTile',4.1,2.68],leaf:[null,1,1],gridStone:[null,1,1],marble:[null,1,1],lumen:[null,1,1],paving:[null,1,1],plain:[null,1,1],glass:[null,1,1],metal:['plaster',3,2.05],wood:['wood_table_001_diff',3,1.25]
 }
 function frame(u,v,a=0,h){
  ;[x0,z0]=at(u,v);grade=0;rot=a+angle;scale=unit;y0=h??H(x0,z0)
 }
 let grade=0
 function world(x,z,y,a,slope=0){x0=x;z0=z;y0=y;rot=a;scale=1;grade=slope}
 function xyz(x,y,z){
  const a=cos(rot)*scale,b=sin(rot)*scale
  return [x0+a*x+b*z,y0+y+x*grade,z0-b*x+a*z]
 }
 function rect(x,y,z,w,h,d,a=0,solid=true){
   if(!solid||archived)return
   const [X,Y,Z]=xyz(x,y,z)
   bodies.push({x:X,z:Z,y:Y-h/2,y2:Y+h/2,w:w*scale,d:d*scale,a:rot+a})
   return bodies[bodies.length-1]
 }
 let feature,coat,skin,part,zone=0,archived=false
 // Omitted ornament has no triangles, shadows, survey faces or collisions.
 // Keep only its receiver slots in the old village daylight table.
 function reserve(draw){
  archived=true
  draw()
  archived=false
 }
 function trace(id){feature=id}
 // A coat can span more than one painter, or change within a single batch.
 // Keep survey indices stable. Only explicitly exposed faces receive rain.
 function sill(x,y,z,w,a=0){
  if(!coat||archived)return
  const end=t=>xyz(x+cos(a)*t,y,z-sin(a)*t)
  coat.sills.push([end(-w/2),end(w/2)])
 }
 function quad(m,c,A,B,D,E,shade=1,exposed=false){
  if(m==='facade'){m='wall';exposed=true}
  const finish=m==='pavers'?1:m==='gallery'?2:0
  if(finish)m='marble'
  let b=g.get(m)
  if(!b)g.set(m,b={P:[],U:[],C:[],I:[]})
  const i=b.P.length/3
  const [_,freq,gain]=spec[m]
  const rgb=tint(c,gain)
  let w=q.fromArray(B).distanceTo(p.fromArray(A))/freq
  let h=r.fromArray(E).distanceTo(p)/freq
  if(!w||!h)return
  if(!archived&&feature&&maps.recordFace)maps.recordFace(feature,m,A,B,D,E)
  if(coat&&(m==='wall'||m==='worn')){
   const ranges=b.coats??=[]
   if(ranges.at(-1)?.coat!==coat)ranges.push({start:i,coat})
   if(exposed&&!archived)(b.exterior??=[]).push(i)
  }
  if(finish)(b.surfaces??=[]).push([i,finish])
  if(zone&&!archived)(b.zones??=[]).push(i,zone)
  if(zone&&part&&!archived)(b.parts??=new Map()).set(i,part)
  let W=q.fromArray(D).distanceTo(r)/freq
  b.P.push(...A,...B,...D,...E);b.U.push(0,0,w,0,(w+W)*.5,h,(w-W)*.5,h)
  const s=typeof shade==='number'?[shade,shade,1,1]:shade
  for(const f of s)b.C.push(rgb[0]*f,rgb[1]*f,rgb[2]*f)
  if(archived||skin?.(m,c,A,B,D,E,shade))return
  b.I.push(i,i+1,i+2)
  if(W>1e-5)b.I.push(i,i+2,i+3)
 }
 const face=(m,c,a,b,d,e,v)=>quad(m,c,xyz(...a),xyz(...b),xyz(...d),xyz(...e),v)
 // Connected quad strip with a single light chart and continuous normals.
 // edge(i,side) returns either side of an arch, vault or other smooth band.
 function strip(m,c,n,edge){
  const start=(g.get(m)?.P.length??0)/3
  for(let i=0;i<n;i++)face(m,c,edge(i,0),edge(i+1,0),edge(i+1,1),edge(i,1))
  const batch=g.get(m)
  if(batch.P.length/3!==start+n*4)throw Error('Collapsed '+m+' strip')
  ;(batch.strips??=[]).push([start,n])
 }
 // A swept section has a second set of shared normals around its
 // circumference. Keep each strip's own light chart and both end rims.
 function sweep(m,c,n,sides,point,closed=true){
  const start=(g.get(m)?.P.length??0)/3
  for(let j=0;j<sides;j++)strip(m,c,n,(i,s)=>point(i,closed?(j+s)%sides:j+s))
  const batch=g.get(m)
  ;(batch.sweeps??=[]).push([start,n,sides,closed])
 }
 // Outside side indices in the rotated block frame are +Z, +X, -Z, -X.
 function block(m,c,x,y,z,w,h,d,a=0,solid=false,shade=.82,exterior=[]){
   const u=cos(a)*w*.5,v=sin(a)*w*.5,f=sin(a)*d*.5,l=cos(a)*d*.5
   let o=[[x-u+f,z+v+l],[x+u+f,z-v+l],[x+u-f,z-v-l],[x-u-f,z+v-l]]
   let A=o.map(([x,z])=>xyz(x,y-h/2,z)),B=o.map(([x,z])=>xyz(x,y+h/2,z))
   for(let j=0;j<4;j++){let i=(j+1)%4;quad(m,c,A[j],A[i],B[i],B[j],shade,exterior.includes(j))}
   quad(m,c,B[0],B[1],B[2],B[3]);quad(m,tint(c,.62),A[3],A[2],A[1],A[0])
   rect(x,y,z,w,h,d,a,solid)
 }
 function roof(m,c,x,y,z,w,d,h,rw=.002,rd=.002,rise=0){
   let row=(w,d,y,s=0)=>[[-w,d],[w,d],[w,-d],[-w,-d]].map(([u,v])=>xyz(x+u/2,y,z+v/2+s))
   let A=row(w,d,y),B=row(rw,rd,y+h,rise),L=row(w,d,y-.16)
   for(let j=0;j<4;j++){
    let i=(j+1)%4
    quad(m,c,A[j],A[i],B[i],B[j],.86)
    quad('oak',0x554434,L[j],L[i],A[i],A[j])
   }
   quad('plain',0x403528,L[3],L[2],L[1],L[0])
   if(rw>.06&&rd>.06)quad(m,c,...B)
 }
 // Resolve the local frame while this particular lot is current. The
 // street viewer can later replace a whole component across material bins.
 block.point=xyz
 function turned(x,z,a){
  const f=(u,y,v)=>[x+cos(a)*u+sin(a)*v,y,z-sin(a)*u+cos(a)*v]
  const B=(m,c,u,y,v,w,h,d)=>block(m,c,...f(u,y,v),w,h,d,a)
  const Q=(m,c,A,B,D,E,s)=>face(m,c,...[A,B,D,E].map(t=>f(...t)),s)
  B.point=(u,y,v)=>xyz(...f(u,y,v))
  return {f,B,Q}
 }
 function round(m,c,x,z,y,r,s,h,n=12,offset=0){
   for(let j=0;j<n;j++){
    let t=offset+2*PI*j/n,u=offset+2*PI*(j+1)/n
    face(m,c,[x+r*sin(t),y,z+r*cos(t)],[x+r*sin(u),y,z+r*cos(u)],[x+s*sin(u),y+h,z+s*cos(u)],[x+s*sin(t),y+h,z+s*cos(t)],.8)
   }
 }
 function finish({library,timber}={}){
  for(const [key,b]of g){
   const geo=new T.BufferGeometry()
   for(const [name,a,d]of [['position',b.P,3],['color',b.C,3],['uv',b.U,2]])geo.setAttribute(name,new T.Float32BufferAttribute(a,d))
   if(b.surfaces){
    const roles=new Uint8Array(b.P.length/3)
    for(const [i,value] of b.surfaces)roles.fill(value,i,i+4)
    geo.setAttribute('surfaceRole',new T.BufferAttribute(roles,1))
   }
   if(b.coats)geo.userData.plaster={ranges:b.coats,exterior:b.exterior??[]}
   geo.setIndex(b.I);geo.computeVertexNormals();geo.computeBoundingSphere()
   if(b.strips){
    geo.userData.strips=b.strips
    const normal=geo.attributes.normal
    const join=(a,d)=>{
     p.fromBufferAttribute(normal,a).add(q.fromBufferAttribute(normal,d)).normalize()
     for(const j of [a,d])normal.setXYZ(j,p.x,p.y,p.z)
    }
    for(const [start,n] of b.strips)for(let i=1;i<n;i++){
     const v=start+i*4
     join(v-3,v)
     join(v-2,v+3)
    }
    for(const [start,n,sides,closed] of b.sweeps??[])for(let j=0;j<(closed?sides:sides-1);j++){
     for(let i=0;i<n;i++){
      const v=start+4*(j*n+i),w=start+4*(((j+1)%sides)*n+i)
      join(v+3,w)
      join(v+2,w+1)
     }
    }
   }
   const mat=mats[key]??=new T.MeshStandardMaterial({map:maps[spec[key][0]]||null,vertexColors:true,roughness:key==='glass'?.27:key==='metal'?.63:.98,side:T.DoubleSide})
   mat.userData.village=true
   // Retain fine variation without printing the castle's coarse stone pattern
   // on a limewashed wall. Tower sheet-metal absorbs less diffuse variation.
   if((key==='wall'||key==='metal')&&mat.map){
    const lime=key==='wall'
    mat.customProgramCacheKey=()=>lime?'limewash-v1':'sheet-v1'
    mat.onBeforeCompile=s=>{
     const code=lime?'diffuseColor.rgb *= vec3(.253,.252,.246)+.21*texture2D(map,vMapUv).rgb; diffuseColor.rgb*=.86+.26*texture2D(map,vMapUv*vec2(1.84,.24)).g;':
      'diffuseColor.rgb *= vec3(.332)+.17*texture2D(map,vMapUv).rgb; float seamP=vMapUv.x*5.; float seamW=abs(fract(seamP)-.5); diffuseColor.rgb*=1.-.24*(1.-smoothstep(.006,.028+fwidth(seamP),seamW))*(1.-smoothstep(.02,.24,fwidth(seamP)));'
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',code)
    }
   }
   if(key==='ceramic'&&mat.map){
    mat.customProgramCacheKey=()=>'clay25'
    mat.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb *= vec3(.11 + .83*dot(texture2D(map,vMapUv).rgb,vec3(.49,.42,.09)));')
   }
   if(key==='paving'){
    mat.customProgramCacheKey=()=>'paving25'
    mat.onBeforeCompile=s=>{
     s.vertexShader='varying vec2 paveUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npaveUV=uv;')
     s.fragmentShader='varying vec2 paveUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=paveUV*vec2(6.,5.);
      p.x+=.5*mod(floor(p.y),2.);
      vec2 cell=fract(p);
      float l=min(min(cell.x,1.-cell.x),min(cell.y,1.-cell.y));
      float f=clamp(fwidth(l),.02,.5);
      float tint=fract(sin(dot(floor(p),vec2(57.3,42.7)))*936.369);
      diffuseColor.rgb*=mix(.96,(.88+.19*tint)*(.61+.39*smoothstep(.0,.022+f*.38,l)),1.-smoothstep(.2,.48,f));`)
    }
   }
   if(key==='worn'&&mat.map){
    mat.customProgramCacheKey=()=>'worn-lime-v1'
    mat.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
       vec3 oldWall=texture2D(map,vMapUv).rgb;
       float lime=smoothstep(.09,.35,texture2D(map,vMapUv*.356).g);
       diffuseColor.rgb*=mix(oldWall*.74+vec3(.049),vec3(.29)+oldWall*.13,lime);
      `)
    }
   }
   if(['gridStone','paving','leaf','marble','glass'].includes(key)){
    mat.customProgramCacheKey=()=>key+'-24'
    mat.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 siteP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsiteP=position;')
     s.fragmentShader='varying vec3 siteP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 pp=mat2(.887,.461,-.461,.887)*siteP.xz;
      vec2 grainP=(siteP.xz+vec2(.4,1.)*siteP.y)*68.;
      float fibre=fract(52.982*fract(dot(floor(grainP),vec2(.06711,.005837))))-.5;
      float filterF=1.-smoothstep(.26,2.9,length(fwidth(grainP)));
      `+(key==='leaf'?`
      float bushNoise=sin(siteP.x*21.+sin(37.*siteP.y))*cos(siteP.z*25.-siteP.y*29.);
      diffuseColor.rgb*=.84+.37*bushNoise*filterF+.52*fibre*filterF;`:key==='glass'?`
      vec3 incident=normalize(siteP-cameraPosition);
      float gradient=smoothstep(-.19,.12,-incident.y+.022*sin(siteP.x*3.3+siteP.z));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.31,.37),.08+.50*gradient);
      diffuseColor.rgb*=.93+.052*cos((siteP.x+siteP.z)*42.)*filterF;`:`
      vec2 uv=pp*${key==='paving'?'vec2(4.8,9.6)':key==='marble'?'vec2(2.1,2.1)':'vec2(5.)'};
      ${key==='paving'?'uv.x+=.5*mod(floor(uv.y),2.);':''}
      vec2 brick=abs(fract(uv)-.5);
      float AA=clamp(length(fwidth(pp))*5.,.025,.42);
      float d=max(brick.x,brick.y);
      float joint=smoothstep(.458-AA*.5,.483+AA*.5,d)*(1.-smoothstep(.13,.38,AA));
      float spot=fract(sin(dot(floor(uv),vec2(11.97,87.3)))*933.535);
      diffuseColor.rgb*=(.9+.15*spot+.23*fibre*filterF)*(1.-.43*joint);
      ${key==='gridStone'?'diffuseColor.rgb=mix(vec3(.078,.099,.036),diffuseColor.rgb,smoothstep(.23-AA,.32+AA,d));':''}
      `))
    }
   }
   if(key==='lumen'){mat.emissive.setRGB(.68,.53,.31);mat.emissiveIntensity=.92}
   const o=new T.Mesh(geo,mat);if(b.zones)o.userData.street=Uint32Array.from(b.zones);if(b.parts)o.userData.parts=b.parts
   o.name=tag+' · '+key;o.receiveShadow=o.castShadow=true
   // Static visitor batches use neutral shared finishes rather than the
   // archive's pre-darkened colour maps. Undo their pigment compensation.
   if(maps.sharedLandscape&&spec[key][0]&&!mat.map)mat.color.setScalar(1/spec[key][2])
   if(key==='oak'&&library&&timber){
     // The painter compensates for a dark carpentry map in its vertex
     // colours. Cancel that gain before applying neutral, metric grain.
     mat.color.setScalar(1/spec[key][2])
     library.apply(o,timber)
   }
   group.add(o)
  }
  g.clear()
 }
 function prism(points,y,y2){
  if(archived)return
  const ring=points.map(([u,v])=>{const [x,,z]=xyz(u,0,v);return [x,z]})
  bodies.push({ring,y:y0+y,y2:y0+y2})
 }
 return {skin:fn=>skin=fn,coat:value=>coat=value,sill,reserve,frame,world,xyz,rect,quad,face,strip,sweep,block,roof,turned,round,finish,prism,trace,zone:n=>zone=n,part:value=>part=value}
}
