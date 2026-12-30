import {detail} from './detail.js';
import {control} from './control.js';
import {localFit} from './local.js';
import {crown,wheel} from './coach.js';
// Opt in from a scene. All meshes retain their normal equipment and wheel joints.
import {vehicle} from '../../../assets/vehicles/transport.js';
import {offsets} from './offsets.js';
import * as geometry from './geometry.js';
import {finish} from './finish.js';

import {fields} from './fields.js';
import {refine,envelope} from './field.js';
import {optics,plates} from './optics.js';

export function shell(key,{bare=false,panels=false,coach=false}={}){
  if(!Object.hasOwn(offsets,key))throw Error('Unknown E09 vehicle '+key);
  const grid=panels?offsets[key].map(([x,y,z],i)=>{
    const scale=i>=8&&i<32?.17:1;
    return [x*scale,y*scale,z*scale];
  }):offsets[key];
  const study={...geometry,bare,panels,coach,wheel,offsets:grid,wrap:true,focus:true,
    shape:(g,t)=>geometry.sections(g,t,true)};
  return vehicle(key,true,{study});
}

export function fleetStudy(key,{textured=true,coach=true,paired=coach,sculpt=paired}={}){
  const car=shell(key,{bare:true,panels:true,coach});
  for(const stage of fields)refine(car,stage[key],true);
  optics(car,sculpt);
  plates(car,coach);
  envelope(car);
  if(coach)crown(car);
  if(paired)localFit(car,control[key]);
  if(sculpt)localFit(car,detail[key]);
  if(textured)finish(car);
  return car;
}
