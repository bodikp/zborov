// Check full property coverage and selected approaches in the composed 2026 worlds.
// Optional output contains plan coordinates only for overlay on MP-167.
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {intersects,segment} from '../assets/architecture/site-plan.js';

const [out,only]=process.argv.slice(2);
if(out)mkdirSync(out,{recursive:true});
async function assemble(place){
  if(place!=='zborov'){
    const {compose}=await import('../assets/scenes/'+place+'.js');
    return compose({textured:false});
  }
  const {scene,hill}=await import('../packages/world/setup.mjs');
  const {settlement,estates}=await import('../packages/world/valley.js');
  const {buildWorld}=await import('../packages/world/collision.js');
  const world=buildWorld(hill);
  settlement(scene,{},{clear(){},paint(){}}).select(2026);
  world.setup(2026);
  return estates[2026].network;
}

// Derive the denominator independently from each original survey. Never
// count the generated file as proof that the builders used its properties.
function checkSites(place,model){
  const local=path=>JSON.parse(readFileSync('places/sk/localities/'+place+'/'+path+'.json','utf8'));
  const expected=new Map();
  if(place==='zborov'){
    const custom=new Set(['Námestie Čsl. Arm.','SNP','Šarišská','Osloboditeľov','Duklianska']);
    const audit=local('geo/release/audit').buildings;
    for(const [id,[,street]] of Object.entries(local('geo/source').lots))
      expected.set(id,audit[id].why==='landmark'?'L3':custom.has(street)?'L2':'L1');
  }else{
    const survey=local('survey');
    const church=place==='dlha-luka'&&JSON.parse(readFileSync('places/sk/localities/dlha-luka/worlds/2026/parts/kostolna/part.json')).instances[0].transform.way;
    for(const row of [...survey.lots,...survey.fronts??[],...survey.context??[]]){
      assert(!expected.has(row.id));
      expected.set(row.id,row.id===church?'L3':row.level==='L2'?'L2':'L1');
    }
  }
  // Count the source alignments, including explicitly replaced sections.
  // A mapped sidewalk is already a way. Count only *additional* runs here.
  const {streets,footways}=model;
  const ids=place==='zborov'?local('geo/roads').map(r=>r[3]):local('survey').ways.map(w=>w.id);
  assert.deepEqual(streets.map(s=>s.id),ids);
  const materials={},walks=[];
  for(const s of streets){
    if(s.exclude||s.kind==='stream')continue;
    assert(s.material&&Number.isFinite(s.color)&&s.segments.length===s.points.length-1,s.id);
    for(const q of s.segments)assert(q.r>0&&Number.isFinite(q.r),s.id);
    materials[s.material]=(materials[s.material]??0)+1;
  }
  for(const {way,length,run,inferred} of footways){
    assert(ids.includes(way)&&length>=6&&run.length,way);
    const points=[run[0].a,...run.map(q=>q.b)];
    for(let i=0;i<run.length;i++)assert.deepEqual(run[i].a,points[i]);
    walks.push({way,length,inferred,points});
  }
  const added=walks.filter(r=>r.inferred);
  console.log(place,'street sections',ids.length,materials,'inferred sidewalks',added.length,
    Math.round(added.reduce((sum,q)=>sum+q.length,0)),'m');
  if(out)writeFileSync(join(out,place+'-walks.json'),JSON.stringify(walks));
  const {sites}=model;
  assert.deepEqual(new Set(sites.keys()),new Set(expected.keys()));
  const rows=[],counts={L1:0,L2:0,L3:0},network=model.yards??model;
  for(const [id,level] of expected){
    const site=sites.get(id);
    assert.equal(site.level,level,id);
    assert(site.builder&&site.ring.length>=3&&site.ring.flat().every(Number.isFinite),id);
    if(level==='L1')assert(site.mode,'No shared generator placement for '+id);
    counts[level]++;
    rows.push({id,level,mode:site.mode,builder:site.builder,ring:site.ring,type:site.model.type,
      parent:site.model.parent,children:site.children});
  }
  const lines=[];
  for(const n of new Set([model,network])){
    for(const e of [...n.access,...n.pads??[]])if(e.line){
      const id=e.id.split('/')[0];
      assert(sites.has(id)&&e.w>0&&e.line.flat().every(Number.isFinite),e.id);
      lines.push({id,points:e.line,width:e.w,kind:e.drive?'drive':'walk'});
    }
  }
  for(const {id,point,plan} of model.margins??[]){
    for(const r of plan.roads)lines.push({id,kind:r.role,width:r.width,points:r.path.map(([x,y,z])=>{
      const [u,,v]=point(x,y,z);return [u,v];
    })});
  }
  const edges=network.borders.map(({id,a,b,r})=>({id,a,b,r}));
  const yards=network.access.filter(e=>e.line);
  console.log(place,'assembled',counts,'primary L1',rows.filter(r=>r.level==='L1'&&r.type==='main').length,
    'yard links',yards.length,'of',network.access.length,'pads',network.pads.length,'borders',edges.length);
  if(out)writeFileSync(join(out,place+'-sites.json'),JSON.stringify({rows,lines,edges,entrances:model.access.map(e=>[e.id,!!e.drive,!!e.line])}));
}

const places=['bardejov','dlha-luka','zborov'];
if(only)assert(places.includes(only));
for(const place of only?[only]:places){
  const model=await assemble(place);
  checkSites(place,model);
  const strips=[],owners=new Set();
  function record(id,kind,points,width){
    assert(points.flat().every(Number.isFinite)&&width>0);
    strips.push({id,kind,points,width});
    owners.add(id);
  }
  for(const {id,point,plan} of model.margins??[]){
    if(!plan.inferred)continue;
    for(const r of plan.roads){
      const points=r.path.map(([x,y,z])=>{
        const [u,,v]=point(x,y,z);
        return [u,v];
      });
      record(id,r.role,points,r.width);
    }
    if(plan.shared)assert.equal(plan.roads.length,1);
  }
  for(const p of model.pads??[]){
    const [a,b]=p.line;
    const pad=segment(a,b,p.w/2);
    assert(!model.borders.some(q=>intersects(q,pad)),p.id+' crosses planting or a boundary');
    assert(!model.access.some(e=>e.line?.slice(1).some((end,i)=>
      intersects(pad,segment(e.line[i],end,e.w/2)))),p.id+' crosses an existing approach');
    record(p.id.split('/')[0],'drive',p.line,p.w);
  }
  for(const e of model.access){
    if(e.line&&owners.has(e.id))record(e.id,'connection',e.line,e.w);
  }
  assert(owners.size>0,place+' did not consume any proposals');
  if(out)writeFileSync(join(out,place+'.json'),JSON.stringify(strips));
  console.log(place,owners.size,'reviewed opening overrides,',model.access.filter(e=>e.line).length,
    'connected of',model.access.length,'entrances,',
    model.margins?.filter(m=>m.plan.shared).length??0,'shared gates');
  model.dispose?.();
}
