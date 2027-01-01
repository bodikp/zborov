import {drawMap} from './street-visit.js';
import {compose} from '../../assets/scenes/dlha-luka.js';
import {route,walker,grade} from '../../packages/world/dlha-luka.js';
import {routes} from '../../places/sk/localities/dlha-luka/worlds/2026/world.json';

let walkingHeight;
export const visit={
  routes,
  compose(){
    const model=compose();
    walkingHeight=model.walkingHeight;
    return model;
  },
  walker:()=>walker(walkingHeight),
  shadows:{grade},centre:[58,5,-26],haze:.00165,overview:{eye:[20,2060,260],target:[20,0,-90],fov:67,near:50,far:5600,haze:0},back:['Places','Miesta'],
  routeMap:(canvas,stops)=>drawMap(canvas,stops,route)
};
