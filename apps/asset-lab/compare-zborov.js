// Staged alongside the visitor engine by the Lab build.
import {init} from './engine.js';

export async function mount(root,onLoss,era,{full=false}={}){
  root.id='viewport';
  const engine=await init({full,aimSpot:document.createElement('i'),dragScene:()=>false});
  engine.era(Number(era));
  engine.R.domElement.addEventListener('webglcontextlost',onLoss,{once:true});
  return {stand:engine.register,daylight:afternoon=>engine.setLight(afternoon?1:0)};
}
