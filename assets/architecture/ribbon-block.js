// Rectangular podiums and setback floors in a street-wall frame.
// The local origin is the left front corner, with the street at +z.
import {elevation} from './stonework.js';

export function ribbonBlock(b,point,{width,depth,base=0,top,levels,step=3.45,
  panel=0xb4b5b0,frame=0x4e5758,glazing=.59,pier=.22,canopy=0}){
  const h=(top-base)/levels;
  const f=elevation(b,point);
  f.box('render',panel,width/2,base+(top-base)/2,-depth/2,width,top-base,depth);
  f.box('standing',frame,width/2,top,-depth/2,width+.34,.19,depth+.34);
  for(const [run,axis] of [
    [width,point],[depth,(u,y,v)=>point(-v,y,u-depth)],
    [depth,(u,y,v)=>point(width+v,y,-u)]]){
    const face=elevation(b,axis),n=Math.max(1,Math.round(run/step)),w=run/n;
    for(let j=0;j<levels;j++){
      const floor=base+h*j,display=base===0&&j===0;
      const size=h*(display?.82:glazing),centre=floor+(display?.45:.55)*h;
      face.box('bandStone',panel,run/2,floor+h-.13,.038,run,.19,.19);
      face.pane('metal',frame,run/2,centre,.036,run-.14,size+.13);
      for(let i=0;i<n;i++){
        const x=(i+.5)*w;
        const tone=[0x324149,0x45535a,0x536165,0x39464c,0x687578][(i*3+j*7+Math.floor(i*j/3))%5];
        face.pane('glass',tone,x,centre,.064,w-pier,size,[.55,.62,.89,1]);
        face.pane('metal',frame,x+.13*w,centre,.088,.076,size);
        face.pane('metal',frame,x,centre+size*.29,.09,w-pier,.06);
        if(i)face.box('skim',display?frame:panel,i*w,floor+h*.5,.112,pier,h-.095,.164);
      }
      face.box('standing',frame,run/2,centre-size/2,.14,run-.03,.063,.26);
      if(display&&canopy){
        face.box('metal',frame,run/2,floor+h*.86,canopy*.5,run,.32,canopy);
        face.box('bandStone',panel,run/2,floor+h*.88,canopy,run,.12,.09);
        for(let i=1;i<n;i+=2)face.box('dressedCourse',panel,i*w,h*.43,canopy*.78,.34,h*.86,.34);
      }
    }
  }
}
