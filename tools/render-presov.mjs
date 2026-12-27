// Use the existing survey renderer's vertex, material and shot format.
import {compose} from '../assets/scenes/presov.js';
import {presovSignature,indexPresov,shots} from './presov-plates.mjs';
import {createCanvas,ImageData,loadImage} from '@napi-rs/canvas';
import {Vector3} from 'three';
import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync,openSync,writeSync,closeSync} from 'node:fs';

const request=process.argv.slice(2),signature=presovSignature();
const selection=shots, draft=!!request.length;
const out=process.env.SURVEY_OUTPUT=draft?'exports/presov-draft':'exports/presov';
process.env.WIDTH??=draft?'512':'880';
process.env.SAMPLES??=draft?'2':'7';
for(const key of request)if(!Object.hasOwn(selection,key))throw Error(key);
mkdirSync(out,{recursive:true});
const sky=createCanvas(2048,1024),context=sky.getContext('2d');
context.fillStyle='#919689';context.fillRect(0,0,2048,1024);
context.drawImage(await loadImage('assets/scenes/kloofendal-sky.webp'),0,0);
writeFileSync(out+'/sky.jpg',await sky.encode('jpeg',92));
const maps=new Map();
function map(texture){
  if(!texture)return;
  if(maps.has(texture))return maps.get(texture);
  const {width:w,height:h,data}=texture.image;
  const canvas=createCanvas(w,h),pixels=new Uint8ClampedArray(data.length);
  for(let y=0;y<h;y++)pixels.set(data.subarray(y*w*4,(y+1)*w*4),(h-y-1)*w*4);
  canvas.getContext('2d').putImageData(new ImageData(pixels,w,h),0,0);
  const name='map'+maps.size+'.png';
  writeFileSync(out+'/'+name,canvas.toBuffer('image/png'));
  maps.set(texture,name);
  return name;
}
const views=Object.entries(selection).sort((a,b)=>Number(!!b[1].fit)-Number(!!a[1].fit)).filter(([key])=>!request.length||request.includes(key));
const site='presov';
const {group}=compose(),groups=[],p=new Vector3();
group.updateMatrixWorld(true);
const f=openSync(out+'/geometry.bin','w');
group.traverse(o=>{
  if(!o.isMesh)return;
  if(o.isInstancedMesh)throw Error('Expand instances for offline rendering');
  const {geometry:g,material:m}=o,{position,color,uv}=g.attributes;
  const a=new Float32Array(position.count*8);
  for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld).toArray(a,8*i);
    a[i*8+3]=uv?.getX(i)??0;a[i*8+4]=uv?.getY(i)??0;
    a[i*8+5]=(color?.getX(i)??1)*m.color.r;
    a[i*8+6]=(color?.getY(i)??1)*m.color.g;
    a[i*8+7]=(color?.getZ(i)??1)*m.color.b;
  }
  const indices=g.index?new Uint32Array(g.index.array):Uint32Array.from({length:position.count},(_,i)=>i);
  groups.push({key:o.name.split(' · ').pop(),count:position.count,indices:indices.length,
    color:map(m.map),normal:map(m.normalMap),orm:map(m.roughnessMap),
    metalness:m.metalness,roughness:m.roughness,bump:m.normalScale?.x});
  writeSync(f,a);writeSync(f,indices);
});
closeSync(f);
writeFileSync(out+'/job.json',JSON.stringify({groups,views,site}));
const {error,status}=spawnSync(process.env.BLENDER||'blender',['-b','-t',process.env.THREADS||'4',
  '--python-exit-code','1','-P','tools/survey-cycles.py'],{stdio:'inherit'});
if(error||status!==0)throw error||Error('Render failed for '+site);
if(!draft)indexPresov(out,signature);
