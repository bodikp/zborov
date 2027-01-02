// Shared Prešov elevations. The town uses east/up/south metres, and
// the local +Z of each facade points towards the street.
import {elevation,wall} from './stonework.js';
import {pointedHead,quarries} from './presov-tracery.js';

const pi=Math.PI,shadow=0x493327;
export const iron=0x353532,stone=0xb09777,chalk=0xf4ead3,gold=0xbc9045;

export function edge(a,b){
  return wall(...a,Math.atan2(b[1]-a[1],b[0]-a[0]));
}

export function local(batch,point){
  // A nested elevation passes batch arguments, including the grain direction
  // or panel UVs after the shade. Keep those in the same argument slots.
  return {
    quad(m,c,a,b,d,e,shade,along,metric){
      const direction=along?point(...along).map((v,i)=>v-point(0,0,0)[i]):null;
      batch.quad(m,c,point(...a),point(...b),point(...d),point(...e),shade,direction,metric);
    },
    part:id=>batch.part(id)
  };
}

// Recess, two shoulders and a drip edge. The glass is set behind the jambs.
export function light(f,x,y,w,h,z=0,trim=stone,pointed=false,count=pointed?3:2){
  const rise=pointed?w*(count===5?.59:.72):w*.46;
  f.arch('bandStone',0x92765c,x,y,z+.025,w+.23,h+.19,rise,.15,trim,pointed);
  f.arch('glass',0x394752,x,y+.05,z+.057,w,h-.08,rise,.08,shadow,pointed);
  f.box('bandStone',trim,x,y-.035,z+(pointed?.11:.045),w+(pointed?.53:.21),pointed?.16:.11,pointed?.37:.182);
  for(const s of [-1,1])f.box('bandStone',trim,x+s*(w/2+.1),y+(h-rise)/2,z+.08,.115,h-rise,.245);
  // A raked sill, narrow fillet and deep inner bevel. Courses die into
  // the corner shafts instead of continuing through the opening.
  const jamb=w/2,top=y+h-rise;
  for(const sign of [-1,1]){
    const u=x+sign*jamb;
    f.quad('carvedStone',trim,[u,y,z+.069],[u+sign*.067,y,z+.19],
      [u+sign*.067,top,z+.19],[u,top,z+.069]);
    f.box('carvedStone',trim,u+sign*.099,(top+y)/2,z+.191,.071,top-y,.04);
    if(pointed)for(let j=1;j<(top-y)/.64;j++)
      f.box('bandStone',0x856951,u+sign*.099,y+j*.64,z+.21,.141,.013,.009);
  }
  f.quad('carvedStone',trim,[x-jamb,y-.032,z+.263],[x+jamb,y-.032,z+.263],
    [x+jamb,y+.085,z+.062],[x-jamb,y+.085,z+.062]);
  // The bottom panes reflect the street. Upper panes catch sky between the bars.
  for(let i=0;i<count;i++){
    const span=w/count,px=x+(i+.5-count/2)*span;
    for(let j=0;j<Math.ceil(h-rise);j++){
      const step=(h-rise)/Math.ceil(h-rise);
      const low=y+j*step,high=low+step;
      const seed=Math.sin(4*x+2.7*i+.64*j);
      const colour=pointed?[0x483f39,0x433e3e,0x393939,0x373740][(i+Math.floor(Math.abs(x)))%4]:0x48545b;
      const p=(u,v)=>[px+u*(span-.046)/2,v,z+.065+seed*u*.004];
      const brightness=.62+.35*j/Math.ceil(h-rise);
      f.quad('glass',colour,p(-1,low),p(1,low),p(1,high),p(-1,high),
        [brightness,brightness+.06,brightness+.21,brightness+.12]);
      if(pointed&&h>6){
        quarries(f,px,low,span,step,z,seed);
        // Lead cames. Keep the long iron saddle bars separate from
        // the finer border and joints in each panel of the glazing.
        for(const sign of [-1,1]){
          const u=px+sign*(span/2-.081);
          f.strip('metal',0x827660,[u,low],[u,high],z+.079,.017);
        }
        for(let k=1;k<=3;k++){
          const v=low+step*k/4;
          f.strip('metal',0x78695a,[px-span/2+.04,v],[px+span/2-.04,v],z+.078,.012);
        }
      }
    }
  }
  if(!pointed){
    // Diagonal leadwork and radial sections above the transom. The short
    // choir lights do not have a stone mullion (PO-WM-186273092).
    const at=(k,r)=>[x+(w/2-.023)*r*Math.cos(k*pi/24),top+(rise-.04)*r*Math.sin(k*pi/24)];
    lattice(f,x,y+.093,w-.112,top-y-.093);
    f.box('metal',0x615648,x,top,z+.158,w,.038,.071);
    for(let i=0;i<24;i++){
      f.strip('carvedStone',trim,at(i,1.089),at(i+1,1.089),z+.156,.087);
      f.strip('metal',0x816c50,at(i,.58),at(i+1,.58),z+.152,.022);
      if(i%3===0)f.strip('metal',0x706554,[x,top],at(i,1),z+.149,.024);
    }
    return;
  }
  for(let j=1;j<count;j++)f.box('bandStone',trim,x+w*(j/count-.5),y+(h-rise)*.5,z+.09,.085,h-rise,.14);
  for(let j=1;j<Math.ceil(h-rise);j++)f.box('metal',iron,x,y+j*(h-rise)/Math.ceil(h-rise),z+.078,w,.034,.045);
  if(pointed){
    // The shafts have sloping shoulders and stepped plinths.
    for(let k=1;k<count;k++){
      const u=x+w*(k/count-.5);
      for(const side of [-1,1]){
        const a=u+side*.052;
        f.quad('carvedStone',trim,[a,y,z+.145],[u,y,z+.208],[u,top,z+.208],[a,top,z+.145]);
      }
      f.box('carvedStone',trim,u,y+.118,z+.143,.156,.238,.155);
      f.box('carvedStone',trim,u,y+.255,z+.138,.134,.055,.151);
    }
    for(let k=0;k<count;k++){
      const cx=x+w*((k+.5)/count-.5),half=w/(count*2)-.072;
      for(let j=0;j*1.17<h-rise-1;j++)for(const s of [-1,1]){
        const y0=y+.17+j*1.17;
        f.strip('metal',0x504844,[cx-s*half,y0],[cx+s*half,y0+.52],z+.083,.009);
        f.strip('metal',0x504844,[cx+s*half,y0+.52],[cx-s*half,y0+1.17],z+.083,.009);
      }
    }
    pointedHead(f,x,top,w,rise,z,trim,count);
  }
}

export function door(f,x,w,h,trim=stone,z=0){
  f.arch('boards',0x5b3422,x,.17,z+.04,w,h,w*.46,.22,trim,false);
  for(let s=-1;s<=1;s+=2){
    f.box('bandStone',trim,x+s*(w/2+.16),h*.41,z+.12,.32,h*.82,.43);
    for(const [y,h2,width] of [[.31,.62,.53],[h-w*.45,.18,.58],[h-w*.45-.16,.1,.48]])
      f.box('bandStone',trim,x+s*(w/2+.16),y,z+.16,width,h2,.6);
    for(let i=0;i<3;i++){
      const dy=(h-w*.47-.4)/3;
      f.box('boards',0x392318,x+s*w/4,.31+dy*(i+.5),z+.078,w*.415,dy-.1,.073);
      f.box('boards',0x77452b,x+s*w/4,.31+dy*(i+.5),z+.12,w*.34,dy-.22,.05);
    }
    f.box('metal',gold,x+s*.104,1.23,z+.18,.045,.34,.1);
  }
  f.box('bandStone',stone,x,.098,z+.32,w+.9,.196,.81);
}

// The door interrupts both the base course and the projecting coping.
// Keep their full depth on the two returns only.
export function course(f,c,x,y,w,height,depth,opening){
  if(!opening){f.box('bandStone',c,x,y,0,w,height,depth);return}
  const [u,r]=opening;
  for(const [a,b] of [[x-w/2,u-r],[u+r,x+w/2]])
    if(b>a)f.box('bandStone',c,(a+b)/2,y,0,b-a,height,depth);
}

export function face(batch,a,b,h,paint,trim,opening,panelled=false,pierce=null){
  const w=Math.hypot(b[0]-a[0],b[1]-a[1]), f=elevation(batch,edge(a,b));
  if(pierce)pierce(f,0,w,h,w>3.7?[[w/2,3.08,Math.min(2.84,w*.56),11.64]]:[]);
  else f.box('render',paint,w/2,h/2,-.23,w,h,.46);
  for(const [y,height,d,c] of [[.46,.92,.13,stone],[.99,.13,.25,trim],[h-.43,.18,.22,trim],[h-.21,.24,.35,trim],[h-.03,.13,.54,trim]])
    course(f,c,w/2,y,w+.06,height,d,y<2?opening:null);
  if(panelled){
    const panels=Math.ceil(w/.72),step=w/panels;
    for(let j=0;j<panels;j++){
      const x=step*(j+.5);
      if(opening&&Math.abs(x-opening[0])<opening[1]+step/2)continue;
      f.box('carvedStone',j%3?0xd3c5b0:0xc9b9a5,x,.461,.063,step-.022,.91,.028);
    }
  }
  return {f,w};
}

export function casement(f,x,y,w,h,z,trim){
  const wood=0x523c2c;
  f.pane('glass',0x263338,x,y+h*.5,z+.05,w,h);
  f.box('bandStone',trim,x,y+h+.088,z+.094,w+.39,.16,.28);
  f.box('bandStone',trim,x,y-.049,z+.081,w+.23,.11,.24);
  for(const s of [-1,1]){
    f.box('bandStone',trim,x+s*(w+.12)/2,y+h*.48,z+.05,.12,h*.96,.167);
    f.box('joinery',wood,x+s*(w-.033)/2,y+h*.446,z+.09,.038,h*.89,.06);
  }
  for(const t of [.27,.53,.79])f.box('joinery',wood,x,y+t*h,z+.09,w,.045,.053);
  f.box('joinery',wood,x,y+h*.5,z+.088,.053,h,.063);
}

export function lattice(f,x,y,w,h){
  for(const sign of [-1,1])for(let t=-w;t<h;t+=.216){
    const a=Math.max(-t,0),q=Math.min(h-t,w);
    if(q-a<1e-6)continue;
    const left=x+sign*(a-w*.5),right=x+sign*(q-w*.5);
    f.strip('metal',0x645c4d,[left,y+t+a],[right,y+t+q],.181+sign*.008,.02);
    if(sign===1)for(let k=.108;k<w;k+=.216){
      if(k<a||k>q)continue;
      f.box('metal',0x927c58,x+k-w*.5,y+t+k,.197,.034,.037,.028);
    }
  }
}
