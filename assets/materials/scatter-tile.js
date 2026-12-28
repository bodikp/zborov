import {hash} from './fields.js';

// Bake overlapping translations once. The exact same UVs address albedo,
// normals and packed maps in both WebGL and the offline transfer. Only
// translate along the path for worn tracks, never across the wear mask.
export function scatterTile(tile,seed,track=false){
  const n=tile.n, size=n*4, rgb=new Uint8ClampedArray(size*size*4);
  const normal=new Uint8ClampedArray(rgb.length),ormh=new Uint8ClampedArray(rgb.length);
  const cover=track?new Uint8ClampedArray(size*size):null;
  const shifts=Array.from({length:16},(_,i)=>[
    track?0:Math.floor(hash(i,1,seed)*n),Math.floor(hash(i,2,seed)*n)
  ]);
  const shift=(x,y)=>shifts[(y&3)*4+(x&3)];
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=Math.floor(x/n),j=Math.floor(y/n),u=x/n-i,v=y/n-j;
    const flip=u+v>1?1:0;
    const a=shift(i+flip,j+flip),b=shift(i+1,j),c=shift(i,j+1);
    const p=4*(((y+a[1])%n)*n+(x+a[0])%n);
    const q=4*(((y+b[1])%n)*n+(x+b[0])%n);
    const r=4*(((y+c[1])%n)*n+(x+c[0])%n);
    // Sharpen weights to retain grain without changing the mean.
    const f=(1-u-v)**2,g=(u-flip)**2,h=(v-flip)**2,t=1/(f+g+h);
    if(track)cover[y*size+x]=(tile.cover[p/4]*f+tile.cover[q/4]*g+tile.cover[r/4]*h)*t;
    for(let k=0;k<4;k++){
      const off=(y*size+x)*4+k;
      rgb[off]=(tile.rgb[p+k]*f+tile.rgb[q+k]*g+tile.rgb[r+k]*h)*t;
      normal[off]=(tile.normal[p+k]*f+tile.normal[q+k]*g+tile.normal[r+k]*h)*t;
      ormh[off]=(tile.ormh[p+k]*f+tile.ormh[q+k]*g+tile.ormh[r+k]*h)*t;
    }
  }
  return {n:size,cover,rgb,normal,ormh};
}
