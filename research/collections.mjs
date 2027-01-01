// Authoring sources. Reading an inventory does not grant permission to publish it.
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const text = value => typeof value === 'string' && value.trim().length > 0;
const list = value => Array.isArray(value) && value.every(text);

// Source IDs remain global while each collection lives with its geographic owner.
function collections(base) {
  const result = [];
  function scan(dir) {
    if(!existsSync(join(base,dir)))return;
    if(existsSync(join(base,dir,'sources.json'))){
      result.push([dir.split('/').at(-1), dir]);
      return;
    }
    for(const item of readdirSync(join(base,dir),{withFileTypes:true}))
      if(item.isDirectory()&&item.name!=='files')scan(dir+'/'+item.name);
  }
  scan('evidence');
  scan('places/sk/evidence');
  for(const tier of ['regions','districts','areas','localities']){
    const root='places/sk/'+tier;
    if(existsSync(join(base,root)))for(const name of readdirSync(join(base,root)).sort())
      scan(root+'/'+name+'/evidence');
  }
  return result;
}

export function readCollections(base = root, reserved = []) {
  const taken = new Set(Array.from(reserved, id => id.toLowerCase()));
  const records = new Map();
  for (const [dir, folder] of collections(base)) {
      const file = folder+'/sources.json';
      const {sources} = JSON.parse(readFileSync(join(base, file), 'utf8'));
      if (!Array.isArray(sources)) throw Error(file + ' needs a sources array');
      for (const row of sources) {
        const {id, type, source, date, places, subjects, credit, license} = row;
        if (!text(id) || !/^[\w-]+$/.test(id) || taken.has(id.toLowerCase()))
          throw Error(file + ' invalid or duplicate source ID ' + id);
        if (![type, source, credit, license].every(text) || !(date === null || text(date))
            || !list(places) || !list(subjects))
          throw Error(file + ' incomplete source ' + id);
        if (/^https?:/i.test(source)) {
          const url = new URL(source);
          if (url.username || url.password) throw Error(file + ' credentials in source ' + id);
        }
        taken.add(id.toLowerCase());
        records.set(id, {row, file, theme: dir});
      }
    }
  return records;
}

// Keep the search and legacy source lookup shape. Offline references retain their shelf mark.
export function collectionRecord({row, file, theme}) {
  const {id, type, title, source, date, places, subjects, aliases, tags, parent, locator, credit, license, notes} = row;
  const online = /^https?:/i.test(source);
  return {
    id, theme, section: title || subjects.join(', ') || theme, type, date: date ?? 'Undated',
    links: online ? [{label: title || id, url: source}] : [],
    notes: [online ? '' : source, places, subjects, aliases, tags, parent, locator, credit, license, notes]
      .flat().filter(Boolean).join(' · '),
    file
  };
}

// Existing photo inventories keep their native fields and stable IDs. Order
// matters for survey sampling. Only the listed image files join a collection.
export function imageBatches(key, base = root, {includeLab=false} = {}) {
  const matches = collections(base).filter(([name, folder]) => name === key &&
    JSON.parse(readFileSync(join(base, folder, 'sources.json'), 'utf8')).imageFiles);
  if (matches.length > 1) throw Error('Ambiguous image collection ' + key);
  const dir = matches[0]?.[1];
  if(!dir)throw Error('Unknown image collection '+key);
  const {places, imageFiles} = JSON.parse(readFileSync(join(base, dir, 'sources.json'), 'utf8'));
  if (!list(places) || !list(imageFiles) || new Set(imageFiles).size !== imageFiles.length)
    throw Error('Invalid image collection ' + key);
  return imageFiles.map(name => {
    if (!/^[\w-]+\.json$/.test(name)) throw Error('Invalid inventory filename ' + name);
    const file = dir + '/images/' + name;
    const rows = JSON.parse(readFileSync(join(base, file), 'utf8'));
    // Keep comparison permissions out of the published photo inventories.
    if (!includeLab) for (const row of rows) delete row.lab;
    return {name, file, places, rows};
  });
}

export function imageSources(base = root) {
  const result = new Map();
  for (const [key,dir] of collections(base)) {
    const manifest = join(base, dir, 'sources.json');
    if (!existsSync(manifest) || !JSON.parse(readFileSync(manifest, 'utf8')).imageFiles) continue;
    for (const {file, places, rows} of imageBatches(key, base, {includeLab:true})) {
      for (const photo of rows) {
        const {id, title, date, tags, aliases, credit, license, sourceUrl, village, notes, cropOf} = photo;
        if (result.has(id) || !text(id) || !text(sourceUrl)) throw Error(file + ' invalid or repeated image ' + id);
        const row = {id, title, type:'image', source:sourceUrl, date:date || null, places,
          subjects:[photo.source, village].filter(Boolean), aliases, tags, parent:cropOf,
          credit:credit || 'Unknown credit', license:license || 'Rights unknown', notes};
        if (photo.lab) row.lab = photo.lab;
        result.set(id, {row, file, theme:key});
      }
    }
  }
  return result;
}
