import {streetVisit} from './street-visit.js';
import {routeMap} from './presov-path.js';
import {drape} from '../../packages/world/presov-terrain.js';
import {compose} from '../../assets/scenes/presov.js';
import {streetGround,pedestrian} from '../../packages/world/presov.js';
import {routes} from '../../worlds/sk/presov/2026/world.json';

let ground;
streetVisit({
  routes,routeMap,centre:[0,8,0],
  compose(){
    const model=compose({survey:true});
    ground=streetGround(model);
    model.reflections=[];
    return drape(model);
  },
  walker:start=>pedestrian(ground,start)
});
