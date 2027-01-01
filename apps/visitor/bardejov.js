import {drawMap} from './street-visit.js';
import {compose} from '../../assets/scenes/bardejov.js';
import {route,streetGround,grade} from '../../packages/world/bardejov.js';
import {routes} from '../../places/sk/localities/bardejov/worlds/2026/world.json';

import {pedestrian} from '../../packages/renderer/street-ground.js';

let ground;
export const visit={
  routes,
  compose(){
    const model=compose();
    ground=streetGround(model);
    return model;
  },
  walker:start=>pedestrian(ground,start),
  shadows:{grade},centre:[-38,5,180],haze:.00135,
  overview:{eye:[-40,630,320],target:[-40,0,177],fov:67,near:10,far:2400,haze:0},
  back:['Places','Miesta'], routeMap:(canvas,stops)=>drawMap(canvas,stops,route)
};
