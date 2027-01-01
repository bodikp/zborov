// Bind the numeric town plan to the actual building templates. The local
// survey owns geometry and IDs. A fitted component supersedes only its slot.
import {properties} from './property.js';
import {fitRing} from './sites.js';

// Prefer a surveyed return over filling a substantial notch with wall.
// The frontage edge must be long enough for the existing door and bays.
// Never reinterpret an independently fitted façade, garage or passage.
function fitReturn(row,m){
  const {house,lot,eave}=row;
  if(!m.front||!house||house.parts.garage||house.parts.service||house.parts.passage||
     !lot.ring||lot.ring.length<5)return;
  const area=lot.ring.reduce((a,[x,z],i)=>{
    const [u,v]=lot.ring[(i+1)%lot.ring.length];
    return a+x*v-z*u;
  },0)/2;
  if(Math.abs(area)>.9*lot.width*lot.depth)return;
  const ring=area>0?lot.ring.slice().reverse():lot.ring;
  for(const [i,[x,z]] of ring.entries()){
    const [u,v]=ring[(i+1)%ring.length],w=Math.hypot(u-x,v-z);
    if(w<5||Math.hypot((x+u)/2-m.front[0],(z+v)/2-m.front[1])>.02)continue;
    const direction=m.angle*Math.PI/180;
    const along=Math.abs((u-x)*Math.cos(direction)+(v-z)*Math.sin(direction))>w*.7;
    row.lot={...lot,ring};
    row.surveyed={edge:i,entry:'middle',bays:Math.max(2,Math.round(w/3.25)),
      ridge:[along?'x':'z',0,0,50],
      rise:Math.max(.12,Math.min(4.6,m.peak-eave)),tone:lot.tone??house.tone};
    break;
  }
}

export function propertyGenerator(plan,survey,{level=row=>row.level,opening={},fits={},fixed=new Set()}={}){
  const sites=new Map();
  for(const row of survey){
    const {id}=row,model=plan[id];
    if(sites.has(id)||!model)throw Error('Duplicate or missing property '+id);
    if(!(model.peak>0&&model.rise>=0&&model.floors>0&&['service','main'].includes(model.type)))
      throw Error('Invalid property envelope '+id);
    const treatment=level(row);
    const custom=treatment==='L2'||treatment==='L3';
    const site={id,level:custom?treatment:'L1',source:row,model,children:[],opening:opening[id]};
    sites.set(id,site);
  }
  if(Object.keys(plan).length!==sites.size)throw Error('Property inventory changed. Rebuild the numeric plans.');
  for(const s of sites.values()){
    const host=s.model.parent??s.model.sharedFront;
    if(host){
      if(!sites.has(host)||host===s.id)throw Error('Missing property host '+host);
      sites.get(host).children.push(s.id);
    }
  }

  // The same survey can contain a rectangular template, a measured street
  // elevation or an entire polygon shell. Preserve the painter's draw order.
  function resolve(row,mode){
    const site=sites.get(row.id);
    if(!site)throw Error('Unknown property '+row.id);
    site.mode=mode;
    return placement(site,row,mode);
  }

  function placement(s,row,mode){
    const {id}=row;
    const m=s.model;
    if(s.level!=='L1'||mode==='override')return row;
    if(row.line){
      // Historic rows have a fitted baseline, party walls and a minimum
      // storey count. Only infer a missing storey count from the roof.
      return {...row,levels:row.levels??m.floors};
    }
    let {at,width,depth,yaw}=row;
    if(!at){
      const {x,z,w,d,a}=fitRing(row.ring);
      at=[x,z];width=w;depth=d;yaw=a;
    }
    // An explicit fit, surveyed threshold or boundary controls orientation.
    // Otherwise face the selected wall toward its access without changing
    // the rectangle. A side lane alone does not justify a quarter turn.
    const front=m.front;
    const pinned=fixed.has(id)||!!fits[id];
    if(pinned)return row;
    if(mode==='template'&&front&&m.gate&&!m.rear){
      const facing=([x,z])=>(x-at[0])*Math.sin(yaw)+(z-at[1])*Math.cos(yaw);
      if(facing(front)<-depth*.3&&facing(m.gate)<-depth*.5)yaw+=Math.PI;
    }
    const kind=m.type==='service'&&m.tag==='yes'?'shed':row.kind||m.tag;
    return {...row,kind,at,width,depth,yaw,levels:row.levels||m.floors,peak:row.peak||m.peak};
  }

  function* templates(rows,{reserved=[],custom=[]}={}){
    const overrides={...fits};
    const skip=new Set(reserved);
    const lots=rows.filter(row=>!skip.has(row.id)).map(row=>{
      const s=sites.get(row.id),m=s.model;
      if(s.level==='L1'&&!fixed.has(row.id)&&!overrides[row.id]&&m.estimate!=='fallback'){
        overrides[row.id]={eave:Math.max(m.type==='service'?2.45:2.85,m.peak-m.rise)};
      }
      return resolve(row,'template');
    });
    for(const row of properties(lots,{year:2026,fits:overrides,custom})){
      const s=sites.get(row.lot.id);
      if(s.level==='L1'&&!fits[s.id]&&(!fixed.has(s.id)||row.house?.parts.entry==='side'))
        fitReturn(row,s.model);
      yield row;
    }
  }

  // Urban rows attach directly to a frontage, without a garden setback.
  // Preserve measured or individually fitted roof sections. Where the
  // designer used a generic pitch, fit it to credible roof returns.
  function streetRow(row,design){
    const site=sites.get(row.id),m=site.model;
    const spec=design(resolve(row,'row'));
    if(site.level==='L1'&&!row.rearLine&&!spec.rearLine&&!spec.siteRoof&&m.estimate==='profile'){
      const pitch=Math.atan2(m.rise,Math.min(spec.depth/2,7))*180/Math.PI;
      if(pitch>=18&&pitch<=48)spec.pitch=pitch;
    }
    const [a,b]=spec.line,dx=b[0]-a[0],dz=b[1]-a[1],k=spec.depth/Math.hypot(dx,dz);
    const rear=spec.rearLine??spec.line.map(([x,z])=>[x+dz*k,z-dx*k]);
    return {spec,ring:[a,b,rear[1],rear[0]]};
  }

  // Polygon worlds have indexed wall edges, roof fits and collision boxes.
  // Keep those fits in the same local frame as the common house resolver.
  function polygons(boxes,override){
    return boxes.map(([id,x,z,w,d,a,peak])=>{
      const s=sites.get(id);
      if(!s)throw Error('Unknown polygon '+id);
      const fitted=override(id);
      if(fitted){
        resolve(s.source,'override');
        return fitted;
      }
      const lot=resolve({...s.source,at:[x,z],width:w,depth:d,yaw:a,peak},'polygon');
      return [id,...lot.at,lot.width,lot.depth,lot.yaw,lot.peak];
    });
  }

  // Entire building overrides still reserve their surveyed footprint for
  // the other properties. They must not also emit a default template.
  function replacement(id,builder,build){
    const row=resolve(sites.get(id).source,'override');
    build(row);
    built(id,builder,row.ring);
  }

  function built(id,builder,ring){
    const s=sites.get(id);
    if(!s||s.builder)throw Error('Duplicate or unknown property build '+id);
    if(!s.mode&&s.level==='L1')throw Error('Unresolved L1 property '+id);
    s.builder=builder;
    s.ring=ring??s.source.ring;
  }
  function finish(){
    for(const s of sites.values())if(!s.builder)throw Error('Unbuilt property '+s.id);
    return sites;
  }
  return {sites,streetRow,templates,polygons,replacement,built,finish};
}
