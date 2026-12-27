// Cross-record checks supplement the portable schema. They do not grade appearance.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {basename, dirname, join} from 'node:path';
import {records, entryFile} from './reconstruction.mjs';
import {frontmatter} from './check-reviews.mjs';
import schema from './asset.schema.json' with {type:'json'};
import {families} from '../assets/architecture/catalog.js';
import {types} from '../assets/architecture/townhouse.js';
import {subjects} from '../assets/household/recipes.js';

const keyPattern = new RegExp(schema.$defs.key.pattern);
const labPattern = new RegExp(schema.properties.lab.pattern);
const key = value => typeof value==='string' && keyPattern.test(value);
const mapping = value => value && typeof value==='object' && !Array.isArray(value);
const selectors = schema.then.properties.parameters.propertyNames.not.enum;

export function checkAsset(a) {
  for (const field of schema.required) assert(Object.hasOwn(a,field), 'Missing '+field);
  assert(key(a.id) && key(a.version), 'Invalid ID or version');
  assert(schema.properties.kind.enum.includes(a.kind), 'Unknown kind '+a.kind);
  assert(mapping(a.entry) && typeof a.entry.path==='string' && a.entry.path.length, 'Missing implementation');
  if ('export' in a.entry) assert(key(a.entry.export), 'Invalid export');
  if ('key' in a.entry) assert(key(a.entry.key), 'Invalid model key');
  assert(mapping(a.parameters), 'Expected named controls');
  assert(Array.isArray(a.dependencies), 'Expected dependencies');
  const seen = new Set();
  for (const {id,version} of a.dependencies) {
    const dep = id+'@'+version;
    assert(key(id) && key(version) && !seen.has(dep), 'Invalid or duplicate dependency '+dep);
    seen.add(dep);
  }
  if ('lab' in a) assert(typeof a.lab==='string' && labPattern.test(a.lab), 'Expected a local Lab route');
  if (Array.isArray(a.variants)) {
    assert(a.variants.every(key) && new Set(a.variants).size===a.variants.length, 'Invalid or duplicate preset');
  } else if ('variants' in a) assert(typeof a.variants==='string' && a.variants.length, 'Invalid preset register');
  if (a.kind==='buildings') {
    assert(a.entry.key && a.entry.export, 'A building needs one fixed entry.key and export');
    for (const name of selectors) assert(!(name in a.parameters), 'Model selector in parameters.'+name);
  }
}

export function checkBuildings(assets) {
  // A runtime key is local to its builder. Two builders may share a spelling.
  const builders = {
    buildHouse: {file:'architecture/house.js', entries:families.map(f=>[f.id,String(f.year)])},
    buildFront: {file:'architecture/townhouse.js', entries:Object.keys(types).map(id=>[id,'base'])},
    createAsset: {file:'household/catalog.js', entries:Object.keys(subjects).map(id=>[id,'base'])},
  };
  const models = new Set(), owners = new Map();
  for (const [id,{record:a,folder}] of assets) {
    if (a.kind!=='buildings') continue;
    const name = a.entry.export, model = name+'/'+a.entry.key, ref = model+'@'+a.version;
    assert(!models.has(ref), ref+' registered by both '+owners.get(model)+' and '+id);
    if (owners.has(model)) assert.equal(owners.get(model),a.id,'Two asset IDs for '+model);
    owners.set(model,a.id);
    models.add(ref);
    if (!Object.hasOwn(builders,name)) continue;
    const {file,entries} = builders[name];
    assert(entries.some(([k])=>k===a.entry.key), 'Unknown building '+ref);
    assert.equal(entryFile({record:a,folder}),fileURLToPath(new URL('../assets/'+file,import.meta.url)),
      'Wrong builder for '+id);
  }
  for (const [name,{entries}] of Object.entries(builders)) {
    for (const [k,version] of entries) {
      const ref = name+'/'+k+'@'+version;
      assert(models.has(ref), 'Missing building '+ref);
    }
  }
}

export function checkAssets() {
  const assets = records('asset'), scenes = records('scene'), kinds = new Map();
  for (const [id,state] of assets) {
    const {record:a,folder} = state;
    try {
      checkAsset(a);
      assert(!kinds.has(a.id) || kinds.get(a.id)===a.kind, 'ID belongs to multiple kinds');
      kinds.set(a.id,a.kind);
      const subject = basename(dirname(dirname(folder)));
      assert(basename(folder)===a.version && basename(dirname(folder))==='versions', 'Wrong version directory');
      assert(a.kind==='landmark' ? a.id.endsWith('.'+subject) : subject===a.id, 'Wrong subject directory');
      const brief = frontmatter(readFileSync(join(folder,'brief.md'),'utf8'));
      assert(brief.id===a.id && String(brief.version)===a.version, 'Brief and model disagree');
      entryFile(state);
      for (const dep of a.dependencies) assert(assets.has(dep.id+'@'+dep.version), 'Unknown dependency '+dep.id);
    } catch (error) { throw Error(id+' · '+error.message); }
  }
  checkBuildings(assets);
  for (const [scene,{record}] of scenes) {
    const ids = new Set();
    for (const {id,asset,version,transform,overrides} of record.instances) {
      assert(typeof id==='string' && id.trim() && !ids.has(id), scene+' invalid or duplicate instance '+id);
      ids.add(id);
      assert(key(asset) && key(version) && assets.has(asset+'@'+version), scene+' unknown '+asset+'@'+version);
      if (overrides && assets.get(asset+'@'+version).record.kind==='buildings') {
        assert(mapping(overrides) && selectors.every(k=>!(k in overrides)), scene+' cannot override model for '+id);
      }
      assert(transform, scene+' missing transform for '+id);
    }
  }
  for (const [world,{record}] of records('world')) {
    for (const {id,version} of record.scenes) assert(scenes.has(id+'@'+version), world+' unknown scene '+id+'@'+version);
  }
  return assets;
}

if (import.meta.main) console.log(checkAssets().size+' asset versions, scene instances and world references checked');
