import {layout as timber} from './timber-rooms.js';
import {layout as plank} from './plank-rooms.js';
import {layout as hearth} from './hearth-rooms.js';
import {disposeAsset} from './catalog.js';
import {stage,hero} from './staging.js';

const layouts={H1:timber,H2:timber,H3:hearth,H4:plank,H5:plank,H6:hearth};
export const roomName=(id,style)=>id==='H1'?(style?'hearth':'room'):id+(style?'-home':'-room');
export function furnish(id,config,style=0,edits={}){
  return stage(id,config,style,layouts[id],edits);
}
export function roomStudy(id,style=0){
  return furnish(id,hero(id,style),style);
}
export function fromRecipe(r){
  const a=furnish(r.id,r.config,r.style,Object.fromEntries(r.items.map(v=>[v.key,v])));
  if(r.items.length!==a.items.length||a.recipe.items.some((item,i)=>{
    const current=r.items[i];
    return item.key!==current.key||item.id!==current.id||
      Object.keys(item.config).some(k=>item.config[k]!==current.config[k]);
  })){
    disposeAsset(a.root);
    throw Error('Incomplete or mismatched household');
  }
  return a;
}
