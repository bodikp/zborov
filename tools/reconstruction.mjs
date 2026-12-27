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
  const roots={asset:['assets','places'],scene:['scenes'],world:['worlds']}[kind];
  const result=new Map();
  for(const root of roots)for(const path of files(join(base,root),kind+'.json')){
    const record=json(path), key=kind==='asset'?record.id:record.id+'@'+(record.version??record.era);
    if(result.has(key))throw Error('Duplicate '+key);
    result.set(key,{record,folder:dirname(path)});
  }
  return kind==='asset'?expandControls(result):result;
}

export function resolveWorld(key,base=repo) {
  const world=records('world',base).get(key)?.record;
  if(!world)throw Error('Unknown world '+key);
  const scenes=records('scene',base),assets=records('asset',base);
  const requireState=(index,id,version)=>{
    const ref=version==null?id:id+'@'+version;
    const state=index.get(ref);
    if(!state)throw Error(key+' missing '+ref);
    return state.record;
  };
  return {...world, scenes:world.scenes.map(({id,version,transform})=>{
    const scene=requireState(scenes,id,version);
    return {...scene,transform,instances:scene.instances.map(i=>({...i,model:requireState(assets,i.asset)}))};
  })};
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
