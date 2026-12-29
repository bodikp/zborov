// Compare two vehicle-difference output directories on identical photo pixels.
// The maps contain rounded bytes. The per-view JSON contains the raw RGB mean.
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {subjects} from '../apps/asset-lab/photo-subjects.js';
import {join} from 'node:path';
import {readFileSync} from 'node:fs';

const [before,after,...ids]=process.argv.slice(2);
// A pure lighting or finish trial must leave every silhouette pixel fixed.
const fixedOutline=ids[0]==='--fixed-outline';
if(fixedOutline)ids.shift();
if(!ids.length)throw Error('Expected: before/ after/ [--fixed-outline] photo-id [photo-id ...]');

async function load(dir,id){
  const file=suffix=>join(dir,id+'-'+suffix);
  const row=JSON.parse(readFileSync(file('pixels.json')));
  const {width:w,height:h}=row;
  const ctx=createCanvas(w,h).getContext('2d');
  const mask=new Uint8Array(w*h),error=new Uint8Array(w*h);
  for(const layer of ['outline','rgb']){
    const img=await loadImage(file(layer+'.png'));
    if(img.width!==w||img.height!==h)throw Error('Different frame '+id);
    ctx.clearRect(0,0,w,h);
    ctx.drawImage(img,0,0);
    const p=ctx.getImageData(0,0,w,h).data;
    for(let i=0,j=0;i<p.length;i+=4,j++){
      // Bits 0 and 1 record photo and render membership respectively.
      if(layer==='outline'){
        mask[j]=!p[i+3]?0:p[i]===0?1:p[i]===255?2:3;
      }else{
        if((p[i+3]!==0)!==(mask[j]===3)||p[i]!==p[i+1]||p[i]!==p[i+2])
          throw Error('Invalid greyscale map '+id);
        error[j]=p[i];
      }
    }
  }
  return {row,mask,error};
}

for(const id of ids){
  const a=await load(before,id),b=await load(after,id);
  if(a.row.width!==b.row.width||a.row.height!==b.row.height)throw Error('Different resolution '+id);
  let n=0,first=0,last=0,improved=0,regressed=0;
  for(let j=0;j<a.mask.length;j++){
    if((a.mask[j]&1)!==(b.mask[j]&1))throw Error('Reference trace changed '+id);
    if(fixedOutline&&a.mask[j]!==b.mask[j])throw Error('Mesh outline changed '+id);
    if(a.mask[j]!==3||b.mask[j]!==3)continue;
    n++;
    first+=a.error[j];
    last+=b.error[j];
    if(a.error[j]>b.error[j])improved++;
    if(a.error[j]<b.error[j])regressed++;
  }
  if(!n)throw Error('No common pixels '+id);
  const outline=row=>row.missing+row.excess;
  const result={id,outline:[outline(a.row),outline(b.row)],mae:[a.row.mae,b.row.mae],
    commonPixels:n,commonMAE:[first,last].map(x=>+(x/n).toFixed(2)),improved,regressed};
  const subject=subjects[id];
  if(subject?.regions){
    const cameras=JSON.parse(readFileSync('assets/'+subject.asset.replaceAll('.','/')+'/cameras.json'));
    const v=Object.values(cameras).find(camera=>camera.source===id);
    const {width,height}=b.row;
    result.regions={};
    // Include the surroundings of each lamp so moving an edge counts.
    for(const [name,[x,y,w,h]] of Object.entries(subject.regions)){
      const left=Math.round(x*width/v.width),right=Math.round((x+w)*width/v.width);
      const top=Math.round(y*height/v.height),bottom=Math.round((y+h)*height/v.height);
      const summary=[a,b].map(({error})=>{
        let sum=0,seen=0,large=0;
        for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
          const k=j*width+i;
          if(a.mask[k]!==3||b.mask[k]!==3)continue;
          sum+=error[k];
          if(error[k]>50)large++;
          seen++;
        }
        if(!seen)throw Error('Empty region '+name);
        return {mean:+(sum/seen).toFixed(2),over50Percent:+(100*large/seen).toFixed(1)};
      });
      result.regions[name]=summary;
    }
  }
  console.log(JSON.stringify(result));
  if((!fixedOutline&&outline(b.row)>=outline(a.row))||b.row.mae>=a.row.mae||last>=first)process.exitCode=1;
}
