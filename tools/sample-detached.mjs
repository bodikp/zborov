// Read the registered 2025 windows. Only coarse cover classes and a roof
// pigment estimate are stored. Dark shadows, other buildings and missing
// pixels carry no information about hard surfaces.
import {loadImage,createCanvas} from '@napi-rs/canvas';
import {surveyCases} from './detached-examples.mjs';
import {distance} from '../assets/architecture/site-plan.js';
import {readFileSync,writeFileSync,openSync,closeSync,mkdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {overheadFrame} from '../assets/architecture/detached-layout.js';

// Work outside the public build. The three sites have different registered
// coordinates. Reproject the origin and two basis vectors together so the
// crop has the same heading and metres per pixel as the orthographic view.
const [dir,village,destination]=process.argv.slice(2).map(p=>resolve(p));
if(!destination)throw Error('Expected a private sheet directory, Zborov survey tile directory and output file');
function gdal(name,args,input){
 // Some GDAL builds wait for interactive input on a child-process pipe.
 // A regular file also leaves the exact basis points for inspection.
 const file=join(dir,'basis.txt');
 if(input)writeFileSync(file,input);
 const fd=input?openSync(file,'r'):null;
 try{
  return execFileSync(name,args.map(String),{cwd:dir,stdio:[fd??'ignore','pipe','pipe'],
   env:{...process.env,PROJ_NETWORK:'OFF'},maxBuffer:16000000,timeout:90000});
 }finally{if(fd!=null)closeSync(fd)}
}
const cases=Array.from(surveyCases({extended:true}));
const data={};
for(const [town,props] of Object.entries(Object.groupBy(cases,r=>r.town))){
 const toSource=([x,z])=>town==='bardejov'?[520000+x,5460000-z]:
   town==='dlha-luka'?[21.293+x/72700,49.3312-z/111230]:[(x+988)/.15,(z+868)/.15];
 const points=props.flatMap(r=>[[0,0],[10,0],[0,10]].map(a=>toSource(r.map(a))));
 const source=town==='bardejov'?'EPSG:32634':'EPSG:4326';
 const coords=town==='zborov'?points:gdal('gdaltransform',['-s_srs',source,'-t_srs','EPSG:5514'],
   points.map(x=>x.join(' ')).join('\n')+'\n').toString().trim().split('\n').map(x=>x.split(' ').map(Number));
 for(const {key,inputs} of props){
  const [a,b,c]=coords.splice(0,3);
  const sheet=town==='zborov'?'village':town==='bardejov'?'3-8':a[1]<-1172000?'2-6':'2-5';
  const [x0,z0]=sheet==='village'?[0,0]:readFileSync(join(dir,'BARDEJOV_'+sheet+'.tfw'),'utf8')
   .trim().split(/\s+/).map(Number).slice(-2);
  const pix=([e,n])=>sheet==='village'?[e,n]:[(e-x0)/.15+.5,(z0-n)/.15+.5];
  const [O,X,Z]=[a,b,c].map(pix);
  const vector=q=>q.map((x,i)=>(x-O[i])*.1);
  data[key]={sheet,O,X:vector(X),Z:vector(Z),...overheadFrame(inputs.footprint)};
 }
}
mkdirSync(join(dir,'ortho'),{recursive:true});
gdal('gdalbuildvrt',['-q','-a_srs','EPSG:5514','dlh.vrt','BARDEJOV_2-5.tif','BARDEJOV_2-6.tif']);
const tiles=new Map();
async function crop(key){
 const {O:[u,y],X:[a,b],Z:[c,d],cx,cz,sheet,size}=data[key];
 const n=320,k=n/size,det=a*d-b*c;
 const out=createCanvas(n,n),t=out.getContext('2d');
 t.imageSmoothingQuality='high';
 t.translate(n*.5-cx*k,n*.5-cz*k);
 t.transform(d*k/det,-b*k/det,-c*k/det,a*k/det,0,0);
 // The 2-6 world file starts 13,333 cells down in the combined mosaic.
 const v=y+(sheet==='2-6'?13333:0),r=Math.ceil(size*6.5+60);
 if(sheet==='village'){
  for(let j=Math.floor((v-r)/1024);j<=Math.floor((v+r)/1024);j++){
   for(let i=Math.floor((u-r)/1024);i<=Math.floor((u+r)/1024);i++){
    if(i<0||i>12||j<0||j>14)continue;
    const file=join(village,i+'-'+j+'.webp');
    if(!tiles.has(file))tiles.set(file,await loadImage(file));
    t.drawImage(tiles.get(file),i*1024-u,j*1024-v);
   }
  }
 }else{
  const x=Math.floor(u-r),z=Math.floor(v-r),file=sheet==='3-8'?'BARDEJOV_3-8.tif':'dlh.vrt';
  const buffer=gdal('gdal_translate',['-q','-of','PNG','-srcwin',x,z,2*r,2*r,file,'/vsistdout/']);
  t.drawImage(await loadImage(buffer),x-u,z-v);
 }
 writeFileSync(join(dir,'ortho',key+'.png'),out.toBuffer('image/png'));
 return out;
}
const out=[];
for(const {key,inputs} of cases){
 const {cx,cz,size,sheet}=data[key];
 const image=await crop(key),n=image.width;
 const ctx=createCanvas(n,n).getContext('2d');
 ctx.drawImage(image,0,0);
 const rgb=ctx.getImageData(0,0,n,n).data;
 const k=n/size,ring=inputs.footprint;
 const region=poly=>{
  ctx.beginPath();
  for(const [x,z] of poly)ctx.lineTo(x,z);
  ctx.closePath();
  return (x,z)=>ctx.isPointInPath(x,z);
 };
 const inside=region(ring);
 const top=Math.floor(Math.max(cz-size/2,Math.min(...ring.map(p=>p[1]))-6));
 const left=Math.floor(Math.max(cx-size/2,-17)),right=Math.ceil(Math.min(cx+size/2,17));
 const bottom=Math.ceil(Math.min(cz+size/2,16));
 const rows=[],samples=[[],[],[]];
 for(let z=top;z<bottom;z++){
  let row='';
  for(let x=left;x<right;x++){
   const onRoof=inside(x+.5,z+.5);
   const close=ring.some((p,i)=>distance([x+.5,z+.5],p,ring[(i+1)%ring.length])<.85);
   let count=0,green=0,leaf=0,hard=0,bright=0;
   for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    const u=Math.floor(n/2+(x+(i+.5)/5-cx)*k),v=Math.floor(n/2+(z+(j+.5)/5-cz)*k);
    if(u<0||u>=n||v<0||v>=n)continue;
    const index=(v*n+u)*4,[r,g,b]=[rgb[index],rgb[index+1],rgb[index+2]];
    if(g<43||!rgb[index+3])continue;
    count++;
    // Canopies often have a cool blue cast, unlike sunlit turf. Avoid
    // counting neutral or blue roof shadow alone as a tree.
    if(g>r+5&&g>b+7&&2*g-r-b>22||!onRoof&&g>r+21&&g>b-4&&g<115){
     green++;
     if(g<118&&g>r+17)leaf++;
    }
    else if(onRoof&&!close){
     samples[0].push(r);samples[1].push(g);samples[2].push(b);
    }else if(g>90&&Math.max(r,g,b)-Math.min(r,g,b)<38){
     hard++;
     if(g>165)bright++;
    }
   }
   // A narrow light path can occupy less than half a cell. Retain these
   // candidates through the connected area test below.
   row+=onRoof||close||count<15?'?':leaf>=12?'b':bright>=10?'p':green>=11?'g':hard>=16?'p':'?';
  }
  rows.push(row);
 }
 // Trim isolated detections and mask known neighbours.
 const grid=rows.map(r=>[...r]);
 for(const [i,r] of grid.entries())for(const [j,c] of r.entries())if(c!=='?'&&
  ![rows[i-1]?.[j],rows[i+1]?.[j],rows[i][j-1],rows[i][j+1]].includes(c))r[j]='?';
 for(const polygon of inputs.obstacles){
  const inside=region(polygon);
  for(const [i,r] of grid.entries())for(const [j,c] of r.entries())
   if(c!=='?'&&inside(left+j+.5,top+i+.5))r[j]='?';
 }
 // Reject tiny isolated bright patches (cars, garden furniture, glare).
 // Bridge one-cell gaps in larger paved strips only across unknown cells.
 for(const [i,r] of grid.entries())for(const [j,c] of r.entries())if(c==='?'&&
   ((grid[i-1]?.[j]==='p'&&grid[i+1]?.[j]==='p')||(r[j-1]==='p'&&r[j+1]==='p')))r[j]='p';
 for(const [i,r] of grid.entries())for(const [j,c] of r.entries()){
  if(c!=='p')continue;
  const stack=[[i,j]],patch=[];
  while(stack.length){
   const [u,v]=stack.pop();
   if(grid[u]?.[v]!=='p')continue;
   grid[u][v]='+';patch.push([u,v]);stack.push([u+1,v],[u-1,v],[u,v-1],[u,v+1]);
  }
  if(patch.length<9)for(const [u,v] of patch)grid[u][v]='?';
 }
 for(const r of grid)for(const [j,c] of r.entries())if(c==='+')r[j]='p';
 const cover={origin:[left,top],rows:grid.map(r=>r.join(''))};
 const tone=samples[0].length>100?samples.map(a=>a.sort((x,y)=>x-y)[a.length>>1]):undefined;
 out.push('  '+JSON.stringify(key)+': '+JSON.stringify({sheet,cover,tone}));
}
writeFileSync(destination,'{\n'+out.join(',\n')+'\n}\n');
