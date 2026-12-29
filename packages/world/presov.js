import {grade} from './presov-terrain.js';
// Hlavná's plazas have one walking surface. Index the actual mesh after
// assembly so a new bench, wall return or rail also blocks a visitor.
import {buildStreetGround} from '../renderer/street-ground.js';
export {pedestrian} from '../renderer/street-ground.js';
import {visitTrees as trees} from '../../places/sk/localities/presov/plan.js';

const c=Math.cos(Math.PI*24/180),s=Math.sin(Math.PI*24/180);
const scale=10,width=120*scale,length=200*scale;
const u=(x,z)=>((c*x-s*z)+56)*scale,v=(x,z)=>((s*x+c*z)+80)*scale;
export function streetGround(model){
  return buildStreetGround(model,{width,length,u,v,trees,grade});
}
