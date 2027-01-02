import {applyPresovGlass} from '../materials/presov.js';
import {construction} from './batch.js';
import {churchFinishes} from '../materials/church.js';
import {north as northWing} from './mikulas-north.js';
import {tower} from './mikulas-tower.js';
import {hall,piercedWall,furnishings} from './mikulas-interior.js';
import {stNicholasSurfaces} from '../materials/st-nicholas.js';
import {elevation,hip,turn,wall} from './stonework.js';
import {chalk,course,door,face,gold,iron,light,local,stone} from './presov-masonry.js';
import {southPortal} from './presov-portals.js';
import {stNicholasFrame} from './mikulas-frame.js';

const pi=Math.PI,tau=pi*2,copper=0x477871,clay=0x813328;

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
function steeple(b,x,z,y,r,h){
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
      }
    }
  }
  turn(b,x,z,[[y+h,.056],[y+h+.18,.16,gold],[y+h+.46,.05,gold],[y+h+1,.035,iron]],8,pi/8);
  const f=elevation(b);
  f.box('metal',iron,x,y+h+.96,z,.06,.73,.06);
  f.box('metal',iron,x,y+h+1.08,z,.58,.066,.082);
}

export function buildStNicholasCoCathedral(input,{southDoorOpen=false}={}){
  const batch=stNicholasSurfaces(input);
  const name='landmark.sk.presov.mikulas';
  const b=local(batch,stNicholasFrame.toSite),f=elevation(b);
  b.part(name+'.hall');
  const h=17.7;
  {
    const westWall=elevation(b,wall(-19,0,pi/2));
    piercedWall(westWall,-13.5,-5,h,[[-9.41,3.46,2.62,11.43]]);
    piercedWall(westWall,5,13.5,h,[[9.41,3.46,2.62,11.43]]);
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
  }
  // Let the mipmapped clay texture carry the fine tile courses. Reserve
  // geometry for the heavier ridge tiles and the zinc gutter at each eave.
  for(let j=0;j<75;j++){
    for(let k=0;k<6;k++){
      const p=(u,t)=>[-18+.4*j+u,29+.137*Math.sin(t*pi/6),.162*Math.cos(t*pi/6)];
      f.quad('clay',j%3?0x91402a:0xa4492e,p(0,k),p(.398,k),p(.398,k+1),p(0,k+1));
    }
  }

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
  {
    const d=elevation(b,wall(0,13.5,0));
    for(const [y,w,t] of [[.76,1.52,.27],[1.61,.18,.42],[h-.36,.26,.38],[h-.12,.18,.57]])
      course(d,stone,-3,y,32,w,t,y<2?[-5.27,2.37]:null);
    // The southern recess continues above the paired doors into the oratory.
    const holes=[[-5.27,0,4.74,15.41,2.79,0]];
    for(const x of [-9.7,2.5,8.6]){
      holes.push([x,3.4,2.78,11.62]);
      light(d,x,3.4,2.78,11.62,0,0xb5916d,true);
    }
    piercedWall(d,-19,13,h,holes);
    // Leave the bay into the porch free.
    for(const x of [-18.9,-12.8,-.6,5.5,11.6]){
      d.box('bandStone',0xb19873,x,7.76,.57,1.04,15.52,1.31);
      for(let k=0;k<4;k++)d.box('bandStone',stone,x,1.54+k*4.55,.62,1.18,.22,1.57);
      d.quad('bandStone',stone,[x-.52,15.5,1.23],[x+.52,15.5,1.23],[x+.52,16.8,0],[x-.52,16.8,0]);
    }
  }
  f.box('metal',0x6d6657,-3,h-.09,13.87,32.28,.19,.18);
  for(const x of [-18.16,10.86]){
    f.box('metal',0x82715f,x,8.89,13.68,.144,17.44,.142);
    f.box('metal',iron,x,1.06,13.68,.198,2.12,.196);
    for(let j=0;j<8;j++)f.box('metal',iron,x,j*2.03+1.87,13.68,.223,.065,.197);
  }
  b.part(name+'.chancel');
  // Walk one continuous eave, clockwise from the south side. Separate
  // eastern hips spring from the same valley, above a closed wall return.
  const polygon=[[13,13.5],[20.14,13.5],[23.18,9.35],[23.18,4.84],[25.55,2.42],
    [25.55,-1.85],[22.81,-6.51],[17.82,-9.59],[15.78,-12.81],[13,-13.5]];
  const south=[17.81,24.04,8.78],central=[18.83,25.82,-1.05];
  const valley=[13,25.25,4.59];
  const eave=i=>[polygon[i][0],h,polygon[i][1]];
  for(let i=0;i<3;i++){
    const a=polygon[i],q=polygon[i+1],{f:d,w}=face(b,a,q,h,chalk,stone,null,false,piercedWall);
    if(w>3.7)light(d,w/2,3.08,Math.min(2.84,w*.56),11.64,0,0x986c4c,true);
    if(i>0){
      d.box('dressedCourse',stone,.08,7.78,.51,.98,15.56,1.38);
      for(let j=0;j<5;j++)d.box('bandStone',0xa58667,.08,1.21+j*3.45,.49,1.06,.17,1.51);
      d.quad('patinatedSheet',0x688577,[-.47,15.55,1.34],[.63,15.55,1.34],[.63,16.65,0],[-.47,16.65,0]);
      d.box('metal',0x706553,.72,7.5,.16,.097,15,.095);
    }
    const peak=south;
    f.quad('clay',clay,eave(i),eave(i+1),peak,peak);
    d.box('metal',0x615347,w/2,h-.04,.24,w,.152,.126);
  }
  const ridge=[11.88,29.02,0];
  // The detailed roof closes against the stepped choir instead of a third high hip.
  for(const [a,b,c] of [[eave(3),central,valley],[valley,south,eave(3)],[eave(0),south,valley],
    [ridge,valley,central],[ridge,eave(0),valley]]){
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
  northWing(b,polygon,light);
  b.part(name+'.porch');
  // One high, five-light south entrance bay. The sill, masonry spandrel,
  // round oculus and single door are visible together in PO-WM-153985168.
  const bay=elevation(b,wall(-5.27,17.63));
  {
    for(const sign of [-1,1])bay.box('render',chalk,sign*3.33,8.86,-2.15,.726,17.72,4.3);
    // Meet the inlaid nave pavement at z=13.45. A 120 mm overlap
    // between coplanar top faces made a black line across the sill.
    bay.box('bandStone',stone,0,.12,-2.09,6,.24,4.18);
    piercedWall(bay,-3,3,6.14,[[0,0,4.58,5.31,1.83,0]],.64);
    piercedWall(bay,-3,3,17.72,[[0,7.76,3.19,8.22,3.19*.59,5]],.64,6.14);
  }
  hip(bay,'clay',0x843122,0,-2.17,7.78,5.06,17.72,2.79,2.08);
  bay.box('metal',0x59443b,0,17.77,.338,7.88,.155,.18);
  bay.box('bandStone',stone,0,17.61,0,7.81,.19,.58);
  {
    // Recess the same pair of leaves between the two porch faces. The
    // photographed outer step is 20 mm above the inner pavement.
    const course=(x,y,w,h)=>bay.box('dressedCourse',0xd4b697,x,y,-.15,w,h,.46);
    for(const s of [-1,1])course(s*2.145,1.505,1.82,3.01);
    course(0,5.175,6.11,4.33);
    course(0,.13,2.47,.26);
  }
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
  // Swing the west leaf into the porch. The carved face, reverse and
  // hardware share a hinge and clear the same route as the inner doors.
  const front=(x,y,d)=>bay.point(-1.174+(d-.212),y,.212-(x+1.174));
  const swing=southDoorOpen?elevation(b,front):null;
  southPortal(bay,swing);
  {
    // Plain reverse inferred from the external joinery. No evidence
    // for the detail on the concealed faces.
    b.part(name+'.porch.leaves');
    const inner=elevation(b,wall(-5.27,17.63,pi));
    inner.arch('varnishedWood',0x382124,0,3.01,.39,2.47,1.211,1.21,.09,stone,false);
    inner.box('varnishedWood',0x382124,0,3.01,.392,2.55,.128,.138);
    for(const s of [-1,1]){
      inner.box('varnishedWood',0x382124,s*1.21,1.635,.19,.134,2.75,.543);
      const face=swing&&s>0?elevation(b,(x,y,d)=>front(-x,y,-d)):inner;
      face.box('varnishedWood',0x382124,s*.618,1.635,-.075,1.234,2.75,.268);
      face.box('varnishedWood',0x382124,s*.599,1.635,.069,1.117,2.617,.022);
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
  {
    tower(b);
    b.part(name+'.tower');
  }
  for(let j=0;j<4;j++){
    const d=elevation(b,wall(x,0,pi*j/2));
    for(const [y,th,depth] of [[.6,1.2,.18],[17.4,.23,.29],[26,.24,.25],[32.2,.37,.45],[37.6,.31,.32],[42.2,.3,.43],[42.6,.36,.73],[45.5,.37,.89]])
      if(y<2&&(j===1||j===3)){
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
  {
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
    hall(b,polygon);
    furnishings(b,southDoorOpen);
  }
  b.part(name+'.spire');
  steeple(b,x,0,46.24,5.14,23.66);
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
    steeple(b,x+u,v,46,1.22,7.78);
  }
}

// Paving records the edges around the church in the town. The site frame,
// sculpture, altar fields and furniture are identical in the Lab.
export function assembleLandmark(root,{materials=true,collect,redraw,southDoorOpen=false}={}){
  root.name||='St Nicholas';
  const batch=construction();
  buildStNicholasCoCathedral(collect?collect(batch):batch,{southDoorOpen});
  batch.finish(root,null,{label:root.name});
  applyPresovGlass(root);
  return {root,dispose:materials?churchFinishes('presov',root,stNicholasFrame.toLocalGeometry,redraw):undefined};
}
