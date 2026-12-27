import {contactShadows} from './contact-shadows.js';
import {urbanView} from './urban-view.js';
import {frontageView} from './square-camera.js';
import {cathedralLights,compose,square} from './assets/scenes/kosice.js';

export function viewer(canvas,layers,onLoss){
  const live=urbanView(canvas,layers,onLoss,{compose,centre:square.centre,lights:cathedralLights(),postprocess:contactShadows});
  const buildings=['Hlavná','St Michael','Urban Tower','St Elisabeth','Trees'].map(id=>live.parts[id]);
  return {...live,frontage:h=>frontageView(h,buildings)};
}
