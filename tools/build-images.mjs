import {compareStudies} from './discovery/review.mjs';
// Compile URL records only. Neither a build nor a test requests external photos.
import {mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {buildPlan,checkSources,reviewInventory} from './discovery/survey.mjs';
import {readPairs} from '../research/find.mjs';
import {registerLandmarks} from './landmark-register.mjs';

const directory = new URL('../evidence/images/', import.meta.url);
const required = ['id', 'title', 'source', 'sourceUrl'];
const optional = ['imageUrl', 'thumbnailUrl', 'credit', 'date', 'license', 'notes', 'cropOf'];
const fields = new Set([...required, ...optional, 'tags', 'aliases', 'location', 'references']);
const hasText = s => typeof s === 'string' && s.trim().length > 0;
const idPattern = /^[A-Za-z0-9_-]+$/;

export function validateImages(rows) {
  const ids = new Map(), images = new Map();
  for (const row of rows) {
    const fail = reason => { throw Error((row.id || 'Photo') + ': ' + reason); };
    for (const field of Object.keys(row)) if (!fields.has(field)) fail('unknown field ' + field);
    for (const key of required) if (!hasText(row[key])) fail('missing ' + key);
    for (const key of optional) if (key in row && !hasText(row[key])) fail('invalid ' + key);
    for (const key of ['aliases', 'tags']) {
      if (!(key in row)) continue;
      const list = row[key];
      if (!Array.isArray(list) || !list.every(hasText) || new Set(list).size !== list.length) fail('invalid ' + key);
    }
    for (const id of [row.id, ...row.aliases || []]) {
      if (!idPattern.test(id) || ids.has(id)) fail('invalid or duplicated ID ' + id);
      ids.set(id, row);
    }
    const checkUrl = raw => {
      let url;
      try { url = new URL(raw); } catch { fail('invalid URL'); }
      if (url.protocol !== 'https:' || url.username || url.password) fail('expected a public HTTPS link');
    };
    for (const key of ['sourceUrl','imageUrl','thumbnailUrl']) if (key in row) checkUrl(row[key]);
    if ('references' in row) {
      if (!Array.isArray(row.references)) fail('invalid references');
      for (const ref of row.references) {
        if (!hasText(ref.label)) fail('missing reference label');
        checkUrl(ref.url);
      }
    }
    if (row.imageUrl) {
      if (images.has(row.imageUrl)) fail('same image as ' + images.get(row.imageUrl));
      images.set(row.imageUrl,row.id);
    }
    if (row.source === 'Google Street View' && (row.imageUrl || row.thumbnailUrl || row.license))
      fail('Street View is viewer-only');
    if ('location' in row) {
      const {lat,lon,heading,kind} = row.location;
      if (!Number.isFinite(lat) || Math.abs(lat)>90 || !Number.isFinite(lon) || Math.abs(lon)>180)
        fail('invalid coordinates');
      if (heading !== undefined && !(Number.isFinite(heading) && heading>=0 && heading<360))
        fail('invalid heading');
      if (!['geotag','camera','requested viewpoint'].includes(kind)) fail('unknown location kind');
    }
  }
  for (const row of rows) {
    const seen = new Set([row]);
    let cursor = row;
    while (cursor.cropOf) {
      cursor = ids.get(cursor.cropOf);
      if (!cursor || seen.has(cursor)) throw Error(row.id + ': missing or circular crop parent');
      seen.add(cursor);
    }
  }
  return ids;
}

export function readImages() {
  const collections = new Map();
  const rows = readdirSync(directory).filter(name => name.endsWith('.json')).sort().flatMap(name => {
    const batch = JSON.parse(readFileSync(new URL(name, directory), 'utf8'));
    for (const item of batch) collections.set(item.id,name.slice(0,-5));
    return batch;
  });
  const ids = validateImages(rows);
  checkSources(ids,readPairs());
  const studies = new Set();
  for (const {id} of registerLandmarks()) {
    if (!ids.has(id)) throw Error('Missing Photo Lab view ' + id);
    studies.add(ids.get(id).id);
  }
  return reviewInventory(rows.map(item => ({
    ...item, collection: collections.get(item.id),
    ...(item.notes==='Title describes the album. Individual frame not reviewed.' ? {notes:'Title describes the album.'} : {}),
    ...(studies.has(item.id) ? {photoLab: 'landmarks.html#' + item.id} : {})
  })));
}

export function buildImages() {
  const rows = readImages();
  const plan = compareStudies(buildPlan(rows),rows);
  mkdirSync('dist',{recursive:true});
  writeFileSync('dist/images.json',JSON.stringify(rows)+'\n');
  writeFileSync('dist/survey.json',JSON.stringify(plan)+'\n');
  console.log('G22 screened',plan.screened,plan.counts);
  console.log('Photos:', rows.length, 'records,',rows.filter(r=>r.imageUrl).length,'direct image links');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) buildImages();
