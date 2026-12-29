import {streetPlanting} from '../../packages/world/landscape.js';
import {streetView} from '../../packages/renderer/street-view.js';

// The Lab adds a layer picker to the same view used for a visitor walk.
export function urbanView(canvas,layers,onLoss,options){
  const live=streetView(canvas,onLoss,options,streetPlanting),switches=[];
  for(const [name,part] of Object.entries(live.parts)){
    const label=document.createElement('label'),input=document.createElement('input');
    input.type='checkbox';
    input.checked=part.visible;
    input.onchange=()=>{part.visible=input.checked;live.updateLayers()};
    label.append(input,name);
    layers.append(label);switches.push(input);
  }
  return {...live,
    show(view){live.show(view);for(const input of switches)input.checked=true},
    dispose(){live.dispose();layers.replaceChildren()}
  };
}
