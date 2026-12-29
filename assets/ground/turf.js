// Estimate summer turf stress where local measurements are unavailable.
// Share the same scalar field with the blade roots and the ground beneath
// them. Cell centres are in renderer metres, including on rotated surveys.
import {DataTexture, LinearFilter, LinearMipmapLinearFilter, RedFormat, RepeatWrapping} from 'three';
import {clamp, random} from './catalog.js';

export const turfPeriod = 64;
const size = 512;
let field;
const smooth = t => t * t * (3 - 2 * t);
const mix = (a,b,t) => a + (b-a)*t;

function bilinear(values, n, x, z, soften) {
  const i = Math.floor(x), j = Math.floor(z);
  const u = soften ? smooth(x-i) : x-i, v = soften ? smooth(z-j) : z-j;
  // All octave sizes are powers of two. Wrap both neighbours across seams.
  const mask = n-1, a = i & mask, b = (i+1) & mask, c = (j & mask)*n, d = ((j+1) & mask)*n;
  return mix(mix(values[c+a],values[c+b],u),mix(values[d+a],values[d+b],u),v);
}

function pixels() {
  if (field) return field;
  const rng = random(318), sum = new Float32Array(size*size);
  for (const [n,weight] of [[8,.39],[32,.31],[128,.2],[512,.1]]) {
    const values = Float32Array.from({length:n*n},rng);
    const dx = rng()*n, dz = rng()*n;
    for (let j=0;j<size;j++) for (let i=0;i<size;i++)
      sum[j*size+i] += weight*bilinear(values,n,i*n/size+dx,j*n/size+dz,true);
  }
  field = Uint8Array.from(sum, value => Math.round(255*smooth(clamp((value-.41)/.3))));
  return field;
}

export function turfStress(x,z) {
  return bilinear(pixels(),size,x*size/turfPeriod-.5,z*size/turfPeriod-.5,false)/255;
}

export function turfTexture() {
  const map = new DataTexture(pixels(),size,size,RedFormat);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}
