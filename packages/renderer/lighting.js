import * as T from 'three'
// Exterior studies and visitors share physical light inputs. Site-specific
// orientation, shadow coverage and time of day are scene parameters.
export function sunSky(scene,{sky=0xe8f3ff,ground=0x958677,fill=1.48,color=0xffe0b1,strength=3.1,shadows=true}={}){
 const hemi=new T.HemisphereLight(sky,ground,fill),sun=new T.DirectionalLight(color,strength)
 scene.add(hemi,sun,sun.target);sun.castShadow=shadows
 return {hemi,sun}
}
export function daylightPreset(sun,hemi,n,scale=1){
 const [x,y,z,col,strength,fill,rotation]=[
   [-127,104,-60,0xffe6c0,3.39,1.48,.64],
   [142,97,72,0xffdbad,3.97,1.44,3.46],
   [-114,147,88,0xfff7e3,2.8,2.02,.1]
 ][n]
 sun.position.set(x,y,z).multiplyScalar(scale).add(sun.target.position)
 sun.color.set(col);sun.intensity=strength
 hemi.color.set(0xe8f3ff);hemi.groundColor.set(0x958677);hemi.intensity=fill
 return rotation
}
// Photometric inputs and shadow extents belong to the scene. The same
// shadow allocation, filtering and target update apply at any scale.
export function outdoorLighting(renderer,scene,small,settings,{
  light, centre=[0,0,0], direction, radius=118, resolution=small?2048:3072,
  near=10, far=550, bias=-.000085, normalBias=.048*3072/resolution,
}={}){
 const {hemi,sun}=sunSky(scene,light)
 const limit=renderer.capabilities?.maxTextureSize??resolution
 const size=Math.min(limit,settings.software?1024:resolution)
 Object.assign(renderer.shadowMap,{enabled:!settings.software,type:T.PCFShadowMap,
   autoUpdate:false,needsUpdate:true})
 sun.shadow.mapSize.setScalar(size)
 Object.assign(sun.shadow.camera,{near,far})
 const focus=(point,extent=radius)=>{
   const offset=sun.position.clone().sub(sun.target.position)
   sun.target.position.fromArray(point)
   sun.target.updateMatrixWorld()
   sun.position.copy(sun.target.position).add(offset)
   Object.assign(sun.shadow.camera,{left:-extent,right:extent,bottom:-extent,top:extent})
   sun.shadow.camera.updateProjectionMatrix()
   sun.shadow.normalBias=normalBias*(resolution/size)*extent/radius
   sun.shadow.bias=bias*extent/radius
   renderer.shadowMap.needsUpdate=true
 }
 focus(centre)
 const aim=vector=>{
   sun.position.fromArray(vector).add(sun.target.position)
   renderer.shadowMap.needsUpdate=true
 }
 if(direction)aim(direction)
 // A place may orient the sun in its local survey frame. Colour, intensity
 // and the sky contribution always come from the common daylight preset.
 const preset=(n,vector)=>{
   const rotation=daylightPreset(sun,hemi,n)
   if(vector)aim(vector)
   renderer.shadowMap.needsUpdate=true
   return rotation
 }
 return {hemi,sun,focus,aim,preset}
}

export function surveyScene(){
 const scene=new T.Scene(),light=new T.DirectionalLight(0xffefd4,2.6);
 light.position.set(320,540,200);scene.background=new T.Color(0xc2d8dc);
 scene.fog=new T.FogExp2(0xc2d8dc,.000235);
 scene.add(light,new T.HemisphereLight(0xf5f6f0,0xbeb49a,1.77));
 return scene
}

// Street visits and fixed study cameras use the same sun, exposure and
// environment. Street survey coordinates have east on X and south on Z.
export function streetDaylight(renderer,scene,view,{centre,sky=true,shadows}){
 const sunVector=[156,184,144],afternoonVector=[-154,125,103]
 const {settings}=view
 const resolution=sky&&!shadows?.axis&&!view.small?4096:2048
 const lights=outdoorLighting(renderer,scene,view.small,settings,{
   centre,resolution,radius:145,far:520,
   // Bias in shadow texels. A smaller map needs more clearance in metres
   // to keep a smooth street from shadowing itself at grazing angles.
   bias:settings.software?-.00085:sky?-.000066*4096/resolution:-.00018,
   normalBias:sky?.048*4096/resolution:.11,
 })
 // On software WebGL keep the cached sun for walking, even without HDR.
 renderer.shadowMap.enabled=true
 function set(afternoon){
   const direction=afternoon?afternoonVector:sunVector
   lights.preset(afternoon?1:0,direction)
   // Rotate the visible sky and specular lookup together with local north.
   const angle=Math.atan2(direction[0],direction[2])-Math.atan2(sunVector[0],sunVector[2])
   scene.backgroundRotation.y=scene.environmentRotation.y=angle
   lights.hemi.intensity*=sky?.85:1.1
   scene.environmentIntensity=.32
 }
 set(false)
 return {focus:lights.focus,set}
}
