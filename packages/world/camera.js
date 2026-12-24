import {support,eye} from './walker.js'
import {H} from './land.js'
import {cameraRig as createRig} from '../renderer/navigation.js'
export {walkSpeed,runSpeed} from '../renderer/navigation.js'
export function cameraRig(world,cam,body){
 return createRig(world,cam,body,{height:H,support,eye})
}
