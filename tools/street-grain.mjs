import {writeFile} from 'node:fs/promises'
// Linear masks, lossless channels. Don't import the WebP colour transform
// into a packed material. One fetch supplies asphalt, lawn and gravel.
import {createCanvas} from '@napi-rs/canvas'
import {makeTile} from '../assets/materials/tile.js'
export async function streetGrain(dir){
  const n=512,canvas=createCanvas(n,n),ctx=canvas.getContext('2d'),texture=ctx.createImageData(n,n)
  for(const [c,k] of ['road','lawn','grit'].entries()){
   const {rgb}=makeTile(k,{n,seed:127,wear:.73})
   for(let i=0;i<n*n;i++){texture.data[i*4+c]=rgb[i*4+1];texture.data[i*4+3]=255}
  }
  ctx.putImageData(texture,0,0)
  await writeFile(dir+'/grain.png',canvas.toBuffer('image/png'))
}
