import {AnimationClip,QuaternionKeyframeTrack,VectorKeyframeTrack} from 'three';
import {rig} from '../assets/vehicles/rig.js';
import {course,duration} from '../assets/vehicles/course.js';
import {types,scaleFor} from '../assets/vehicles/types.js';

// Sample the Lab rig directly. Keep mesh pivots and the 72 second road course.
// Only transforms are baked. The Lab retains interactive finish and light controls.
export function vehicleClip(key){
  const c=rig(key,course(types[key]?scaleFor(types[key]):1));
  const nodes=[],times=[],tracks=[];
  c.root.name=key+'_course';
  c.root.traverse(o=>{
    if(o!==c.body&&o!==c.root)o.name=key+'_'+nodes.length;
    nodes.push({o,positions:[],rotations:[]});
  });
  for(let i=0;i<=duration*30;i++){
    const t=i/30;
    c.drive(t);
    times.push(t);
    for(const {o,positions,rotations} of nodes){
      o.position.toArray(positions,positions.length);
      const q=o.quaternion;
      // Use the adjacent quaternion hemisphere to avoid full revolutions on import.
      const n=rotations.length;
      const sign=n&&q.x*rotations[n-4]+q.y*rotations[n-3]+q.z*rotations[n-2]+q.w*rotations[n-1]<0?-1:1;
      rotations.push(q.x*sign,q.y*sign,q.z*sign,q.w*sign);
    }
  }
  c.drive(0);
  c.kit.set("Brake lights",0);
  for(const {o,positions,rotations} of nodes){
    if(positions.some((v,i)=>v!==positions[i%3]))
      tracks.push(new VectorKeyframeTrack(o.name+'.position',times,positions));
    if(rotations.some((v,i)=>v!==rotations[i%4]))
      tracks.push(new QuaternionKeyframeTrack(o.name+'.quaternion',times,rotations));
  }
  return {object:c.root,animations:[new AnimationClip(key+'_road',duration,tracks)]};
}
