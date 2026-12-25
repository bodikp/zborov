import * as T from 'three';
import {mkdir,writeFile,readFile,copyFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {street} from './g8-street.mjs';
import {materials} from './g8-materials.mjs';
import {panel,clusters} from '../assets/scenes/g8-clusters.js';
import {packTree} from '../assets/vegetation/transfer.js';
import {specimen} from '../assets/vegetation/catalog.js';

export const dir='dist/g8',out='exports/g8';
const hash=b=>createHash('sha256').update(b).digest('hex');
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);

// Bake a world-aligned visibility field from the same exterior surfaces.
// Fill the ground-plane footprint of each triangle, then sample the horizon
// along eight directions. Recesses and gaps affect the ground bounce.
function lightField(base,entries){
  const n=768,size=192,scale=n/size,heights=new Float32Array(n*n).fill(-10);
  const coord=p=>p*scale+n/2;
  for(let i=0;i<base.length;i+=panel){
    const x=[],z=[],y=[];
    for(let j=i;j<i+panel;j+=8){x.push(coord(base[j]));z.push(coord(base[j+2]));y.push(base[j+1])}
    const steps=Math.ceil(Math.max(1,Math.max(...x)-Math.min(...x),Math.max(...z)-Math.min(...z)));
    for(let j=0;j<=steps;j++)for(let l=0;l<=steps;l++){
      const u=j/steps,v=l/steps;
      const lerp=q=>(1-v)*(q[0]*(1-u)+q[1]*u)+v*(q[3]*(1-u)+q[2]*u);
      const k=Math.floor(lerp(z))*n+Math.floor(lerp(x));
      heights[k]=Math.max(heights[k],lerp(y));
    }
  }
  for(const t of entries){
    const r=1.1*t.scale*scale;
    for(let x=-Math.ceil(r);x<r;x++)for(let z=-Math.ceil(r);z<r;z++)if(x*x+z*z<r*r){
      const i=Math.floor(coord(t.z)+z)*n+Math.floor(coord(t.x)+x);
      heights[i]=Math.max(heights[i],t.y+1.1*t.scale);
    }
  }
  const tex=new Uint8Array(n*n*4);
  for(let k=0;k<heights.length;k++){
    const y=((k%n)-Math.floor(k/n))*.013+2.18;
    let sum=0,occluded=0;
    for(const d of [-1,1,n,-n,n+1,n-1,1-n,-1-n]){
      let q=0;
      for(const j of [1,2,4,8,15,26]){
        const h=heights[k+d*j]-y;
        if(h>0)q=Math.max(q,h/(h+j/scale));
      }
      sum+=q;
      if(heights[k+d]>y+.18)occluded++;
    }
    const light=Math.max(.28,1-sum*.079-occluded*.033);
    tex.set([255*light,255*light,255*light,255],k*4);
  }
  return tex;
}

async function offline(model){
  const {base,pages,entries,batches,views,meta}=model;
  const dummy=Object.fromEntries(Object.keys(meta).map(k=>[k,new T.MeshBasicMaterial()]));
  const cut=clusters(base,pages,dummy);
  cut.update(new T.PerspectiveCamera(),{all:true,full:true,focal:600});
  const arrays=[],groups=[];
  function add(key,data,index,form=null){
    groups.push({key,count:data.length/8,indices:index.length,form});
    arrays.push(bytes(data),bytes(Uint32Array.from(index)));
  }
  for(const mesh of cut.root.children){
    const g=mesh.geometry,count=g.drawRange.count;
    add(mesh.name,g.attributes.position.data.array.subarray(0,count/54*12*8),g.index.array.subarray(0,count));
  }
  for(const [key,b] of Object.entries(batches)){
    const ids=[];
    for(let i=0;i<b.length/8;i+=4)ids.push(i,i+1,i+2,i,i+2,i+3);
    add(key,Float32Array.from(b),ids);
  }
  for(const form of new Set(entries.map(t=>t.kind))){
    const tree=packTree(specimen(form,'small'),true).packet;
    for(const part of tree.parts){
      const leaf=part.material==='foliage',attr=part.attributes,n=attr.position.array.length/3;
      const copies=leaf?tree.matrices.length/16:1;
      const data=new Float32Array(copies*n*8),ids=new Uint32Array(copies*part.index.length);
      const m=new T.Matrix4(),v=new T.Vector3();
      for(let j=0;j<copies;j++){
        if(leaf)m.fromArray(tree.matrices,j*16);
        for(let i=0;i<n;i++){
          v.fromArray(attr.position.array,3*i).applyMatrix4(m);
          const o=(j*n+i)*8;
          v.toArray(data,o);data.set(attr.uv.array.subarray(i*2,i*2+2),o+3);
          for(let k=0;k<3;k++)data[o+5+k]=leaf?tree.colors[j*3+k]:attr.color.array[i*3+k];
        }
        for(let i=0;i<part.index.length;i++)ids[j*part.index.length+i]=part.index[i]+n*j;
      }
      add(leaf?'leaf':part.material==='bark'?'wood':'plain',data,ids,form);
    }
  }
  await mkdir(out,{recursive:true});
  await writeFile(out+'/scene.bin',Buffer.concat(arrays));
  await writeFile(out+'/scene.json',JSON.stringify({entries,groups,meta,views,signature:model.signature}));
}

export async function buildG8(render=false){
  await mkdir(dir,{recursive:true});
  const model=street(),{base,pages,batches,entries,built,track,views}=model;
  const meta=model.meta=await materials(dir);
  const chunks=[bytes(base)],groups=[];
  let offset=base.length;
  for(const [key,b] of Object.entries(batches)){
    groups.push({key,offset,count:b.length/panel});
    chunks.push(bytes(Float32Array.from(b)));offset+=b.length;
  }
  chunks.push(lightField(base,entries));
  const buffer=Buffer.concat(chunks);
  const infos=await Promise.all(pages.map(async({detail,...page},i)=>{
    const data=bytes(Float32Array.from(detail));
    const name='p'+i+'-'+hash(data).slice(0,10)+'.bin';
    await writeFile(dir+'/'+name,data);
    return {...page,name};
  }));
  const spec={meta,pages:infos,groups,entries,built,track,views,offset,length:base.length};
  const signature=model.signature=hash(Buffer.concat([buffer,Buffer.from(JSON.stringify(spec)),await readFile('tools/g8-materials.mjs'),await readFile('tools/g8-cycles.py')]));
  await writeFile(dir+'/street.bin',gzipSync(buffer));
  for(const v of views){
    const file='sv'+v.id+'.jpg';
    try{
      if((await readFile(out+'/signature','utf8')).trim()!==signature)continue;
      await copyFile(out+'/'+file,dir+'/'+file);v.image=file;
    }catch(e){if(e.code!=='ENOENT')throw e}
  }
  await writeFile(dir+'/street.json',JSON.stringify({...spec,signature}));
  console.log('G8',base.length/panel,'panels,',pages.length,'pages,',entries.length,'clustered trees,',views.filter(v=>v.image).length,'Cycles views');
  if(render){
    await (await import('./orchard-maps.mjs')).orchardMaps();
    await offline(model);
  }
}
if(import.meta.url===pathToFileURL(process.argv[1]).href)await buildG8(process.argv.includes('--export'));
