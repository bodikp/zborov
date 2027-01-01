import {createCanvas,loadImage} from '@napi-rs/canvas';
import {writeFileSync,unlinkSync} from 'node:fs';
import {PerspectiveCamera,Vector3} from 'three';
import {applyView} from '../packages/renderer/shot.js';

const width=2016,margin=36,gap=24,column=960;
const ink='#183332',paper='#f6f5ee',accent='#ac5125';
function sheet(title,heading,height){
  const canvas=createCanvas(width,height),ctx=canvas.getContext('2d');
  ctx.fillStyle=paper;
  ctx.fillRect(0,0,width,height);
  function text(s,x,y,size=28,color=ink,max=column){
    ctx.fillStyle=color;
    ctx.font='bold '+size+'px "DejaVu Sans"';
    ctx.fillText(s,x,y,max);
  }
  text(title,margin,64,46);
  const profile=process.env.REVIEW_FULL==='1'?'Full detail':'Automatic visitor quality';
  text('Chromium   /   '+(process.env.REVIEW_GPU==='1'?'Browser GPU selection':'SwiftShader')+'   /   '+profile,margin,96,20,accent);
  ctx.textAlign='right';
  text(heading,width-margin,70,29,accent);
  ctx.textAlign='left';
  return {ctx,text,save:path=>writeFileSync(path,canvas.toBuffer('image/webp',91))};
}
export async function overview(dir,title,views,frame){
  const {ctx,text,save}=sheet(title,'01    /    AERIAL SURVEY',1480+Math.ceil((views.length-1)/2)*710);
  ctx.drawImage(await loadImage(frame(0)),margin,110);
  const camera=new PerspectiveCamera(45,1,.048,17000);
  applyView(camera,views[0],1944,1296);
  for(let i=1;i<views.length;i++){
    const p=new Vector3(...views[i].target).project(camera);
    if(Math.abs(p.x)>1||Math.abs(p.y)>1||Math.abs(p.z)>1)throw Error('Block outside overview: '+views[i].label);
    const u=margin+(1+p.x)*972,v=110+(1-p.y)*648;
    ctx.beginPath();
    ctx.arc(u,v,21,0,2*Math.PI);
    ctx.fillStyle=accent;
    ctx.fill();
    ctx.lineWidth=3;
    ctx.strokeStyle=paper;
    ctx.stroke();
    ctx.textAlign='center';
    text(String(i),u,v+8,23,paper);
    ctx.textAlign='left';
    const x=margin+(i-1)%2*(column+gap),y=1460+Math.floor((i-1)/2)*710;
    text('0'+i,x,y,27,accent);
    text(views[i].label,x+65,y);
    ctx.drawImage(await loadImage(frame(i)),x,y+18);
  }
  save(dir+'/overview.webp');
}

import {licensed,photo} from './review-photos.mjs';
import {sheets} from './review-freshness.mjs';

export async function comparisons(dir,title,{world,rows,views,shots},frame){
  const keep=new Set(['overview.webp']);
  const doc=['# '+title+' · Registered views','',
    'Select a camera to open the interactive comparison. The sheet pairs licensed photographs with visitor renders. Photographs are resized to fit without cropping. Where reuse rights are unconfirmed, follow the source link to see the photograph.',''];
  const items=rows.map((row,i)=>({row,i:i+views.length,height:shots[i+views.length].height}));
  const lines=items.filter(({row})=>licensed(row)).map(item=>[item]);
  const remote=items.filter(({row})=>!licensed(row));
  for(let i=0;i<remote.length;i+=2)lines.push(remote.slice(i,i+2));
  let number=0;
  while(lines.length){
    const paired=licensed(lines[0][0].row);
    let height=134;
    const group=[];
    while(lines.length&&licensed(lines[0][0].row)===paired){
      const step=Math.max(...lines[0].map(item=>item.height))+118;
      if(height+step>11500)break;
      height+=step;
      group.push(lines.shift());
    }
    if(!group.length)throw Error('Frame too tall for WebP');
    const file='comparisons'+(++number===1?'':'-'+number)+'.webp';
    const {ctx,text,save}=sheet(title,paired?'PHOTO    /    VISITOR':'VISITOR    /    LINKED ORIGINALS',height);
    doc.push('![Review sheet '+number+']('+file+')','','| Camera | Source | Credit | Licence |','|---|---|---|---|');
    let y=122;
    for(const line of group){
      for(const [index,{row:r,i,height:h}] of line.entries()){
        const x=margin+(paired?1:index)*(column+gap);
        ctx.drawImage(await loadImage(frame(i)),x,y);
        text(r.camera+'   ·   '+(r.date??'Undated'),x,y+h+39,26,accent);
        const lab='https://zborov-lab.bodikp.chatgpt.site/world-photos.html?world='+world.key+'#'+r.key;
        let rights='Linked only';
        if(paired){
          const img=await loadImage(photo(r));
          const scale=Math.min(column/img.width,h/img.height);
          const w=img.width*scale,a=img.height*scale;
          ctx.drawImage(img,margin+(column-w)/2,y+(h-a)/2,w,a);
          text(r.id+'   ·   '+r.credit,margin,y+h+39,25);
          text(r.license,margin,y+h+76,22,accent);
          const slug=r.license.toLowerCase().replace(/^cc[ -]/,'').replace(/[ -](\d\.0)$/,'/$1');
          rights='['+r.license+'](https://creativecommons.org/licenses/'+slug+'/)';
        }
        text(r.key,x,y+h+76,21);
        const url=r.sourceUrl??r.previewUrl;
        doc.push('| ['+r.camera+']('+lab+') | '+(url?'['+r.id+']('+url+')':r.id)+' | '+(r.credit??'—')+' | '+rights+' |');
      }
      y+=Math.max(...line.map(item=>item.height))+118;
    }
    save(dir+'/'+file);
    keep.add(file);
    doc.push('');
  }
  if(rows.length){
    writeFileSync(dir+'/comparisons.md',doc.join('\n'));
    keep.add('comparisons.md');
  }
  for(const f of sheets(dir))if(!keep.has(f))unlinkSync(dir+'/'+f);
}
