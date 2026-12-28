import * as T from 'three';
const tau=2*Math.PI;
// Long grain, interrupted pores and wandering growth rings. Local X follows the board.
export function grain() {
  const n=512, pixels=new Uint8Array(n*n*4);
  let seed=42;
  const random=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const pores=Array.from({length:n},random);
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){
    const u=x*tau/n, w=y*tau/n;
    // Curl fibres around knots and expose dark checks along the growth rings.
    const dx=2*Math.sin((u-2.25)*.5),dy=2*Math.sin((w-2.93)*.5);
    const knot=Math.exp(-22*dx*dx-4*dy*dy);
    const r=y+18*knot*Math.sin(5*dy)+3*Math.sin(u+2*w)+1.5*Math.sin(3*u+w)+8*Math.sin(w);
    const ring=Math.sin(r*tau/32+.7*Math.sin(r*tau/64));
    const stain=11*Math.cos(u+2*w)+5*Math.sin(6*u+5*w)+8*Math.sin(w+3*u);
    const check=Math.max(0,Math.sin(w*61+.9*Math.sin(2*u))-.96)*690*Math.max(0,Math.cos(2*u+w));
    const a=209+stain-62*knot-check+16*ring-36*Math.pow(Math.abs(ring),14)+34*(pores[Math.floor(r+n)%n]-.5)+30*(random()-.5);
    pixels.set([Math.min(255,a),Math.min(255,a-3*knot),Math.min(255,a-12*knot),255],4*(y*n+x));
  }
  const map=new T.DataTexture(pixels,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipMapLinearFilter;
  map.colorSpace=T.SRGBColorSpace;
  map.needsUpdate=true;
  return map;
}
