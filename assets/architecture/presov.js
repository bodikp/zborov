import {northPortal} from './trojica-north.js';
import {pointedHead,quarries} from './presov-tracery.js';
import {schoolPortal,southPortal} from './presov-portals.js';
// Exterior studies at street distance. All builders take the same east/up/south
// frame. A facade's local +Z points outwards. Sources and limits live in Prešov.
import {elevation, hip, turn, wall} from './stonework.js';
import {palace,attic} from './rakoci.js';
import {lines} from '../../places/sk/localities/presov/lines.js';

const pi=Math.PI, tau=pi*2;
const iron=0x353532, stone=0xb09777, chalk=0xf4ead3, shadow=0x493327;
const copper=0x477871, clay=0x813328, gold=0xbc9045;

export function edge(a,b){
  return wall(...a,Math.atan2(b[1]-a[1],b[0]-a[0]));
}

function local(batch,point){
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
function light(f,x,y,w,h,z=0,trim=stone,pointed=false,count=pointed?3:2){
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

function door(f,x,w,h,trim=stone,z=0){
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
function course(f,c,x,y,w,height,depth,opening){
  if(!opening){f.box('bandStone',c,x,y,0,w,height,depth);return}
  const [u,r]=opening;
  for(const [a,b] of [[x-w/2,u-r],[u+r,x+w/2]])
    if(b>a)f.box('bandStone',c,(a+b)/2,y,0,b-a,height,depth);
}

function face(batch,a,b,h,paint,trim,opening,panelled=false,pierce=null){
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

function clock(f,x,y,z){
  const polar=(a,r,t=0)=>[x+Math.sin(a)*r+Math.cos(a)*t,y+Math.cos(a)*r-Math.sin(a)*t];
  const ink=0x3d3129;
  f.box('skim',0xeee8d7,x,y,z,3.34,3.34,.12);
  for(const r of [1.57,1.47,.993,.86])f.ring('metal',0x665047,x,y,z+.08,r,.028,64);
  // The dial is pale with a dark centre and radial Roman hour marks.
  for(let i=0;i<12;i++){
    const a=tau*i/12,num=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i];
    let u=-Array.from(num,c=>c==='I'?.094:.192).reduce((a,b)=>a+b)/2;
    for(const c of num){
      const w=c==='I'?.094:.192;
      const stroke=(p,q)=>f.strip('metal',ink,polar(a,1.064,u+p*w),polar(a,1.406,u+q*w),z+.088,.038);
      if(c==='I')stroke(.5,.5);
      else if(c==='X'){stroke(.08,.92);stroke(.92,.08)}
      else{stroke(.5,0);stroke(.5,1)}
      u+=w;
    }
    for(const s of [-1,1])f.strip('metal',0xa8855a,polar(a,.838),polar(a+s*.19,.48),z+.085,.031);
  }
  for(let j=0;j<60;j++){
    const a=j*tau/60;
    f.strip('metal',ink,polar(a,j%5?1.51:1.46),polar(a,1.57),z+.09,j%5?.02:.044);
  }
  f.ring('metal',ink,x,y,z+.094,.346,.696,44);
  for(const [j,a] of [-1,1].entries()){
    const r=j?1.43:1.07,d=z+.128+j*.026;
    f.strip('metal',gold,polar(a,-.38),polar(a,r),d,j?.049:.077);
    const p=(k,t)=>[...polar(a,r*k,t),d+.006];
    f.quad('burnishedSheet',0xe9be75,p(.61,0),p(.78,-.116),p(1,0),p(.78,.116));
  }
  f.ring('metal',gold,x,y,z+.177,.084,.13);
}

// Large sheets change colour across the south face of the main spire in
// 131418389. The exact course count and distribution of repairs are inferred.
function steeple(b,x,z,y,r,h,finishes=false){
  const main=r>2;
  turn(b,x,z,[[y,r*1.04],[y+.22,r*1.04,iron,'metal'],[y+.43,r,copper,'patinatedSheet']],8,pi/8);
  const courses=main?34:13;
  for(let i=0;i<8;i++){
    const a=pi*i/4;
    const f=elevation(b,wall(x,z,a));
    const p=(t,u,d=0)=>{
      const radius=r*(1-t)+.056*t;
      return [u*radius*Math.sin(pi/8),y+.43+(h-.43)*t,radius*Math.cos(pi/8)+d];
    };
    for(let j=0;j<courses;j++){
      const t=j/courses,v=(j+1)/courses,n=Math.max(1,Math.ceil(1.19*r*(1-t)));
      const band=main&&j>=(i===0?15:17)+Math.round(1.6*Math.sin(i*13));
      for(let k=0;k<n;k++){
        const l=k*2/n-1,q=(k+1)*2/n-1;
        const seed=79*i+37*j+53*k;
        const oxide=Math.sin((k+.37*i)*.94)+Math.cos(j*.43+i);
        const c=band?0x4e5152:oxide<-.54?0x79807a:oxide>.68?0xa9afa3:0x939e94;
        const shade=.94+.059*Math.cos(seed*7)+.046*Math.sin(i+5*j);
        f.quad('patinatedSheet',c,p(t,l),p(t,q),p(v,q),p(v,l),[shade*.81,shade*.82,shade,shade]);
        // At street distance the folded seams are much smaller than a
        // pixel. Carry their shade on the panels in the finish study.
        if(!finishes)f.quad('metal',0x35453e,p(t,l),p(t,l,.027),p(v,l,.027),p(v,l));
      }
      if(!finishes)f.quad('patinatedSheet',0x475753,p(t,-1,.012),p(t,1,.012),p(t+.023/courses,1,.013),p(t+.023/courses,-1,.013));
    }
  }
  turn(b,x,z,[[y+h,.056],[y+h+.18,.16,gold],[y+h+.46,.05,gold],[y+h+1,.035,iron]],8,pi/8);
  const f=elevation(b);
  f.box('metal',iron,x,y+h+.96,z,.06,.73,.06);
  f.box('metal',iron,x,y+h+1.08,z,.58,.066,.082);
}

export function buildMikulas(batch,study=null){
  const name='landmark.sk.presov.mikulas';
  const b=local(batch,wall(0,-2.95,-.096)),f=elevation(b);
  b.part(name+'.hall');
  const h=17.7;
  if(study){
    const westWall=elevation(b,wall(-19,0,pi/2));
    study.piercedWall(westWall,-13.5,-5,h,[[-9.41,3.46,2.62,11.43]]);
    study.piercedWall(westWall,5,13.5,h,[[9.41,3.46,2.62,11.43]]);
    // Terminate the west roof inside the tower masonry. An uninterrupted
    // slope here would cross the bell stair on the inside.
    const top=29-5*11.3/14;
    const join=-18-1.5*5/14;
    for(const side of [-1,1]){
      const end=side<0?4.6:13.5;
      const a=[-19.5,h,side*14],b=[end,h,side*14],c=[side<0?end:12,29,0],
        d=[-15.8,29,0],e=[-15.8,top,side*5],g=[join,top,side*5];
      for(const face of [[a,b,c,e],[e,c,d,d],[a,e,g,g]]){
        const [p,q,r,t]=face;
        f.quad('clay',clay,...(side>0?face:[q,p,t,r]));
      }
    }
    f.quad('clay',clay,[13.5,h,14],[13.5,h,0],[12,29,0],[12,29,0]);
    f.quad('clay',clay,[-19.5,h,-14],[-19.5,h,14],[join,top,5],[join,top,-5]);
  }else{
    f.box('render',chalk,-3,h/2,0,32,h,27);
    hip(f,'clay',clay,-3,0,33,28,h,11.3,30);
  }
  // Let the mipmapped clay texture carry the fine tile courses. Reserve
  // geometry for the heavier ridge tiles and the zinc gutter at each eave.
  for(let j=0;j<75;j++){
    for(let k=0;k<6;k++){
      const p=(u,t)=>[-18+.4*j+u,29+.137*Math.sin(t*pi/6),.162*Math.cos(t*pi/6)];
      f.quad('clay',j%3?0x91402a:0xa4492e,p(0,k),p(.398,k),p(.398,k+1),p(0,k+1));
    }
  }
  if(!study)f.box('metal',0x624436,-3,h-.04,-14,33,.137,.158);
  f.box('metal',0x624436,-3,h-.04,14,33,.137,.158);
  // Small roof lights, chimney cap and the cross above the south porch.
  for(const [x,d] of [[-12.9,11.64],[-3.31,10.87],[-1.9,.84]]){
    const pt=(u,z,k)=>[x+u,29-(d+z)*11.3/14+k,d+z];
    const cap=(w,k,c)=>f.quad('metal',c,pt(-w,w,k),pt(w,w,k),pt(w,-w,k),pt(-w,-w,k));
    cap(.366,.059,0x744838);cap(.285,.093,0x353432);
  }
  {
    f.box('metal',iron,-5.27,20.95,15.46,.054,1.14,.055);
    f.box('metal',iron,-5.27,21.184,15.46,.643,.048,.06);
    f.ring('metal',gold,-5.27,21.184,15.49,.081,.033,16);
  }
  for(const s of study?[1]:[-1,1]){
    const d=elevation(b,wall(0,s*13.5,s>0?0:pi));
    for(const [y,w,t] of [[.76,1.52,.27],[1.61,.18,.42],[h-.36,.26,.38],[h-.12,.18,.57]])
      course(d,stone,-s*3,y,32,w,t,y<2?(s<0?[9.7,1.22]:study?[-5.27,2.37]:null):null);
    // The southern recess continues above the paired doors into the oratory.
    const holes=s<0?[[9.7,0,2.32,3.95,1.12,0]]:[[-5.27,0,4.74,15.41,2.79,0]];
    for(const x of [-15.8,-9.7,-3.6,2.5,8.6]){
      if(s<0&&x===-9.7){
        light(d,-x,6.64,2.78,8.38,0,0xb5916d,true);
        continue;
      }
      if(s<0||(x!==-3.6&&x!==-15.8)){
        holes.push([s*x,3.4,2.78,11.62]);
        light(d,s*x,3.4,2.78,11.62,0,0xb5916d,true);
      }
    }
    study?.piercedWall(d,s<0?-13:-19,s<0?19:13,h,holes);
    for(const x of [-18.9,-12.8,-6.7,-.6,5.5,11.6]){
      if(study&&s>0&&x===-6.7)continue; // This bay opens into the porch.
      d.box('bandStone',0xb19873,s*x,7.76,.57,1.04,15.52,1.31);
      for(let k=0;k<4;k++)d.box('bandStone',stone,s*x,1.54+k*4.55,.62,1.18,.22,1.57);
      d.quad('bandStone',stone,[s*x-.52,15.5,1.23],[s*x+.52,15.5,1.23],[s*x+.52,16.8,0],[s*x-.52,16.8,0]);
    }
  }
  for(const s of study?[1]:[-1,1]){
    f.box('metal',0x6d6657,-3,h-.09,s*13.87,32.28,.19,.18);
    for(const x of [-18.16,10.86]){
      f.box('metal',0x82715f,x,8.89,s*13.68,.144,17.44,.142);
      f.box('metal',iron,x,1.06,s*13.68,.198,2.12,.196);
      for(let j=0;j<8;j++)f.box('metal',iron,x,j*2.03+1.87,s*13.68,.223,.065,.197);
    }
  }
  b.part(name+'.chancel');
  // Walk one continuous eave, clockwise from the south side. Separate
  // eastern hips spring from the same valley, above a closed wall return.
  const polygon=[[13,13.5],[20.14,13.5],[23.18,9.35],[23.18,4.84],[25.55,2.42],
    [25.55,-1.85],[22.81,-6.51],[17.82,-9.59],[15.78,-12.81],[13,-13.5]];
  const south=[17.81,24.04,8.78],north=[13.6,24.52,-8.33],central=[18.83,25.82,-1.05];
  const valley=[13,25.25,4.59],back=[13,25.25,-5.51];
  const eave=i=>[polygon[i][0],h,polygon[i][1]];
  for(let i=0;i<(study?3:polygon.length-1);i++){
    const a=polygon[i],q=polygon[i+1],{f:d,w}=face(b,a,q,h,chalk,stone,null,false,study?.piercedWall);
    if(w>3.7)light(d,w/2,3.08,Math.min(2.84,w*.56),11.64,0,0x986c4c,true);
    if(i>0){
      d.box('dressedCourse',stone,.08,7.78,.51,.98,15.56,1.38);
      for(let j=0;j<5;j++)d.box('bandStone',0xa58667,.08,1.21+j*3.45,.49,1.06,.17,1.51);
      d.quad('patinatedSheet',0x688577,[-.47,15.55,1.34],[.63,15.55,1.34],[.63,16.65,0],[-.47,16.65,0]);
      d.box('metal',0x706553,.72,7.5,.16,.097,15,.095);
    }
    const peak=i<3?south:i<7?central:north;
    f.quad('clay',clay,eave(i),eave(i+1),peak,peak);
    d.box('metal',0x615347,w/2,h-.04,.24,w,.152,.126);
  }
  const ridge=[11.88,29.02,0];
  // The study closes against the stepped choir instead of a third high hip.
  const links=study?[]:[[eave(7),north,back],[back,central,eave(7)],[eave(9),back,north]];
  const ties=study?[]:[[ridge,central,back]];
  const ends=study?[]:[[ridge,back,eave(9)]];
  for(const [a,b,c] of [[eave(3),central,valley],[valley,south,eave(3)],[eave(0),south,valley],
    ...links,[ridge,valley,central],...ties,[ridge,eave(0),valley],...ends]){
    f.quad('clay',clay,a,b,c,c);
  }
  // Dark ridge turret, distinct from Trojica's open lantern.
  turn(b,13.21,-1.1,[[23.9,1.22],[29.4,1.22,0x514539,'boards'],[29.64,1.38,iron,'metal'],
    [30.91,1.03,0x423b37,'boards'],[31,1.29,iron,'metal'],[32.36,.66,copper,'patinatedSheet'],
    [34.14,.059,iron,'metal'],[34.42,.15,gold],[35.12,.021,iron,'metal']]);
  for(let i=0;i<8;i++){
    const g=elevation(b,wall(13.21,-1.1,i*pi/4));
    for(let j=0;j<4;j++)g.box('metal',0x302d28,0,29.77+j*.26,1.1,.78,.109,.14);
  }
  // Narrow stair and north-side annex at the passage.
  turn(b,.08,13.82,[[0,1.51],[16.87,1.51,0xf1e7d5,'render'],[17.12,1.57,stone],
    [18.94,.03,clay,'clay']],12);
  turn(b,.08,13.82,[[8.13,1.6],[8.29,1.6,stone],[8.41,1.5,stone]],12);
  for(const y of [2.11,4.37,6.79,9.61,12.22,14.96])f.pane('glass',iron,.08,y,15.29,.244,.72);
  if(study)study.north(b,polygon,light);
  else{
    f.box('render',chalk,8.56,3.53,-14.3,7.46,7.06,1.83);
    hip(f,'clay',clay,8.56,-14.44,7.91,2.35,7.06,1.31,6);
    const annex=elevation(b,wall(8.56,-15.215,pi));
    annex.box('bandStone',stone,0,.61,0,7.51,1.22,.38);
    for(const y of [1.27,6.69,6.94])annex.box('carvedStone',stone,0,y,0,7.72,.15,.49);
    for(const x of [-3.44,3.44])annex.box('bandStone',stone,x,3.48,.04,.41,6.96,.24);
    const porch=elevation(b,wall(-9.7,-15.7,pi));
    for(const x of [-1.7,1.7]){
      porch.box('bandStone',stone,x,2.42,-1.18,.47,4.84,.46);
      porch.box('bandStone',stone,x,.38,-1.18,.68,.76,.61);
      porch.box('bandStone',stone,x,4.52,-1.18,.68,.38,.61);
    }
    porch.box('render',chalk,0,4.94,-1.35,4.13,.66,2.43);
    porch.box('bandStone',stone,0,5.18,-1.39,4.34,.19,2.71);
    porch.box('boards',0x693921,0,5.27,-1.39,4.47,.09,2.9);
    for(const x of [-1.7,1.7])porch.box('bandStone',stone,x,4.59,-1.42,.49,.18,2.21);
    hip(porch,'clay',clay,0,-1.39,4.46,2.9,5.27,1.16,2.1);
    door(porch,0,2.12,3.79,stone,-2.17);
  }
  b.part(name+'.porch');
  // One high, five-light south entrance bay. The sill, masonry spandrel,
  // round oculus and single door are visible together in PO-WM-153985168.
  const bay=elevation(b,wall(-5.27,17.63));
  if(study){
    for(const sign of [-1,1])bay.box('render',chalk,sign*3.33,8.86,-2.15,study.finishes?.726:.78,17.72,4.3);
    // Meet the inlaid nave pavement at z=13.45. A 120 mm overlap
    // between coplanar top faces made a black line across the sill.
    bay.box('bandStone',stone,0,.12,-2.09,6,.24,4.18);
    study.piercedWall(bay,-3,3,6.14,[[0,0,4.58,5.31,1.83,0]],.64);
    study.piercedWall(bay,-3,3,17.72,[[0,7.76,3.19,8.22,3.19*.59,5]],.64,6.14);
  }else{
    bay.box('render',chalk,0,8.86,-2.15,7.44,17.72,4.3);
  }
  hip(bay,'clay',0x843122,0,-2.17,7.78,5.06,17.72,2.79,2.08);
  bay.box('metal',0x59443b,0,17.77,.338,7.88,.155,.18);
  bay.box('bandStone',stone,0,17.61,0,7.81,.19,.58);
  if(study){
    // Recess the same pair of leaves between the two porch faces. The
    // photographed outer step is 20 mm above the inner pavement.
    const course=(x,y,w,h)=>bay.box('dressedCourse',0xd4b697,x,y,-.15,w,h,.46);
    for(const s of [-1,1])course(s*2.145,1.505,1.82,3.01);
    course(0,5.175,6.11,4.33);
    course(0,.13,2.47,.26);
  }else bay.box('dressedCourse',0xd4b697,0,3.67,0,6.11,7.34,.16);
  bay.box('bandStone',stone,0,7.41,.075,6.4,.17,.42);
  light(bay,0,7.76,3.19,8.22,0,0xbe9d80,true,5);
  for(const s of [-1,1]){
    bay.box('dressedCourse',0xb59372,s*3.26,8.29,.46,.92,16.58,1.4);
    for(const [a,w,k] of [[.48,1.19,.96],[1.05,1.25,.21],[7.36,1.07,.21],[16.61,1.1,.28]])
      bay.box('bandStone',stone,s*3.26,a,.53,w,k,1.55);
    for(const u of [-.33,-.24,0,.24,.33])bay.box('bandStone',0xc4a27c,s*3.26+u,11.9,1.19,.09,8.86,.19);
    for(let y=8;y<16;y+=1.44)bay.ring('bandStone',stone,s*3.26,y,1.31,.193,.083);
    bay.quad('bandStone',stone,[s*3.26-.46,16.71,1.23],[s*3.26+.46,16.71,1.23],
      [s*3.26+.46,17.43,-.1],[s*3.26-.46,17.43,-.1]);
  }
  southPortal(bay,!!study);
  if(study){
    // Plain reverse inferred from the external joinery. No evidence
    // for the detail on the concealed faces.
    b.part(name+'.porch.leaves');
    const inner=elevation(b,wall(-5.27,17.63,pi));
    inner.arch('varnishedWood',0x382124,0,3.01,.39,2.47,1.211,1.21,.09,stone,false);
    inner.box('varnishedWood',0x382124,0,3.01,.392,2.55,.128,.138);
    for(const s of [-1,1]){
      inner.box('varnishedWood',0x382124,s*1.21,1.635,.19,.134,2.75,.543);
      inner.box('varnishedWood',0x382124,s*.618,1.635,-.075,1.234,2.75,.268);
      inner.box('varnishedWood',0x382124,s*.599,1.635,.069,1.117,2.617,.022);
    }
    inner.box('varnishedWood',0x382124,0,1.635,.079,.065,2.75,.084);
    b.part(name+'.porch');
  }
  for(const side of [-1,1]){
    // Foliated crockets on the projecting buttresses.
    for(let j=0;j<7;j++){
      const y=8.48+j*1.18,x=side*3.26;
      for(const t of [-1,1]){
        bay.strip('carvedStone',stone,[x,y],[x+.24*t,y+.285],1.321,.093);
        bay.ring('carvedStone',0xba9676,x+.21*t,y+.286,1.34,.092,.069);
      }
      bay.box('carvedStone',0xb49474,x,y+.177,1.28,.122,.455,.19);
    }
  }
  b.part(name+'.tower');
  const x=-20.66,r=5;
  if(study){
    study.tower(b);
    b.part(name+'.tower');
  }else f.box('render',chalk,x,22.5,0,10,45,10);
  for(let j=0;j<4;j++){
    const d=elevation(b,wall(x,0,pi*j/2));
    for(const [y,th,depth] of [[.6,1.2,.18],[17.4,.23,.29],[26,.24,.25],[32.2,.37,.45],[37.6,.31,.32],[42.2,.3,.43],[42.6,.36,.73],[45.5,.37,.89]])
      if(study&&y<2&&(j===1||j===3)){
        for(const s of [-1,1])d.box('bandStone',stone,s*3.395,y,r,3.59,th,depth);
      }else d.box('bandStone',y>42?0x695949:stone,0,y,r,10.38,th,depth);
    for(const sign of [-1,1]){
      const u=sign*4.82;
      d.box('dressedCourse',0xa28b70,u,11.53,r+.19,.7,23.06,.79);
      for(const y of [1.3,6.49,12,17.43,22.96])
        d.box('bandStone',stone,u,y,r+.25,.92,.24,.94);
    }
    if(j===1){
      d.arch('bandStone',0xb79a76,0,.19,r+.08,4.85,6.19,2.41,.29,stone,true);
      d.arch('bandStone',0xd5b89a,0,.19,r+.11,4.16,5.64,1.93,.13,0x926f57,true);
      door(d,0,2.64,4.71,stone,r+.14);
      // West entrance. Joinery and hardware are inferred behind the pointed stone arch.
      for(const s of [-1,1]){
        for(let j=0;j<3;j++){
          const y=.735+j*.989;
          for(const t of [-1,1]){
            d.box('boards',0x6f442d,s*.66+t*.399,y,r+.303,.044,.723,.047);
            d.box('boards',0x53301f,s*.66,y+t*.34,r+.304,.811,.047,.054);
          }
          for(let i=0;i<4;i++)d.ring('castBronze',0x89633e,s*(.236+i*.276),y-.404,r+.29,.019,.029);
        }
        for(let j=0;j<17;j++){
          const pt=k=>[s*1.538*Math.cos(k*pi/34),3.662+1.368*Math.sin(k*pi/34)];
          d.strip('carvedStone',0xc4a482,pt(j),pt(j+1),r+.539,.183);
        }
        d.box('metal',iron,s*.144,1.24,r+.357,.106,.436,.054);
        d.ring('castBronze',0x967043,s*.144,1.215,r+.417,.106,.036,18);
        d.box('carvedStone',0xb89474,s*1.538,1.926,r+.502,.162,3.472,.101);
      }
      light(d,0,8.8,2.17,6.6,r,stone,true);
      for(const s of [-1,1]){
        d.strip('bandStone',0x967b5d,[0,6.69],[s*2.77,4.57],r+.24,.163);
        d.box('bandStone',stone,s*2.62,2.31,r+.11,.29,4.62,.43);
        d.box('bandStone',stone,s*2.62,4.55,r+.16,.58,.21,.63);
      }
      d.box('bandStone',stone,0,.084,r+.82,4.39,.168,1.87);
    }
    for(const y of [19.2,27,33.3])light(d,0,y,1.45,3.52,r,stone,true);
    clock(d,0,39.92,r+.08);
    for(const sign of [-1,1]){
      d.arch('boards',0x30261c,sign*2.08,38.3,r+.071,.47,.83,.24,.072,stone,false);
      for(let k=0;k<4;k++)d.box('carvedStone',0x77604a,sign*4.12,41.46+k*.287,r+.06,
        1.23+k*.44,.31,.57+k*.215);
    }
    // Deep shadow behind the timber balustrade and a louvred spire dormer.
    // Twin arcades and turned stone balusters on the clock gallery.
    d.box('boards',0x372d28,0,44.15,r-.31,10,2.55,.68);
    for(const s of [-1,1]){
      const u=s*1.694;
      d.arch('boards',0x211d1d,u,43.5,r+.055,3.164,1.786,.415,.129,0x77675b,false);
      d.box('bandStone',0x978670,u,43.078,r+.374,3.34,.584,.317);
      d.box('carvedStone',0x5e5248,u,43.433,r+.403,3.404,.111,.383);
      for(const t of [-1,1]){
        const v=u+t*.726;
        d.ring('metal',0x463b34,v,43.096,r+.54,.243,.074,20);
        for(const q of [-1,1])d.strip('metal',0x715c47,[v,42.86],[v+q*.68,43.37],r+.553,.032);
      }
    }
    for(const u of [-3.327,0,3.327]){
      for(const [y,w,h] of [[43.55,.436,.139],[43.694,.292,.142],[44.208,.194,.926],
        [44.73,.262,.128],[44.84,.413,.097],[44.977,.483,.155]])
        d.box('carvedStone',0x8e7f70,u,y,r+.319,w,h,w);
    }
    for(let k=-6;k<=6;k++){
      const u=.498*k;
      d.box('carvedStone',0x715949,u,42.579,r+.227,.271,.303,.584);
      d.box('carvedStone',0x9e8d78,u,42.379,r+.179,.214,.112,.446);
    }
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const y=37.94+i*.763;
      d.box('dressedCourse',i%2?0xcab69f:0xb39b80,s*(i%2?4.827:4.619),y,r+.027,i%2?.365:.752,.729,.093);
    }
    d.quad('patinatedSheet',0x34544c,[-1.74,46.12,5.1],[1.74,46.12,5.1],[0,49.28,4.63],[0,49.28,4.63]);
    d.arch('boards',iron,0,46.26,5.135,1.11,1.63,.55,.088,0x25372f,true);
    for(const sign of [-1,1]){
      d.quad('patinatedSheet',0x26413c,[sign*1.74,46.12,5.1],[0,49.28,4.63],[0,48.34,3.48],[sign*1.42,46,3.52]);
      d.strip('metal',iron,[sign*1.74,46.08],[0,49.18],5.138,.112);
    }
    for(let k=0;k<7;k++)d.box('metal',0x493c32,0,46.31+k*.159,5.21,1.01,.067,.14);
    for(let i=-4;i<=4;i++){
      d.box('metal',iron,i*1.14,44.12,r+.28,.176,2.35,.47);
      d.box('metal',iron,i*1.14,42.26,r+.35,.31,.67,.59);
    }
    for(const s of [-1,1])d.box('metal',iron,0,44.13+s*1.08,r+.2,10.6,.19,.34);
    d.quad('patinatedSheet',copper,[-5.45,45.65,5.45],[5.45,45.65,5.45],[2.01,47,4.34],[-2.01,47,4.34]);
    for(const sign of [-1,1]){
      const corner=[sign*5.45,45.65,5.45];
      d.quad('patinatedSheet',copper,corner,[sign*2.01,47,4.34],[sign*4.34,47,2.01],[sign*4.34,47,2.01]);
    }
  }
  const west=elevation(b,wall(-19,0,pi/2));
  for(const s of [-1,1]){
    west.box('bandStone',stone,s*9.25,.74,0,8.5,1.48,.42);
    west.box('bandStone',stone,s*9.25,1.54,0,8.5,.19,.58);
    light(west,s*9.41,3.46,2.62,11.43,0,0xba997a,true);
  }
  // Small stair and stone corner strips on the tower's southern return.
  if(study){
    // The stair cap abuts the south wall. Trim its hidden return to keep
    // the top tread and the doorway into the tower clear.
    const stairCap={quad(m,c,...args){
      const face=args.slice(0,4),rim=[];
      for(let i=0;i<4;i++){
        const a=face[i],q=face[(i+1)%4];
        if(a[2]>=5)rim.push(a);
        if((a[2]>=5)!==(q[2]>=5)){
          const t=(5-a[2])/(q[2]-a[2]);
          rim.push(a.map((v,j)=>v+(q[j]-v)*t));
        }
      }
      for(let i=2;i<rim.length;i++)b.quad(m,c,rim[0],rim[i-1],rim[i],rim[i],args[4]);
    }};
    turn(stairCap,-20.15,5.11,[[11.75,1.3],[11.98,1.42,stone],
      [13.7,.12,iron,'patinatedSheet'],[14,.06,iron]],8);
    for(const y of [5.06,8.17,10.84])f.pane('glass',iron,-20.15,y,6.33,.31,.84);
    study.hall(b,polygon);
    study.furnishings(b);
  }else{
    turn(b,-20.15,5.11,[[0,1.3],[11.75,1.3,0xe3d7be,'render'],[11.98,1.42,stone],
      [13.7,.12,iron,'patinatedSheet'],[14,.06,iron]],8);
    for(const y of [2,5.06,8.17,10.84])f.pane('glass',iron,-20.15,y,6.33,.31,.84);
  }
  b.part(name+'.spire');
  steeple(b,x,0,46.24,5.14,23.66,study?.finishes);
  for(const u of [-4.31,4.31])for(const v of [-4.31,4.31]){
    turn(b,x+u,v,[[41.63,.61],[42,.81,stone],[42.22,1.193,0x796656],
      [42.41,1.25,0x514335],[42.66,1.16,0x897664],[43.01,1.14,0x9a8576],
      [43.16,1.23,0x574a41],[43.31,1.14,0x8c7768],[45.61,1.14,0x6b5a49],
      [45.8,1.224,0x85776a],[46,1.27,iron]],8,pi/8);
    for(let i=0;i<8;i++){
      const g=elevation(b,wall(x+u,v,i*pi/4));
      g.arch('boards',0x262221,0,43.42,1.064,.562,1.65,.295,.073,0x9b8c79,false);
      for(let j=0;j<5;j++)g.box('metal',0x63584d,0,43.63+j*.151,1.083,.57,.082,.071);
      g.box('carvedStone',0xa79681,0,43.401,1.086,.79,.122,.172);
    }
    steeple(b,x+u,v,46,1.22,7.78,study?.finishes);
  }
}

function casement(f,x,y,w,h,z,trim){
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

export function buildPalac(batch){
  const [a,q]=lines[86].line;
  palace(local(batch,edge(a,q)),Math.hypot(q[0]-a[0],q[1]-a[1]));
}

export function museumReturns(batch){
  const b=local(batch,edge(...lines[88].line)),w=Math.hypot(...lines[88].line[0].map((x,i)=>x-lines[88].line[1][i]));
  const f=elevation(b);
  attic(b,w,4,false);
  // No. 88 shares the crest, but has its own three draped panels over
  // brown transomed windows (PO-WM-86568983). Retain the townhouse shell.
  for(let i=0;i<3;i++){
    const x=(i+.5)*w/3;
    for(let j=-1;j<=1;j++)f.box('joinery',0x654333,x+j*.632,6.727,.11,.053,2.34,.056);
    for(let j=-2;j<=2;j++)f.box('joinery',0x694533,x,6.728+j*.458,.113,1.35,.044,.06);
    const swag=t=>[x+.866*t,8.25+.388*t*t];
    for(let j=-8;j<8;j++){
      const p=swag(j/8);
      f.strip('carvedStone',0xb39d80,p,swag((j+1)/8),.158,.091);
      f.box('carvedStone',0xd7c4aa,p[0],p[1]-.094,.117,.059,.149,.082);
    }
    for(const s of [-1,1]){
      f.box('carvedStone',0xc9b495,x+s*.876,8.414,.096,.125,.768,.171);
      f.ring('carvedStone',0xaa9376,x+s*.876,8.647,.196,.091,.06,14);
    }
  }
  for(const x of [1.41,3.77]){
    casement(f,x,1.44,1.167,1.92,.042,0xd6c4ac);
    for(let j=-3;j<=3;j++)f.box('metal',iron,x+j*.162,2.42,.204,.021,1.89,.027);
  }
  // The arch at 88 is the only doorway on this short frontage.
  f.arch('boards',0x37271e,w*.81,.09,.29,2.08,3.77,1.02,.172,0xd4c09c,false);
  for(let j=-5;j<=5;j++)f.box('joinery',0x73603c,w*.81+j*.18,1.46,.36,.037,2.73,.071);
  f.box('joinery',0xb58a5d,w*.81,2.7,.34,2.05,.096,.115);
  // Open segmental arches with a tapered bracket under each spring.
  for(let j=0;j<=6;j++){
    const x=j*w/6;
    for(let k=0;k<5;k++){
      const d=.124+.057*k;
      f.box('carvedStone',0xd6c2a2,x,9.192+.119*k,d,.162+.041*k,.128,d*2);
    }
    if(j<6){
      const p=t=>[x+w/6*t,9.74+.29*Math.sin(t*pi),.724];
      for(let i=0;i<12;i++){
        const a=p(i/12),q=p((i+1)/12);
        f.quad('carvedStone',0x95795a,a,q,[q[0],q[1],0],[a[0],a[1],0],[.86,.86,.44,.44]);
        f.quad('carvedStone',0xe7d8b8,a,q,[q[0],10.24,.724],[a[0],10.24,.724]);
      }
    }
  }
  f.box('bandStone',0xd2b490,w/2,10.241,.33,w,.354,.8);
  const r=elevation(batch,edge(...lines[84].line));
  // The grey panels continue almost to the cornice. They are confined
  // to the three bays on this chord, with a white dividing pier.
  const length=Math.hypot(...lines[84].line[0].map((v,i)=>v-lines[84].line[1][i]));
  for(let i=0;i<3;i++){
    const x=(i+.5)*length/3;
    r.pane('skim',0x938d88,x,8.494,.269,2.406,1.338);
    r.pane('skim',0x938d88,x,4.617,.248,2.406,.605);
    for(const s of [-1,1])r.box('joinery',0x693d2a,x+s*.703,6.31,.104,.066,2.34,.043);
    r.box('joinery',0x693d2a,x,6.31,.101,.072,2.342,.056);
    for(let j=-2;j<=2;j++)r.box('joinery',0x633a26,x,6.311+j*.48,.11,1.471,.059,.05);
  }
  // PO-WM-56824210 shows a full-height break interrupting both orders
  // and a separate, much shorter vent above. Leave both open to the rear.
  const mid=length/2;
  // Keep one wash over the whole upper wall. Restarting the box gradient
  // beside the high slot draws a bright horizontal joint through the plaster.
  function wallBlock(x,w,lo,hi){
    const l=x-w/2,h=x+w/2,tint=y=>.77+.23*(y-8.544)/6.448;
    r.quad('render',chalk,[l,lo,.01],[h,lo,.01],[h,hi,.01],[l,hi,.01],
      [tint(lo),tint(lo),tint(hi),tint(hi)]);
    r.pane('render',chalk,x,(lo+hi)/2,-.45,w,hi-lo,[tint(lo),tint(lo),tint(hi),tint(hi)]);
    for(const u of [l,h])r.quad('render',chalk,[u,lo,-.45],[u,lo,.01],[u,hi,.01],[u,hi,-.45],
      [tint(lo),tint(lo),tint(hi),tint(hi)]);
    for(const y of [lo,hi])r.quad('render',chalk,[l,y,-.45],[h,y,-.45],[h,y,.01],[l,y,.01]);
  }
  wallBlock(mid,length,8.544,9.837);
  wallBlock(mid,length,12.218,13.637);
  wallBlock(mid,length,13.964,14.992);
  for(const s of [-1,1]){
    const width=mid-.308,x=mid+s*(mid-width/2);
    wallBlock(x,width,9.837,12.218);
    wallBlock(mid+s*(mid+.385)/2,mid-.385,13.637,13.964);
    r.box('skim',0x9b917f,x,11.044,.012,width,2.343,.104);
    r.box('bandStone',0xc9bda5,x,11.039,.056,width,.126,.32);
    const pier=mid+s*(mid-.263);
    r.box('carvedStone',0xb4a38c,pier,13.574,.036,.46,2.629,.12);
    r.pane('skim',0x776f66,pier,13.574,.099,.351,2.562);
    for(let j=0;j<12;j++)r.ring('skim',chalk,pier,12.477+j*.204,.106,.075,.029,8);
    for(let j=0;j<8;j++)for(const y of [9.91,11.143]){
      const u=x+(j-3.5)*width/8;
      r.arch('skim',0x70665c,u,y,.083,.326,.97,.16,.046,chalk,false);
      r.box('carvedStone',0xd4c8b5,u-.24,y+.436,.154,.126,.836,.314);
      r.box('carvedStone',0xf1dfc2,u-.24,y+.813,.179,.21,.087,.361);
    }
  }
  for(const y of [9.837,12.234,14.979])r.box('bandStone',0xc9bda5,mid,y,.056,length,.126,.32);
}

function belfry(b,z){
  const dark=0x363636,metal='metal',r=1.33;
  turn(b,0,z,[[17.3,1.51],[21.04,1.51,0x6c5042,metal],[21.13,1.83,dark,metal],
    [21.34,1.83,iron,metal],[21.46,1.48,0x927761,metal],[21.5,0,iron,metal]]);
  for(let i=0;i<8;i++){
    const a=(i+.5)*pi/4,x=r*Math.sin(a),v=z+r*Math.cos(a);
    turn(b,x,v,[[21.45,.129],[21.62,.135,dark,metal],[21.77,.087,0x9b836a,metal],
      [23.48,.089,dark,metal],[23.63,.16,dark,metal],[24.01,.137,0xb49c73,metal]]);
    const f=elevation(b,wall(0,z,-i*pi/4));
    // PO-WM-186273092. A continuous pierced apron connects the capitals
    // to the octagonal eaves. Chamfer the reveals on both sides so the
    // openings on the far side remain legible from the school courtyard.
    const head=(j,r,d)=>[r*Math.cos(j*pi/20),23.21+.94*r*Math.sin(j*pi/20),d];
    for(let j=0;j<20;j++){
      for(const [d,c] of [[1.245,0x584d47],[1.134,0x292326]]){
        const a=head(j,.419,d),q=head(j+1,.419,d);
        f.quad(metal,c,a,q,[q[0],23.962,d],[a[0],23.962,d]);
      }
      f.quad(metal,0x393437,head(j,.419,1.134),head(j+1,.419,1.134),
        head(j+1,.419,1.245),head(j,.419,1.245));
      for(const [u,v,d,e,c] of [[.419,.429,1.245,1.273,0x746c62],
        [.429,.464,1.273,1.278,0x93897a],[.464,.474,1.278,1.245,0x6c5c50]])
        f.quad(metal,c,head(j,u,d),head(j+1,u,d),head(j+1,v,e),head(j,v,e));
    }
    f.box(metal,0x5a5049,0,23.902,1.236,1.054,.092,.176);
    for(const s of [-1,1]){
      f.box(metal,0x685f55,s*.458,23.593,1.19,.086,.764,.118);
      f.box(metal,0x968575,s*.46,23.236,1.232,.168,.086,.173);
      f.strip(metal,0x908174,[0,23.68],[s*.41,23.766],1.261,.028);
    }
  }
  // Swollen lower cap under a slender folded needle. The ribs run on
  // the hips of the eight copper sheets through the two changes in pitch.
  const roof=[[23.96,0],[23.96,1.61,dark,metal],[24.12,1.83,iron,metal],
    [24.18,1.84,0x706966,metal],[24.67,1.34,0x433c39,metal],[24.74,1.38,0x746b64,metal],
    [24.8,1.23,dark,metal],[24.94,1.25,0x433d38,metal],[25.11,1.19,0x4a4743,metal],
    [25.32,1.05,0x585755,metal],[25.5,.844,0x65615a,metal],[25.65,.769,iron,metal],
    [25.78,.99,dark,metal],[25.88,.91,dark,metal],[26.08,.55,0x70624e,metal],
    [28.75,.057,dark,metal]];
  turn(b,0,z,roof);
  for(let i=0;i<8;i++){
    const d=elevation(b,wall(0,z,(i+.5)*pi/4));
    for(let j=3;j<roof.length;j++){
      const [y,r]=roof[j-1],[h,s]=roof[j];
      const p=(u,v,w)=>[u,v,w+.009];
      for(const k of [-1,1])d.quad(metal,0x807971,p(0,y,r),p(k*.031,y,r-.021),
        p(k*.031,h,s-.021),p(0,h,s));
    }
  }
  turn(b,0,z,[[28.75,.057],[28.82,.13,0x908778,metal],[28.95,.214,gold,metal],
    [29.04,.214,0xe5daca,metal],[29.17,.051,gold,metal],[30.24,.046,0xb2aaa1,metal],
    [30.32,.092,gold,metal],[30.38,.042,0xe8d4a7,metal],[32.16,.045,0xbaab93,metal],[32.32,0,gold,metal]]);
  for(let i=0;i<2;i++){
    const d=elevation(b,wall(0,z,i*pi/2));
    const ray=j=>[Math.sin(j*pi/8)*(j%2?.15:.36),32.16+Math.cos(j*pi/8)*(j%2?.15:.36),.009];
    for(let j=0;j<16;j++)d.quad('metal',0xe2b54f,[0,32.16,0],ray(j),ray(j+1),ray(j+1));
  }
}

function framed(f,x,y=2.79){
  casement(f,x,y,1.13,2.48,.012,chalk);
  f.box('bandStone',chalk,x,y+2.89,.1,2.15,.136,.32);
  // The projecting triangular hood is closed below and has a shadow
  // gap under its coping (PO-WM-109479227).
  for(const s of [-1,1]){
    const a=x+s*1.09;
    f.quad('render',0xf4d38d,[x,y+2.93,.071],[a,y+2.93,.071],[x,y+3.42,.071],[x,y+3.42,.071]);
    for(const [v,c] of [[.0,0xe2caa1],[.084,chalk]]){
      const p=(u,k,z)=>[u,y+k+v,z];
      f.quad('carvedStone',c,p(a,2.935,.31),p(x,3.425,.31),p(x,3.51,.31),p(a,3.02,.31));
      f.quad('bandStone',c,p(a,2.935,.04),p(x,3.425,.04),p(x,3.425,.31),p(a,2.935,.31));
      f.quad('bandStone',c,p(a,3.02,.04),p(x,3.51,.04),p(x,3.51,.31),p(a,3.02,.31));
    }
    f.box('carvedStone',0xffefc8,x+s*.72,y+2.622,.089,.172,.36,.238);
    f.box('bandStone',chalk,x+s*.72,y+2.774,.145,.246,.104,.269);
    f.box('bandStone',0xe2c79e,x+s*.645,y+1.24,.133,.044,2.515,.095);
  }
  f.box('bandStone',stone,x,y+3.18,.178,.18,.32,.176);
  lattice(f,x,y+.04,1.08,2.37);
}

function lattice(f,x,y,w,h){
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

export function buildTrojica(batch){
  const id='landmark.sk.presov.trojica', b=local(batch,wall(-6.67,-68.49,-.361)),f=elevation(b);
  const ochre=0xf3c266,trim=0xffedc0,red=0xac532f;
  const plan=[[-10.6,0],[-10.6,29],[-7.4,29],[-7.4,34.5],[-3.3,38.3],[3.3,38.3],[7.4,34.5],[7.4,27.4],[10.6,27.4],[10.6,0]];
  b.part(id+'.nave');
  for(let i=0;i<plan.length;i++){
    // The nave plane carries on across the setback to the choir. The
    // 3.2 m difference in half-width lifts its eave about 2.1 m (186273092).
    const lift=i>=2&&i<=6?2.1:0,h=13.16+lift;
    const a=plan[i],q=plan[(i+1)%plan.length];
    // The north edge runs east to west. The inscription on node
    // 10558800476 falls 1.16 m west of the local origin.
    const opening=i===0?[(q[1]-a[1])*2.5/4,1.06]:i===9?[a[0]+1.16,1.61]:null;
    const {f:d,w}=face(b,a,q,h,ochre,trim,opening,true);
    if(i===9)northPortal(d,opening[0]);
    for(const x of [.21,w-.21]){
      d.box('render',0xeab159,x,6.9+lift/2,.079,.39,11.38+lift,.172);
      d.box('bandStone',trim,x,12.54+lift,.128,.61,.26,.315);
    }
    if(i===0||i===8||i===9){
      const bays=i===8?3:4;
      for(let k=0;k<bays;k++){
        const x=w*(k+.5)/bays;
        light(d,x,9.36,1.38,1.97,0,trim);
        if(i===0&&k===2){
          schoolPortal(d,x);
        }else if(i!==9||k===0||k===bays-1)framed(d,x);
        if(k&&i!==8&&!(i===9&&k===2))d.box('render',0xedb65d,w*k/bays,6.91,.019,.43,11.8,.162);
      }
    }else if(w>4){
      light(d,w/2,9.13,1.44,1.13,0,trim);
      if(i===4){
        d.pane('metal',0x493836,w*.41,.54,.121,.64,.71);
        for(let j=-2;j<=2;j++)d.box('metal',iron,w*.41+j*.12,.54,.164,.034,.72,.064);
      }
      if(i>=4)framed(d,w/2);
      else {
        d.arch('glass',0x364348,w/2,2.8,.021,1.14,3.85,.57,.088,trim,false);
        lattice(d,w/2,2.92,1.08,3.22);
        d.box('carvedStone',trim,w/2,2.781,.071,1.52,.14,.22);
      }
    }
    for(const [level,pitch,depth] of [[1.113,.055,.185],[12.44,.082,.134],[12.584,.039,.178]])
      course(d,trim,w/2,level+(level>2?lift:0),w,pitch,depth*2,level<2?opening:null);
    if(i===0||i===8){
      const n=i===8?3:4;
      for(let j=1;j<n;j++){
        const u=w*j/n;
        d.box('carvedStone',trim,u,12.36,.127,.764,.18,.318);
        d.box('carvedStone',0xe8b667,u,12.18,.105,.626,.196,.273);
        d.box('bandStone',trim,u,1.264,.129,.588,.209,.272);
      }
    }
    // Gutter, offset shoes and bands at the rainwater connections.
    d.box('metal',0x793c27,w/2,h-.16,.28,w,.14,.155);
    d.box('metal',0x744636,.013,.64,.22,.143,1.28,.152);
    for(let j=0;j<(lift?7:6);j++)d.box('metal',0x744636,0,1.33+j*2.02,.22,.157,.064,.16);
    d.box('metal',red,0,6.45+lift/2,.22,.089,12.9+lift,.101);
    const ridge=k=>[0,20.14,k>0&&k<9?30.47:6.4];
    const A=[a[0],h,a[1]],B=[q[0],h,q[1]],C=ridge(i+1),D=ridge(i);
    if(i===1||i===7){
      const high=i===1?B:A,low=i===1?A:B;
      const base=[...high];
      high[1]+=2.1;
      f.quad('render',ochre,low,base,high,high);
      const u=i===1?0:w;
      d.strip('metal',0x8c4129,[u,h],[w-u,h+2.1],.143,.119);
    }
    f.quad('standing',0xa34029,A,B,C,D);
    // Folded seams run up the slope. Stop each one at the ridge or hip.
    const run=(C[0]-A[0])*(B[0]-A[0])/w+(C[2]-A[2])*(B[2]-A[2])/w;
    const back=(D[0]-A[0])*(B[0]-A[0])/w+(D[2]-A[2])*(B[2]-A[2])/w;
    const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
    const lip=([x,y,z])=>[x,y+.026,z];
    for(let k=.293;k<w;k+=.544){
      const a=mix(A,B,k/w);
      const t=k<back?mix(A,D,k/back):k>run?mix(B,C,(w-k)/(w-run)):mix(D,C,(k-back)/(run-back||1));
      f.quad('standing',0x943d27,a,t,lip(t),lip(a));
    }
    d.box('metal',0x692b18,w/2,h-.32,.314,w,.087,.13);
  }
  b.part(id+'.lantern');
  belfry(b,27.1);
  b.part(id+'.vestry');
  const annex=[[6.9,38.3],[10.42,38.3],[10.42,27.5],[6.9,27.5],[3.3,34],[3.3,38.3]];
  for(let i=0;i<annex.length;i++){
    const {f:d,w}=face(b,annex[i],annex[(i+1)%annex.length],6.38,ochre,trim,null,true);
    d.box('metal',0x873726,w/2,6.29,.291,w,.158,.165);
    d.box('bandStone',0xc79b65,w/2,6.077,.174,w,.137,.382);
    d.box('bandStone',0xf9db9b,w/2,5.966,.161,w,.069,.34);
    d.box('metal',0x58483e,w/2,1.033,.144,w,.072,.095);
    if(i===1){
      d.box('metal',0x95442d,0,3.19,.183,.117,6.38,.117);
      for(const y of [.48,2.4,4.42,6.24])d.box('metal',0x713720,0,y,.183,.16,.066,.16);
    }
    for(const x of i===1?[2.76,8.08]:i===0?[1.17]:[]){
      d.pane('glass',0x384042,x,4.066,.029,1.1,2.51);
      for(const s of [-1,1]){
        const u=x+s*.553;
        d.quad('carvedStone',0xe8cca1,[u,2.811,.032],[u+s*.059,2.811,.146],
          [u+s*.059,5.321,.146],[u,5.321,.032]);
      }
      d.box('metal',0x8d7762,x,2.771,.143,1.341,.039,.194);
      for(const sign of [-1,1])d.box('carvedStone',chalk,x+sign*.61,4.066,.047,.123,2.71,.14);
      for(const y of [2.756,5.385])d.box('carvedStone',chalk,x,y,.059,1.34,.136,.157);
      lattice(d,x,2.811,1.073,2.477);
    }
    if(!i){
      d.ring('glass',iron,.235,4.54,.09,.068,.145);
      d.ring('carvedStone',trim,.235,4.54,.12,.173,.065);
    }
  }
  // PO-WM-109479227. The south face rises to a point just above the
  // neighbouring grille. The east slope turns onto a short pitched ridge.
  const a=[3.09,6.41,38.53],b0=[10.69,6.41,38.53],c=[10.69,6.41,27.26],d=[3.09,6.41,27.26];
  const p=[6.71,9.22,36.08],q=[6.68,8.82,30.42];
  const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
  const raised=([x,y,z],h)=>[x,y+h,z];
  function seam(u,v){
    f.quad('standing',0x7c3324,u,v,raised(v,.031),raised(u,.031));
  }
  function sheets(left,right,head,tail,n){
    for(let i=0;i<n;i++){
      const u=mix(left,right,i/n),v=mix(left,right,(i+1)/n);
      const top=mix(head,tail,i/n),end=mix(head,tail,(i+1)/n);
      f.quad('standing',i%4?0xb45134:0xb95638,u,v,end,top);
      seam(u,top);
      for(const t of [.34,.68]){
        const l=mix(u,top,t),r=mix(v,end,t);
        f.quad('standing',0x903e28,l,r,raised(r,.017),raised(l,.017));
      }
    }
    seam(right,tail);
  }
  sheets(a,b0,p,p,16);
  sheets(b0,c,p,q,23);
  sheets(c,d,q,q,16);
  sheets(d,a,q,p,23);
  for(const [u,v] of [[a,p],[b0,p],[c,q],[d,q],[p,q]]){
    const k=.074/Math.hypot(v[0]-u[0],v[2]-u[2]);
    for(const s of [-1,1]){
      const edge=t=>[t[0]+s*k*(v[2]-u[2]),t[1]+.012,t[2]-s*k*(v[0]-u[0])];
      f.quad('standing',0xa6452b,edge(u),edge(v),raised(v,.085),raised(u,.085));
    }
  }
}
