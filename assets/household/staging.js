import * as T from 'three';
import {createAsset, defaults, disposeAsset, validate} from './catalog.js';

const bounds=o=>new T.Box3().setFromObject(o,true);
const isPair=(parent,part)=>parent==='05'&&part==='06'||parent==='01'&&part==='04';
export function hero(id,style){
  return defaults(id,id==='H2'&&style===1?2:1);
}

// Instances, including repeated pieces, are keyed independently of catalogue ID.
// The geometry of a support determines its children's dimensions and position.
export function stage(id,p,style,layout,edits={}) {
  if(![0,1].includes(style))throw Error('Unknown household');
  const root=createAsset(id,p),house=root.userData.house;
  const items=[],blockers=[],byKey=new Map(),records=[];
  function put(key,part,v,changes,x,z,yaw=0,attachment={}){
    if(byKey.has(key)||!key)throw Error('Duplicate instance '+key);
    const parent=byKey.get(attachment.on);
    if(attachment.on && !parent)throw Error('Missing support '+attachment.on);
    const preset=validate(part,{...defaults(part,v),...changes});
    const edit=Object.hasOwn(edits,key)?edits[key]:null;
    if(edit && edit.id!==part)throw Error('Wrong catalogue item for '+key);
    const config=edit?validate(part,edit.config):preset;
    if(parent && isPair(parent.userData.asset,part)){
      const d=parent.userData.config;
      config.length=preset.length=d.length;
      if(part==='06')config.width=preset.width=d.width;
      else config.depth=preset.depth=d.depth;
    }
    const item=createAsset(part,config);
    const u=item.userData, base=house.floor;
    Object.assign(u,{instance:key,attachment,preset});
    if(part==='15'&&config.variant===1&&parent){
      const dish=item.getObjectByName('plate');
      dish.position.set(0,0,0);dish.rotation.set(0,0,0);
      for(const wire of dish.children.slice())if(wire.name.startsWith('wire mount')){
        dish.remove(wire);wire.geometry.dispose();
      }
    }
    const box=bounds(item),q=item.position;
    item.rotation.y=yaw;
    q.set(x,base-box.min.y,z);
    if(parent){
      const d=parent.userData;
      u.support=d.asset;
      item.rotation.y+=parent.rotation.y;
      q.set(x,0,z).applyQuaternion(parent.quaternion).add(parent.position);
      const level=attachment.level??(part==='06'?d.mattressY:bounds(parent).max.y-parent.position.y);
      q.y+=level-(part==='04'?u.top:box.min.y)+.0006;
    }else if(attachment.wall!==undefined){
      q.x+=Math.sin(yaw)*(.001-box.min.z);
      q.z+=Math.cos(yaw)*(.001-box.min.z);
      q.y+=attachment.wall;
    }else if(attachment.ceiling!==undefined){
      q.y=base+attachment.ceiling-box.max.y;
    }
    if(!q.toArray().concat(item.rotation.y).every(Number.isFinite))throw Error('Invalid mount '+key);
    root.add(item);item.updateMatrixWorld(true);
    const b=bounds(item);
    if(b.min.y<base+1.8 && b.max.y>base+.02 && !parent)
      blockers.push([b.min.x-.25,b.min.z-.25,b.max.x+.25,b.max.z+.25]);
    byKey.set(key,item);
    records.push({key,id:part,config:u.config});
    items.push(item);
    return item;
  }
  try{
    const design=layout(id,p,house,style,put);
    for(const key of Object.keys(edits))if(!byKey.has(key))throw Error('Unknown instance '+key);
    const recipe={version:2,id,config:p,style,items:records};
    return {root,house,items,blockers,design,recipe,byKey};
  }catch(e){
    disposeAsset(root);throw e;
  }
}
