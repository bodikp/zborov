import {streetVisit,drawMap} from './street-visit.js';
import {compose} from '../../assets/scenes/dlha-luka.js';
import {route,walker} from '../../packages/world/dlha-luka.js';
import {routes} from '../../worlds/sk/dlha-luka/2026/world.json';

let walkingHeight;
streetVisit({
  routes,
  compose(){
    const model=compose();
    walkingHeight=model.walkingHeight;
    return model;
  },
  walker:()=>walker(walkingHeight),
  staticShadows:true,centre:[58,5,-26],haze:.00165,overview:{eye:[20,2060,260],target:[20,0,-90],fov:67,near:50,far:5600,haze:0},back:['Places','Miesta'],
  routeMap:(canvas,stops)=>drawMap(canvas,stops,route)
});
