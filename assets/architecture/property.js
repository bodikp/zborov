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

export function placeHouse(batch,house,{point,height,terrain,floor=-2,clear,onEntrance,thresholdTerrain}){
  const relative=sample=>(x,y,z)=>{
    const [u,base,v]=point(x,0,z);
    return sample(u,v)-base;
  };
  return buildHouse(batch,house,{point,grade:relative(terrain),height,floor,clear,onEntrance,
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
    const {house,eave}=rectangularProperty(lot,year,fits[lot.id]);
    const local=overrides.has(lot.id);
    yield {lot,house:local?null:house,eave,local};
  }
}

// Batch ordinary buildings by detail region. Keep exceptional geometry in
// the caller's frame and return the built thresholds for paths and gardens.
export function buildProperties(rows,{terrain,detail,secondary,custom,decorate}){
  const entrances=new Map();
  for(const row of rows){
    const {lot,house,eave,local}=row;
    const [x,z]=lot.at,y=terrain(x,z);
    const point=lotFrame(x,z,lot.yaw,y);
    if(local){
      custom(row,point);
      continue;
    }
    detail.add(x,y,z,b=>{
      b.part(lot.id);
      if(!house)return secondary(b,point,lot,eave);
      // A side entrance can face away from the street. Route from the
      // outermost tread of the selected door, never its wall centre.
      let garage;
      const {entrance}=placeHouse(b,house,{point,height:eave,terrain,
        onEntrance:opening=>{if(opening.drive)garage??=opening}});
      if(entrance){
        if(!entrances.has(lot.id))entrances.set(lot.id,{...entrance,garage});
        decorate?.(b,point,lot,entrance);
      }
    });
  }
  return entrances;
}
