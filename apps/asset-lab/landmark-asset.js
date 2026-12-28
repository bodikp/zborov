import {present} from './rendering.js';
// The specimen and Photo Lab use the same surveyed meshes, down to the doors.
import * as T from 'three';
import {landmarks,frames,landmarkIds} from '../../packages/world/heritage.js';
import {closedDoors} from '../../packages/world/landmarkFinish.js';
import {fitDistance} from '../../assets/household/display.js';
import {finishes} from './landmark-materials.js';

export function landmarkAsset({entry,scene,camera,nav,renderer,notify}) {
  const index=landmarkIds.indexOf(entry.id);
  if(index<0)throw Error('Unknown building '+entry.id);
  const groups=Array.from({length:index<2?2:4},()=>new T.Group());
  const modern=Number(entry.year)!==1955;
  landmarks({},groups,[],modern,true);
  const root=groups[index];
  const materials=modern&&renderer&&typeof window!=='undefined'?finishes(renderer.cpu,notify):null;
  materials?.apply(root,index);
  if(modern)root.add(closedDoors(frames[index],index));
  const bounds=new T.Box3().setFromObject(root), center=bounds.getCenter(new T.Vector3());
  root.position.set(-center.x,-bounds.min.y,-center.z);
  bounds.translate(root.position);
  scene.add(root);
  const radius=bounds.getSize(new T.Vector3()).length();
  function frame(){
    nav.set('orbit');
    camera.fov=30;
    camera.clearViewOffset();
    const {orbit}=nav;
    bounds.getCenter(orbit.target);
    orbit.maxDistance=radius*20;
    const direction=new T.Vector3(.8,.35,1).normalize();
    camera.position.copy(orbit.target).add(direction);
    camera.lookAt(orbit.target);
    const distance=fitDistance(bounds,camera,camera.aspect,1.32);
    camera.position.copy(orbit.target).addScaledVector(direction,distance);
    camera.updateProjectionMatrix();
    orbit.update();
  }
  function dispose(){
    materials?.dispose();
    root.removeFromParent();
    const resources=new Set();
    for(const group of groups)group.traverse(o=>{
      if(!o.isMesh)return;
      resources.add(o.geometry);
      for(const m of [o.material].flat())resources.add(m);
    });
    resources.forEach(resource=>resource.dispose());
  }
  let baked=true;
  return {root,bounds,radius,filename:'zborov-'+entry.id,frame,dispose,
    get baked(){return !renderer?.cpu&&materials?.pages.has(index)?baked:null},
    toggleLight(){
      baked=materials.lighting(index,!baked);
      notify();
    },
    setup(){},pick(){},draw(){present(renderer,scene,camera)}};
}
