import {wall} from './stonework.js';

// The church plan and registered cameras use local metres. The Hlavná
// scene and the batched finish inputs use the rotated site coordinates.
const x=0,z=-2.95,angle=-.096;
const unrotate=wall(0,0,-angle);
export const stNicholasFrame={
  toSite:wall(x,z,angle),
  toLocal:(u,y,v)=>unrotate(u-x,y,v-z),
  toLocalGeometry:geometry=>geometry.translate(-x,0,-z).rotateY(angle)
};
