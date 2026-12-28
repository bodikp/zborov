import {kosiceStudy} from '../../packages/world/kosice-view.js';
import {urbanView} from './urban-view.js';
import {frontageView} from './square-camera.js';

export function viewer(canvas,layers,onLoss,streetOnly=false,extension={}){
  let model;
  const study=kosiceStudy({...extension,interior:!streetOnly});
  const live=urbanView(canvas,layers,onLoss,{...study,compose:()=>model=study.compose()});
  const buildings=['Hlavná','St Michael','Urban Tower','St Elisabeth','Trees'].map(id=>live.parts[id]);
  function route(active){model.exterior(streetOnly||active)}
  return {...live,
    pose(view){route(true);live.pose(view)},
    show(view){route(false);live.show(view)},
    frontage(h){route(false);return frontageView(h,buildings)}
  };
}
