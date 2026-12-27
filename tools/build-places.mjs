// The same inventories drive the build, selector and deep links. New localities
// opt in with a public selection. Research-only localities never appear here.
import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {districtPhotos} from '../bardejov/inventory.mjs';
import {kosicePhotos} from '../kosice/inventory.mjs';
import {readCollections} from '../research/collections.mjs';
import {readPairs} from '../research/find.mjs';
import {validateImages} from './image-records.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const labels = {map:'Map / Mapa', scene:'Scene / Scéna', compare:'Compare / Porovnať'};

function photo(id, key, sources, existing) {
  // Reuse an already public reference without importing another town's review or placement.
  const previous = existing.get(id);
  if (previous) {
    const fields = ['id','title','source','sourceUrl','date','credit','license','thumbnailUrl','imageUrl'];
    return Object.fromEntries(fields.filter(k => previous[k]).map(k => [k,previous[k]]));
  }
  const row = sources.get(id)?.row;
  if (row?.type !== 'image' || !row.places.some(p => p === key || p === 'sk.' + key))
    throw Error(key + ' needs a local image record for ' + id);
  // Project public fields explicitly. Leave observations, locations and working URLs out.
  const result = {id, title:row.title, source:new URL(row.source).hostname,
    sourceUrl:row.source, credit:row.credit, license:row.license};
  if (row.date) result.date = row.date;
  if (row.thumbnailUrl) result.thumbnailUrl = row.thumbnailUrl;
  return result;
}

export function placeInventories(zborov, base = root) {
  const places = [
    {key:'zborov', name:'Zborov', kind:'survey', file:'images.json', data:zborov},
    {key:'bardejov', name:'Bardejov district', kind:'district', prefix:'BJ-', file:'bardejov-images.json', data:districtPhotos()},
    {key:'kosice', name:'Košice', kind:'subjects', prefix:'KE-', file:'kosice-images.json', data:kosicePhotos()}
  ];
  const rows = places.flatMap(p => p.data.rows ?? p.data);
  const ids = validateImages(rows.map(({collection, review, photoLab, ...row}) => row));
  const existing = new Map(rows.map(row => [row.id, row]));
  const sources = readCollections(base, [...ids.keys(), ...readPairs().map(({en}) => en.id)]);
  const folder = join(base, 'places/sk/localities');
  for (const key of readdirSync(folder).sort()) {
    const listing = join(folder, key, 'lab.json');
    if (!existsSync(listing)) continue;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key) || places.some(p => p.key === key))
      throw Error('Invalid or duplicate place ' + key);
    const {name, photos = [], links = {}} = JSON.parse(readFileSync(listing, 'utf8'));
    if (![name?.en,name?.sk].every(s => typeof s === 'string' && s.trim()) ||
        !Array.isArray(photos) || (!photos.length && !Object.keys(links).length))
      throw Error(key + ' needs both names and at least one public study or photo');
    for (const [action, url] of Object.entries(links)) {
      if (!Object.hasOwn(labels, action) || typeof url !== 'string' ||
          !/^(?:[\w-]+\/)*(?:[\w-]+\.html|[\w-]+\/)(?:[?#][^\s]*)?$/.test(url))
        throw Error(key + ' invalid Lab action ' + action);
    }
    const images = photos.map(id => photo(id, key, sources, existing));
    // A subset may refer to another collection. Validate the projected rows independently.
    validateImages(images);
    const rows = images.map(image => ({...image, collection:key, review:{use:'Pending', periods:[]}}));
    places.push({key, name:name.en === name.sk ? name.en : name.en + ' / ' + name.sk,
      kind:'local', links, file:rows.length ? 'places/' + key + '.json' : null, data:{rows}});
  }
  return places;
}

export function placePages(places, source = join(root, 'apps/asset-lab')) {
  const href = p => p.kind === 'survey' ? 'photos.html' : 'photos.html?town=' + p.key;
  const selector = places.filter(p => p.file).map(p =>
    `<a data-town="${p.key}" data-kind="${p.kind}" data-prefix="${p.prefix || ''}" data-file="${p.file}" href="${href(p)}">${escape(p.name)}</a>`
  ).join('\n      ');
  const cards = places.filter(p => p.kind === 'local').map(p => {
    const links = Object.entries(p.links).map(([action,url]) => `<a href="${escape(url)}">${labels[action]}</a>`);
    if (p.file) links.unshift(`<a href="${href(p)}">Photos / Fotografie (${p.data.rows.length})</a>`);
    return `<section id="${p.key}"><h2>${escape(p.name)}</h2><div class="actions">${links.join('')}</div></section>`;
  }).join('\n      ');
  const page = (name, marker, content) => {
    const template = readFileSync(join(source, name), 'utf8');
    if (!template.includes(marker)) throw Error('Missing place list in ' + name);
    return template.replace(marker, () => content);
  };
  return {
    'photos.html': page('photos.html', '<!-- photo inventories -->', selector),
    'places.html': page('places.html', '<!-- local studies -->', cards)
  };
}

export function buildPlaces(places, dist = 'dist') {
  for (const place of places) {
    for (const link of Object.values(place.links ?? {})) {
      const path = link.split(/[?#]/)[0];
      if (!existsSync(join(dist, path.endsWith('/') ? path + 'index.html' : path)))
        throw Error(place.key + ' missing Lab page ' + path);
    }
    if (!place.file || place.kind === 'survey') continue;
    const file = join(dist, place.file);
    mkdirSync(dirname(file), {recursive:true});
    writeFileSync(file, JSON.stringify(place.data) + '\n');
  }
  for (const [file, html] of Object.entries(placePages(places))) writeFileSync(join(dist,file), html);
}
