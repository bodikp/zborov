// Load these parts only for walk-throughs and matched views. Street views
// need no stair, furniture or Blender sculpture in their module graph.
import {north} from './mikulas-north.js';
import {tower} from './mikulas-tower.js';
import {hall,piercedWall,furnishings} from './mikulas-interior.js';

export function stNicholasDetail({southDoorOpen=false,finishes=false}={}){
  return {
    finishes,hall,piercedWall,
    tower:b=>tower(b,finishes),
    north:(b,polygon,light)=>north(b,polygon,light,finishes),
    furnishings:(b,batch)=>furnishings(b,southDoorOpen,finishes,finishes?batch:undefined)
  };
}
