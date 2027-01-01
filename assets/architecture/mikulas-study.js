// Standalone reconstruction. Preserve the lightweight town mesh and avoid
// loading the stair, church furniture and sculpture in the street renderer.
import {buildMikulas} from './presov.js';
import {north} from './mikulas-north.js';
import {tower} from './mikulas-tower.js';
import {hall,piercedWall,furnishings} from './mikulas-interior.js';

export function buildMikulasStudy(batch,{southDoorOpen=false,finishes=false}={}){
  buildMikulas(batch,{finishes,tower:b=>tower(b,finishes),
    north:(b,polygon,light)=>north(b,polygon,light,finishes),hall,piercedWall,furnishings:b=>furnishings(b,southDoorOpen,finishes,finishes?batch:undefined)});
}
