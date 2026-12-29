// Keep selection and calibration separate. Public images can only come from
// the existing public inventories, even when research includes working URLs.
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {cameraView} from './photo-match.mjs';
import {records} from './reconstruction.mjs';
import {readCollections} from '../research/collections.mjs';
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
// Only local, explicitly assigned measurements go to the default viewer.
// A reference URL grants no right to serve an image.
export function packViews(rows,register,publicSources){
  for(const row of rows){
    if(row.use!=='compare'||!row.camera)continue;
    const v=register[row.camera];
    if(v?.frame!=='asset'||v.status!=='fitted'||v.source!==row.id)continue;
    const {width,height,original,crop,pose,shiftX,points,checks,preset,parameters,actions}=v;
    row.view={width,height,original,crop,pose,shiftX,points,checks,preset,parameters,actions,
      exposure:v.exposure,backdrop:v.backdrop};
    const ref=publicSources.get(row.id)?.row;
    if(ref?.lab?.source!==true)continue;
    if(/^https:\/\//i.test(ref.source))row.sourceUrl=ref.source;
    for(const k of ['date','title','credit','license'])if(ref[k])row[k]=ref[k];
    if(ref.lab.preview){
      const url=new URL(ref.lab.preview);
      if(url.protocol!=='https:'||url.username||url.password)
        throw Error('Unsafe Lab preview for '+row.id);
      row.previewUrl=url.href;
    }
  }
  return rows;
}
// Use the same public references and coordinate systems as the specialist
// studies. Only publish measured, assigned cameras, never drafts or estimates.
export function packStudyViews(rows,register,folder){
  for(const row of rows){
    if(row.view||row.use!=='compare'||!row.camera)continue;
    const id=row.camera;
    if(!register.ids?.includes(id)&&register[id]?.status!=='fitted')continue;
    const v=cameraView(folder,register,id);
    if(!v?.points?.length||!v.pose)continue;
    const {width,height=width/v.aspect,original,crop,pose,shiftX,scale,points,checks}=v;
    if(register.ids){
      row.credit??=v.credit;
      if(v.photo?.startsWith('https://'))row.previewUrl=v.photo;
    }else if(v.source===row.id&&v.frame!=='asset'){
      // Prešov uses a full-width vertical crop of the licensed original.
      if(/^(CC0 |CC BY(?:-SA)? |Public domain$)/.test(row.license))row.previewUrl=row.thumbnailUrl;
    }else continue;
    row.view={width,height,original,crop,pose,shiftX,scale,points,checks};
  }
}
export function publishEvidence(places,out='dist/asset-data'){
  const images=new Map(places.flatMap(p=>p.data?.rows??p.data??[]).map(row=>[row.id,row]));
  const types=new Map(readSources().map(({en})=>[en.id,en.type]));
  const publicSources=readCollections();
  mkdirSync(out,{recursive:true});
  for(const [id,{folder}] of records('asset')){
    const file=join(folder,'evidence.json');
    const sources=existsSync(file)?JSON.parse(readFileSync(file,'utf8')).sources:[];
    const cameras=join(folder,'cameras.json');
    const rows=projectEvidence(sources,types,images);
    if(existsSync(cameras)){
      const register=JSON.parse(readFileSync(cameras));
      packViews(rows,register,publicSources);
      packStudyViews(rows,register,folder);
    }
    writeFileSync(join(out,id+'.json'),JSON.stringify(rows));
  }
}
