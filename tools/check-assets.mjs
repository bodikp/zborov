// Cross-record checks supplement the portable schema. They do not grade appearance.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {records, worldParts, entryFile} from './reconstruction.mjs';
import {frontmatter} from './check-reviews.mjs';
import schema from '../.agents/skills/world-building/schemas/asset.schema.json' with {type:'json'};
import {families} from '../assets/architecture/catalog.js';
import {types} from '../assets/architecture/townhouse.js';
import {subjects} from '../assets/household/recipes.js';

import {createRegistry} from '../packages/catalogue/registry.js';

const keyPattern = new RegExp(schema.properties.id.pattern);
const key=value=>typeof value==='string' && /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(value);
const mapping=value=>value && typeof value==='object' && !Array.isArray(value);
export function checkAsset(a) {
  for (const field of schema.required) assert(Object.hasOwn(a,field), 'Missing '+field);
  assert(keyPattern.test(a.id) && !('version' in a), 'Invalid ID or obsolete asset version');
  assert(schema.properties.kind.enum.includes(a.kind),'Unknown kind '+a.kind);
  assert(a.entry.path && key(a.entry.export),'Missing implementation');
  if ('year' in a.entry) assert(Number.isInteger(a.entry.year),'Invalid fixed year');
  if ('key' in a.entry) assert(key(a.entry.key),'Invalid model key');
  if ('views' in a) {
    assert(Array.isArray(a.views)&&new Set(a.views).size===a.views.length,'Expected distinct Lab views');
    for(const view of a.views)assert(schema.properties.views.items.enum.includes(view),'Unknown Lab view '+view);
  }
  if ('lab' in a) assert(/^(?:[a-z0-9-]+\.html|world\/\?asset)?#[\w/-]+$/.test(a.lab),'Expected a local Lab route');
  assert(mapping(a.parameters),'Resolve the parameter registry first');
  if (a.kind==='buildings') {
    assert(a.entry.key,'A building needs a fixed model key');
    for(const name of ['id','type','template']) assert(!Object.hasOwn(a.parameters,name),'Model selector in parameters.'+name);
  }
  for(const [name,p] of Object.entries(a.parameters)) {
    assert(mapping(p) && typeof p.type==='string',a.id+' invalid control '+name);
    if(!Object.hasOwn(p,'default'))continue;
    const v=p.default;
    assert(!p.choices || p.choices.includes(v),'Invalid default for '+name);
    if(p.min!=null) assert(v>=p.min,'Below minimum '+name);
    if(p.max!=null) assert(v<=p.max,'Above maximum '+name);
  }
}

export function checkBuildings(assets) {
  const declarations=new Map();
  const builders={
    buildHouse:['architecture/house.js',families.map(f=>f.id)],
    buildFront:['architecture/townhouse.js',Object.keys(types)],
    createAsset:['household/catalog.js',Object.keys(subjects)]
  };
  for(const [id,state] of assets) {
    const a=state.record;
    if(a.kind!=='buildings')continue;
    const {export:name,key}=a.entry, selector=name+'/'+key;
    assert(!declarations.has(selector),selector+' registered by both '+id+' and '+declarations.get(selector));
    declarations.set(selector,id);
    if(!Object.hasOwn(builders,name))continue;
    const [file,entries]=builders[name];
    assert(entries.includes(key),'Unknown building '+selector);
    assert.equal(entryFile(state),fileURLToPath(new URL('../assets/'+file,import.meta.url)),'Wrong builder for '+id);
  }
  for(const [name,[,keys]] of Object.entries(builders))
    for(const key of keys)assert(declarations.has(name+'/'+key),'Missing building '+name+'/'+key);
}

export function checkAssets({drafts=false}={}) {
  const assets=records('asset'),scenes=records('scene');
  for(const [id,state] of assets) {
    const {record:a,folder}=state;
    try {
      checkAsset(a);
      if(!drafts || existsSync(join(folder,'brief.md'))){
        const brief=frontmatter(readFileSync(join(folder,'brief.md'),'utf8'));
        assert(brief.id===id && brief.scope && brief.era && !('version' in brief),'Brief and model disagree');
      }
      if(a.kind!=='landmark') assert(folder.endsWith('/assets/'+id.replaceAll('.','/')),'Wrong subject directory');
      entryFile(state);
    } catch(e){throw Error(id+' · '+e.message)}
  }
  checkBuildings(assets);
  const api=createRegistry([...assets.values()].map(s=>s.record));
  for(const [world,state] of records('world'))
    for(const part of worldParts(state))scenes.set(world+'/'+part.id,{record:part});
  for(const [scene,{record}] of scenes) {
    const ids=new Set();
    for(const i of record.instances) {
      assert(typeof i.id==='string' && i.id.trim() && !ids.has(i.id),scene+' duplicate or missing local ID');
      ids.add(i.id);
      assert(assets.has(i.asset) && !('version' in i) && !('overrides' in i),scene+' unknown or legacy reference '+i.asset);
      assert(i.transform,scene+' missing transform '+i.id);
      // A generated population supplies its size and placement-specific inputs at expansion.
      if(i.preset || i.parameters)api.resolve(i);
    }
  }
  return assets;
}

// A path can survive a builder rename. Resolve the actual named export for
// each landmark, including the grouped village and historical builders.
export async function checkLandmarkBuilders(assets){
  for(const [id,state] of assets){
    if(state.record.kind!=='landmark')continue;
    const name=state.record.entry.export;
    const module=await import(pathToFileURL(entryFile(state)).href);
    assert.equal(typeof module[name],'function',id+' has no builder named '+name);
  }
}

if(import.meta.main){
  const assets=checkAssets();
  await checkLandmarkBuilders(assets);
  console.log(assets.size+' assets, landmark builders, scene instances and world references checked');
}
