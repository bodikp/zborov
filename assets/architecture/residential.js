// Residential v1. The six plans are instances of existing families, never a
// competing village selector. All dimensions are local metres, street at +Z.
import {resolveHouse} from './resolve.js';
import {buildHouse} from './house.js';
import {roof,facade,turn,downpipe} from './components.js';
import {gable} from './modern.js';
import {residentialFinish} from '../materials/residential.js';

export const plans={
  end:{name:'Street gable',sk:'Štít do ulice',template:'g24-end',width:8,depth:13,
    sources:['BJ-FM-523014','BJ-WM-170563189']},
  eaves:{name:'Long frontage',sk:'Pozdĺžny dom',template:'g24-eaves',width:13.6,depth:8,
    sources:['BJ-WM-172386346','G7-01']},
  hip:{name:'Hipped roof',sk:'Valbová strecha',template:'g24-hip',width:11.4,depth:9,
    sources:['BJ-WM-61843221','BJ-WM-173535271']},
  wing:{name:'Cross wing',sk:'Priečne krídlo',template:'g24-projection',width:13,depth:9,
    sources:['BJ-WM-172539927']},
  barn:{name:'Farm building',sk:'Hospodárska budova',template:'equipment',width:8,depth:6,
    sources:['BJ-WM-41338149','BJ-FM-24085']},
  garage:{name:'Garage or shed',sk:'Garáž alebo kôlňa',template:'single',width:4.1,depth:6,
    sources:['G7-01-2','BJ-WM-170563153']}
};
export const surfaces=['wall','roof','plinth','frame','metal','paving','road','ground'];
const defaults={wall:'render',roof:'standing',plinth:'stone',frame:'white',metal:'enamel',paving:'pavers',road:'asphalt',ground:'lawn'};
const bounds={end:[5.4,7],hip:[7,6],eaves:[9,5],wing:[11,7],garage:[3.4,4],barn:[5.6,4]};
const service={barn:{wall:'upright',roof:'ribbed'},garage:{wall:'skim',roof:'pressed'}};

// Distinguish a preset from a dated observation on the same property. A
// precedent is never a source for the colour or location of an instance.
export function resolveBuilding({id,family,year=2026,width,depth,finishes={},values={},sources={},doors=1,attached=false}){
  if(year!==2026)throw RangeError('Residential v1 is a 2026 study');
  if(!Object.hasOwn(plans,family)||typeof id!=='string'||!id.trim())throw RangeError('Expected a plan and stable ID');
  const plan=plans[family],aux=Object.hasOwn(service,family);
  const explicit=new Set([...Object.keys(finishes),...Object.keys(values),'family']);
  if(width!=null)explicit.add('width');
  if(depth!=null)explicit.add('depth');
  width??=family==='garage'&&doors===2?7:plan.width;
  depth??=plan.depth;
  if(!Number.isInteger(doors)||doors<1||doors>2||doors===2&&(family!=='garage'||width<6.4)||
    attached&&family!=='garage'||typeof attached!=='boolean')throw RangeError('Incompatible service bay');
  const [mw,md]=bounds[family];
  if(width<mw||depth<md||width>22||depth>24)throw RangeError('No space for this arrangement');
  const template=doors===2?'double':plan.template;
  const house=resolveHouse({template,width,depth},{id,year:2026});
  // Keep the component ID, restrict evidence to this design brief.
  house.sources=[...plan.sources];
  const p=house.parts;
  const valid=aux?[]:['pitch','base','levels','canopy','chimney','balcony'];
  if(family==='end')valid.push('loft','loftFinish','bays','clip','transom','spacing');
  if(family==='hip')valid.push('blinds','bays');
  if(family==='wing')valid.push('cap','offset','wing');
  if(['wing','eaves'].includes(family))valid.push('dormers');
  if(family==='eaves')valid.push('join');
  const options={};
  for(const [key,v] of Object.entries(values)){
    if(!valid.includes(key))throw RangeError('Unsupported '+key+' on '+family);
    if(key==='levels'){
      if(![1,2].includes(v))throw RangeError('Storeys');
    }else if(key==='base'){
      if(!Number.isFinite(v)||v<.25||v>.9)throw RangeError('Base');
    }else if(['balcony','canopy'].includes(key)){
      if(typeof v!=='boolean')throw RangeError(key);
    }else options[key]=v;
  }
  if(!aux){
    const chosen=resolveHouse({template,width,depth},{id,changes:[{from:2026,values:options,source:'v1 study'}]});
    Object.assign(p,chosen.parts,values);
    if(values.balcony){
      if(p.levels!==2||p.wing||p.bays<2)throw RangeError('Balcony requires an unobstructed upper floor');
      p.balcony=.96;
    }
    if(p.wing&&p.wing>2.6)throw RangeError('Wing exceeds the supported return');
  }
  const origin=house.origin;
  const specification={...defaults,...service[family],...finishes};
  const palette={};
  for(const [part,choice] of Object.entries(specification)){
    if(!surfaces.includes(part))throw RangeError('Unknown finish class '+part);
    palette[part]=residentialFinish(part,choice);
  }
  for(const part of [...surfaces,...Object.keys(values),'width','depth','doors','attached','family']){
    origin[part]='inferred/v1';
  }
  for(const [part,source] of Object.entries(sources)){
    if(!Object.hasOwn(origin,part)||typeof source!=='string'||!source.trim()||!explicit.has(part))
      throw RangeError('Missing explicit choice or source for '+part);
    origin[part]=source;
  }
  Object.assign(p,{material:palette.roof.key,wall:palette.wall.key,sash:palette.frame,plinth:palette.plinth});
  origin.material=origin.tone=origin.roof;origin.wallTone=origin.wall;
  return Object.assign(house,{family,doors,attached,palette,finishes:specification,
    wallTone:palette.wall.color,tone:palette.roof.color});
}

// Use the same cut openings, recessed frames, plinth, gable and gutter as
// the houses. Store the true door centres for the apron and wheel tracks.
function outbuilding(t,h){
  const {width:w,depth:d,palette:f,doors,attached}=h;
  const barn=h.family==='barn',e=barn?3.18:2.72,rise=Math.min(2.8,(barn?.36:.23)*w);
  const front=t.at(0,0,d/2);
  const style={wall:f.wall.key,color:f.wall.color,skirt:f.plinth.key,foot:f.plinth.color,
    base:barn?.31:.19,trim:0xada08b,detail:true,seed:h.id,sash:f.frame};
  const size=Math.min(barn?3.22:2.65,w/doors-.64),height=barn?2.72:2.21;
  const openings=Array.from({length:doors},(_,i)=>({kind:barn?'timber':'garage',x:w*((i+.5)/doors-.5),
    y:height/2,w:size,h:height,boards:true,frame:barn?0x64412e:i?0x736052:0x685047}));
  facade(front,w,-.16,e,openings,style);
  for(const {x,w:span} of openings){
    if(!barn&&doors===2&&x>0)for(const side of [-1,1]){
      const mid=x+side*span/4;
      front.box('enamel',0x3c3a34,mid,1.76,-.078,span*.39,.325,.062);
      for(const i of [-1,1])front.pane('glass',0x65706a,mid+i*span*.09,1.76,-.045,span*.169,.248);
    }
    front.box('enamel',0x413835,x,height/2,-.093,.043,height,.055);
    for(const s of [-1,1]){
      front.box('enamel',0x3e3731,x+s*.09,1.07,-.046,.029,.21,.054);
      for(const y of [.32,height-.32])front.box(f.metal.key,f.metal.color,x+s*(span/2-.26),y,-.08,.55,.049,.039);
    }
  }
  const back=t.at(0,0,-d/2,Math.PI);
  facade(back,w,-.16,e,[],style);
  for(const side of [front,back]){
    gable(side,{half:w/2,eave:e,rise,style,loft:barn?'vents':'blank',over:.28});
  }
  const lip=.28*rise/(w/2+.28)-.052;
  for(const s of [-1,1]){
    const side=t.at(s*w/2,0,0,s*turn);
    const lights=barn?[-1,1].map(v=>({x:v*d/4,y:2.11,h:.6,w:1.08})): [];
    facade(side,d,-.16,e+lip,lights,style);
    downpipe(side,-d/2+.13,e,.28);
  }
  roof(t.at(0,0,0,turn),{length:d,depth:w,peak:e+rise,front:e,over:.28,cover:f.roof.key,
    tone:f.roof.color,folds:f.roof.key==='standing'&&h.id});
  return {eave:e,rise,openings,attached,aprons:openings.map(o=>front.point(o.x,0,0))};
}
export function buildResidential(t,house){
  return house.parts.service?outbuilding(t,house):buildHouse(t.batch,house,{point:t.point});
}
