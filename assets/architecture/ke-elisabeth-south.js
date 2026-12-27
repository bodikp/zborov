// The southern porch has its own gable in front of the higher transept.
// See KE-WM-25282218, KE-WM-73485574 and the close view KE-WM-11119443.
import {identify} from './ke-elisabeth-parts.js';
import {turn} from './stonework.js';
import {moulding,floralBoss,cuspedArch,drapedFigure,piercedDiamond,fourLightHead} from './gothic.js';

const stone='carvedStone',pale=0xded4bf,base=0xa99883,trim=0xeee4cd,pi=Math.PI;
const part=(b,s)=>identify(b,'exterior.transept.south.'+s);

function pinnacle(batch,f,u,y,d,h){
  const [x,,z]=f.point(u,y,d);
  const r=Math.min(.219,.117*h);
  turn(batch,x,z,[[0,1.1],[.088,1.13,base],[.15,1.32,trim],[.22,.89,pale],
    [.746,.296,pale],[.79,.53,base],[.855,.481,trim],[.92,.181,pale],[1,.013,base]]
    .map(([v,w,c])=>[y+v*h,r*w,c,stone]),4);
  for(let i=0;i<5;i++){
    const v=y+h*(.253+i*.109),w=r*(1.082-i*.114);
    for(const sign of [-1,1]){
      f.strip(stone,pale,[u+sign*w*.47,v],[u+sign*w*1.14,v+h*.044],d+.032,r*.327);
      f.box(stone,trim,u+sign*w,v+.045*h,d+.024,r*.386,.041*h,r*.622);
    }
  }
  floralBoss(f,stone,trim,u,y+.832*h,d+r*.42,.79*r,5);
}

// The three horizontal registers have separate stone backs. Build the
// lower intersecting circles, two cusped arches and the pair of leaves
// behind the central figure instead of extending the west lancets.
export function southGable(batch,f){
  const spring=22.72,peak=29.218,w=3.108;
  part(batch,'gable');
  f.quad('bandStone',base,[-4.14,23,.032],[4.14,23,.032],[0,29.832,.032],[0,29.832,.032]);
  f.quad('bandStone',0x786f61,[-w,spring,.171],[w,spring,.171],[0,peak,.171],[0,peak,.171]);
  for(const [y,b,depth] of [[22.639,6.479,.388],[23.845,5.02,.291],[25.86,3.33,.273]]){
    f.box(stone,base,0,y-.068,.171,b,.138,depth);
    f.box(stone,pale,0,y,.335,b+.044,.084,depth);
  }
  for(const side of [-1,1]){
    const a=[side*w,spring],b=[0,peak];
    const slope=t=>[a[0]*(1-t),a[1]+(b[1]-a[1])*t];
    f.strip(stone,base,a,b,.218,.398);
    moulding(f,stone,trim,slope,.372,.098,2);
    moulding(f,stone,pale,t=>[side*(w-.224)*(1-t),spring+(peak-spring-.416)*t],.33,.062,2);
    for(let j=0;j<13;j++){
      const [u,v]=slope(.05+j*.072);
      f.strip(stone,base,[u,v],[u+.236*side,v+.264],.311,.11);
      floralBoss(f,stone,j%3?pale:base,u+.209*side,v+.212,.329,.127,5);
    }
  }
  part(batch,'gable.tracery');
  for(let i=-2;i<=2;i++){
    const x=i*1.047;
    moulding(f,stone,pale,t=>[x+.613*Math.cos(2*pi*t),23.247+.512*Math.sin(2*pi*t)],.423,.051,24);
    for(const sign of [-1,1]){
      const curve=t=>[x+sign*(.265+.185*Math.cos(t*pi*1.199)),23.224+.211*Math.sin(t*pi*1.199)];
      moulding(f,stone,trim,curve,.423,.044,10);
    }
    if(i)f.box(stone,pale,x,23.26,.396,.064,.83,.131);
  }
  for(const sign of [-1,1]){
    const u=sign*.779;
    cuspedArch(f,u,24.01,.43,1.415,1.196,.067,5,trim);
    for(const side of [-1,1]){
      const stem=t=>[u+side*.626*t*t,25.816-.845*Math.sqrt(t)];
      moulding(f,stone,pale,stem,.438,.063,12);
      const lobe=t=>[u+side*(.287+.189*Math.cos(t*pi)),25.623-.196*Math.sin(t*pi)];
      moulding(f,stone,pale,lobe,.402,.047,10);
    }
    cuspedArch(f,sign*1.939,23.876,.416,.752,.543,.049);
    for(const side of [-1,1]){
      const leaf=t=>[sign*.631+side*.462*Math.sin(pi*t),25.932+.907*t];
      moulding(f,stone,pale,leaf,.446,.064,14);
    }
    const top=t=>[sign*(.055+.891*t*t),28.725-2.267*t];
    moulding(f,stone,trim,top,.412,.061,12);
  }
  part(batch,'gable.pinnacles');
  for(const sign of [-1,1]){
    const u=sign*1.541;
    f.box(stone,pale,u,24.291,.357,.185,3.372,.308);
    f.box(stone,base,u,26.406,.367,.344,1.13,.382);
    for(const s of [-1,1])f.box(stone,trim,u+s*.111,26.412,.567,.083,1.048,.113);
    for(const v of [22.68,24.92,25.907,26.955]){
      f.box(stone,pale,u,v,.44,.389,.122,.31);
      floralBoss(f,stone,trim,u,v-.062,.606,.113,6);
    }
    pinnacle(batch,f,u,26.99,.46,2.116);
    // Keep the outer shafts clear of the upper register.
    for(const [d,x,y,h] of [[.641,3.392,24.78,2.986],[.475,3.966,23.691,2.372]]){
      f.box('bandStone',pale,sign*x,(y+22.652)*.5,d*.5,.442,y-22.652,d);
      for(const dx of [-.154,0,.154]){
        f.box(stone,trim,sign*x+dx,(y+22.313)*.5,d+.039,.104,y-22.313,.146);
      }
      pinnacle(batch,f,sign*x,y,d-.103,h);
    }
  }
  pinnacle(batch,f,0,29.061,.301,1.259);
  part(batch,'gable.statue');
  f.box(stone,pale,0,23.823,.457,.129,2.39,.293);
  f.box(stone,trim,0,27.924,.392,.174,1.787,.267);
  f.box(stone,pale,0,25.056,.55,.424,.14,.656);
  drapedFigure(batch,f,0,25.131,.609,1.248,6,false,true);
  const [x,,z]=f.point(0,0,.527);
  turn(batch,x,z,[[26.384,.138],[26.492,.325,base,stone],[26.632,.308,trim,stone],
    [26.882,.201,pale,stone],[27.293,.078,base,stone]],6);
  floralBoss(f,stone,trim,0,26.668,.779,.182);
}

// KE-WM-73485574 resolves six blind heads below the coping and two
// stacked niches at either side. The four glass lights sit inside a
// separate stepped recess. Keep the glass and grille behind the stone.
export function southWindow(batch,f){
  const half=1.44,head=20.44,sill=14,spring=18.241;
  part(batch,'window');
  for(const s of [-1,1]){
    f.box('bandStone',0xcabfb1,s*2.316,18.303,.035,1.653,8.582,.054);
    for(const [w,d,r,c] of [[half,.162,.086,base],[1.517,.239,.061,pale],[1.619,.283,.058,base],
      [1.714,.339,.066,trim],[1.884,.363,.09,pale],[2.027,.283,.073,base]]){
      const a=t=>[s*w*(2*Math.cos(t*pi/3)-1),spring+(head-spring+1.334*(w-half))*Math.sin(t*pi/3)/.8660254];
      moulding(f,stone,c,a,d,r,22,7);
      f.box('bandStone',c,s*w,(sill+spring)*.5,d,2*r,spring-sill,r*1.86);
    }
    for(let j=0;j<3;j++){
      const lo=[14,16.756,18.845][j],hi=[16.756,18.845,22.64][j];
      const u=s*2.568;
      const w=.927;
      if(j<2){
        f.box(stone,base,u,hi,.137,1.047,.121,.248);
        f.box(stone,trim,u,hi-.091,.249,1.049,.052,.191);
        cuspedArch(f,u,hi-.721,.172,w,.536,.051);
      }
      f.box('bandStone',pale,u-s*.483,(hi+lo)*.5,.114,.091,hi-lo,.224);
    }
  }
  // Paired blind spandrels emerge above the stone arch. A narrow
  // middle mullion meets the keystone behind the centre of the gable.
  for(let j=-3;j<=3;j++){
    const x=j*1.031;
    const y=[21.131,20.56,18.835,18.841][Math.abs(j)];
    f.box('bandStone',pale,x,(y+22.174)/2,.132,.083,22.174-y,.179);
    if(j<3){
      cuspedArch(f,x+.5155,21.781,.218,.987,.601,.047,3,trim);
      f.box(stone,pale,x+.5155,22.452,.103,.995,.093,.219);
    }
  }
  f.box(stone,pale,0,13.987,.11,3.23,.114,.31);
  part(batch,'window.tracery');
  fourLightHead(f,0,sill,.09,half*2,head-sill,'glass',0x4c5563,head-spring);
  part(batch,'window.glass');
  // Muted outer faces behind horizontal saddle bars. The upper lights
  // and the narrow border can be seen in KE-WM-25282218.
  for(let i=0;i<4;i++){
    const u=(i-1.5)*.72;
    const colours=[0x52535c,0x596470,0x535969,0x495158];
    for(let j=0;j<5;j++){
      const h=sill+.443+j*.842;
      f.pane('glass',colours[(i+j)%4],u,h,.098,.623,.819);
      for(const s of [-1,1])f.pane('metal',0x918677,u+s*.265,h,.103,.017,.842);
      for(const r of [.224,.179]){
        f.ring('glass',r>.2?0x857c74:0x737182,u,h,.104,r,.024,16);
      }
      for(let a=0;a<6;a++){
        f.ring('glass',a%2?0x918879:0x656c7d,u+.117*Math.cos(a*pi/3),
          h+.117*Math.sin(a*pi/3),.11,.081,.03,7);
      }
      f.pane('metal',0x403e3f,u,h+.419,.153,.654,.026);
    }
  }
}

// A projecting balustrade with four openings. Above each quatrefoil
// is a separate recessed trefoil with a shared stone post on each side.
export function southGallery(batch,f){
  const width=6.16,step=width/4;
  part(batch,'gallery');
  f.box('bandStone',0x9f9081,0,12.23,.038,width,2.442,.071);
  f.box('bandStone',base,0,11.178,.296,width+.116,.163,.682);
  f.box('bandStone',pale,0,11.311,.319,width+.176,.128,.732);
  f.box(stone,pale,0,12.56,.483,width,.118,.293);
  f.box(stone,pale,0,13.514,.38,width+.116,.147,.615);
  f.box(stone,trim,0,13.639,.358,width+.198,.116,.773);
  for(let i=-2;i<=2;i++){
    const u=i*step;
    f.box(stone,base,u,12.382,.419,.148,2.184,.312);
    f.box(stone,trim,u,12.391,.592,.078,2.145,.112);
    f.box(stone,pale,u,11.064,.582,.193,.224,.189);
    floralBoss(f,stone,trim,u,11.105,.683,.127,6);
    if(i===2)continue;
    const x=u+step/2;
    part(batch,'gallery.tracery');
    piercedDiamond(f,x,11.936,.392,1.319,1.197,.239,pale);
    for(const s of [-1,1]){
      const arc=t=>[x+s*.672*Math.sin(t*pi),11.361+1.184*t];
      moulding(f,stone,trim,arc,.571,.066,17);
    }
    cuspedArch(f,x,12.645,.542,1.445,.749,.069,3,pale);
    cuspedArch(f,x,12.63,.404,1.204,.615,.054,3,base);
    part(batch,'gallery');
  }
  part(batch,'gallery.parapet');
  for(let j=-6;j<=6;j++){
    const u=j*.471;
    f.box(stone,pale,u,13.836,.384,.234,.312,.273);
    f.box(stone,trim,u,14.009,.402,.267,.071,.298);
    for(const s of [-1,1])f.box(stone,base,u+s*.082,13.836,.524,.027,.238,.028);
  }
}

// Two successive shafts and crocketed heads on each side of the window.
// The porch jambs below are separate and stay in their established frame.
export function southPiers(batch,f){
  part(batch,'buttresses');
  for(const s of [-1,1]){
    for(const [u,d,top] of [[3.384,.884,24.83],[3.943,.517,23.741]]){
      const x=s*u;
      for(const [lo,hi,depth] of [[.061,1.089,d+.286],[1.089,10.637,d],
        [10.637,16.78,d-.039],[16.78,20.558,d-.179],[20.558,top,d-.233]]){
        const h=hi-lo;
        f.box('bandStone',lo<1?base:pale,x,(lo+hi)*.5,depth*.5,.552,h,depth);
        f.box(stone,trim,x,hi,depth*.5,.668,.127,depth+.137);
        if(lo<1)continue;
        const r=depth+.052;
        for(const t of [-1,1])f.box(stone,trim,x+t*.23,(lo+hi)*.5,r,.073,h,.132);
        f.box('bandStone',0xd3c9b5,x,(lo+hi)*.5,r,.348,h-.151,.128);
        cuspedArch(f,x,hi-.574,r+.102,.437,.425,.054);
        for(const t of [-1,1])f.box(stone,trim,x+t*.187,(lo+hi-.564)*.5,r+.102,.063,h-.574,.09);
      }
      floralBoss(f,stone,trim,x,20.623,d-.106,.144,7);
    }
  }
}
