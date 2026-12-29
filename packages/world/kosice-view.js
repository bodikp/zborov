import {streetGlass} from '../../assets/materials/street-glass.js';
import {createGroundCover} from '../../assets/ground/field.js';
import {lawns} from '../../places/sk/localities/kosice/plan.js';
import {lawnSampler} from '../../assets/ground/lawn.js';
import {entranceShadows} from '../renderer/entrance-shadows.js';
import {cathedralDaylight} from './cathedral-daylight.js';
import {reflectiveFloor} from '../renderer/reflective-floor.js';
import {square,compose,cathedralLights} from '../../assets/scenes/kosice.js';

// Keep one shadow projection per entrance. Moving the shadow camera
// with each step would make the joints shimmer during the walk.
const thresholds=[
  {centre:[16,4,-9.5],radius:23},
  {centre:[38.7,4,-25.4],radius:22},
  {centre:[38.6,4,11.7],radius:21}
];
export const portalFocus=entranceShadows(thresholds);

export const kosiceView={centre:square.centre,sunVector:[-168,172,88],sky:true,
  environmentIntensity:.39,fill:1.64,haze:.00235,polar:.935};

export function cathedralDisplay(renderer){
  return reflectiveFloor(renderer,{
    name:'St Elisabeth · diagonalFlags',height:.055,
    contains:({x,y,z})=>x>=16&&x<=74&&y>=.095&&y<=24&&Math.abs(z+9.5)<=15.6
  });
}

// The visitor and Lab can both use the exterior walk. Only an interior
// study needs the ceiling lamps and a reflected view of the nave.
export function kosiceStudy({extend,shadow,detail,interior=false}={}){
  return {...kosiceView,fill:extend?1.25:kosiceView.fill,staticShadows:!!extend,shadowSize:extend?2048:4096,
    lights:interior?cathedralLights():[],postprocess:interior?cathedralDisplay:undefined,
    compose:()=>{
      const model=kosiceScene(compose({extend}),{shadow,detail});
      model.exterior(!interior);
      return model;
    }
  };
}
function kosiceScene(model,{shadow,detail}){
  model.animate=model.parts['Hlavná · park']?.userData.animate;
  model.groundCover={create:createGroundCover,sample:lawnSampler(Object.values(lawns),{height:.13}),parent:model.parts.Square};
  if(detail){
    const rows=Object.values(model.parts).filter(g=>g.name==='Námestia'||
      (g.name.startsWith('Hlavná')&&g.name!=='Hlavná · park'));
    const glass=streetGlass(rows,{offset:40,slope:.34,start:-770,length:1080},model.parts.Trees);
    const dispose=model.dispose;
    model.dispose=()=>{glass.dispose();dispose()};
  }
  // Supplement the street elevations with block captures on desktop.
  if(detail&&!globalThis.matchMedia?.('(pointer: coarse)').matches){
    model.reflections=[];
    for(const [name,eye,radius] of [
      ['Hlavná',[4,3,-26],44],['Alžbetina · context',[-48,3,14],32],
      ['Hlavná · Dolná brána',[104,3,183],69],['Hlavná · Divadlo',[-33,3,-213],84],
      ['Hlavná · Sever',[-119,4,-502],88],['Hlavná · Maratón',[-180,5,-650],84]
    ]){
      const mesh=model.parts[name]?.children.find(o=>o.material.userData.windowPane);
      if(mesh)model.reflections.push({mesh,eye,radius,size:128,intensity:.87});
    }
  }
  const church=model.parts['St Elisabeth'];
  cathedralDaylight(church);
  detail?.(model);
  const ranges=[];
  for(const {geometry:g} of church.children){
    const start=g.userData.parts?.find(p=>p.id.includes('.interior.'))?.first;
    if(start!==undefined)ranges.push([g,start*3]);
  }
  let outside=false;
  model.shadowFocus=eye=>outside&&(portalFocus(eye)||shadow?.(eye));
  model.exterior=active=>{
    if(active===outside)return;
    outside=active;
    for(const [g,count] of ranges)g.setDrawRange(0,active?count:Infinity);
  };
  return model;
}
