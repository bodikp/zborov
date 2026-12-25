import {createCanvas, ImageData} from '@napi-rs/canvas';
import {writeFile} from 'node:fs/promises';
import {finishes} from '../assets/materials/catalog.js';
import {makeTile} from '../assets/materials/tile.js';

export async function previews() {
  const n = 256, source = createCanvas(n,n), out = createCanvas(136,136);
  const ctx = out.getContext('2d');
  for (const f of finishes) {
    const {rgb,normal,ormh} = makeTile(f.id,{n});
    for(let k=0;k<rgb.length;k+=4){
      const gain=(.78-(normal[k]-128)*.0022+(normal[k+1]-128)*.003+(normal[k+2]-128)*.0016)
        *(.3+.7*ormh[k]/255);
      for(let i=0;i<3;i++)rgb[k+i]*=gain;
    }
    source.getContext('2d').putImageData(new ImageData(rgb,n,n),0,0);
    ctx.setTransform(1,0,0,-1,0,out.height);
    ctx.drawImage(source,0,0,out.width,out.height);
    await writeFile('dist/materials-'+f.id+'.png',out.toBuffer('image/png'));
  }
}
