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

// Painted ash with irregular breaks in the varnish. Tile in the plane of
// the wheel so the nicks rotate with the felloe in the animated export.
export function wornAsh(){
  const map=grain(),{data,width:n}=map.image;
  let seed=1910;
  const random=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const field=new Float32Array(n*n);
  for(const [size,weight] of [[32,.38],[12,.47],[5,.32],[2,.24],[1,.16]]){
    const count=Math.ceil(n/size);
    const cells=Float32Array.from({length:count*count},random);
    const sample=(i,j)=>cells[i%count+count*(j%count)];
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=i*count/n,y=j*count/n,u=Math.floor(x),v=Math.floor(y);
      field[j*n+i]+=weight*((1-y+v)*((1-x+u)*sample(u,v)+(x-u)*sample(u+1,v))
        +(y-v)*((1-x+u)*sample(u,v+1)+(x-u)*sample(u+1,v+1)));
    }
  }
  for(let i=0;i<field.length;i++){
    const flake=T.MathUtils.smoothstep(field[i],.965,1.034);
    const tint=data[4*i]/220;
    data[4*i]=Math.min(255,(73+176*flake)*tint);
    data[4*i+1]=Math.min(255,(104+123*flake)*tint);
    data[4*i+2]=Math.min(255,(151+30*flake)*tint);
  }
  map.name='worn wheel paint';
  return map;
}

// Aged carriage hood. Irregular islands of polished and oxidised finish
// across the blue-black leather, with fine, broken creases in the grain.
export function hoodGrain(){
  const n=512,field=new Float32Array(n*n),pixels=new Uint8Array(4*n*n);
  let seed=9311;
  const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  for(const [size,weight] of [[64,18],[32,23],[16,19],[8,15],[4,11],[2,9]]){
    const count=n/size;
    const cells=Float32Array.from({length:count*count},()=>random()-.5);
    const value=(x,y)=>cells[x%count+(y%count)*count];
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=i/size,y=j/size,a=Math.floor(x),b=Math.floor(y);
      const u=x-a,v=y-b;
      field[j*n+i]+=weight*((1-v)*((1-u)*value(a,b)+u*value(a+1,b))
        +v*((1-u)*value(a,b+1)+u*value(a+1,b+1)));
    }
  }
  for(let i=0;i<field.length;i++){
    const fade=field[i],scratch=Math.max(0,1-Math.abs(fade+12)*.7)*random();
    const k=Math.min(255,231+fade+(random()-.5)*22-54*scratch);
    pixels.set([k,k-scratch*13,k-scratch*24,255],i*4);
  }
  const map=new T.DataTexture(pixels,n,n);
  map.name='creased hood leather';
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipMapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.colorSpace=T.SRGBColorSpace;
  map.needsUpdate=true;
  return map;
}
