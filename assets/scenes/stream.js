import {streamReflection as reflect} from '../materials/stream-reflection.js';

export function streamReflection(root,level){
  const mesh=root.getObjectByName('Street · water');
  if(mesh)return reflect(mesh,level);
}
