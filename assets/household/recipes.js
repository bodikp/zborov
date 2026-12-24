import { defaults, validate } from './catalog.js';

const key='zborov.studies.1.';
const subjects={H1:['01','02','09'],H3:['09','10']};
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
  const populate=(id,yes)=>write(id+'-inside',!!yes);
  function recipe(id,all=false){
    const result={version:1,id,config:get(id)};
    if(all)result.alternates=[0,1,2].filter(v=>v!==current(id)).map(v=>get(id,v));
    if(populated(id))result.items=subjects[id].map(item=>({id:item,config:get(item,id==='H3'?2:undefined)}));
    return result;
  }
  function restore(doc){
    if(doc?.version!==1 || typeof doc.id!=='string') throw new Error('Expected a version 1 study');
    const {id,config,items,alternates=[]}=doc;
    validate(id,config);
    if(!Array.isArray(alternates)||alternates.length>2)throw new RangeError('Invalid alternatives');
    for(const p of alternates)validate(id,p);
    if(items){
      if(!Array.isArray(items)||!subjects[id]||items.map(e=>e.id).join()!==subjects[id].join())
        throw new RangeError('Unexpected item list in '+id);
      for(const e of items){
        validate(e.id,e.config);
        if(id==='H3'&&e.config.variant!==2)throw new RangeError('Use C for both heating ports');
      }
    }
    // Do not apply a partial edit when any member of the package was invalid.
    for(const p of alternates)set(id,p,false);
    set(id,config);
    populate(id,!!items);
    for(const e of items||[])set(e.id,e.config,id!=='H3');
    return id;
  }
  return {get,set,populated,populate,recipe,restore};
}
