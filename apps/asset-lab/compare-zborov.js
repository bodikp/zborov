// Staged alongside the visitor engine by the Lab build.
import {init} from './engine.js';

export async function mount(root,onLoss,era){
  root.id='viewport';
  const engine=await init({aimSpot:document.createElement('i'),dragScene:()=>false});
  engine.era(Number(era));
  engine.R.domElement.addEventListener('webglcontextlost',onLoss,{once:true});
  return shot=>engine.register(shot);
}
