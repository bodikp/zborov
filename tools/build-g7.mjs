import {build} from 'esbuild';
import {register} from './g7-register.mjs';
import {readFile,writeFile,mkdir,access} from 'node:fs/promises';
import {loadImage,createCanvas} from '@napi-rs/canvas';

const out='dist/world/',book=register();
await mkdir(out,{recursive:true});
import {pairs} from './render-g7.mjs';
book.plates=[];
for(const [id,pose] of pairs){
 const key=id+'-'+pose;
 const files=['base','study'].map(m=>'exports/g7/view-'+key+'-'+m+'.png');
 if(!await Promise.all(files.map(f=>access(f))).then(()=>true,()=>false))continue;
 let size;
 for(const [i,file] of files.entries()){
  const image=await loadImage(await readFile(file));
  if(image.width<960||image.width/image.height!==1.6||size&&size!==image.width)
   throw Error('Re-render G7 pair at matching 16:10 resolution '+key);
  size=image.width;
  const canvas=createCanvas(size,image.height);
  canvas.getContext('2d').drawImage(image,0,0);
  await writeFile(out+key+(i?'-study':'-base')+'.jpg',await canvas.encode('jpeg',94));
 }
 book.plates.push({id,pose,key});
}
await writeFile(out+'g7.json',JSON.stringify(book));
await build({entryPoints:['apps/asset-lab/g7-live.js'],bundle:true,format:'esm',minify:true,
 external:['three','three/addons/*'],outfile:out+'detail.js',target:'es2021'});
// Build inputs use repo-relative imports. Only the bundle runs on the site.
const {rm}=await import('node:fs/promises');
for(const file of ['g7-scene.js','g7-live.js'])await rm('dist/'+file,{force:true});
console.log(book.entries.length,'G7 placements,',book.plates.length,'Cycles pairs');
