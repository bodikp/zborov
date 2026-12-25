import * as T from 'three'
// Stable scene order and vertex count are checked before installing the lightmap.
// Every face samples within its own inset rectangle. Small details use ambient light.
export function applyDaylight(meshes,data){
 const head=new Uint32Array(data,0,4),[magic,D,n,count]=head
 let quads=meshes.reduce((a,o)=>a+o.geometry.attributes.position.count/4,0)
 if(magic!==0x5a424f52||count!==quads||data.byteLength!==16+20*n+D*D*4)throw Error('The lighting data and village build differ')
 const atlas=new T.DataTexture(new Uint8Array(data,16+20*n),D,D)
 atlas.magFilter=atlas.minFilter=T.LinearFilter;atlas.needsUpdate=true
 const packed=new Uint32Array(data,16,n*5),scale=65535/D
 let floor=0,j=0
 for(const m of meshes){
  let g=m.geometry,N=g.attributes.position.count/4
  if(j<n&&packed[5*j]<floor+N){
   let u=new Uint16Array(N*8)
   while(j<n&&packed[j*5]<floor+N){
    let k=5*j++,i=packed[k]-floor,x=packed[k+1],y=packed[k+2],w=packed[k+3],h=packed[k+4]
    let l=(x+.525)*scale,r=(x+w-.525)*scale,b=(y+.525)*scale,t=(y+h-.525)*scale
    u.set([l,b,r,b,r,t,l,t],i*8)
   }
   const attr=new T.BufferAttribute(u,2,true)
   g.setAttribute('chart',attr)
   for(let c of m.children)if(c.isMesh)c.geometry.setAttribute('chart',attr)
   const mat=m.material,old=mat.onBeforeCompile,tag=mat.customProgramCacheKey()
   mat.onBeforeCompile=function(s,r){
    old.call(this,s,r)
    s.uniforms.lightingPage={value:atlas}
    s.vertexShader='attribute vec2 chart; varying vec2 transferUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transferUV=chart;')
    s.fragmentShader='varying vec2 transferUV; uniform sampler2D lightingPage;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`
     #include <lights_fragment_end>
     if(transferUV.x>0.) {
       vec3 gain=texture2D(lightingPage,transferUV).rgb*1.479;
       float daylight=dot(gain,vec3(.24,.6,.16));
       reflectedLight.indirectDiffuse*=mix(vec3(1.),clamp(vec3(.49)+.68*gain,vec3(.46),vec3(1.23)),.91);
       reflectedLight.indirectSpecular*=clamp(.62+.54*daylight,.54,1.1);
     }`)
   }
   mat.customProgramCacheKey=()=>tag+'-zborov-bounce-1'
   mat.needsUpdate=true
  }
  floor+=N
 }
 return j
}
export function illuminate(meshes,done){
 if(typeof window==='undefined'||!window.DecompressionStream)return
 if(typeof assets==='undefined'||!assets['valley-gi.lut'])return
 fetch(assets['valley-gi.lut']).then(async res=>{
  if(!res.ok)throw Error('Daylight unavailable')
  const raw=await res.arrayBuffer()
  // A static host may already have decoded the wire representation.
  const data=new Uint8Array(raw)[0]===31?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():raw
  applyDaylight(meshes,data);done()
 }).catch(e=>console.warn('Ambient daylight retained',e))
}
// Object-space bevel strip in metres. Retain the authored silhouette for the
// matching camera. Use screen derivatives to fade edges below one pixel.
export function finishPanels(meshes,maps){
 for(let m of meshes){
  const type=m.name.split(' · ').pop(),mat=m.material
  if(mat.userData.continuousMineral)continue
  const normal={wall:'plastern',metal:'plastern',ceramic:'carpentryTileN',tile:'carpentryTileN',stone:'normal'}[type]
  if(normal&&maps[normal]&&!mat.normalMap){
   mat.normalMap=maps[normal]
   let f=type==='stone'?.51:type==='wall'?.12:type==='metal'?.047:.63
   mat.normalScale.set(f,f)
  }
  if(!['wall','glass','stone','metal','ceramic','tile','oak'].includes(type))continue
  const old=mat.onBeforeCompile,cache=mat.customProgramCacheKey()
  let g=m.geometry,z=g.attributes.position,v=new Uint8Array(z.count*2)
  for(let i=0;i<z.count*2;i+=8){v[i+2]=v[i+4]=v[i+5]=v[i+7]=255}
  g.setAttribute('panelCoord',new T.BufferAttribute(v,2,true))
  mat.customProgramCacheKey=()=>cache+'-panels-'+type+'-r3'
  mat.onBeforeCompile=function(s,r){
   old.call(this,s,r)
   const decl='varying vec2 panelST; varying vec3 panelAt;\n'
   s.vertexShader='attribute vec2 panelCoord; '+decl+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npanelST=panelCoord;panelAt=position;')
   s.fragmentShader=decl+s.fragmentShader
   if(type==='glass'){
    s.uniforms.valleySky={value:maps.sky}
    s.fragmentShader='uniform sampler2D valleySky;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     vec3 view=normalize(panelAt-cameraPosition);
     vec3 reflected=reflect(view,inverseTransformDirection(normal,viewMatrix));
     vec2 envST=vec2(atan(reflected.z,reflected.x)/6.283185+.5+3.46/6.283185,asin(clamp(reflected.y,-1.,1.))/3.14159+.5);
     float horizon=.047*sin(17.*reflected.x+2.*sin(12.*reflected.z));
     vec3 paneSky=textureLod(valleySky,envST,2.5).rgb;
     float open=smoothstep(-.08+horizon,.105+horizon,reflected.y);
     float fres=pow(1.-abs(dot(view,inverseTransformDirection(normal,viewMatrix))),3.);
     float lace=1.-smoothstep(.0,.18,min(panelST.x,1.-panelST.x));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.219,.19),.42*lace);
     totalEmissiveRadiance+=mix(vec3(.013,.022,.015),paneSky,open)*(.148+.26*fres);
    `)
   }else{
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     vec2 stFoot=max(fwidth(panelST),vec2(.000001));
     vec2 distanceToEdge=min(panelST,1.-panelST)/stFoot;
     float closest=min(distanceToEdge.x,distanceToEdge.y);
     float mm=max(.0002,length(fwidth(panelAt)));
     float roll=(1.-smoothstep(0.,1.+.019/mm,closest))*(1.-smoothstep(.015,.119,mm));
     vec2 side=sign(panelST-.5);
     vec3 bend=distanceToEdge.x<distanceToEdge.y?dFdx(vViewPosition)*dFdx(panelST.x)+dFdy(vViewPosition)*dFdy(panelST.x):dFdx(vViewPosition)*dFdx(panelST.y)+dFdy(vViewPosition)*dFdy(panelST.y);
     normal=normalize(normal-.42*roll*bend*(distanceToEdge.x<distanceToEdge.y?side.x:side.y)/max(.0000001,length(bend)));
     diffuseColor.rgb*=1.+.045*roll;
     `+(type==='wall'?`
     float soil=exp(-panelST.y*8.)*smoothstep(.0,.15,panelST.y+.05);
     float streak=texture2D(map,vMapUv*vec2(5.2,.63)).r;
     diffuseColor.rgb*=1.-.27*soil*(1.16-streak);
     `:''))
   }
  }
 }
}
