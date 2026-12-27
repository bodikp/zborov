// Small specimen setups for builders that normally take a parent, a street
// section or a batch. No duplicate meshes and no dependence on town menus.
import {construction} from './assets/architecture/batch.js';
import {frame,facade,downpipe} from './assets/architecture/components.js';
import {finishLibrary} from './assets/materials/architecture.js';

export async function specimen(builder,key,parameters,root,{notify}){
  if(builder==='gateway'){
    const {gateway}=await import('./assets/scenes/gate.js');
    return {root:gateway(parameters)};
  }
  if(builder==='person'||builder==='hen'){
    const {person,loadPeople}=await import('./assets/life/people.js');
    const {hen}=await import('./assets/life/hens.js');
    const old=builder==='hen'||['farmer','neighbour'].includes(key);
    const people=await loadPeople(old);
    const actor=builder==='hen'?hen(root,people[key]):person(root,key,people[key]);
    let time=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {root,get playing(){return playing},
      toggle(){playing=!playing;notify()},
      update(dt){if(playing)actor.update(time+=dt)}};
  }
  const batch=construction(),lib=finishLibrary();
  let coat;
  if(builder==='buildStudy'){
    const {studies}=await import('./assets/scenes/heritage.js');
    // The historic residence and its attached church are one reconstruction.
    const study=studies.find(s=>s.id===(key==='sophia'?'rakoczi':key));
    const big=study.year===1910;
    coat={origin:[0,0,0],roll:.008,grain:big?.94:1.05,splash:big?.26:.36,...study.build(batch)};
  }else if(builder==='frame'){
    const t=frame(batch);
    facade(t,4.4,0,3.2,[{kind:'door',x:-1.15,y:1.09,w:1,h:2.18},
      {kind:'window',x:.78,y:1.63,w:1.34,h:1.45}],{detail:true,seed:1});
    downpipe(t,1.99,3.2);
  }else if(builder==='buildEdge'){
    const {accessPlan,buildEdge}=await import('./assets/scenes/property-edge.js');
    const {residentialFinish}=await import('./assets/materials/residential.js');
    const plan=accessPlan({width:14,gateZ:0,roadZ:3.2,start:[-4,0,-1.5],drive:[2.6,0,-1.5],
      mechanism:parameters.mechanism});
    const palette={metal:residentialFinish('metal','enamel'),paving:residentialFinish('paving','pavers')};
    buildEdge(frame(batch),plan,{id:'sample',pattern:parameters.pattern,palette});
  }else throw Error('No specimen builder for '+builder);
  batch.finish(root,lib,{label:key??builder,coat});
  return {root,dispose:()=>lib.dispose()};
}
