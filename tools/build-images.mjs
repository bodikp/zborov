import {propertyStudies} from './discovery/properties.mjs';
import {gableStudy} from './discovery/gable.mjs';
import {compareStudies} from './discovery/review.mjs';
// Compile URL records only. Neither a build nor a test requests external photos.
import {mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {buildPlan,checkSources,reviewInventory} from './discovery/survey.mjs';
import {readPairs} from '../research/find.mjs';
import {registerLandmarks} from './landmark-register.mjs';
import {districtPhotos} from '../bardejov/inventory.mjs';
import {validateImages} from './image-records.mjs';
export {validateImages};

const directory = new URL('../evidence/images/', import.meta.url);
export function readImages() {
  const collections = new Map();
  const rows = readdirSync(directory).filter(name => name.endsWith('.json')).sort().flatMap(name => {
    const batch = JSON.parse(readFileSync(new URL(name, directory), 'utf8'));
    for (const item of batch) collections.set(item.id,name.slice(0,-5));
    return batch;
  });
  const ids = validateImages(rows);
  // Resolve cross-district precedents without adding them to the local
  // screening population, camera register or era assignments.
  const district=districtPhotos().rows.map(({collection,review,...r})=>r);
  checkSources(validateImages([...rows,...district]),readPairs());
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
  writeFileSync('dist/survey.json',JSON.stringify({...plan,...gableStudy(),...propertyStudies()})+'\n');
  console.log('G22 screened',plan.screened,plan.counts);
  console.log('Photos:', rows.length, 'records,',rows.filter(r=>r.imageUrl).length,'direct image links');
  return rows;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) buildImages();
