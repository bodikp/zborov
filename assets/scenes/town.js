// A town can be built into a standalone group or into a running world.
// Keep insertion order: the painters and light maps use that same order.
import {Group} from 'three';
import {construction} from '../architecture/batch.js';
export {residentialFronts} from './residential.js';

export function townAssembly({group=new Group(),library,placed}={}){
  const parts={};
  const resources=new Set();
  function retain(resource){
    if(resource?.dispose)resources.add(resource);
    return resource;
  }
  retain(library);
  function section(name,parent=group){
    const part=new Group();
    if(name){
      if(Object.hasOwn(parts,name))throw Error('Duplicate town layer '+name);
      part.name=name;
      parts[name]=part;
    }
    parent.add(part);
    return part;
  }
  // Existing survey painters can supply their own batch and parent. The
  // default path handles a row, a whole street or one landmark identically.
  function layer(name,draw,{parent,batch=construction(),asset,coat,finish=library?.regular??library,after}={}){
    const part=section(name,parent);
    if(asset)part.userData.assetId=asset;
    if(placed)batch.placed=placed;
    draw?.(batch,part);
    batch.finish(part,finish,{label:name,coat});
    library?.apply?.(part);
    after?.(part);
    return part;
  }
  function dispose(){
    for(const resource of resources)resource.dispose();
    group.traverse(m=>{
      if(!m.isMesh)return;
      m.geometry.dispose();
      for(const material of [m.material].flat())material.dispose();
    });
  }
  return {group,parts,layer,section,retain,dispose};
}

// Cache separately assembled periods. A period with no settlement can still
// have an active landmark. Switching twice must restore the original groups.
export function datedSettlement(build,activate){
  const cache=new Map();
  let year,current;
  return {
    select(next){
      if(year===next)return;
      if(!cache.has(next))cache.set(next,build(next));
      if(current)current.parent.visible=false;
      year=next;
      current=cache.get(next);
      if(current)current.parent.visible=true;
      activate(current,next);
    },
    get current(){return current}
  };
}

// Preserve surveyed placements even where a local builder replaces the
// template. A part ID is local to the batch and may differ from a map ID.
export function placeRows(batch,rows,draw,{id=row=>row.id,resolve=row=>row}={}){
  for(const row of rows){
    const spec=resolve(row);
    if(!spec)continue;
    const key=id(row,spec);
    if(key==null)throw Error('Missing placement ID');
    batch.part(key);
    draw(batch,spec,row);
  }
}
