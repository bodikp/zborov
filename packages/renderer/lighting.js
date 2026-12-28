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
 return {hemi,sun,focus,aim}
}

export function surveyScene(){
 const scene=new T.Scene(),light=new T.DirectionalLight(0xffefd4,2.6);
 light.position.set(320,540,200);scene.background=new T.Color(0xc2d8dc);
 scene.fog=new T.FogExp2(0xc2d8dc,.000235);
 scene.add(light,new T.HemisphereLight(0xf5f6f0,0xbeb49a,1.77));
 return scene
}
