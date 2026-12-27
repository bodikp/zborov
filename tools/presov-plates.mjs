import {buildSync} from 'esbuild';
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {shots as estimates} from '../assets/scenes/presov.js';

export const shots={...estimates};
const registers=['mikulas','palac','trojica'].map(id=>'places/sk/localities/presov/landmarks/'+id+'/2026/cameras.json');
for(const file of registers){
  for(const [id,view] of Object.entries(JSON.parse(readFileSync(file)))){
    const {source,pose,asset,capture,original,crop}=view;
    if(view.status!=='fitted'||view.aspect!==4/3||!pose.every(Number.isFinite))
      throw Error('Unsupported projection for '+id);
    // The comparison slider and both renderers display the same 4:3 frame.
    // Handle a full-width vertical crop without publishing reference pixels.
    const [left,top,width,height]=crop;
    if(left!==0||width!==original[0]||top<0||height<=0||top+height>original[1])
      throw Error('Unsupported source crop for '+id);
    const cropY=height===original[1]?null:{top:top/height,scale:original[1]/height};
    const [x,h,z,yaw,pitch,fov,shift,roll]=pose,r=Math.PI/180;
    const length=20*Math.cos(pitch*r);
    shots[id]={title:estimates[asset.split('.').at(-1)].title,label:'Photo fit · '+capture,
      eye:[x,h,z],target:[x+length*Math.sin(yaw*r),h+20*Math.sin(pitch*r),z-length*Math.cos(yaw*r)],
      fov,shift,roll,ref:Number(source.split('-').at(-1)),fit:{cropY,error:view.fitPercent,check:view.checkPercent,mask:view.mask}};
  }
}
export function writeViews(dir){
  writeFileSync(join(dir,'presov-views.js'),'export const shots='+JSON.stringify(shots)+';\n');
}


const digest=data=>createHash('sha256').update(data).digest('hex');
export function presovSignature(){
  const {metafile}=buildSync({entryPoints:['assets/scenes/presov.js'],external:['three'],
    bundle:true,write:false,metafile:true,outdir:'exports/presov'});
  const files=[...registers,'tools/presov-plates.mjs',...Object.keys(metafile.inputs),'package-lock.json','assets/scenes/kloofendal-sky.webp',
    'tools/render-presov.mjs','tools/survey-cycles.py','packages/renderer/cycles_common.py'];
  return digest(JSON.stringify(files.sort().map(key=>[key,digest(readFileSync(key))])));
}
function plate(dir,key){
  const bytes=readFileSync(join(dir,key+'.jpg'));
  if(bytes.length<5000||bytes.readUInt16BE(0)!==0xffd8||bytes.readUInt16BE(bytes.length-2)!==0xffd9)
    throw Error('Incomplete presov render '+key);
  return bytes;
}
export function indexPresov(dir,signature){
  if(signature!==presovSignature())throw Error('Presov changed during rendering');
  const plates=Object.fromEntries(Object.keys(shots).map(k=>[k,digest(plate(dir,k))]));
  writeFileSync(join(dir,'index.json'),JSON.stringify({signature,plates})+'\n');
}
export function packPresov(){
  writeViews('dist');
  const signature=presovSignature(),cache=process.env.ZBOROV_G7_CACHE;
  for(const src of ['exports/presov',cache&&join(cache,'../presov')]){
    if(!src||!existsSync(join(src,'index.json')))continue;
    const index=JSON.parse(readFileSync(join(src,'index.json')));
    if(index.signature!==signature)continue;
    const dir='dist/presov';
    mkdirSync(dir,{recursive:true});
    for(const key of Object.keys(shots)){
      const data=plate(src,key);
      if(digest(data)!==index.plates[key])throw Error('Stale presov render '+key);
      writeFileSync(join(dir,key+'.jpg'),data);
    }
    writeFileSync(join(dir,'index.json'),JSON.stringify(index)+'\n');
    console.log('Prešov · Hlavná · '+Object.keys(shots).length+' views');
    return;
  }
  console.warn('Prešov · Hlavná using interactive views only. Run npm run render:presov for Cycles.');
}
