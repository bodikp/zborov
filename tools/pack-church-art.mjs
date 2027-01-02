// ART_ROOT points to the four licensed originals listed in church-artwork.
import {mkdirSync,writeFileSync} from 'node:fs';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {art,sourcePainting} from './church-artwork.mjs';
import {fields,panelBounds} from '../assets/materials/church-panels.js';

const dir='assets/materials/panels';
mkdirSync(dir,{recursive:true});
const credits=['Altar paintings','', 'Each WebP contains only the selected fields, cropped and resampled from the credited photograph. Each adaptation retains the indicated licence.',''];
for(const items of Object.values(art))for(const [key,source] of Object.entries(items)){
  const [id,author,license,url]=source;
  const image=await loadImage(sourcePainting(source,process.env.ART_ROOT??'exports/church-art'));
  const {size:[w,h],rects}=fields[key];
  const [x,y,width,height]=panelBounds(key);
  const scale=Math.min(image.width/w,image.height/h,4096/Math.max(width,height));
  const canvas=createCanvas(Math.round(scale*width),Math.round(scale*height));
  const ctx=canvas.getContext('2d');
  ctx.scale(canvas.width/width,canvas.height/height);
  ctx.translate(-x,-y);
  // One proof pixel of bleed for linear filtering at the frame edge.
  for(const [l,r,t,b] of rects)ctx.rect(l-1,t-1,r-l+2,b-t+2);
  ctx.clip();
  ctx.drawImage(image,0,0,w,h);
  const file=key+'.webp';
  writeFileSync(dir+'/'+file,canvas.toBuffer('image/webp',96));
  credits.push(file+' · '+id+' · '+author,url,'https://creativecommons.org/licenses/'+license+'/','');
}
writeFileSync(dir+'/credits.txt',credits.join('\n'));
