// One query API for the browser and offline audits. Keep compatible choices
// separate from the defaults and selections that create dependency edges.
import {createRegistry} from './registry.js';

export function catalogue({models,contexts,uses,parts={}},regional={}) {
  const rows=Object.entries(regional.placements??{}).flatMap(([year,plots])=>
    plots.map(p=>({...p,parent:'world:'+regional.place+'@'+year,year})));
  const selections=[];
  for(const {asset,parent,id,parameters} of rows)if(asset){
    selections.push({parent,asset,id,parameters,role:'footprint'},
      {parent,asset:parameters.roof,id,role:'roof',building:asset});
  }
  const api=createRegistry(models,[...uses,...selections]);
  const contextsById=new Map(contexts.map(c=>[c.id,c]));
  const occurrences=new Map();
  for(const entry of [...uses,...selections]){
    if(!contextsById.has(entry.parent)){
      api.get(entry.parent);
      continue;
    }
    if(!occurrences.has(entry.parent))occurrences.set(entry.parent,[]);
    occurrences.get(entry.parent).push(entry);
  }
  function containing(id) {
    const seen=new Set(),pending=[api.get(id).id];
    while(pending.length) {
      const key=pending.pop(),context=contextsById.get(key);
      const parents=context ? context.worlds??[] : api.usedBy(key).map(r=>r.parent);
      for(const p of parents)if(!seen.has(p)){seen.add(p);pending.push(p)}
    }
    return [...seen];
  }
  return {...api,containing,parts:id=>parts[api.get(id).id]??{},
    contexts,occurrences:id=>occurrences.get(id)??[],rows,
    placements:(id,year)=>rows.filter(r=>String(r.id)===String(id)&&(!year||String(year)===r.year))};
}
