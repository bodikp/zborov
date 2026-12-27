import {cathedralDisplay} from './polished-floor.js';
import {cathedralDaylight} from './cathedral-daylight.js';
import {urbanView} from './urban-view.js';
import {frontageView} from './square-camera.js';
import {cathedralLights,compose,square} from './assets/scenes/kosice.js';

export function viewer(canvas,layers,onLoss){
  const live=urbanView(canvas,layers,onLoss,{compose,sky:true,centre:square.centre,lights:cathedralLights(),postprocess:cathedralDisplay});
  cathedralDaylight(live.parts['St Elisabeth']);
  const buildings=['Hlavná','St Michael','Urban Tower','St Elisabeth','Trees'].map(id=>live.parts[id]);
  return {...live,frontage:h=>frontageView(h,buildings)};
}
