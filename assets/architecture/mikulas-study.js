// Standalone reconstruction. Preserve the lightweight town mesh and avoid
// loading the stair, church furniture and sculpture in the street renderer.
import {buildMikulas} from './presov.js';
import {north} from './mikulas-north.js';
import {tower} from './mikulas-tower.js';
import {hall,piercedWall,furnishings} from './mikulas-interior.js';

export function buildMikulasStudy(batch,{southDoorOpen=false}={}){
  buildMikulas(batch,{tower,north,hall,piercedWall,furnishings:b=>furnishings(b,southDoorOpen)});
}
