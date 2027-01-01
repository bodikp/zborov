import {frame} from './components.js';
import {elevation} from './front.js';
import {surveyedRoof} from './footprint.js';
// Inference is a fallback. A dated survey may provide a template, surface
// changes or pigment without having to take over the whole building.
import {residentialFinish} from '../materials/residential.js';
import {chooseFamily,resolveHouse,sample} from './resolve.js';
import {fitRing} from './sites.js';
import {buildHouse} from './house.js';

export function resolveProperty({id,year,width,depth,eave,tag,hip,end,sampledTone},fit={}){
  const template=fit.template??chooseFamily({id,year,width,depth,eave,tag,hip,end});
  if(!template)return;
  const house=resolveHouse({template,width,depth},{id,year,sampledTone,changes:fit.changes});
  if(fit.paint!=null){
    house.wallTone=fit.paint;
    house.origin.wallTone=fit.source;
  }
  return house;
}

// Pane divisions belong to the plan. A settlement can supply an inferred
// finish for the whole house without overriding a dated replacement.
export function applySashPalette(house,palette){
  const {parts,origin,id}=house;
  const choices=palette?.[parts.wall];
  if(!choices?.length||parts.service||parts.sash||parts.frame!=='six-light'||
    origin.frame!=='template/'+house.template)return;
  const {finish,color}=choices[Math.floor(sample(id,'sash-finish')*choices.length)];
  if(!['painted','oak'].includes(finish)||!palette.source?.trim())throw RangeError('Invalid timber sash palette');
  parts.sash=residentialFinish('frame',finish,{color});
  origin.sash=palette.source;
}

// Rectangular lots in a survey grid. Polygonal shells can use resolveProperty
// alone, retaining their actual wall lengths, party walls and roof planes.
export function rectangularProperty(lot,year,fit={}){
  const {id,kind:tag,width,depth,levels,tone,peak}=lot;
  const service=['garage','farm_auxiliary','shed','carport'].includes(tag)||!levels&&width*depth<52;
  const guess=service?2.64:3.15*(levels||(+id%4===0?2:1))+.48;
  const eave=fit.eave??(peak?Math.max(2.5,peak-Math.min(4.1,.38*Math.min(width,depth))):guess);
  const house=resolveProperty({id,year,width,depth,eave,tag,end:width<depth,sampledTone:tone},fit);
  return {eave,house,service};
}

export function lotFrame(x,z,yaw,level){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  return (u,y,v)=>[x+u*c+v*s,level+y,z-u*s+v*c];
}

export function placeHouse(batch,house,{point,height,terrain,floor=-2,clear,onEntrance,thresholdTerrain,fitThreshold}){
  const relative=sample=>(x,y,z)=>{
    const [u,base,v]=point(x,0,z);
    return sample(u,v)-base;
  };
  return buildHouse(batch,house,{point,grade:relative(terrain),height,floor,clear,onEntrance,fitThreshold,
    thresholdGrade:thresholdTerrain&&relative(thresholdTerrain)});
}

// The survey defines which lots are reserved for independently built sites.
export function* properties(lots,{year,fits={},reserved=[],custom=[]}){
  const skip=new Set(reserved),overrides=new Set(custom);
  for(const item of lots){
    if(skip.has(item.id))continue;
    let lot=item;
    if(!item.at){
      const {x,z,w,d,a}=fitRing(item.ring);
      lot={...item,at:[x,z],width:w,depth:d,yaw:a};
    }
    const {house,eave,service}=rectangularProperty(lot,year,fits[lot.id]);
    const local=overrides.has(lot.id);
    yield {lot,house:local?null:house,eave,service,local,surveyed:fits[lot.id]?.surveyed};
  }
}

// Batch ordinary buildings by detail region. Keep exceptional geometry in
// the caller's frame and return the built thresholds for paths and gardens.
export function buildProperties(rows,{terrain,detail,secondary,custom,decorate,frontage,assembly}){
  const entrances=new Map();
  for(const row of rows){
    const {lot,house,eave,local}=row;
    const [x,z]=lot.at,y=terrain(x,z);
    const point=lotFrame(x,z,lot.yaw,y);
    if(local){
      custom(row,point);
      assembly?.built(lot.id,'pavilion');
      continue;
    }
    detail.add(x,y,z,b=>{
      b.part(lot.id);
      if(!house)return secondary(b,point,lot,eave);
      b.placed?.({id:lot.id,builder:'buildHouse',key:house.template,roofKey:house.parts.material,
        transform:row.surveyed?{ring:lot.ring,edge:row.surveyed.edge}:{at:lot.at,yaw:lot.yaw}});
      // A side entrance can face away from the street. Route from the
      // outermost tread of the selected door, never its wall centre.
      let garage;
      // The network that will pave the path also sets the foot of the
      // flight. Keep studies and lots without a path on their own datum.
      const fronts=frontage?.(lot);
      const fitThreshold=fronts?(wall,args)=>{
        const fit=fronts.fitEntrance(lot.id,wall,args);
        // A neighbouring wall can rule out every flight. A zero-step
        // result there is no evidence for removing a raised floor. Keep
        // the template opening and let the planner flag the obstruction.
        if(!args.drive&&fit?.steps===0&&args.base-fit.sill>.175)return;
        return fit;
      }:undefined;
      const entrance=row.surveyed?surveyedResidence(b,row,row.surveyed,terrain,fitThreshold):
        placeHouse(b,house,{point,height:eave,terrain,fitThreshold,
          onEntrance:opening=>{if(opening.drive)garage??=opening}}).entrance;
      if(entrance){
        if(!entrances.has(lot.id))entrances.set(lot.id,{...entrance,garage});
        decorate?.(b,point,lot,entrance);
      }
    });
    if(assembly){
      const ring=row.surveyed?lot.ring:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
        const [x,,z]=point(u*lot.width/2,0,v*lot.depth/2);
        return [x,z];
      });
      assembly.built(lot.id,house?.template??'secondary',ring);
    }
  }
  return entrances;
}

// Use the surveyed street edge as the local X axis. The outward normal
// is (-dz, dx) in east/south metres. The house and the approach planner share the emitted doorway.
function surveyedResidence(batch,{house,lot,eave},fit,terrain,fitThreshold){
  const {ring,at:[x,z]}=lot;
  const {edge,entry,bays,ridge,rise,tone,stack}=fit;
  const [a,b]=ring[edge],[u,v]=ring[(edge+1)%ring.length];
  const yaw=Math.atan2(b-v,u-a),c=Math.cos(yaw),s=Math.sin(yaw);
  const local=([i,j])=>[(i-x)*c-(j-z)*s,(i-x)*s+(j-z)*c];
  const floor=terrain(x,z),point=lotFrame(x,z,yaw,floor);
  const {wall,material}=house.parts;
  const shell={...house,parts:{...house.parts,entry,bays}};
  const t=frame(batch,point);
  batch.exposeRoof?.(material);
  const level=surveyedRoof((m,...args)=>t.quad(m==='wall'?wall:m==='oak'?'joinery':m,...args),
    ring.map(local),{eave,rise,ridge,material,tone,wall:house.wallTone});
  if(stack){
    const [i,j]=local(stack),h=level([i,j]);
    t.box('render',0xc1aa94,i,h+.25,j,.49,1.65,.55);
    t.box('zinc',0x635959,i,h+1.1,j,.61,.11,.69);
  }
  let entrance;
  for(const [i,[left,top]] of ring.entries()){
    const [right,bottom]=ring[(i+1)%ring.length];
    const length=Math.hypot(right-left,bottom-top);
    const at=lotFrame((left+right)/2,(top+bottom)/2,Math.atan2(top-bottom,right-left),floor);
    const grades=[terrain(left,top)-floor,terrain(right,bottom)-floor];
    const low=Math.min(...grades)-.65;
    const facing=i===edge,back=Math.abs((right-left)*c-(bottom-top)*s)>length*.9;
    if(facing||(back&&length>3)){
      const door=elevation(batch,shell,{point:at,length,eave,terrain:grades,wallBottom:low,
        fitThreshold:facing&&fitThreshold?(args)=>fitThreshold(at,args):undefined,
        role:facing?'front':'rear',gutter:ridge[0]==='x'});
      if(facing)entrance=door;
    }else{
      // Leave party walls and short returns blind.
      frame(batch,at).pane(wall,house.wallTone,0,(low+eave-.122)/2,0,length,eave-.122-low);
    }
  }
  return entrance;
}
