// Texture coordinates and relief are shared between the offline and WebGL paths.
// No Street View pixels, proprietary fonts or data from a private build.
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {writeFile} from 'node:fs/promises';
import {makeTile} from '../assets/materials/tile.js';
import {random} from '../assets/vegetation/geometry.js';

const {sin,cos,PI,abs,min,max,floor,hypot}=Math;
const clamp=x=>min(1,max(0,x)),frac=x=>x-floor(x);
function architecture(key,n){
  const rgb=new Uint8ClampedArray(n*n*4),normal=rgb.slice(),ormh=rgb.slice();
  const height=new Float32Array(n*n),rng=random(2031),tau=2*PI;
  const salt=Float32Array.from({length:65536},()=>rng(-1,1));
  function at(x,y,f,g=f){
    const a=x*f,b=y*g,i=floor(a),j=floor(b),u=frac(a),v=frac(b);
    const q=(dx,dy)=>salt[((i+dx)%f)+((j+dy)%g)*256];
    return ((1-u)*q(0,0)+u*q(1,0))*(1-v)+((1-u)*q(0,1)+u*q(1,1))*v;
  }
  for(let i=0;i<n*n;i++){
    const x=(i%n)/n,y=floor(i/n)/n;
    const dust=rng(-1,1),speck=at(x,y,95),mottle=at(x,y,7)+.4*at(x,y,26);
    const stain=clamp(.58*at(x,y,8,2)+.47*at(x,y,51,5)+.23*mottle+.13*dust-.22);
    let c=230+14*dust+11*mottle-47*stain,rough=.83,h=dust*.13+speck*.2,rust=0;
    if(key==='wall'){
      h+=.4*at(x,y,52)+mottle*.19;
      c+=14*speck-32*clamp(-mottle-.36);
    }else if(key==='oak'||key==='wood'){
      const line=x+.009*at(x,y,4,6)+.001*at(x,y,30,8);
      const grain=sin(tau*(line*46+at(x,y,12,3)));
      const split=clamp((at(x,y,179,3)-.67)*4);
      c+=20*grain+28*at(x,y,95,4)-81*split-17;
      rough=.66+.12*grain;h+=.47*grain-.65*split;
    }else if(key==='sheet'||key==='metal'){
      const seam=key==='sheet'?clamp((abs(frac(2*x)-.5)-.476)*50):0;
      rust=clamp((stain+.18*speck-.24)*3.1);
      c=220+8*dust+8*speck+10*mottle-35*seam-28*stain;
      h=.024*dust+3*seam+.11*mottle+.28*rust;
      rough=.4+.09*at(x,y,12,4)+.38*rust;
    }else if(key==='ceramic'){
      const course=floor(y*8),v=frac(8*y),u=frac(12*x+.5*(course%2));
      const lap=clamp((v-.9)*10),joint=clamp((abs(u-.5)-.43)*18);
      h+=4*sin(u*tau)+5*v-1.2*joint;
      c=216+salt[course*256+floor(12*x+.5*(course%2))]*21+9*dust-74*lap-50*joint+9*mottle;
      rough=.68+.05*mottle;
    }else if(key==='stone'){
      const row=floor(9*y),u=abs(frac(5*x+row*.43+.007*speck)-.5),v=abs(frac(9*y+.015*speck)-.5);
      const edge=clamp(max((u-.469)*42,(v-.447)*27));
      c=211+28*salt[row*256+floor(5*x+row*.43)]+22*dust+18*mottle-62*edge;
      h+=1.27*speck+.92*mottle-3*edge;
    }else if(key==='glass'){
      const folds=sin(74*x+2*sin(4*PI*y))*.15+.12*cos(127*x);
      const curtains=clamp((abs(x-.5)-.25-.065*sin(y*PI))*43);
      c=88+curtains*(119+90*folds)+(y>.83?33:0)+dust*1.5;
      h=0;rough=.12+.05*stain;
    }
    height[i]=h;
    rgb.set([c-30*rust,c-92*rust-7*stain,c-139*rust-18*stain,255],4*i);
    ormh.set([255-21*stain,255*rough,128+6.25*h,255],4*i);
  }
  const factor=n/(2000*({wall:3.6,ceramic:2.4,stone:1.8,oak:1.65,sheet:1.52}[key]??1));
  for(let i=0;i<height.length;i++){
    const dx=(height[i%n?i-1:i+n-1]-height[(i+1)%n?i+1:i-n+1])*factor;
    const dy=(height[(i-n+n*n)%(n*n)]-height[(i+n)%(n*n)])*factor;
    const l=127.5/hypot(dx,dy,1);
    normal.set([127.5+l*dx,127.5+l*dy,127.5+l,255],i*4);
  }
  return {rgb,normal,ormh};
}

export async function materials(dir){
  const meta={};
  for(const key of ['road','paint','concrete','grit','lawn','grass','pavers','stone','wall','metal','oak','wood','sheet','ceramic','glass']){
    const n=['road','paint','pavers','ceramic','sheet','wall','stone'].includes(key)?512:256;
    const data=['road','paint','concrete','grit','lawn','grass','pavers'].includes(key)?
      makeTile(key,{n,seed:127,wear:.73}):architecture(key,n);
    const canvas=createCanvas(n,n),ctx=canvas.getContext('2d'),pixels=ctx.createImageData(n,n);
    for(const name of ['rgb','normal','ormh']){
      for(let y=0;y<n;y++)pixels.data.set(data[name].subarray(y*n*4,(y+1)*n*4),(n-y-1)*n*4);
      ctx.putImageData(pixels,0,0);
      await writeFile(dir+'/'+key+'-'+name+'.webp',await canvas.encode('webp',94));
    }
    meta[key]={mapped:true,metalness:{glass:.32,sheet:.43,metal:.57}[key]||0};
  }
  const canvas=createCanvas(256,256),ctx=canvas.getContext('2d'),rand=random(33);
  // Irregular sprays for the fixed background. The 21 near trees use real blades.
  for(let i=0;i<440;i++){
    const a=rand(0,PI*2),r=rand(0,104),x=128+r*cos(a),y=128+r*sin(a);
    const c=Math.round(rand(155,255));ctx.fillStyle='rgb('+[c,c,c]+')';
    ctx.beginPath();ctx.ellipse(x,y,rand(4,13),rand(2,6),a+rand(-1,1),0,PI*2);ctx.fill();
  }
  await writeFile(dir+'/spray.png',await canvas.encode('png'));
  const sky=createCanvas(2048,1024),s=sky.getContext('2d');
  const image=await loadImage('assets/scenes/kloofendal-sky.webp');
  s.fillStyle='#919689';s.fillRect(0,0,2048,1024);s.drawImage(image,0,0);
  await writeFile(dir+'/sky.jpg',await sky.encode('jpeg',92));
  return {...meta,distant:{},plain:{},leaf:{},spray:{cutout:true}};
}
