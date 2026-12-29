import {families,familyById,coverings,frames} from './catalog.js';

// One stream per named part. Independent of enumeration, camera and position.
export function sample(id,part){
  let h=2166136261;
  for(const c of String(id)+'/'+part)h=Math.imul(h^c.charCodeAt(0),16777619);
  h=Math.imul(h^(h>>>16),0x7feb352d);
  return ((h^(h>>>15))>>>0)/4294967296;
}

// Apply the default after a surveyed façade has supplied its final frame.
// An explicit dated glazing record takes precedence over the inference.
export function doubleGlazed({year,parts}){
  return year===2026&&(parts.doubleGlazed??(parts.frame!=='six-light'));
}

export function inferredWallTone(id,year,wall){
  const old=year===1955;
  const palette=old?[0xe7dcc2,0xd3cdb3,0xece3d2]:[0xeee0c9,0xdcb87d,0xe8ccb0,0xd9d6c8,0xe9bd9e,0xf3ebde];
  return wall==='joinery'?0x865e40:palette[Math.floor(sample(id,'paint')*palette.length)];
}

const entries=['narrow','split','toplight'];
export function entryStyle(id,parts){
  if(parts.entryStyle)return parts.entryStyle;
  const u=sample(id,'door-light');
  return entries[u<.38?0:u<.7?1:2];
}

// Keep the finish consistent around a house and its attached wings.
// Equal sampling exercises the alternatives, it isn't a population estimate.
const surrounds=['plain','painted','raised'];
export function inferredSurround(id){
  return surrounds[Math.floor(sample(id,'surround')*surrounds.length)];
}

export function resolveHouse({template,width,depth},{id='study',year,changes=[],sampledTone}={}){
  const model=familyById.get(template);
  if(!model)throw RangeError('Unknown template '+template);
  year??=model.year;
  if(![2026,1955].includes(year)||year<model.year)throw RangeError('Incompatible period');
  if(![width,depth].every(x=>Number.isFinite(x)&&x>=2.5&&x<=60))throw RangeError('Dimensions outside 2.5–60 m');
  const p={...model.parts,chimney:model.kind==='house'};
  const origin=Object.fromEntries(Object.keys(p).map(key=>[key,'template/'+template]));
  const fixed=new Set();
  const option=(key,v)=>{
    if(key==='entryStyle')return entries.includes(v);
    if(key==='surround')return surrounds.includes(v);
    if(key==='doubleGlazed')return typeof v==='boolean';
    if(model.year===1955&&model.kind==='house'){
      if(model.parts.wall==='joinery'&&['gable','end'].includes(model.parts.form)){
        if(key==='wall')return ['joinery','limewash'].includes(v);
        if(key==='form'&&model.parts.form==='end')return v==='hip'||v==='end';
        if(key==='courses')return typeof v==='boolean';
        if(key==='endWindows')return ['single','pair','auto'].includes(v);
        if(key==='gableApron')return typeof v==='boolean';
        if(key==='pitch')return Number.isFinite(v)&&v>=.8&&v<=1.3;
      }
      if(key==='pantryEnd'&&template==='podhradie')return ['left','right'].includes(v);
      if(key==='canopy')return v==='gable'||typeof v==='boolean';
      if(key==='shutters')return typeof v==='boolean';
    }
    if(!p.study)return false;
    if(key==='pitch')return Number.isFinite(v)&&v>=.4&&v<=1.1;
    if(key==='clip')return p.study==='end'&&Number.isFinite(v)&&v>=0&&v<=.45;
    if(key==='loft')return p.study==='end'&&['blank','bare','window','vents','rail','twin'].includes(v);
    if(key==='wall')return ['render','roughcast','skim'].includes(v);
    if(p.study==='end'){
      if(key==='bays')return [1,2,3].includes(v);
      if(key==='levels')return [1,2].includes(v);
      if(key==='base')return Number.isFinite(v)&&v>=.25&&v<=.9;
      if(key==='spacing')return ['regular','close'].includes(v);
      if(key==='transom')return typeof v==='boolean';
      if(key==='loftFinish')return ['wall','boards','contrast'].includes(v);
    }
    if(key==='cap')return p.study==='projection'&&['hip','gable'].includes(v);
    if(key==='offset')return p.study==='projection'&&Number.isFinite(v)&&Math.abs(v)<=.11;
    if(key==='wing')return p.study==='projection'&&Number.isFinite(v)&&v>=.4&&v<=3;
    if(key==='dormers')return ['projection','eaves'].includes(p.study)&&[0,2].includes(v);
    if(key==='bays')return p.study==='hip'&&[2,3].includes(v);
    if(key==='garage')return p.study==='upper'&&typeof v==='boolean';
    if(key==='blinds')return p.study==='hip'&&typeof v==='boolean';
    if(key==='join')return p.study==='eaves'&&typeof v==='boolean';
    return false;
  };
  if(p.study && (width<([ 'projection','eaves','upper' ].includes(p.study)?8:4)||depth<4))
    throw RangeError('Street study requires space for openings');
  for(const change of changes){
    const {from,to=Infinity,source,values}=change;
    if(!Number.isInteger(from)||!(to===Infinity||Number.isInteger(to))||to<from||!source?.trim()||!values)
      throw TypeError('A dated change needs its source, period and values');
    for(const [key,value] of Object.entries(values)){
      let field=key,v=value;
      if(key==='roof'&&value&&Object.keys(value).length===1&&Object.hasOwn(value,'material')){
        field='material';v=value.material;
      }else if(!['frame','chimney'].includes(key)&&!option(key,v))throw RangeError('Unknown field '+key);
      if(field==='material'&&!coverings.includes(v)||field==='frame'&&!frames.includes(v)||
        field==='chimney'&&(typeof v!=='boolean'||model.kind==='service'))
        throw RangeError('Incompatible '+field);
      if(year<from||year>to)continue;
      if(fixed.has(field))throw RangeError('Conflicting dated changes for '+field);
      fixed.add(field);p[field]=v;origin[field]=source;
    }
  }
  // When a centre-entry range stretches far beyond the precedent, add
  // matching bays either side of the door. Allow up to half a bay of
  // extra spacing. This is an inference for undivided residential fronts.
  if(year===1955&&model.kind==='house'&&p.entry==='centre'&&p.bays%2===1&&
      !p.garage&&!p.passage&&!p.infill&&!fixed.has('bays')){
    const maxSpacing=1.5*model.width/model.parts.bays;
    const pairs=Math.ceil((width/maxSpacing-p.bays)/2);
    if(pairs>0){
      p.bays+=2*pairs;
      origin.bays='inferred/frontage';
    }
  }
  // Both end-room arrangements occur on coated houses. Allow room for
  // the second opening without making the finish determine its count.
  if(p.endWindows==='auto'){
    const span=p.entry==='side'?width:depth;
    p.endWindows=span>=3.3&&span>=5+4*sample(id,'end-room')?'pair':'single';
  }
  // Express room position in the house frame. The return may have a
  // different bay count, so only the end transfers between elevations.
  if(year===1955&&model.kind==='house'&&!p.shutters&&!p.paired&&!p.projection&&
      !p.infill&&!p.passage&&(p.entry==='centre'||p.entry==='side')&&
      (p.entry==='side'?depth:width)>=12){
    const livingLeft=p.pantryEnd?p.pantryEnd==='right':!p.garage&&sample(id,'living-end')<.5;
    // Where the end room already has two lights, retain independent
    // spacing on the opposite long wall. Avoid a pair on every face.
    if(p.endWindows!=='pair'){
      p.livingEnd=p.entry==='side'?'front':livingLeft?'left':'right';
      origin.livingEnd='inferred/room-grouping';
    }
    if(p.entry==='centre'&&p.bays>=5&&p.bays%2===1){
      const left=p.pantryEnd==='left'?1:0;
      const right=p.bays-(p.pantryEnd==='right'?3:2);
      const second=p.bays>=7&&!p.garage&&sample(id,'second-room')<.5;
      p.windowPairs=second?[left,right]:[livingLeft?left:right];
      origin.windowPairs='inferred/room-grouping';
    }
  }
  if(p.courses&&p.wall!=='joinery')throw RangeError('Timber courses require exposed joinery');
  if(p.form==='hip'&&p.gableApron)throw RangeError('A hipped roof has no gable apron');
  if(year===2026&&!p.service&&!fixed.has('surround')){
    p.surround=inferredSurround(id);
    origin.surround='inferred/finish';
  }
  const wallTone=inferredWallTone(id,model.year,p.wall);
  const roofTone={standing:0x888b89,shake:0x746452,ribbed:0x867f78,clay:0xa2503b}[p.material];
  origin.tone=sampledTone==null?'inferred/palette':'roof25/'+id;
  origin.wallTone='inferred/palette';
  return {id,year,template,width,depth,parts:p,origin,sources:model.sources,wallTone,tone:sampledTone??roofTone};
}

// For unknown uses, keep a sampled preference only within the same
// dimensional limits used by the selector. Known uses stay authoritative.
function fitsUse(width,depth,service){
  return service?width*depth<=155:Math.min(width,depth)>=4&&width*depth>=35;
}

export function inferService(width,depth,preferred){
  return !fitsUse(width,depth,preferred)&&fitsUse(width,depth,!preferred)?!preferred:preferred;
}

// Associate by form and dimensions. No location, street name or evidence
// transfer. Exclusions intentionally fall through to the survey generator.
export function chooseFamily({id,year,width,depth,eave,tag,hip,end}){
  const old=year===1955,area=width*depth,short=Math.min(width,depth);
  if(short<2.5||area<10||area>320||Math.max(width,depth)>32||eave>8.4)return;
  if(!old&&!['yes','house','detached','bungalow','farm_auxiliary','shed','garage'].includes(tag))return;
  const service=old?eave<3:['farm_auxiliary','shed','garage'].includes(tag)||tag==='yes'&&(eave<2.85||area<35);
  if(!fitsUse(width,depth,service)||(!service&&eave<2.85))return;
  let best=Infinity,result;
  for(const t of families){
    const p=t.parts;
    if(p.study||t.year!==year||!!p.service!==service||p.levels!==(eave>=5.55&&!service?2:1))continue;
    if(!old&&service&&((tag==='garage')!==!!p.garage))continue;
    if(p.passage&&width<7.5)continue;
    if(p.garage&&width<(service?p.bays*2.7:8.4))continue;
    if(!old&&!service&&p.form==='flat')continue; // No evidence of a flat roof from a pitched envelope.
    if(!old&&service&&p.form==='flat'&&eave>2.6)continue;
    const form=hip?'hip':end?'end':'gable';
    const score=Math.abs(Math.log(width/t.width))+.7*Math.abs(Math.log(depth/t.depth))+
      (old||service||form===p.form?0:.55)+sample(id,t.id)*.43;
    if(score<best){result=t.id;best=score}
  }
  return result;
}
