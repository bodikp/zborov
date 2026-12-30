// Authoring sources. Reading an inventory does not grant permission to publish it.
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const text = value => typeof value === 'string' && value.trim().length > 0;
const list = value => Array.isArray(value) && value.every(text);

export function readCollections(base = root, reserved = []) {
  const taken = new Set(Array.from(reserved, id => id.toLowerCase()));
  const records = new Map();
  for (const kind of ['collections', 'maps', 'surveys']) {
    const parent = 'evidence/' + kind;
    if (!existsSync(join(base, parent))) continue;
    for (const dir of readdirSync(join(base, parent)).sort()) {
      const file = parent + '/' + dir + '/sources.json';
      if (!existsSync(join(base, file))) continue;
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
  const dir = 'evidence/collections/' + key;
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
  const parent = join(base, 'evidence/collections');
  if (!existsSync(parent)) return result;
  for (const key of readdirSync(parent).sort()) {
    const manifest = join(parent, key, 'sources.json');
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
