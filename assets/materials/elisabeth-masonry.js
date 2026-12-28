// The restored ashlar at the south porch and choir has a pale matrix,
// small iron stains and long runs of nearly matching replacements. Keep
// the dark surfaces on the towers in the elevation-specific exposure pass.
const {floor,abs,min,max}=Math;
const fract=x=>x-floor(x);
const random=(x,y)=>fract(Math.sin(31.27*x+17.31*y)*41129.41);

// Periodic value noise. A long vertical field for run-off can pass over
// bed joints while the finer bedding changes phase at each stone.
const table=Float32Array.from({length:65536},(_,k)=>random(k&255,k>>8)-.5);
function field(u,v,n,m=n){
  const x=u*n,y=v*m,i=floor(x),j=floor(y);
  const left=i&(n-1),right=(i+1)&(n-1),a=(j&(m-1))*256,b=((j+1)&(m-1))*256;
  const p=x-i,q=y-j,t=p*p*(3-2*p),s=q*q*(3-2*q);
  return (1-s)*((1-t)*table[a+left]+t*table[a+right])+s*((1-t)*table[b+left]+t*table[b+right]);
}

export const ashlarRepeat=19.2;
export function elisabethMasonry(n=2048){
  const rgb=new Uint8ClampedArray(n*n*4),normal=new Uint8ClampedArray(rgb.length),ormh=new Uint8ClampedArray(rgb.length);
  const beds=Array.from({length:48},(_,j)=>{
    const count=21+floor(random(j,47)*7);
    const blocks=Array.from({length:count},(_,k)=>{
      const tone=random(k+1,j+1);
      const colour=tone<.042?[179,170,159]:tone<.093?[218,184,151]:
        tone<.28?[207,204,198]:tone<.73?[231,221,208]:[245,237,220];
      return {colour,phase:random(k,j+39),wear:random(k+71,j)};
    });
    return {count,blocks,offset:random(j,91)};
  });
  for(let y=0;y<n;y++){
    const v=y/n,row=floor(v*beds.length),bed=beds[row];
    const h=fract(v*beds.length);
    for(let x=0;x<n;x++){
      const u=x/n,i=4*(y*n+x);
      const a=u*bed.count+bed.offset,k=floor(a),s=a-k;
      // Vary the length at either end independently. The next block
      // shares the displaced joint, including the one across the seam.
      const mid=bed.blocks[k%bed.count],next=bed.blocks[(k+1)%bed.count];
      const lo=(mid.phase-.5)*.48,hi=1+(next.phase-.5)*.48;
      const block=s<lo?bed.blocks[(k+bed.count-1)%bed.count]:s>hi?next:mid;
      const dx=(s<.5?s-lo:s-hi)*ashlarRepeat/bed.count,dy=(h<.5?h:h-1)*.4;
      const grain=table[(x&255)+((y&255)<<8)];
      const weather=field(u,v,128,16)+.54*field(u,v,256,32);
      const flake=field(u,v,256)+grain*.41;
      const joint=min(abs(dx),abs(dy))+.006*flake-.004*block.wear;
      const edge=max(0,1-abs(joint-.009)/.011);
      const strata=field(u+block.phase,v+.061*u+.017*block.wear,32,128);
      const stain=max(0,field(u,v,16,8)+.52*weather-.17);
      const light=(.97+.087*grain+.155*strata+.082*flake-.23*stain+.072*weather)*
        (joint<.004?.65:1-.15*edge)*(grain>.474&&flake>.23?.67:1);
      for(let c=0;c<3;c++)rgb[i+c]=block.colour[c]*light;
      rgb[i+3]=255;
      const bevel=edge*45;
      normal[i]=128+grain*11+(abs(dx)<abs(dy)?Math.sign(dx)*bevel:0);
      normal[i+1]=128+flake*14+(abs(dx)>=abs(dy)?Math.sign(dy)*bevel:0);
      normal[i+2]=254-9*edge;normal[i+3]=255;
      ormh[i]=joint<.006?175:251;ormh[i+1]=214+grain*31+stain*38;
      ormh[i+2]=joint<.006?95:132+grain*7-9*edge;ormh[i+3]=255;
    }
  }
  return {n,rgb,normal,ormh};
}
