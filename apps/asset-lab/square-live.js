import {kosiceStudy} from '../../packages/world/kosice-view.js';
import {urbanView} from './urban-view.js';
import {frontageView} from './square-camera.js';

export function viewer(canvas,layers,onLoss){
  const live=urbanView(canvas,layers,onLoss,kosiceStudy({interior:true}));
  const buildings=['Hlavná','St Michael','Urban Tower','St Elisabeth','Trees'].map(id=>live.parts[id]);
  return {...live,frontage:h=>frontageView(h,buildings)};
}
