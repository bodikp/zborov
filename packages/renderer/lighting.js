import * as T from 'three'
export function outdoorLighting(R,scene,small,settings){
 const hemi=new T.HemisphereLight(0xe8f3ff,0x958677,1.48),sun=new T.DirectionalLight(0xffe0b1,3.1)
 scene.add(hemi,sun,sun.target);sun.castShadow=true
 R.shadowMap.enabled=!settings.software;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false
 sun.shadow.mapSize.setScalar(settings.software?1024:small?2048:3072)
 Object.assign(sun.shadow.camera,{near:10,far:550,left:-118,right:118,bottom:-118,top:118})
 sun.shadow.camera.updateProjectionMatrix()
 // Preserve the desktop offset in texels when the shadow map is smaller.
 // A fixed world offset leaves bands of self-shadow on walls at low resolution.
 sun.shadow.normalBias=.048*3072/sun.shadow.mapSize.x
 sun.shadow.bias=-.000085
 return {hemi,sun}
}

export function surveyScene(){
 const scene=new T.Scene(),light=new T.DirectionalLight(0xffefd4,2.6);
 light.position.set(320,540,200);scene.background=new T.Color(0xc2d8dc);
 scene.fog=new T.FogExp2(0xc2d8dc,.000235);
 scene.add(light,new T.HemisphereLight(0xf5f6f0,0xbeb49a,1.77));
 return scene
}
