// Join public image permissions to the actual, dated world instances. Never
// duplicate a local calibration in a world record or fit to the new render.
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {Vector3} from 'three';
import {build} from 'esbuild';
import {records,resolveWorld} from './reconstruction.mjs';
import {cameraView,measurements,validateLocal} from './photo-match.mjs';
import {imageSources,readCollections} from '../research/collections.mjs';
import {frames,landmarkIds} from '../packages/world/heritage.js';
import {at,angle,k} from '../packages/world/atlas.js';
import {H,makeHeight} from '../packages/world/land.js';
import {elevation} from '../packages/world/terrain.mjs';
import {wayside} from '../assets/architecture/wayside.js';
import {landmarkDatum} from '../packages/world/presov-terrain.js';
import {views,streetIds} from './g8-street.mjs';
import {panorama} from '../packages/world/streetRoute.js';
import {cameraShot} from '../apps/asset-lab/photo-fit.js';
import {lotFrame} from '../assets/architecture/property.js';

const read=f=>JSON.parse(readFileSync(f,'utf8'));
const deg=180/Math.PI;
const json=(folder,file,otherwise)=>existsSync(join(folder,file))?read(join(folder,file)):otherwise;

function withTerrain(fn){
  const saved=globalThis.assets;
  try{
    globalThis.assets=Object.fromEntries(['valley','ground'].map(key=>[key+'.bin',','+elevation(key).toString('base64')]));
    makeHeight(Uint8Array.from(elevation('relief')).buffer);
    return fn();
  }finally{
    if(saved===undefined)delete globalThis.assets;
    else globalThis.assets=saved;
  }
}

// A painter frame scales only the two horizontal axes. Apply exactly the
// same mapping to the station and every measured point, including checks.
export function placeCamera(v,{x=0,z=0,base=0,yaw=0,scale=1}={}){
  const map=lotFrame(x,z,yaw,base);
  const point=([u,y,w,...pixel])=>[...map(u/scale,y,w/scale),...pixel];
  const [u,y,w,bearing,...lens]=v.pose;
  const pose=[...point([u,y,w]),bearing-yaw*deg,...lens];
  const {width,height=width/v.aspect,original,crop,shiftX}=v;
  return {width,height,aspect:width/height,original,crop,shiftX,pose,
    points:v.points.map(point),checks:v.checks?.map(point)};
}

function placement(world,scene,i,v){
  if(world.place==='sk.kosice'&&scene.transform==='identity'&&i.transform==='identity'){
    if(v.interior)return {reason:'interior'};
    return {};
  }
  if(world.place==='sk.presov'&&i.transform==='Identity in the Hlavná frame')
    return {base:landmarkDatum(i.asset),grade:true};
  if(world.place==='sk.zborov'&&scene.transform==='village frame'){
    const index=landmarkIds.indexOf(i.id);
    if(index>=0&&v.site===i.id){
      const [u,w,base,a]=frames[index], [x,z]=at(u,w);
      return {x,z,base,yaw:a+angle,scale:Math.sqrt(k)};
    }
    const monument=wayside.find(m=>m.id===i.id&&String(m.year)===world.era);
    if(monument){
      const [u,w,a]=monument.anchor,[x,z]=at(u,w);
      return {x,z,base:H(x,z)+(monument.rise??0),yaw:a+angle,scale:Math.sqrt(k)};
    }
  }
  return {reason:'transform'};
}

function citation(row){
  if(row?.lab?.source!==true)return {};
  const {source,credit,license,date,lab:{preview}}=row;
  for(const url of [source,preview].filter(Boolean)){
    const u=new URL(url);
    if(u.protocol!=='https:'||u.username||u.password)throw Error('Invalid world photo reference');
  }
  return {sourceUrl:source,previewUrl:preview,date,credit,license};
}

export function directViews(key,folder,sources){
  const register=json(folder,'cameras.json',{});
  const {ids,register:path}=register;
  const data=path?read(join(folder,path)):register;
  const rows=[],seen=new Set();
  for(const {id,use,camera} of json(folder,'evidence.json',{sources:[]}).sources){
    if(use!=='compare')continue;
    const v=data[camera];
    if(!camera||seen.has(camera)||!Object.hasOwn(data,camera)||ids&&!ids.includes(camera)||
       v.frame!=='world'||v.world!==key||v.source!==id||!sources.has(id))
      throw Error('Invalid world camera assignment '+key+'/'+camera);
    seen.add(camera);
    if(v.status!=='fitted')throw Error('Unfitted world comparison '+key+'/'+camera);
    validateLocal(v);
    const view=placeCamera(v);
    rows.push({id,key:'world/'+camera,camera,kind:'world',view,...citation(sources.get(id).row),...measurements(view)});
  }
  return rows;
}

function comparisonSources(){
  const photos=imageSources();
  return new Map([...readCollections(undefined,photos.keys()),...photos]);
}

export function worldCameras({assetRows=()=>[],worlds=records('world'),assets=records('asset'),sources=comparisonSources()}={}){
  return withTerrain(()=>Array.from(worlds,([key,{folder}])=>{
    const world=resolveWorld(key);
    const rows=directViews(key,folder,sources),excluded=[];
    for(const scene of world.scenes)for(const i of scene.instances){
      if(i.model.kind!=='landmark')continue;
      const dir=assets.get(i.asset).folder;
      const register=json(dir,'cameras.json',null);
      if(!register)continue;
      const publicRows=assetRows(i.asset);
      for(const {use,camera,id} of read(join(dir,'evidence.json')).sources){
        if(use!=='compare'||!camera)continue;
        const v=cameraView(dir,register,camera);
        const frame=placement(world,scene,i,v);
        const identity={asset:i.asset,scene:scene.id,placement:i.id,camera,id,
          key:[scene.id,i.id,camera].join('/')};
        if(frame.reason){
          excluded.push({...identity,reason:frame.reason});
          continue;
        }
        const photo=publicRows.find(r=>r.id===id&&r.camera===camera);
        const {sourceUrl,previewUrl,date,credit,license}=photo??{};
        const view=placeCamera(v,frame);
        rows.push({...identity,sourceUrl,previewUrl,date,credit,license,
          kind:'landmark',interior:!!v.interior,graded:frame.grade,mask:v.mask,
          doorCheck:world.place==='sk.zborov'&&landmarkIds.includes(i.id)&&i.id!=='margaret',
          view,...measurements(view)});
      }
    }
    // Heading and panorama metadata are a useful starting view, never a fit.
    if(key==='sk.zborov@2026'){
      for(const {id,eye:[x,z],pitch,heading,horizontal,url} of views((...p)=>new Vector3(...p),streetIds)){
        const camera='SV-'+String(id).padStart(3,'0');
        const shot=panorama({x,z,pitch,heading,horizontal});
        rows.push({key:'street/'+camera,camera,id:camera,kind:'estimate',sourceUrl:url,
          credit:'Google Street View',view:{width:960,height:600},shot});
      }
    }
    if(rows.length!==new Set(rows.map(r=>r.key)).size)throw Error('Duplicate world camera '+key);
    for(const row of rows)row.shot??=cameraShot(row.view);
    return {key,place:world.place,era:world.era,rows,excluded};
  }));
}

export async function publishWorldCameras(out='dist'){
  const labels=new Map(read(join(out,'catalogue.json')).index.assets.map(a=>[a.id,a]));
  const data=new Map();
  const file=asset=>join(out,'asset-data',asset+'.json');
  const inventory=worldCameras({assetRows(asset){
    if(!data.has(asset))data.set(asset,read(file(asset)));
    return data.get(asset);
  }});
  const places=read('worlds/visitor.json');
  for(const w of inventory){
    const place=places.find(p=>p.place===w.place);
    w.name=place?.name??w.place;
    if(place?.home)w.module='compare-zborov.js';
    if(!w.rows.length)continue;
    for(const r of w.rows)if(r.asset){
      const {title,sk}=labels.get(r.asset);
      r.label={en:title,sk:sk??title};
      const ref=data.get(r.asset).find(a=>a.id===r.id&&a.camera===r.camera);
      if(!ref)throw Error('Missing public comparison '+r.key);
      (ref.worlds??=[]).push({world:w.key,name:w.name,era:w.era,key:r.key});
    }
    if(place?.home)continue;
    const {defaults:{visitor}}=resolveWorld(w.key);
    w.module='compare-'+w.key.replace('@','-')+'.js';
    await build({stdin:{contents:`import {visit} from './${visitor}';
      import {streetPlanting} from './packages/world/landscape.js';
      import {streetView} from './packages/renderer/street-view.js';
      export function mount(root,onLoss,era,options){
        const canvas=document.createElement('canvas');
        root.append(canvas);
        const engine=streetView(canvas,onLoss,visit,streetPlanting,options);
        return {stand:engine.stand,daylight:engine.daylight,ready:engine.ready};
      }`,resolveDir:process.cwd()},bundle:true,format:'esm',minify:true,
      outfile:join(out,w.module),target:'es2021'});
  }
  for(const [asset,refs] of data)writeFileSync(file(asset),JSON.stringify(refs));
  writeFileSync(join(out,'world-photos.json'),JSON.stringify(inventory));
}
