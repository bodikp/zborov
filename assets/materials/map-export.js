import {span} from './catalog.js';

// Flip only the row order for PNG. UV +V and the OpenGL normal green channel point up.
export function mapPixels(tile, key, dest) {
  const {n} = tile;
  const single = key === 'roots' || key === 'edge';
  const color = key === 'color' || key === 'normal';
  const src = single ? (key === 'edge' ? tile.edge : tile.cover)
    : color ? (key === 'normal' ? tile.normal : tile.rgb) : tile.ormh;
  const offset = {ao:0,roughness:1,height:2}[key];
  for (let y = 0; y < n; y++) {
    const j = (n-1-y)*n;
    if (color) dest.set(src.subarray(j*4,(j+n)*4),y*n*4);
    else for (let x = 0; x < n; x++) {
      const i = (y*n+x)*4;
      dest[i] = dest[i+1] = dest[i+2] = single ? src[j+x] : src[(j+x)*4+offset];
      dest[i+3] = 255;
    }
  }
}
export async function packMaps(tile) {
  const {zipSync, strToU8} = await import('../../vendor/libs/fflate.module.js');
  const {id, n, seed, wet, wear, width, partner} = tile;
  const files = {}, c = document.createElement('canvas');
  c.width = c.height = n;
  const ctx = c.getContext('2d'), img = ctx.createImageData(n,n);
  const keys = ['color','normal','roughness','ao','height','roots'];
  if (partner) keys.push('edge');
  for (const key of keys) {
    mapPixels(tile,key,img.data);
    ctx.putImageData(img,0,0);
    const blob = await new Promise(resolve => c.toBlob(resolve,'image/png'));
    files[key+'.png'] = new Uint8Array(await blob.arrayBuffer());
  }
  c.width = c.height = 0;
  files['material.json'] = strToU8(JSON.stringify({
    version:1, id, n, seed, wet, wear, width, partner, spanMm:span,
    maps:keys, colorSpace:'color = sRGB, all other maps = linear data', normal:'OpenGL +Y',
    heightMm:'(byte - 128) * 0.16', roots:'vegetation probability, no blade geometry in PNGs',
    ...(partner ? {edge:'white = partner, black = centre material'} : {}),
    ...(id==='kerb' && !partner ? {cropU:[.4375,.5625],widthMm:150} : {}),
  },null,2));
  return zipSync(files,{level:0});
}
