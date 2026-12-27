// Adapter for the shared Photo Lab. The camera, picks and exported coordinates
// stay in the square's local metre frame. No parish grade or light maps apply.
import * as T from 'three';
import {contactShadows} from './contact-shadows.js';
import {cathedralLights,compose} from '../../assets/scenes/kosice.js';
import {houses} from '../../places/sk/localities/kosice/fronts.js';
import {resolveFront} from '../../assets/architecture/townhouse.js';
import {chapelFrame} from '../../assets/architecture/ke-michael.js';
import {wall} from '../../assets/architecture/stonework.js';
import {partAt} from '../../assets/architecture/batch.js';
import {place} from './landmark-view.js';
import {softwareRenderer} from './software.js';

// Use the same front lines and estimated depths as the composed street.
// The two freestanding neighbours use their main wall rectangles only.
export function cathedralPlan(){
  const footprint=(origin,left,front,width,depth)=>{
    const ring=[[left,front],[left+width,front],[left+width,front-depth],[left,front-depth]];
    return ring.map(([u,v])=>{
      const [x,,z]=origin(u,0,v);
      return [x,z];
    });
  };
  const buildings=houses.map(spec=>{
    const {x,z,angle,width,depth}=resolveFront(spec);
    return footprint(wall(x,z,angle),0,0,width,depth);
  });
  buildings.push(footprint(wall(39.65,-51.23,-.35),-5.68,5.68,11.36,11.36),
    footprint(chapelFrame,1.942,4.77,17.478,9.54));
  return {roads:[],buildings};
}

export function cathedralStudy(canvas){
  const context=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.055,460);
  const sun=new T.DirectionalLight(0xfff0db,3.55);
  sun.target.position.set(39,10,-9.5);
  sun.position.set(182,199,123);
  const renderer=context?new T.WebGLRenderer({canvas,context}):softwareRenderer(canvas,sun,{wind:0});
  if(!renderer)throw Error('No rendering context');
  if(context){
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.16;
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.autoUpdate=false;
    sun.castShadow=true;
    sun.shadow.mapSize.set(2048,2048);
    Object.assign(sun.shadow.camera,{left:-67,right:67,top:67,bottom:-67,near:10,far:480});
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias=.055;
    sun.shadow.bias=-.00012;
  }
  if(!context)canvas.style.background='#c9d8df';
  const {group,parts}=compose();
  const subject=parts['St Elisabeth'];
  group.updateMatrixWorld(true);
  scene.background=new T.Color(0xc9d8df);
  scene.add(...(context?cathedralLights():[]),group,sun,sun.target,new T.HemisphereLight(0xf7f7ff,0xcab8a2,1.84));
  const display=(context&&contactShadows(renderer))||renderer;
  let previous;
  const draw=(index,pose,aspect,inside,width,closed,grounds)=>{
    const surrounding=!!context&&grounds&&!inside;
    if(previous!==surrounding){
      for(const child of group.children)child.visible=child===subject||child===parts.Square||surrounding;
      previous=surrounding;
      if(context)renderer.shadowMap.needsUpdate=true;
    }
    place(camera,index,pose,aspect);
    renderer.setSize(width,Math.round(width/aspect),false);
    display.render(scene,camera);
  };
  draw.cpu=!context;
  draw.baked=()=>false;
  draw.pick=(index,x,y)=>{
    const ray=new T.Raycaster();
    ray.setFromCamera({x:x*2-1,y:1-2*y},camera);
    const [hit]=ray.intersectObjects(group.children.filter(c=>c.visible),true);
    if(hit?.object.parent!==subject)return null;
    return {xyz:hit.point.toArray().map(v=>+v.toFixed(4)),partId:partAt(hit)};
  };
  return draw;
}
