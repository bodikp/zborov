import {presovView,presovScene} from '../../packages/world/presov-view.js';
import {routeMap} from './presov-path.js';
import {drape,grade} from '../../packages/world/presov-terrain.js';
import {compose} from '../../assets/scenes/presov.js';
import {streetGround,pedestrian} from '../../packages/world/presov.js';
import {routes} from '../../places/sk/localities/presov/worlds/2026/world.json';

let ground;
export const visit={
  routes,routeMap,...presovView,
  compose(){
    const model=compose({survey:true});
    ground=streetGround(model);
    return presovScene(drape(model),grade);
  },
  walker:start=>pedestrian(ground,start)
};
