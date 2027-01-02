// One set of PBR inputs for the detailed landmarks in Three and Cycles.
// Usage: node tools/church-study.mjs zborov exports/finish/zborov 960
import {mkdirSync,readFileSync,writeFileSync,openSync,closeSync,writeSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {createCanvas,ImageData,loadImage} from '@napi-rs/canvas';
import * as T from 'three';
import {construction} from '../assets/architecture/batch.js';
import {assembleLandmark as stElisabeth} from '../assets/architecture/ke-elisabeth.js';
import {squarePaving} from '../assets/architecture/ke-elisabeth-steps.js';
import {assembleLandmark as stNicholas} from '../assets/architecture/po-mikulas.js';
import {stNicholasFrame} from '../assets/architecture/mikulas-frame.js';
import {parishGeometry} from '../packages/world/heritage.js';
import {parishFrame as frame} from '../packages/world/parishReconstruction.js';
import {parishGrade} from './parish-grade.mjs';
import {churchFinishes} from '../assets/materials/church.js';
import {naveLights} from '../assets/lighting/church.js';
import {artwork} from './church-artwork.mjs';

const [site,dir,edge='960']=process.argv.slice(2);
const names={kosice:'St Elisabeth',presov:'St Nicholas',zborov:'St Margaret'};
if(!Object.hasOwn(names,site)||!dir||!(+edge>=240&&+edge<=4096))throw Error('Expected church, output directory and long side in pixels');
const out=resolve(dir);
mkdirSync(out,{recursive:true});
const save=(name,data)=>writeFileSync(resolve(out,name),data);
const {neutral,views}=JSON.parse(readFileSync('places/sk/church-finishes/'+site+'.json'));
const group=new T.Group();
group.name=names[site];
const parish=site==='zborov',cathedral=site==='kosice';
const transform=p=>new T.Vector3(...p).applyMatrix4(frame).toArray();
function parishMesh(part){
  const grade=part.role==='grade';
  const g=new T.BufferGeometry();
  const p=new T.Float32BufferAttribute(part.vertices,3);
  p.applyMatrix4(frame);
  g.setAttribute('position',p);
  g.setIndex(part.faces);
  g.computeVertexNormals();
  if(part.colours)g.setAttribute('color',new T.BufferAttribute(part.colours,3));
  const m=new T.MeshStandardMaterial({side:T.DoubleSide,color:grade?0x98917f:0xffffff});
  const mesh=new T.Mesh(g,m);
  mesh.name=grade?'Parish · grade':part.name;
  mesh.userData.role=part.role;
  group.add(mesh);
}
if(parish){
  for(const part of parishGeometry())parishMesh(part);
  parishMesh(parishGrade({finishes:true}));
}else{
  (cathedral?stElisabeth:stNicholas)(group,{materials:false});
  if(!cathedral)for(const {geometry:g} of group.children)stNicholasFrame.toLocalGeometry(g);
  const ground=construction();
  if(cathedral)squarePaving(ground);
  else ground.quad('graniteSetts',0xaca597,[-105,0,105],[105,0,105],[105,0,-105],[-105,0,-105]);
  ground.finish(group,null,{label:'Approach'});
}
const paintings=artwork(site,out,process.env.ART_ROOT??'exports/church-art');
const release=churchFinishes(site,group);
const sky=createCanvas(2048,1024),ctx=sky.getContext('2d');
ctx.fillStyle='#706c60';ctx.fillRect(0,0,2048,1024);
ctx.drawImage(await loadImage('assets/scenes/kloofendal-sky.webp'),0,0,2048,512);
save('sky.png',sky.toBuffer('image/png'));
const maps=new Map();
function texture(t){
  if(!t)return null;
  if(maps.has(t))return maps.get(t);
  const {width:w,height:h,data}=t.image;
  const canvas=createCanvas(w,h),pixels=new Uint8ClampedArray(data.length);
  for(let y=0;y<h;y++)pixels.set(data.subarray(y*w*4,(y+1)*w*4),(h-1-y)*w*4);
  // The alpha channel of numeric maps can hold height. PNG premultiplication
  // must never corrupt the RGB normal, occlusion or roughness channels.
  for(let i=3;i<pixels.length;i+=4)pixels[i]=255;
  canvas.getContext('2d').putImageData(new ImageData(pixels,w,h),0,0);
  const name='tile-'+maps.size+'.png';
  save(name,canvas.toBuffer('image/png'));maps.set(t,name);return name;
}
const parts=[],digest=createHash('sha256'),fd=openSync(resolve(out,'church.bin'),'w');
for(const {name,userData,material:m,geometry:g} of group.children){
  const {position:p,normal,uv,color}=g.attributes;
  const tint=new Float32Array(3*p.count);
  const tmp=new T.Color();
  for(let i=0;i<p.count;i++){
    if(color)tmp.fromBufferAttribute(color,i);else tmp.setScalar(1);
    tmp.multiply(m.color).toArray(tint,i*3);
  }
  const key=name.split(' · ').at(-1);
  parts.push({name,role:userData.role??'church',vertices:p.count,indices:g.index.count,
    map:paintings[key]??texture(m.map),normal:texture(m.normalMap),packed:texture(m.roughnessMap),
    rough:m.roughness,metal:m.metalness,ao:m.aoMapIntensity,bump:m.normalScale.x,
    glow:m.emissive.clone().multiplyScalar(m.emissiveIntensity).toArray(),
    glowMap:!!m.emissiveMap,opacity:m.opacity,key});
  for(const attr of [p.array,normal.array,uv.array,tint,new Uint32Array(g.index.array)]){
    if(!attr.every(Number.isFinite))throw Error('Invalid geometry in '+name);
    digest.update(attr);writeSync(fd,attr);
  }
}
closeSync(fd);release();
for(const row of Object.values(views)){
  const c=row.camera;
  if(parish){c.eye=transform(c.eye);c.target=transform(c.target)}
  row.width=Math.round(edge*Math.min(1,c.aspect));row.height=Math.round(edge*Math.min(1,1/c.aspect));
}
const origin=parish?[0,4,-11]:cathedral?[40,9,-9.5]:[0,8,0];
const sun=parish?[.86,.83,.48]:[-.54,.86,.69];
const job={site,lights:naveLights(site),neutral,geometry:digest.digest('hex'),origin,sun,parts,views};
save('scene.json',JSON.stringify(job,null,2)+'\n');
console.log(site,parts.length,'batches',maps.size,'maps',parts.reduce((a,p)=>a+p.indices/3,0),'triangles');
await build({entryPoints:['tools/church-view.js'],outfile:resolve(out,'view.js'),format:'iife',bundle:true,minify:true});
save('index.html',`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,"><title>${group.name}</title>
<style>body{margin:0;display:grid;place-items:center;background:#151719;height:100svh}
canvas{max-width:100%;max-height:100svh;display:block}</style>
<body><script src="view.js"></script></body></html>`);
