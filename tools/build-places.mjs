// The same inventories drive the build, selector and deep links. New localities
// opt in with a public selection. Research-only localities never appear here.
import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {placeScopes, zborov, district, examples} from '../apps/asset-lab/study-scopes.js';
import {listedScenes,records} from './reconstruction.mjs';
import {districtPhotos} from '../places/sk/districts/bardejov/inventory.mjs';
import {kosicePhotos} from '../places/sk/localities/kosice/inventory.mjs';
import {readCollections} from '../research/collections.mjs';
import {readPairs} from '../research/find.mjs';
import {validateImages} from './image-records.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const visits = JSON.parse(readFileSync(join(root,'apps/visitor/places.json'),'utf8'));
const labels = {map:'Map / Mapa', scene:'Scene / Scéna', compare:'Compare / Porovnať'};
const validText = value => typeof value === 'string' && !!value.trim();
const bilingual = name => [name?.en, name?.sk].every(validText);
const labLink = url => validText(url) && /^(?:[\w-]+\/)*(?:[\w-]+\.html|[\w-]+\/)(?:[?#][^\s]*)?$/.test(url);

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
  const listings = listedScenes(base);
  const folder = join(base, 'places/sk/localities');
  for (const locality of readdirSync(folder).sort()) {
    // Keep the historical district URL and photo selector intact.
    const key = locality==='bardejov'?'bardejov-town':locality;
    const listing = join(folder, locality, 'lab.json');
    if (!existsSync(listing)) continue;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key) || key === 'examples' || key === 'bardejov-district' || places.some(p => p.key === key))
      throw Error('Invalid or duplicate place ' + key);
    const listed = listings.some(s=>s.key===key)||visits.some(v=>v.place==='sk.'+locality);
    const {name, photos = [], links = {}, era, studies = []} = JSON.parse(readFileSync(listing, 'utf8'));
    if (!bilingual(name) || !Array.isArray(studies) || !Array.isArray(photos) ||
        (!listed && !studies.length && !photos.length && !Object.keys(links).length))
      throw Error(key + ' needs both names and at least one public study or photo');
    for (const [action, url] of Object.entries(links)) {
      if (!Object.hasOwn(labels, action) || !labLink(url))
        throw Error(key + ' invalid Lab action ' + action);
    }
    if (era != null && !validText(era)) throw Error(key + ' invalid era');
    if ((listed || studies.length) && (links.scene || era)) throw Error(key + ' set the era and URL per study');
    const scenes = studies.map(({title, era, href}) => {
      if (!bilingual(title) || !validText(era) || !labLink(href)) throw Error(key + ' invalid study');
      return {title:title.en, sk:title.sk, year:era, href};
    });
    const images = photos.map(id => photo(id, locality, sources, existing));
    // A subset may refer to another collection. Validate the projected rows independently.
    validateImages(images);
    const rows = images.map(image => ({...image, collection:key, review:{use:'Pending', periods:[]}}));
    places.push({key, locality, name:name.en === name.sk ? name.en : name.en + ' / ' + name.sk,
      kind:'local', links, era, studies:scenes, file:rows.length ? 'places/' + key + '.json' : null, data:{rows}});
  }
  if (listings.some(s=>s.key==='examples'))
    places.push({key:'examples',kind:'studies',name:examples.name});
  for(const {key,order,...study} of listings){
    const owner=places.find(p=>p.key===key);
    if(!owner)throw Error('No Lab scope for '+key);
    if (owner.studies?.some(s=>s.href===study.href && String(s.year)===String(study.year)))
      throw Error('Duplicate Lab study '+key+' '+study.href);
    (owner.studies??=[]).push(study);
  }
  return places;
}

export function localStudies(places) {
  return places.filter(p => p.studies?.length || p.links?.scene).flatMap(p => {
    const scope = placeScopes.get(p.key) ?? {id:'sk.' + (p.locality??p.key), name:p.name};
    const scenes = p.links?.scene ? [{title:'Local study', sk:'Miestna štúdia', year:p.era, href:p.links.scene}] : p.studies;
    return scenes.map(s => ({...s, scope, group:p.kind==='local'?'Local studies':undefined, detail:s.detail??s.sk}));
  });
}

function studyLinks(studies) {
  return studies.map(({href, title, sk, year}) =>
    `<li><a class="scopeStudy" href="${escape(href)}"><span>${escape(title)} <small lang="sk">/ ${escape(sk)}</small></span>${year ? '<time>' + escape(String(year)) + '</time>' : ''}</a></li>`
  ).join('\n          ');
}

export function placePages(places, source = join(root, 'apps/asset-lab'), assets = []) {
  const worlds=[...records('world').keys()].sort().reverse();
  function assetLink(key){
    const world=worlds.find(id=>id.startsWith('sk.'+key+'@'));
    const visit=visits.find(row=>row.place==='sk.'+key);
    const hrefVisit=visit?.home?'':key+'-visit.html';
    const link=visit?`<a href="https://zborov.bodikp.chatgpt.site/${hrefVisit}">Visit / Navštíviť ↗</a>`:'';
    const photos=link+(world?`<a href="world-photos.html?world=${escape(world)}">World photos / Snímky sveta</a>`:'');
    const local=assets.filter(a=>a.dir.startsWith('places/sk/localities/'+key+'/landmarks/'));
    if(!local.length)return photos;
    const href='asset.html?kind=Landmarks&amp;location='+encodeURIComponent(local[0].location);
    return '<a href="'+href+'">Landmarks / Pamiatky ('+local.length+')</a>'+photos;
  }
  const href = p => p.kind === 'survey' ? 'photos.html' : 'photos.html?town=' + p.key;
  const selector = places.filter(p => p.file).map(p =>
    `<a data-town="${p.key}" data-kind="${p.kind}" data-prefix="${p.prefix || ''}" data-file="${p.file}" href="${href(p)}">${escape(p.name)}</a>`
  ).join('\n      ');
  const cards = places.filter(p => p.kind === 'local').map(p => {
    const links = Object.entries(p.links).map(([action,url]) => `<a href="${escape(url)}">${labels[action]}</a>`);
    const library=assetLink(p.locality??p.key);
    if(library)links.push(library);
    if (p.file) links.unshift(`<a href="${href(p)}">Photos / Fotografie (${p.data.rows.length})</a>`);
    const period = p.era ? `<div class="eyebrow">${escape(p.era)}</div>` : '';
    const actions = links.length ? `<div class="actions">${links.join('')}</div>` : '';
    const studies = p.studies.length ? `<ul>${studyLinks(p.studies)}</ul>` : '';
    return `<section id="${p.key}">${period}<h2>${escape(p.name)}</h2>${actions}${studies}</section>`;
  }).join('\n      ');
  const page = (name, marker, content) => {
    const template = readFileSync(join(source, name), 'utf8');
    if (!template.includes(marker)) throw Error('Missing place list in ' + name);
    return template.replace(marker, () => content);
  };
  const square = places.find(p=>p.key==='kosice')?.studies?.find(s=>s.href.startsWith('square.html#'));
  const builtIn = scope => studyLinks((places.find(p=>placeScopes.get(p.key)===scope)?.studies??[])
    .filter(s=>s!==square));
  return {
    'photos.html': page('photos.html', '<!-- photo inventories -->', selector),
    'places.html': page('places.html', '<!-- local studies -->', cards)
      .replace('<!-- assets:zborov -->',assetLink('zborov'))
      .replace('<!-- assets:kosice -->',assetLink('kosice'))
      .replace('<!-- square URL -->',escape(square?.href ?? 'square.html'))
      .replace('<!-- studies:kosice -->', builtIn(placeScopes.get('kosice')))
      .replace('<!-- studies:zborov -->', builtIn(zborov))
      .replace('<!-- studies:district -->', builtIn(district))
      .replace('<!-- studies:examples -->', builtIn(examples))
  };
}

export function buildPlaces(places, dist = 'dist', assets = []) {
  for (const place of places) {
    for (const link of [...Object.values(place.links ?? {}), ...(place.studies ?? []).map(s => s.href)]) {
      const path = link.split(/[?#]/)[0];
      if (!existsSync(join(dist, path.endsWith('/') ? path + 'index.html' : path)))
        throw Error(place.key + ' missing Lab page ' + path);
    }
    if (!place.file || place.kind === 'survey') continue;
    const file = join(dist, place.file);
    mkdirSync(dirname(file), {recursive:true});
    writeFileSync(file, JSON.stringify(place.data) + '\n');
  }
  for (const [file, html] of Object.entries(placePages(places,undefined,assets))) writeFileSync(join(dist,file), html);
}
