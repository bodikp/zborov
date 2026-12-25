import {fromRecipe,furnish} from './households.js';
import { defaults, validate, disposeAsset } from './catalog.js';

const key='zborov.studies.1.';
export const subjects={
  H1:['01','02','09'], H2:['01','02'], H3:['09','10'],
  H4:['01','03','05','10'], H5:['01','03','05','09','10'], H6:['01','02','03']
};
for(const parts of Object.values(subjects))if(parts.includes('01'))parts.push('15','16');
const letters='ABC';

// Persist each form independently. Shared links have exactly the active
// configurations, including a prototype's editable instances.
export function library(storage) {
  const cache=new Map();
  const read=k=>{
    if(cache.has(k))return cache.get(k);
    try {return JSON.parse(storage()?.getItem(key+k)??'null')} catch {return null}
  };
  const write=(k,value)=>{
    cache.set(k,value);
    try{ storage()?.setItem(key+k,JSON.stringify(value)) }catch{ /* private mode */ }
  };
  function current(id){
    const v=read(id);
    return [0,1,2].includes(v)?v:0;
  }
  function get(id,v=current(id)){
    const p=read(id+letters[v]);
    if(p?.variant===v)try{return validate(id,p)}catch{ /* earlier schema */ }
    return defaults(id,v);
  }
  function set(id,p,active=true){
    const checked=validate(id,p);
    write(id+letters[p.variant],checked);
    if(active)write(id,p.variant);
  }
  const populated=id=>!!subjects[id] && read(id+'-inside')===true;
  const visited=id=>typeof read(id+'-inside')==='boolean';
  const populate=(id,yes)=>write(id+'-inside',!!yes);
  const style=id=>read(id+'-household')??null;
  const slot=(id,v=current(id),s=style(id))=>id+letters[v]+'-household-'+s;
  const edits=id=>read(slot(id))??{};
  function chooseHousehold(id,s){
    if(!subjects[id]||![0,1,null].includes(s))throw Error('Unknown household');
    write(id+'-household',s);
    populate(id,s!==null);
  }
  function revise(id,item){
    if(!item)return write(slot(id),{});
    const next={...edits(id),[item.key]:item};
    // Perform validation before committing a change in the browser.
    const a=furnish(id,get(id),style(id),next);
    disposeAsset(a.root);
    write(slot(id),next);
  }
  function recipe(id,all=false){
    if(populated(id)&&style(id)!==null&&!all){
      const a=furnish(id,get(id),style(id),edits(id));
      disposeAsset(a.root);
      return a.recipe;
    }
    const result={version:1,id,config:get(id)};
    if(all)result.alternates=[0,1,2].filter(v=>v!==current(id)).map(v=>get(id,v));
    if(populated(id)&&style(id)===null)result.items=subjects[id].map(item=>({id:item,config:get(item,id==='H3'?2:undefined)}));
    return result;
  }
  function restore(doc){
    if(doc?.version===2){
      if(!subjects[doc.id]||!Array.isArray(doc.items)||!doc.items.length||doc.items.length>256)
        throw Error('Invalid household');
      const a=fromRecipe(doc), diff={};
      try{
        for(const {key,id,config} of a.recipe.items){
          const u=a.byKey.get(key).userData;
          if(Object.keys(config).some(k=>config[k]!==u.preset[k]))diff[key]={key,id,config};
        }
      }finally{disposeAsset(a.root)}
      set(doc.id,doc.config);
      chooseHousehold(doc.id,doc.style);
      write(slot(doc.id),diff);
      return doc.id;
    }
    if(doc?.version!==1 || typeof doc.id!=='string') throw new Error('Expected a version 1 study');
    const {id,config,items,alternates=[]}=doc;
    validate(id,config);
    if(!Array.isArray(alternates)||alternates.length>2)throw new RangeError('Invalid alternatives');
    for(const p of alternates)validate(id,p);
    if(items){
      const legacy=id==='H1' && Array.isArray(items) && items.map(e=>e.id).join()==='01,02,09';
      if(!Array.isArray(items)||!subjects[id]||(!legacy&&items.map(e=>e.id).join()!==subjects[id].join()))
        throw new RangeError('Unexpected item list in '+id);
      for(const e of items){
        validate(e.id,e.config);
        if(id==='H3'&&e.config.variant!==2)throw new RangeError('Use C for both heating ports');
      }
    }
    // Do not apply a partial edit when any member of the package was invalid.
    for(const p of alternates)set(id,p,false);
    set(id,config);
    if(subjects[id])write(id+'-household',null);
    populate(id,!!items);
    for(const e of items||[])set(e.id,e.config,id!=='H3');
    return id;
  }
  return {get,set,style,edits,revise,chooseHousehold,visited,populated,populate,recipe,restore};
}
