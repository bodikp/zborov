import {entranceShadows} from '../asset-lab/entrance-shadows.js';
import {streetVisit} from './street-visit.js';
import {routeMap} from './presov-path.js';
import {drape} from '../../packages/world/presov-terrain.js';
import {compose} from '../../assets/scenes/presov.js';
import {streetGround,pedestrian} from '../../packages/world/presov.js';
import {routes} from '../../worlds/sk/presov/2026/world.json';

let ground;
streetVisit({
  routes,routeMap,centre:[0,8,0],haze:.0028,
  // A quarter of the shadow texels on touch-first devices. Keep the
  // close focus at entrances independently of the screen orientation.
  shadowSize:matchMedia('(pointer: coarse)').matches?2048:4096,
  compose(){
    const model=compose({survey:true});
    ground=streetGround(model);
    model.reflections=[];
    model.shadowFocus=entranceShadows([
      [-5.27,2.4,17.9],[-25.8,3,-.6],[-10,3,-47.8],[-7.81,2.8,-68.23],
      [47.7,2.4,-12.87],[49.7,2,86.61]
    ].map(centre=>({centre,radius:48})));
    return drape(model);
  },
  walker:start=>pedestrian(ground,start)
});
