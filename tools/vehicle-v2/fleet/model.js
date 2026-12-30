import {nose} from './nose.js';
import {fabiaBody} from './fabia-body.js';
import {scoutRear} from './scout-rear.js';
import {t5Rear} from './t5-rear.js';
import {sprinterFront} from './sprinter-front.js';
import {glazing,rearCut,mirror,straightenBelt} from './glazing.js';
import {fabiaRear} from './fabia-rear.js';
import * as pressings from './panels.js';
import {cargoDoors} from './cargo.js';
import {runningGear} from './running-gear.js';
import * as arches from './arches.js';
import {valance} from './valance.js';
import {detail} from './detail.js';
import {control} from './control.js';
import {localFit} from './local.js';
import {crown,wheel} from './coach.js';
// Opt in from a scene. All meshes retain their normal equipment and wheel joints.
import {vehicle} from '../../../assets/vehicles/transport.js';
import {offsets} from './offsets.js';
import * as geometry from './geometry.js';
import {finish} from './finish.js';

import {fields} from './fields.js';
import {refine,envelope} from './field.js';
import {optics,plates} from './optics.js';

export function shell(key,{bare=false,panels=false,coach=false,apron=false,rolled=false,formed=false,hatch=false,rear=false,pressed=false,cuts=false,lift=false,alloy=false,panes=false}={}){
  if(!Object.hasOwn(offsets,key))throw Error('Unknown E09 vehicle '+key);
  const grid=panels?offsets[key].map(([x,y,z],i)=>{
    const scale=i>=8&&i<32?.17:1;
    return [x*scale,y*scale,z*scale];
  }):offsets[key];
  const study={...geometry,pressings:pressed?pressings:null,
    mirror:panes?mirror:null,glazing:panes?glazing:null,rearCut:panes&&key==='fabia'?rearCut:null,
    cargoCut:cuts?{t5:-.951,sprinter:-1.039}[key]:undefined,
    tailgate:args=>{if(!lift)geometry.tailgate({...args,hatch,rear})},
    ends:args=>geometry.ends({...args,apron,lift}),bare,panels,coach,
    arches:rolled?arches:null,wheel:alloy&&key==='fabia'?arches.fabiaAlloy:rolled?args=>arches.wheel(args,formed):wheel,
    offsets:grid,wrap:true,focus:true,
    shape:(g,t)=>geometry.sections(g,t,true)};
  return vehicle(key,true,{study});
}

export function fleetStudy(key,{textured=true,coach=true,paired=coach,sculpt=paired,apron=sculpt,rolled=apron,fitment=rolled,hatch=fitment,rear=hatch,pressed=rear,cuts=pressed,lift=cuts,alloy=lift,panes=lift,moulded=panes,bodywork=false}={}){
  lift=lift&&key==='fabia';
  const car=shell(key,{bare:true,panels:true,coach,apron,rolled,formed:fitment,hatch,rear,pressed,cuts,lift,alloy,panes});
  for(const stage of fields)refine(car,stage[key],true);
  optics(car,sculpt,lift);
  plates(car,coach,lift);
  envelope(car);
  if(coach)crown(car);
  if(paired)localFit(car,control[key]);
  if(sculpt)localFit(car,detail[key]);
  if(apron)valance(car);
  if(rolled)arches.corners(car);
  if(fitment)runningGear(car);
  if(rear)cargoDoors(car);
  if(panes&&(key==='t5'||key==='sprinter'))straightenBelt(car);
  if(lift)fabiaRear(car,moulded);
  else if(pressed)pressings.hardware(car);
  if(moulded&&key==='sprinter')sprinterFront(car);
  if(moulded&&key==='t5')t5Rear(car);
  if(moulded&&key==='kodiaq')scoutRear(car);
  if(bodywork&&key==="fabia"){
    nose(car);
    fabiaBody(car);
  }
  if(textured)finish(car);
  return car;
}
