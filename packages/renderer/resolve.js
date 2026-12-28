// Reconstruct points in
// camera space so the radius remains constant in model units at any distance.
import {supportedSamples} from './display.js'
import * as T from 'three'
const vertexShader=`varying vec2 screenUV;
void main(){screenUV=uv;gl_Position=vec4(position.xy,0.,1.);}`
const contact=`
varying vec2 screenUV;
uniform sampler2D img,depthMap;
uniform mat4 inverseProjection,projection;
uniform float angleOffset,strength;
vec3 positionAt(vec2 uv){
 vec4 p=inverseProjection*vec4(uv*2.-1.,texture2D(depthMap,uv).r*2.-1.,1.);
 return p.xyz/p.w;
}
void main(){
 vec3 p=positionAt(screenUV);
 vec3 n0=cross(dFdx(p),dFdy(p));
 vec3 normal=n0/max(1.e-9,length(n0));
 vec2 delta=1./vec2(textureSize(img,0));
 float ao=0.;
 if(strength>0. && p.z> -105. && p.z<-.075){
   // A fixed spiral avoids a grain pattern swimming across walls on a turn.
   float angle=angleOffset+.76;
   vec2 size=.5*vec2(projection[0][0],projection[1][1])/max(.34,-p.z);
   size*=min(1.,.10/size.y);
   float pitch=-p.z*delta.y/projection[1][1];
   for(int i=0;i<TAPS;i++){
     angle+=2.39996;
     float t=(.5+float(i))/float(TAPS);
     float r=.023+.64*t*t+pitch;
     vec2 uv=screenUV+size*r*vec2(cos(angle),sin(angle));
     vec3 diff=positionAt(uv)-p;
     float dist=length(diff);
     float aligned=dot(normal,diff)/max(.001,dist);
     float term=max(0.,aligned-.098)*(1.-smoothstep(.085,.82,dist))*smoothstep(.007,.026,dist);
     ao+=term*clamp(18.*min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)),0.,1.);
   }
   ao*=strength*(1.-smoothstep(48.,105.,-p.z))*2.08/float(TAPS);
 }
 vec3 col=texture2D(img,screenUV).rgb;
 vec2 h=delta*.69;
 vec3 n=texture2D(img,screenUV+vec2(0.,h.y)).rgb;
 vec3 s=texture2D(img,screenUV-vec2(0.,h.y)).rgb;
 vec3 e=texture2D(img,screenUV+vec2(h.x,0.)).rgb;
 vec3 w=texture2D(img,screenUV-vec2(h.x,0.)).rgb;
 vec3 avg=(n+s+e+w)*.25;
 float edge=length(avg-col)/(.31+length(avg));
 col=mix(col,avg,EDGE_BLEND*smoothstep(.09,.45,edge));
 col*=1.-min(.54,ao)*vec3(.92,.98,1.);
 gl_FragColor=vec4(col,1.);
 #ifdef PRESENT
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 #endif
}`
const blend=`
varying vec2 screenUV;
uniform sampler2D img,history;
uniform float share;
void main(){
 vec3 col=texture2D(img,screenUV).rgb;
 if(share<.999)col=mix(texture2D(history,screenUV).rgb,col,share);
 gl_FragColor=vec4(col,1.);
 #ifdef PRESENT
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 #endif
}`
export function resolve(R,scene,camera,small,software,settings){
 const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const type=T.HalfFloatType
 const gl=R.getContext()
 const supported=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'))
 let msaa=supported&&!software?supportedSamples(gl):0
 // Querying the formats alone does not guarantee that the pair resolves.
 // Validate the actual draw framebuffer before using it for the scene.
 function makeTarget(n){
   return new T.WebGLRenderTarget(8,8,{type,samples:n,depthTexture:new T.DepthTexture(8,8,T.UnsignedIntType)})
 }
 let target=makeTarget(msaa)
 if(msaa){
   let ok=false
   try{
    R.setRenderTarget(target)
    ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE
   }finally{R.setRenderTarget(null)}
   if(!ok){target.dispose();msaa=0;target=makeTarget(0)}
 }
 settings.samples=msaa
 const uniforms={img:{value:target.texture},depthMap:{value:target.depthTexture},inverseProjection:{value:camera.projectionMatrixInverse},projection:{value:camera.projectionMatrix},strength:{value:1},angleOffset:{value:0}}
 const common={img:{value:null},history:{value:null},share:{value:1}}
 function pass(fragmentShader,uniforms,display){
  return new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthTest:false,depthWrite:false,
    defines:{TAPS:small?10:18,EDGE_BLEND:msaa?.19:.42,...(display?{PRESENT:1}:{})}})
 }
 const instant=pass(contact,uniforms,true),stationary=pass(contact,uniforms,false)
 const accumulate=pass(blend,common,false),present=pass(blend,common,true)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),instant)
 screen.add(quad)
 let history=[],samples=0
 function blit(material,to){
  quad.material=material;R.setRenderTarget(to);R.render(screen,ortho)
 }
 function release(){
  for(let t of history)t.dispose()
  history=[];samples=0
 }
 function draw(refining){
  let w=R.domElement.width,h=R.domElement.height
  if(!refining)samples=0
  if(!supported||!settings.post){
   if(history.length)release()
   R.setRenderTarget(null);R.render(scene,camera);return false
  }
  const still=!settings.original&&settings.still&&(!software||settings.force)&&!settings.moving&&w*h<=2400000
  // Keep the same colour/depth path for the moving and resting image.
  // Reuse the still buffers on the next stop instead of reallocating per drag.
  if(history.length&&(!settings.still||history[0].width!==w||history[0].height!==h))release()
  if(!still)samples=0
  if(still&&!history.length)history=Array.from({length:3},()=>new T.WebGLRenderTarget(w,h,{type,depthBuffer:false}))
  target.setSize(w,h)
  uniforms.strength.value=settings.contact&&!settings.original?1:0
  uniforms.angleOffset.value=0
  const proj=camera.projectionMatrix,ox=proj.elements[8],oy=proj.elements[9]
  if(samples){
    const a=samples*2.39996,r=Math.sqrt((samples-.3)/(small?6:12))
    proj.elements[8]+=r*Math.cos(a)/w;proj.elements[9]+=r*Math.sin(a)/h
    camera.projectionMatrixInverse.copy(proj).invert()
  }
  R.setRenderTarget(target);R.render(scene,camera)
  if(!still){blit(instant,null);return false}
  for(let t of history)t.setSize(w,h)
  blit(stationary,history[0])
  proj.elements[8]=ox;proj.elements[9]=oy
  camera.projectionMatrixInverse.copy(proj).invert()
  const index=samples%2
  common.img.value=history[0].texture;common.history.value=history[1+index].texture;common.share.value=1/(samples+1)
  blit(accumulate,history[2-index])
  common.img.value=history[2-index].texture;common.share.value=1;blit(present,null)
  samples++
  return samples<(small?6:12)
 }
 function dispose(){
   release();target.dispose()
   for(const material of [instant,stationary,accumulate,present])material.dispose()
   quad.geometry.dispose()
 }
 return {draw,supported,dispose,get samples(){return samples}}
}

// Single-frame clients use the same HDR, contact and display pass as a
// moving visitor. Mirrors and probes render into linear offscreen targets.
// Transparent cutouts and orthographic plans need their original alpha.
const passes=new WeakMap()
export function releaseDisplay(renderer){
 passes.get(renderer)?.pipeline.dispose()
 passes.delete(renderer)
}
export function present(renderer,scene,camera,opaque=false){
 if(!renderer?.isWebGLRenderer||!camera.isPerspectiveCamera||renderer.getRenderTarget()||
   (!opaque&&!scene.background&&renderer.getContext().getContextAttributes()?.alpha)||
   renderer.domElement.width*renderer.domElement.height>3000000){
   renderer.render(scene,camera)
   return {post:false,contact:false,samples:0}
 }
 let pass=passes.get(renderer)
 const small=Math.min(renderer.domElement.clientWidth,renderer.domElement.clientHeight)<620
 if(pass?.scene!==scene||pass.camera!==camera||pass.small!==small){
   releaseDisplay(renderer)
   const settings={post:true,contact:true,still:false,moving:true}
   const pipeline=resolve(renderer,scene,camera,small,false,settings)
   pass={scene,camera,small,pipeline,settings:{post:pipeline.supported,
     contact:pipeline.supported,samples:pipeline.supported?settings.samples:0}}
   passes.set(renderer,pass)
 }
 const reset=renderer.info.autoReset
 if(reset){renderer.info.reset();renderer.info.autoReset=false}
 try{pass.pipeline.draw(false)}finally{renderer.info.autoReset=reset}
 return pass.settings
}
export function contactShadows(renderer){
 if(!renderer.getContext().getExtension('EXT_color_buffer_float'))return null
 return {render:(scene,camera)=>present(renderer,scene,camera),dispose:()=>releaseDisplay(renderer)}
}
