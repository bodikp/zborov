import {radiance} from '../renderer/radiance.js'
import {roomViews,places} from './fortress.js'

// The active street view already limits its reach by setting, survey
// extent and height. The castle has a separate local coordinate frame.
export function nearShadowRange({x,y,z},streetRange=0){
 return Math.max(streetRange,Math.min(33-y,108-Math.abs(x),125-Math.abs(z)))
}

// Castle light volumes are registered to the local survey. Each room
// contains one fixed reflection capture at the corresponding view index.
export function lighting(R,scene,maps,sun,assets,small,settings){
 const reflections=[]
 for(const [index,view] of roomViews.entries()){
   places[view[4]].traverse(mesh=>{
     if(mesh.isMesh&&['m','g'].includes(mesh.userData.materialKey))
       reflections.push({index,mesh,intensity:.74})
   })
 }
 return radiance(R,scene,maps,sun,small,settings,{
   initial:1680,origin:[-93.5,-33.5,-57.5],size:[148,66,172],
   volume:year=>assets[year+'.lut'],
   reflections,probes:{key:1680,url:assets['rooms.lut'],count:roomViews.length},
   nearRange:eye=>nearShadowRange(eye,settings.streetRange)
 })
}
