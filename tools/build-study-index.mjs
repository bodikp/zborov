// Publish labels and destinations only. Images, calibration data, model recipes
// and survey geometry stay in their original tools and are loaded on demand.
import {readFile,writeFile} from 'node:fs/promises';
import {registerLandmarks} from './landmark-register.mjs';
import {survey} from '../apps/asset-lab/world/map.js';
import landmarkLight from '../assets/lighting/register.js';
import {photos} from '../apps/asset-lab/photos.js';
import {materialPhotos} from './material-photos.mjs';
const read=async file=>JSON.parse(await readFile('dist/'+file+'.json','utf8'));
export async function buildStudyIndex(localStudies) {
  const map=survey(await read('world/audit'),await read('world/addresses'));
  const index={
    localStudies,
    features:map.features.map(({type,id,address})=>[type,id,address]),
    records:registerLandmarks().map(({site,id,title,credit,date,source,pose,points,interior})=>({
      site,id,title,credit,date,source,interior,fit:points?'Fitted':pose?'Estimated':'Unplaced',points:points?.length,
    })),
    views:(await read('g8/street')).views.map(({id,house,url,image})=>({id,house,url,cycles:!!image})),
    plates:(await read('cycles/index')).map(({name,recipe,shot})=>({name,id:recipe.id,shot})),
    baked:[...Object.keys(landmarkLight),...new Set((await read('cycles/light')).map(p=>p.recipe.id))],
    materials:materialPhotos(),trees:photos,
  };
  await writeFile('dist/study-index.json',JSON.stringify(index));
  console.log('Study index',index.features.length,'map features,',index.records.length,'landmark records');
}
