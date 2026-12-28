import {cathedralDisplay} from './polished-floor.js';
import {cathedralDaylight} from './cathedral-daylight.js';
import {portalFocus} from './kosice-walk.js';
import {urbanView} from './urban-view.js';
import {frontageView} from './square-camera.js';
import {cathedralLights,compose,square} from './assets/scenes/kosice.js';

export function viewer(canvas,layers,onLoss,streetOnly=false,extension={}){
  let walking=false;
  const streetModel=()=>{
    const model=compose({extend:extension.extend});
    model.shadowFocus=eye=>walking&&(portalFocus(eye)||extension.shadow?.(eye));
    if(extension.detail)extension.detail(model);
    return model;
  };
  const live=urbanView(canvas,layers,onLoss,{compose:streetModel,shadowSize:extension.extend?2048:4096,sky:true,sunVector:[-168,172,88],centre:square.centre,
    environmentIntensity:.39,fill:1.64,haze:.00235,polar:.935,
    lights:streetOnly?[]:cathedralLights(),postprocess:streetOnly?undefined:cathedralDisplay});
  cathedralDaylight(live.parts['St Elisabeth']);
  const buildings=['Hlavná','St Michael','Urban Tower','St Elisabeth','Trees'].map(id=>live.parts[id]);
  // All interior batches follow the exterior. Keep the buffers intact
  // for the nave views but skip their triangles on the street route.
  const ranges=[];
  for(const {geometry:g} of live.parts['St Elisabeth'].children){
    const start=g.userData.parts?.find(p=>p.id.includes('.interior.'))?.first;
    if(start!==undefined)ranges.push([g,start*3]);
  }
  function route(active){
    if(streetOnly)active=true;
    if(walking===active)return;
    walking=active;
    for(const [g,count] of ranges)g.setDrawRange(0,active?count:Infinity);
  }
  return {...live,
    pose(view){route(true);live.pose(view)},
    show(view){route(false);live.show(view)},
    frontage(h){route(false);return frontageView(h,buildings)}
  };
}
