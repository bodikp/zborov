// Sunlit capillary waves over slower wind waves. Use the same periodic
// height field for the normal and the glints in both renderers.
import {field,grain,mineralRelief} from './mineral-relief.js';

export function fountainTile(water,n=512){
  const rgb=new Uint8ClampedArray(n*n*4),normal=new Uint8ClampedArray(rgb.length);
  const ormh=new Uint8ClampedArray(rgb.length),height=new Float32Array(n*n);
  const extent=water?3.2:.88;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const u=i/n,v=j/n,p=j*n+i,k=4*p;
    const wash=field(u,v,5,6),fine=field(u,v,137,132),grit=grain(i,j)-.5;
    if(water){
      const t=2*Math.PI,phase=field(u,v,14,13);
      const small=Math.sin(t*(39*v-11*u+phase));
      const long=Math.sin(t*(9*u+14*v+wash))+.57*Math.cos(t*(13*u-5*v+phase));
      height[p]=1.24*long+.33*small+.16*fine;
      rgb[k]=217+28*wash;rgb[k+1]=228+16*wash;rgb[k+2]=205+18*wash;
      ormh[k]=255;ormh[k+1]=165+18*long+15*small;
    }else{
      const cleft=field(u+.037*wash,v+.028*fine,21,17),pit=field(u,v,53,61);
      const mineral=.43*wash+.81*cleft+.54*pit+.36*fine+.23*grit;
      const tone=183+mineral*105+27*grit;
      rgb[k]=tone+12*wash;rgb[k+1]=tone+14*cleft;rgb[k+2]=tone-13*wash;
      height[p]=5*cleft+2*pit+fine+.39*grit;
      ormh[k]=219+mineral*56;ormh[k+1]=135+69*mineral+grit*42;
    }
    rgb[k+3]=ormh[k+3]=255;ormh[k+2]=128+height[p]*16;
  }
  return mineralRelief(n,rgb,normal,ormh,height,extent);
}
