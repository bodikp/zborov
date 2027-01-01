// The adapter binds shared 2026 components to the frozen metre plan. It
// creates no new access routes, plot boundaries or building footprints.
import {Group} from 'three';
import {construction} from '../architecture/batch.js';
import {frame,facade,downpipe,opening} from '../architecture/components.js';
import {surveyedRoof} from '../architecture/footprint.js';
import {resolveHouse,entryStyle,sample,inferredWallTone} from '../architecture/resolve.js';
import {entryCanopy} from '../architecture/entry-canopy.js';
import {resolveBuilding,buildResidential} from '../architecture/residential.js';
import {secondary} from '../architecture/secondary.js';
import {residentialFinish} from '../materials/residential.js';
import {gardenTree} from '../vegetation/study-tree.js';
import {variants} from '../vegetation/catalog.js';
import {gardenShrub,gardenForms} from '../vegetation/garden.js';
import {fence} from './exterior.js';
import {groundLevel,stepPoint,detachedEaves} from '../architecture/detached-layout.js';
import {propertyGround} from '../ground/property.js';

const {min,max,abs,hypot}=Math;
export const detachedChoices={
 house:['loft','triple','veranda','corner','garden','planters','paired'],
 fence:['slat','wire','picket','arch','solid','ribbed'],
 shrub:gardenForms.map(f=>f.id),tree:['apple','cherry','pear','lime','birch','oak']
};
export function bindDetached(plan,overrides={}){
 if(!plan.ok)throw RangeError('Unresolved property layout');
 const {id,width,depth}=plan;
 for(const k of Object.keys(overrides))if(![...Object.keys(detachedChoices),'finishes','canopy','variant','garageFinishes'].includes(k))
   throw RangeError('Unknown property override '+k);
 // Separate stable streams let one observed finish replace an estimate
 // without redrawing the rest of the lot. No lot IDs select special cases.
 const pick=(slot,items)=>items[Math.floor(sample(id,slot)*items.length)];
 const options=plan.entrance.sill>.72?['veranda','corner']:
   plan.axis==='z'&&width<9?['loft','garden']:['triple','paired','planters'];
 const choice={house:pick('house',options),fence:pick('fence',['slat','wire','picket','arch']),
   tree:pick('fruit',['apple','cherry','pear']),shrub:pick('border',['bank','hedge','round','spread']),
   variant:Math.floor(sample(id,'specimen')*variants.length),...overrides};
 for(const [k,values] of Object.entries(detachedChoices))if(!values.includes(choice[k]))throw RangeError('Invalid '+k);
 if(!Number.isInteger(choice.variant)||choice.variant<0||choice.variant>=variants.length||
    choice.canopy!=null&&typeof choice.canopy!=='boolean')throw RangeError('Invalid appearance');
 const model=resolveHouse({template:choice.house,width,depth},{id,year:2026});
 const {parts}=model;
 const wall=['render','skim','roughcast'].includes(parts.wall)?parts.wall:pick('wall',['skim','render']);
 const finishes={wall:{key:wall,color:inferredWallTone(id,2026,wall)},
   roof:parts.material,frame:parts.frame==='oak'?'oak':parts.frame==='six-light'?'painted':'white',
   metal:'enamel',plinth:pick('plinth',['stone','concrete','mosaic']),
   paving:pick('paving',['pavers','slab','concrete']),ground:{key:'lawn',color:pick('grass',[0x74814c,0x6c7d4a,0x76864c])},
   road:'asphalt',...choice.finishes};
 const palette={};
 for(const [slot,value] of Object.entries(finishes)){
  const {key,color}=typeof value==='string'?{key:value}:value;
  palette[slot]=residentialFinish(slot,key,{color});
 }
 const garage=plan.garage?resolveBuilding({id:id+'/garage',family:'garage',
   width:plan.garage.width,depth:plan.garage.depth,finishes:choice.garageFinishes}):null;
 return {model,garage,palette,finishes,choice:{...choice,canopy:choice.canopy??!!parts.canopy}};
}

function shell(t,p,{model,palette:f,choice}){
 const {footprint:ring,eave,height,entrance:entry,id}=p;
 const grade=(x,z)=>groundLevel(p,x,z);
 const hip=p.roof==='hip'?28:0;
 const {rim,width:overhang}=detachedEaves(p);
 t.batch.part(id+'/house');
 t.batch.exposeRoof(f.roof.key);
 const level=surveyedRoof((key,...args)=>t.quad(key==='wall'?f.wall.key:key==='oak'?'joinery':key,...args),
   ring,{eave,rise:height-eave,ridge:p.ridge??[p.axis,hip,hip,50],eaves:rim,
    material:f.roof.key,tone:f.roof.color,wall:f.wall.color});
 for(const [i,[x,z]] of ring.entries()){
  const [u,v]=ring[(i+1)%ring.length],len=hypot(u-x,v-z);
  const wall=t.at((u+x)/2,0,(v+z)/2,Math.atan2(z-v,u-x));
  const ground=k=>{const [x,,z]=wall.point(k,0,0);return grade(x,z)};
  const low=min(ground(-len/2),ground(len/2))-.4;
  const holes=[];
  if(i===entry.wall){
   holes.push({kind:'door',x:entry.wallX,y:entry.sill+1.04,w:1.02,h:2.08,frame:0x754632,depth:.13,
     entryStyle:entryStyle(id,model.parts)});
   wall.box('ashlar',0xb8aa96,entry.wallX,entry.sill-.046,.04,1.19,.092,.31);
   if(choice.canopy)entryCanopy(wall.at(entry.wallX,entry.sill+2.08,0),
     {span:1.64,depth:min(1.14,p.setback*.88),clearance:eave-entry.sill-2.22,tone:f.metal.color});
  }
  for(const opening of p.openings[i])holes.push({kind:'window',...opening,sash:f.frame,
    frame:model.parts.frame,depth:.13,doubleGlazed:true});
  const gutter=p.roof==='hip'||(p.axis==='x'?abs(u-x)>abs(v-z):abs(v-z)>abs(u-x));
  facade(wall,len,low,eave-.122,holes,{wall:f.wall.key,color:f.wall.color,base:entry.sill-.05,
    skirt:f.plinth.key,foot:f.plinth.color,exterior:true,detail:true,grade:ground,rake:!gutter,
    weatherSpacing:.42,surround:model.parts.surround,seed:id+'/wall/'+i});
  const at=k=>level([x+(u-x)*k,z+(v-z)*k])-eave;
  if(p.roof!=='flat'&&len>3&&Math.min(at(.4),at(.6))>1.38){
   // A louvred vent in a projecting surround under a high gable.
   const vent=wall.at(0,eave+.72,.09);
   vent.box('render',0xe9dfcf,0,0,-.051,.82,.64,.09);
   opening(vent,{kind:'vent',w:.66,h:.46,depth:.05});
  }
  if(gutter&&len>3&&p.roof!=='flat'&&Math.max(at(.2),at(.5),at(.8))<.7){
   wall.box(f.metal.key,f.metal.color,0,eave-.14,overhang+.065,len,.12,.14);
   const pipeX=len/2-.18,g=ground(pipeX);
   if(i!==entry.wall||!entry.side||entry.side>0){
    downpipe(wall.at(0,g,0),pipeX,eave-.32-g,.12,f.metal.color);
    wall.pipe(f.metal.key,f.metal.color,[pipeX,eave-.32,.12],[pipeX,eave-.14,overhang+.065],.052);
   }
  }
 }
 // Keep the stack on the roof surface, including asymmetric surveyed wings.
 const x=p.width*.21,z=-p.depth*.42,y=level([x,z]);
 if(p.roof!=='flat'&&Number.isFinite(y)&&y>eave){
  t.box(f.wall.key,0xc2aca0,x,y+.38,z,.54,1.78,.55);
  t.box('zinc',0x666160,x,y+1.29,z,.63,.09,.64);
 }
}

function stair(parent,p,f){
 const {x,z,axis,run,landing,sill,steps,ground,rise,width:w,side:entrySide}=p.entrance;
 const t=parent.at(x,0,z,Math.atan2(...axis));
 const grade=k=>groundLevel(p,...stepPoint(p.entrance,0,k));
 t.batch.part(p.id+'/steps');
 if(!steps&&entrySide)t.box(f.paving.key,f.paving.color,0,sill-.055,run/2,w,.11,run);
 for(let i=0;i<steps;i++){
  const end=run-(steps-i-1)*.295,depth=i?.295:landing;
  const top=sill-rise*i,bottom=min(ground,grade(end),grade(end-depth))-.18;
  t.box(f.plinth.key,f.plinth.color,0,(top+bottom)/2-.025,end-depth/2,w,top-bottom-.05,depth);
  t.box('ashlar',0xbeb5a6,0,top-.025,end-depth/2+.008,w+.04,.05,depth+.016);
 }
 if(steps>2)for(const sign of [-1,1]){
  if(sign===-entrySide)continue;
  const side=sign*(w/2-.045);
  const line=[[.14,sill],[landing-.08,sill],[run-.08,ground+rise]];
  for(const [i,[z,y]] of line.entries()){
   t.box(f.metal.key,f.metal.color,side,y+.45,z,.042,.9,.042);
   if(i)for(const h of [.24,.9])t.pipe(f.metal.key,f.metal.color,[side,line[i-1][1]+h,line[i-1][0]],[side,y+h,z],.025);
  }
 }
}

function yard(t,p,{palette:f,choice,garage}){
 const grade=(x,z)=>groundLevel(p,x,z);
 const at=([x,z],lift=0)=>[x,grade(x,z)+lift,z];
 const across=([[a,b],[c,d]],x)=>b+(x-a)*(d-b)/(c-a);
 const {id,front,road,left,right,rear}=p;
 t.batch.part(id+'/ground');
 // The ground patch is useful in a standalone study. Worlds supply their own.
 const street=x=>across(road,x);
 const point=(x,z,lift=0)=>at([x,z],lift);
 const context=p.outbuildings.flatMap(b=>b.ring);
 const l=min(left,...context.map(q=>q[0]))-1,r=max(right,...context.map(q=>q[0]))+1;
 propertyGround(t,p,f,point,street,l,r,min(rear,...context.map(q=>q[1]))-1);
 // A mapped neighbouring structure is a physical obstruction. It never
 // implies permission to build a drive to it through this property.
 for(const b of p.outbuildings){
  const {width,depth,x,z,yaw,kind}=b;
  t.batch.part('context/'+b.id);
  const base=grade(x,z),building=t.at(x,base,z,yaw);
  const family=kind==='garage'?'garage':'barn';
  if(kind!=='shed'&&width>=(family==='garage'?3.4:5.6)&&depth>=4&&width<=22&&depth<=24){
   const bottom=min(...b.ring.map(q=>grade(...q)))-base-.08;
   building.box('masonryBase',0x90867c,0,bottom/2,0,width,-bottom,depth);
   buildResidential(building,resolveBuilding({id:b.id,family,width,depth}));
  }else secondary(building,b,kind==='shed'?2.25:2.62);
 }
 const routes=p.drive?[p.walk,p.drive]:[p.walk];
 if(garage){
  const {x,z,depth,width}=p.garage;
  t.batch.part(id+'/garage');
  const base=grade(x,z)+.045;
  const bottom=min(...p.garage.ring.map(q=>grade(...q)))-.05;
  const level=t.at(x,base,z-depth/2);
  level.box('masonryBase',0x998877,0,(bottom-base)/2,0,width,base-bottom,depth);
  buildResidential(level,garage);
 }
 for(const [i,{sides:[a,b]}] of routes.entries()){
  t.batch.part(id+(i?'/drive':'/path'));
  const area=(q,k)=>{
   // A walk joining the apron ends flush at its gate. Only the drive
   // continues to the kerb, so there is no duplicate paving or fence cut.
   const v=at(q,k===2 ? .012 : p.walk.shared&&(i||k===1) ? .022 : .045);
   if(!k&&!i)v[1]=p.entrance.ground;
   if(!k&&i&&garage)v[1]=grade(p.garage.x,p.garage.z)+.045;
   return v;
  };
  for(let j=0;j<(p.walk.shared&&!i?1:2);j++){
   const face=[area(a[j],j),area(a[j+1],j+1),area(b[j+1],j+1),area(b[j],j)];
   t.quad(f.paving.key,f.paving.color,...face);
   if(p.walk.shared&&!j)continue;
   for(const side of [a,b]){
    t.quad('masonryBase',0x9b978c,area(side[j],j),area(side[j+1],j+1),at(side[j+1],-.07),at(side[j],-.07));
   }
  }
 }
 if(p.fence){
  t.batch.part(id+'/fence');
  const [[u,v],[x,z]]=front;
  const length=hypot(x-u,z-v),scale=length/(x-u),mid=(u+x)/2;
  const face=t.at(mid,0,(v+z)/2,Math.atan2(v-z,x-u));
  const gaps=routes.filter(r=>!r.shared).map(({gate,width})=>({x:(gate[0]-mid)*scale,width:(width+.32)*scale,open:true}));
  fence(face,length,{height:p.fenceHeight,pattern:choice.fence,color:f.metal.color,gaps,
   grade:k=>{const [x,,z]=face.point(k,0,0);return grade(x,z)}});
 }
 t.batch.part(id+'/planting');
 for(const [i,[x,z]] of p.beds.entries()){
  const key=id+'/bed/'+i;
  const bed=t.at(x,grade(x,z),z);
  const spread=p.cover ? .85+.6*sample(key,'width') : 1.42;
  gardenShrub(bed,key,choice.shrub,{width:spread,depth:.83,height:.43+(p.cover ? .93 : .48)*sample(key,'height')});
 }
}

export function buildDetached(plan,overrides={},library){
 const assets=bindDetached(plan,overrides);
 const batch=construction(),t=frame(batch),group=new Group();
 shell(t,plan,assets);
 stair(t,plan,assets.palette);
 yard(t,plan,assets);
 const finishes=library&&{apply(mesh,key){
  // Keep mowing stripes subordinate to the non-repeating moisture field.
  library.apply(mesh,key,key==='turf'?{contrast:.18,bump:.35,ao:.23}:undefined);
 }};
 batch.finish(group,finishes,{label:plan.id});
 const trees=plan.trees??(plan.tree?[plan.tree]:[]);
 for(const [i,[x,z]] of trees.entries()){
  const height=trees.length>1?4.6+1.6*sample(plan.id,'height/'+i):6.2;
  const tree=gardenTree(assets.choice.tree,assets.choice.variant,x,z,height);
  tree.position.y=groundLevel(plan,x,z);
  group.add(tree);
 }
 group.name=plan.id;
 return {group,assets,plan};
}
