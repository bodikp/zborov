// Usage after a Lab build: npm run inspect:asset -- vegetation.tree.oak
import {readFileSync} from 'node:fs';
import {catalogue} from '../packages/catalogue/usage.js';
const read=file=>JSON.parse(readFileSync('dist/'+file+'.json'));
const api=catalogue(read('catalogue'),read('regional'));
const [query='',preset]=process.argv.slice(2);
const out=value=>console.log(JSON.stringify(value,null,2));
const rows=api.placements(query,preset);
const components=query&&dataParts(query);
function dataParts(prefix){
  return api.list().flatMap(m=>api.parts(m.id).components??[])
    .filter(p=>p.id===prefix||p.id.startsWith(prefix+'.'));
}
if(rows.length)out(rows);
else if(api.contexts.some(c=>c.id===query))out(api.occurrences(query));
else if(!api.list(query).length&&components.length)out(components);
else if(!query||api.list(query).length>1)out(api.list(query).map(a=>a.id));
else {
  const model=api.get(query);
  out({model,...(preset?{selected:api.resolve({asset:model.id,preset})}:{}),
    parts:api.parts(query),uses:api.dependencies(query),usedBy:api.usedBy(query),containing:api.containing(query)});
}
