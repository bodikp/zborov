import {deformSurface} from '../../../assets/vehicles/body-fit.js';

const smooth=x=>x<0?0:x>1?1:x*x*(3-2*x);

// Carry the screen rake over the high cab and blend into the load roof.
// Use a shared transform for roof skin, gutters and end caps.
export function crown(car){
  if(car.name!=='sprinter')return;
  const adapt=deformSurface((x,y,z,out)=>{
    const u=Math.max(0,Math.min(1,(y-2.055)/.57));
    const cab=smooth((x+.81)/2.02);
    const edge=smooth((Math.abs(z)-.65)/.22);
    const top=smooth((y-2.37)/.24);
    out[0]=-cab*(.425*u+.152*u**5+.079*edge*u);
    out[1]=-top*(.036*edge+.04*smooth((x-.23)/1.11));
    out[2]=-Math.sign(z)*edge*(.039*u+.06*top*top);
  });
  for(const m of car.children)if(m.geometry.boundingBox?.max.y>2.055){
    adapt(m.geometry);
    m.geometry.computeBoundingBox();
    m.geometry.computeBoundingSphere();
  }
}

// Profiles from the visible front wheel of each specimen. Reuse the
// workshop tyre, pivot, rotor and finish callbacks on both axles.
export function wheel({key,a,x,z,s,disc,ring,rod,face,black,bright,steel,alloy}){
  const van=key==='sprinter',cap=key==='fabia',split=key==='kodiaq';
  const r=a*(split?.681:van?.592:cap?.62:.648);
  disc(r,.032,.058,black);
  disc(r*.79,.018,.077,steel);
  ring(r,.008,.09,alloy);
  ring(.954*r,.004,.091,bright);
  const p=(u,t,h)=>[x+r*u*Math.cos(t),a+r*u*Math.sin(t),z+s*h];
  if(van||cap){
    disc(.946*r,.02,.092,alloy);
    disc(.59*r,.012,.105,alloy);
    const n=van?16:8;
    for(let i=0;i<n;i++){
      const angle=i*2*Math.PI/n;
      const pos=(u,v)=>p(.75+(van?.105:.129)*v*Math.cos(u),angle+(van?.116:.22)*v*Math.sin(u),.104);
      const edge=Array.from({length:16},(_,j)=>pos(j*Math.PI/8,1));
      face(black,...edge);
    }
  }else{
    const n=split?5:10;
    for(let i=0;i<n;i++){
      const angle=i*2*Math.PI/n;
      for(const b of split?[-1,1]:[1]){
        const root=angle+b*(split?.088:0);
        const tip=angle+b*(split?.224:.039);
        const patch=h=>[p(.24,root-.131,h),p(.929,tip-.074,h-.012),
          p(.956,tip+.075,h-.012),p(.24,root+.13,h)];
        const top=patch(.108),base=patch(.082);
        face(alloy,...top);
        for(const j of [0,2])face(steel,top[j],top[j+1],base[j+1],base[j]);
      }
    }
  }
  disc(r*(van?.444:.355),.017,.111,van?steel:alloy);
  for(let i=0;i<(van?6:5);i++){
    const t=i*2*Math.PI/(van?6:5);
    rod(p(.267,t,.117),p(.267,t,.122),.009,black,10);
    rod(p(.267,t,.121),p(.267,t,.124),.006,steel,6);
  }
  disc(.168*r,.008,.122,black);
  ring(.166*r,.0025,.126,bright);
}
