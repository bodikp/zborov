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
