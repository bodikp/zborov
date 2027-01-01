// Inspect selected approaches in the composed 2026 worlds, not the solver's cache.
// Optional output contains plan coordinates only for overlay on MP-167.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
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

const places=['bardejov','dlha-luka','zborov'];
if(only)assert(places.includes(only));
for(const place of only?[only]:places){
  const model=await assemble(place);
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
  console.log(place,owners.size,'adapted sites,',model.access.filter(e=>e.line).length,
    'connected of',model.access.length,'entrances,',
    model.margins?.filter(m=>m.plan.shared).length??0,'shared gates');
  model.dispose?.();
}
