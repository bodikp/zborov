// Opt in from a scene. All meshes retain their normal equipment and wheel joints.
import {vehicle} from '../../../assets/vehicles/transport.js';
import {offsets} from './offsets.js';
import * as geometry from './geometry.js';
import {finish} from './finish.js';

export function fleetStudy(key,{textured=true}={}){
  if(!Object.hasOwn(offsets,key))throw Error('Unknown E09 vehicle '+key);
  const study={...geometry,offsets:offsets[key],wrap:true,focus:true,
    shape:(g,t)=>geometry.sections(g,t,true)};
  const car=vehicle(key,true,{study});
  if(textured)finish(car);
  return car;
}
