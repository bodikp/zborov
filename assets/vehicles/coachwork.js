import {BufferGeometry,Float32BufferAttribute} from 'three';
import {panels} from './panels.js';

// The runtime owns the pivot and material. The Blender cage owns the surface.
export function coachwork(name){
  const [points,normals,faces]=panels[name];
  const g=new BufferGeometry();
  for(const [attribute,data] of [['position',points],['normal',normals]])
    g.setAttribute(attribute,new Float32BufferAttribute(data.map(x=>x/10000),3));
  g.normalizeNormals();
  g.setAttribute('uv',new Float32BufferAttribute(new Float32Array(2*points.length/3),2));
  g.setIndex(faces);
  return g;
}
