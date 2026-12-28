import {present} from '../../packages/renderer/resolve.js';
// Use the very same survey mesh factory as prepare-world and the Map viewer.
import * as T from 'three';
import {createScene} from './world/scene.js';
import {createRenderer} from '../../packages/renderer/runtime.js';
import {applyView} from '../../packages/renderer/shot.js';

export async function drawSurvey(canvas,{width,height,view,key}) {
  const data=await Promise.all(['ground','valley','relief'].map(async name=>{
    const r=await fetch('world/'+name+'.bin');
    if(!r.ok)throw Error(name);
    return r.arrayBuffer();
  }));
  const {scene,select}=createScene(data);
  select(key,view.aspect);
  const camera=new T.PerspectiveCamera(46,1,.22,18000);
  applyView(camera,view,width,height);
  const renderer=createRenderer(T,'survey',{canvas});
  renderer.setSize(width,height,false);
  present(renderer,scene,camera);
}
