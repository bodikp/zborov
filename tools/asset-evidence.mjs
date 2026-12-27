// Keep selection and calibration separate. Public images can only come from
// the existing public inventories, even when research includes working URLs.
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {records} from './reconstruction.mjs';
import {readSources} from '../research/find.mjs';

export function projectEvidence(sources,types,images) {
  return sources.map(({id,use,camera})=>{
    const row={id,use,camera,type:types.get(id)};
    const photo=images.get(id);
    if(!photo)return row;
    for(const key of ['date','credit','license','title'])if(photo[key])row[key]=photo[key];
    for(const key of ['thumbnailUrl','sourceUrl']){
      if(/^https:\/\//i.test(photo[key]))row[key]=photo[key];
    }
    return row;
  });
}
export function publishEvidence(places,out='dist/asset-data'){
  const images=new Map(places.flatMap(p=>p.data?.rows??p.data??[]).map(row=>[row.id,row]));
  const types=new Map(readSources().map(({en})=>[en.id,en.type]));
  mkdirSync(out,{recursive:true});
  for(const [id,{folder}] of records('asset')){
    const file=join(folder,'evidence.json');
    const sources=existsSync(file)?JSON.parse(readFileSync(file,'utf8')).sources:[];
    writeFileSync(join(out,id+'.json'),JSON.stringify(projectEvidence(sources,types,images)));
  }
}
