import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rigBody} from '../../assets/vehicles/rig.js';
import {course} from '../../assets/vehicles/course.js';

// Keep the editable parts in Blender, but draw opaque parts with the same
// material and pivot together. Transparent panes need independent sorting.
export function batch(body){
  const groups=new Map();
  for(const m of body.children){
    if(!m.isMesh||m.material.transparent)continue;
    const key=Object.keys(m.geometry.attributes).sort().join(',')+'|'+m.material.uuid+'|'+(m.userData.joint??'');
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(m);
  }
  for(const parts of groups.values()){
    if(parts.length<2)continue;
    const first=parts[0],geo=mergeGeometries(parts.map(m=>m.geometry));
    if(!geo)throw Error('Incompatible attributes for '+first.name);
    for(const m of parts){
      if(m!==first)body.remove(m);
      m.geometry.dispose();
    }
    first.geometry=geo;
  }
}

export async function fabia(bytes,track=course(),grouped=true){
  const {scene}=await new GLTFLoader().parseAsync(bytes,'');
  scene.name='fabia';
  if(grouped)batch(scene);
  return rigBody('fabia',track,scene);
}
