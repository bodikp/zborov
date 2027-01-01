// Authoring records are read locally. Only the explicitly selected Lab fields
// and numeric walking stations are exported to a public build.
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {join, dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {expandControls} from './model-controls.mjs';
const repo=fileURLToPath(new URL('..',import.meta.url));
const json=file=>JSON.parse(readFileSync(file,'utf8'));
function* files(folder,name) {
  if(!existsSync(folder))return;
  for(const item of readdirSync(folder,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
    const path=join(folder,item.name);
    if(item.isDirectory())yield* files(path,name);
    else if(item.isFile() && item.name===name)yield path;
  }
}
export function records(kind,base=repo) {
  const roots={asset:['assets','places'],scene:['scenes'],world:['places/sk/localities']}[kind];
  const result=new Map();
  for(const root of roots)for(const path of files(join(base,root),kind+'.json')){
    const record=json(path), key=kind==='asset'?record.id:record.id+'@'+(record.version??record.era);
    if(result.has(key))throw Error('Duplicate '+key);
    result.set(key,{record,folder:dirname(path)});
  }
  return kind==='asset'?expandControls(result):result;
}

// Parts are private to a dated world. Resolve only within that folder,
// without consulting the Lab scene index or relying on a matching scene ID.
export function worldParts({folder,record:world}){
  if(!Array.isArray(world.parts)||'scenes' in world)throw Error('Expected local world parts in '+folder);
  const ids=new Set();
  const parts=world.parts.map(({id,path,transform})=>{
    if(!/^parts\/[a-z0-9-]+\/part\.json$/.test(path)||ids.has(id))throw Error('Invalid world part '+id);
    ids.add(id);
    const part=json(join(folder,path));
    if(part.id!==id||part.version!==world.era||part.lab||!Array.isArray(part.instances))
      throw Error('Mismatched part '+id+' in '+folder);
    return {...part,transform};
  });
  for(const route of world.routes)if(!ids.has(route.part))throw Error('Unknown route part '+route.part);
  return parts;
}

export function resolveWorld(key,base=repo) {
  const state=records('world',base).get(key);
  if(!state)throw Error('Unknown world '+key);
  const assets=records('asset',base);
  const parts=worldParts(state).map(part=>({...part,instances:part.instances.map(i=>{
    const asset=assets.get(i.asset);
    if(!asset)throw Error(key+' missing '+i.asset);
    return {...i,model:asset.record};
  })}));
  return {...state.record,parts};
}

export function listedScenes(base=repo){
  const rows=[];
  for(const {record:{lab,id,version,place},folder} of records('scene',base).values()){
    if(!lab)continue;
    const {title,href,detail,order}=lab;
    if(!title?.en?.trim() || !title.sk?.trim() || !/^[\w-]+\.html(?:[?#][^\s]*)?$/.test(href))
      throw Error('Invalid Lab scene in '+folder);
    rows.push({key:place??id.split('.')[1],title:title.en,sk:title.sk,href,detail,order,year:version==='base'?null:version});
  }
  return rows.sort((a,b)=>(a.order??Infinity)-(b.order??Infinity));
}

export function entryFile({folder,record}){
  const file=resolve(folder,record.entry.path);
  if(!existsSync(file))throw Error('Missing implementation for '+record.id);
  return file;
}
