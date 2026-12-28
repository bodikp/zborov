import * as T from 'three';

// The CC0 cloud strip covers the upper hemisphere. Keep the lower
// hemisphere neutral so reflections in the glazing have a ground return.
export function urbanSky(src='assets/scenes/kloofendal-sky.webp'){
  const image=new Image();
  return new Promise(resolve=>{
    image.onerror=()=>resolve(null);
    image.onload=()=>{
      const dome=document.createElement('canvas');
      dome.width=1024;dome.height=512;
      const ctx=dome.getContext('2d');
      ctx.fillStyle='#919689';ctx.fillRect(0,0,1024,512);
      ctx.drawImage(image,0,0,1024,256);
      const texture=new T.CanvasTexture(dome);
      texture.mapping=T.EquirectangularReflectionMapping;
      texture.colorSpace=T.SRGBColorSpace;
      resolve(texture);
    };
    image.src=src;
  });
}
