// Compare uncompressed 8-bit sRGB at source resolution before encoding previews.
// node tools/vehicle-difference.mjs golf masks/ renders/ out/ front=1.jpg rear=2.jpg ...
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {join} from 'node:path';
import {mkdirSync,readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import {subjects} from '../apps/asset-lab/photo-subjects.js';

const [key,masks,renders,out,...files]=process.argv.slice(2);
const views=JSON.parse(readFileSync('assets/object/vehicle/'+key+'/cameras.json'));
const stats=JSON.parse(readFileSync(join(masks,'stats.json')));
mkdirSync(out,{recursive:true});
for(const file of files){
  const name=file.slice(0,file.indexOf('=')),view=views[name],id=view.source;
  const {width:w,height:h,hit,missing,excess}=stats[name];
  const path=suffix=>join(out,id+suffix);
  const canvas=createCanvas(w,h),ctx=canvas.getContext('2d');
  async function pixels(src){
    const im=await loadImage(src);
    if(im.width!==w||im.height!==h)throw Error('Mismatched frame '+src);
    ctx.clearRect(0,0,w,h);ctx.drawImage(im,0,0);
    return ctx.getImageData(0,0,w,h);
  }
  const map=await pixels(join(masks,name+'-error.png'));
  const photo=await pixels(file.slice(name.length+1));
  const image=await pixels(join(renders,name+'.png'));
  const a=photo.data,b=image.data,mask=map.data;
  let count=0,total=0,modelOnly=0,photoOnly=0;
  for(let i=0;i<mask.length;i+=4){
    if(!mask[i+3]){b[i+3]=0;continue}
    if(mask[i]===0){photoOnly++;mask[i+3]=0;b[i+3]=0;continue}
    if(mask[i]===255){modelOnly++;mask[i+3]=0;continue}
    const error=(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/3;
    total+=error;count++;
    // One-byte mean absolute channel error. Brighter pixels differ more.
    const shade=Math.round(error);
    mask[i]=mask[i+1]=mask[i+2]=shade;
  }
  if(count!==hit||photoOnly!==missing||modelOnly!==excess)throw Error('Outdated silhouette counts');
  copyFileSync(join(masks,name+'-error.png'),path('-outline.png'));
  ctx.putImageData(image,0,0);
  writeFileSync(path('-cycles.webp'),canvas.toBuffer('image/webp',93));
  ctx.putImageData(map,0,0);
  writeFileSync(path('-rgb.png'),canvas.toBuffer('image/png'));
  const row={...stats[name],mae:+(total/count).toFixed(2),paint:subjects[id].paint,wheels:subjects[id].wheels,
    privacyGlass:subjects[id].privacyGlass,
    rightHandDrive:subjects[id].rightHandDrive,
    pose:view.pose,shiftX:view.shiftX,exposure:view.exposure,
    environmentYaw:view.environmentYaw,backdrop:view.backdrop};
  writeFileSync(path('-pixels.json'),JSON.stringify(row)+'\n');
  console.log(id,row.iou,row.mae);
}
