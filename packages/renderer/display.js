// Framebuffer sizing is a property of the viewport, never of the input gesture.
export const profiles = ['light','balanced','crisp']
export function pixelRatio(w,h,dpr,profile='balanced',software=false){
 const phone=Math.min(w,h)<620
 const k=profiles.includes(profile)?profile:'balanced'
 const maxRatio={light:1.15,balanced:phone?1.75:1.46,crisp:2.4}[k]
 const pixels={light:880000,balanced:phone?1350000:1900000,crisp:2200000}[k]
 const ratio=Math.min(dpr||1,Math.max(1,Math.min(maxRatio,Math.sqrt(pixels/Math.max(1,w*h)))))
 return software&&k!=='crisp'?Math.min(ratio,1):ratio
}
export function supportedSamples(gl){
 // Both attachments must support the same sample count. Single-sample
 // devices still use the full-size colour buffer and edge reconstruction.
 const list=format=>Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES)||[])
 const depth=list(gl.DEPTH_COMPONENT24),color=list(gl.RGBA16F)
 return Math.max(0,...color.filter(n=>n>=2&&n<=4&&depth.includes(n)))
}
export function shadowCenter(position,direction,span,resolution){
 const sun=direction.clone().normalize()
 const right=sun.clone().set(0,1,0).cross(sun).normalize()
 const up=sun.clone().cross(right)
 const pitch=span/resolution
 const snapped=position.clone()
 for(const axis of [right,up]){
   const d=position.dot(axis)
   snapped.addScaledVector(axis,Math.round(d/pitch)*pitch-d)
 }
 return snapped
}

// A quality selection never changes the subject, lighting or action.
export function selectedProfile(search=globalThis.location?.search){
 const requested=new URLSearchParams(search).get('profile')
 if(profiles.includes(requested))return requested
 try{
   const saved=globalThis.localStorage?.getItem('makovica.display')
   if(profiles.includes(saved))return saved
 }catch{}
 return 'balanced'
}
export function displaySize(renderer,w,h,profile=selectedProfile(),software=false,dpr=globalThis.devicePixelRatio){
 const ratio=renderer.cpu?1:pixelRatio(w,h,dpr,profile,software)
 if(renderer.getPixelRatio?.()!==ratio)renderer.setPixelRatio(ratio)
 if(renderer.domElement?.width!==Math.floor(w*ratio)||renderer.domElement?.height!==Math.floor(h*ratio))
   renderer.setSize(w,h,false)
 return {profile,ratio,width:renderer.domElement?.width,height:renderer.domElement?.height}
}
