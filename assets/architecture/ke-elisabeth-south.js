// The southern porch has its own gable in front of the higher transept.
// See KE-WM-25282218, KE-WM-73485574 and the close view KE-WM-11119443.
import {identify} from './ke-elisabeth-parts.js';
import {turn,wall,elevation} from './stonework.js';
import {moulding,openQuatrefoil,floralBoss,cuspedArch,drapedFigure,piercedDiamond,fourLightHead,vaultRib,leafBoss} from './gothic.js';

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
    // KE-WM-11119443 shows four open lower panels and three
    // stepped archivolts above. Keep the outer arris flush with the piers.
    openQuatrefoil(f,x,11.956,.364,1.414,1.157,.274,pale);
    for(const [w,h,z] of [[1.437,.771,.554],[1.311,.691,.457],[1.181,.614,.361]]){
      moulding(f,stone,pale,t=>[x+.5*w*Math.cos(t*pi),12.612+h*Math.sin(t*pi)],z,.051,22);
    }
    cuspedArch(f,x,12.613,.323,1.087,.54,.037,3,trim);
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

// The clear opening and the outer label are two different curves.
// The old barrel met the upper label, losing the band of pierced stone.
const archPoint=(s,t,k=0)=>{
  const a=t*pi/2,u=Math.cos(a);
  // The label turns more sharply than the soffit at the crest.
  const lift=.92*Math.sin(a)+.08*(1-u)**2;
  const shoulder=.048*k*(Math.sin(a)-(1-u)**10);
  return [s*(2.74+.592*k)*u,5.453+(2.621+.85*k)*(lift-shoulder)];
};

function porchVault(batch,f){
  part(batch,'portal.vault');
  const span=2.74,half=2.635,z=-half;
  const height=t=>archPoint(1,Math.acos(Math.min(1,Math.abs(t)))*2/pi)[1];
  for(const side of [-1,1])for(const sign of [-1,1]){
    // Give each web a diagonal edge shared with the next. The four
    // springers sit just inside the reveals behind the front arch.
    for(const along of [false,true]){
      const pt=(i,j)=>{
        const u=Math.sin(i*pi/32),v=u+(1-u)*j/6;
        const x=span*side*(along?v:u),d=half*sign*(along?u:v);
        return [x,height(u)+.157*(1-v)*(1-u),z+d];
      };
      for(let i=0;i<16;i++)for(let j=0;j<6;j++){
        const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),e=pt(i,j+1);
        f.quad('skim',0xc0a276,a,b,c,e,[.86-.18*i/16,.85-.18*i/16,.87-.18*i/16,.88-.18*i/16]);
      }
    }
    // KE-WM-11118786. Two tiercerons from each springing cross the
    // side arch independently. They meet points on the ridge ribs.
    // Follow the web above even at the intersection with a diagonal.
    const branch=(t,along)=>{
      const u=Math.sin(t*pi/2),v=.682+.318*u;
      const x=span*side*(along?v:u),d=half*sign*(along?u:v);
      return [x,height(u)+.157*(1-v)*(1-u)-.024,z+d];
    };
    part(batch,'portal.vault.ribs');
    for(const along of [false,true])vaultRib(f,t=>branch(t,along),.064,25,0xc3b8a2);
    const rib=t=>{
      const r=Math.sin(t*pi/2);
      return [side*r*span,height(r)+.157*(1-r)**2,z+sign*half*r];
    };
    vaultRib(f,rib,.079,27,0xc8bba5);
    const joint=rib(.32);
    vaultRib(f,t=>[joint[0]*t,7.136+(joint[1]-7.136)*(.901*Math.sqrt(t*(2-t))+.099*t)+.152*Math.sin(t*pi),
      z+(joint[2]-z)*t],.058,18,pale);
    part(batch,'portal.vault');
  }
  part(batch,'portal.vault.ribs');
  for(const side of [-1,1]){
    // Fan from the suspended spring towards the four ridge junctions.
    // The ridge behind it is a much thinner strip, set into the web.
    for(const [dx,dz] of [[0,side],[side,0]]){
      vaultRib(f,t=>[dx*span*.996*t,8.232-.157*t,z+dz*half*.996*t],.035,10,0xb1a086);
      vaultRib(f,t=>[dx*span*.682*t,7.136+.958*Math.sqrt(t*(2-t))-.052*t,
        z+dz*half*.682*t],.068,24,pale);
      leafBoss(f,[dx*span*.682,8.03,z+dz*half*.682],.091,base);
    }
  }
  // The front pair rises past the cross ribs into the inner arch.
  // Square the lateral displacement so the ribs leave the neck almost
  // together and separate rapidly towards the front (KE-WM-11118786).
  part(batch,'portal.vault.ribs.front');
  const rise=height(.326)-7.09;
  for(const s of [-1,1]){
    const front=t=>[s*span*.326*t*t,7.09+rise*t*(2-t),z+half*t];
    vaultRib(f,front,.082,29,trim);
    const flute=t=>{
      const [u,y,v]=front(t);
      return [u+s*.068,y-.036,v];
    };
    vaultRib(f,flute,.031,29,pale);
    leafBoss(f,front(.724),.082,trim);
  }
  part(batch,'portal.vault.pendant');
  const [x,,v]=f.point(0,0,z);
  turn(batch,x,v,[[6.869,.046],[6.918,.097,base,stone],[6.956,.093,pale,stone],
    [7.002,.148,trim,stone],[7.063,.13,base,stone],[7.089,.087,trim,stone],
    [7.445,.067,trim,stone],[8.018,.102,pale,stone],[8.093,.162,base,stone],[8.193,.286,pale,stone],
    [8.249,.29,trim,stone]],12);
  leafBoss(f,[0,6.984,z],.176,pale);
  // Return the leaves around the pendant so the lower edge reads
  // against the dark vault when approaching from the square.
  for(let i=0;i<8;i++){
    const side=elevation(batch,wall(x,v,i*pi/4));
    const curl=t=>[.061*Math.sin(t*pi),7.012+.271*t,.102+.087*Math.sin(pi*t)];
    vaultRib(side,curl,.032,10,pale);
    leafBoss(side,curl(.62),.059,trim);
  }
  for(let i=0;i<10;i++){
    const a=i*pi/5;
    turn(batch,x+.109*Math.cos(a),v+.109*Math.sin(a),
      [[6.942,.021],[7.007,.044,pale,stone],[7.112,.019,trim,stone]],6);
    const side=elevation(batch,wall(x,v,a));
    floralBoss(side,stone,trim,0,6.928,.109,.057,6);
    if(!(i%2))vaultRib(side,t=>[0,7.09+t*.92,.076+.027*t*t],.019,9,trim);
  }
}

function porchArch(batch,f){
  part(batch,'portal.arch');
  for(const s of [-1,1]){
    // A continuous return bridges the thickness from the soffit up
    // to the receding field of the pierced cusps.
    for(let i=0;i<28;i++){
      const inner=t=>archPoint(s,t),outer=t=>archPoint(s,t,1);
      const a=inner(i/28),b=inner((i+1)/28),c=outer((i+1)/28),d=outer(i/28);
      f.quad('bandStone',0x736658,[...a,.032],[...b,.032],[...c,.032],[...d,.032]);
      f.quad('bandStone',pale,[...a,.032],[...b,.032],[...b,.266],[...a,.266]);
      f.quad('bandStone',pale,[...d,.032],[...c,.032],[c[0],10.994,.032],[d[0],10.994,.032]);
    }
    for(const [k,z,c,r] of [[0,.129,base,.089],[.04,.198,trim,.069],[.155,.232,pale,.069],
      [.841,.33,base,.068],[.953,.36,trim,.078],[1,.37,pale,.066]]){
      moulding(f,stone,c,t=>archPoint(s,t,k),z,r,31);
    }
    // KE-WM-11119443. Recess the soffit behind the paired rolls.
    const returns=[[0,.032],[-.089,.011],[-.163,-.122],[-.212,-.236],[0,-.341]];
    for(let j=1;j<returns.length;j++){
      const [k,z]=returns[j];
      if(j<returns.length-1)moulding(f,stone,pale,t=>archPoint(s,t,k),z,.052,31);
      const edge=(i,[v,d])=>[...archPoint(s,i/31,v),d];
      for(let i=0;i<31;i++)f.quad(stone,base,edge(i,returns[j-1]),edge(i+1,returns[j-1]),
        edge(i+1,returns[j]),edge(i,returns[j]));
    }
    part(batch,'portal.arch.cusps');
    for(let j=0;j<6;j++){
      const t=i=>.953*(j+i)/6;
      const bow=u=>archPoint(s,t(u),.143+.695*Math.sin(pi*u)**.667);
      moulding(f,stone,pale,bow,.347,.041,16);
      for(let m=0;m<3;m++){
        const leaf=u=>{
          const p=(m+u)/3;
          const bulge=.173*Math.sin(pi*u);
          return archPoint(s,t(p),.097+Math.sin(pi*p)**.648*(.443+bulge));
        };
        moulding(f,stone,trim,leaf,.372,.028,8);
      }
      const [x,y]=bow(1);
      floralBoss(f,stone,trim,x,y,.409,.095,6);
    }
    part(batch,'portal.arch.crockets');
    for(let j=0;j<10;j++){
      const [x,y]=archPoint(s,.082+.091*j,.963);
      const dx=s*(.147-.009*j),dy=.048+.014*j;
      const stem=t=>[x+t*dx,y+dy*t];
      // The carved root straddles the outer roll and both leaf stems.
      f.box(stone,pale,x,y,.412,.093,.118,.132);
      moulding(f,stone,pale,stem,.437,.047,4);
      for(const t of [-1,1]){
        const leaf=q=>[x+dx*q+t*.061*Math.sin(pi*q),y+dy*q+.113*q*(1-q)-t*s*.046*q];
        moulding(f,stone,pale,leaf,.47,.026,7);
      }
      floralBoss(f,stone,pale,x+dx,y+dy,.437,.077,5);
    }
    part(batch,'portal.arch.cusps');
    moulding(f,stone,trim,t=>[s*.201*Math.sin(pi*t),8.135+.597*t],.404,.05,13);
    part(batch,'portal.arch');
  }
}

// Shields hang at opposing angles. Their bodies are shallow curved
// surfaces. The raised mantling above returns into the backing wall.
function shield(f,side){
  const x=side*1.81,cream=0xe4dccc;
  const pt=(t,h)=>{
    const angle=t*pi;
    const u=.37*Math.cos(angle),v=-.17-.352*Math.sin(angle);
    return [x+u-.175*side*v,9.35+v+.279*side*u,.114+h];
  };
  for(let i=0;i<18;i++){
    const a=pt(i/18,.071),b=pt((i+1)/18,.071);
    const upper=p=>[p[0]-.089*side,9.612+.315*side*(p[0]-x),.203];
    f.quad(stone,cream,a,b,upper(b),upper(a));
    f.quad(stone,base,pt(i/18,0),pt((i+1)/18,0),b,a);
  }
  moulding(f,stone,base,t=>pt(t,0),.196,.032,19);
  const arm=s=>t=>[x+s*(.109+.315*t+.114*Math.sin(t*pi*2)),10.051-.507*t+.196*Math.cos(t*pi*3)];
  for(const s of [-1,1]){
    moulding(f,stone,pale,arm(s),.226,.058,23);
    for(let i=1;i<4;i++){
      const [u,y]=arm(s)(i*.275);
      floralBoss(f,stone,i%2?pale:trim,u,y,.258,.092,6);
    }
    f.strip(stone,base,[x,10.249],[x+s*.098,10.452],.174,.056);
  }
  f.box(stone,base,x,9.678,.133,.201,.743,.142);
  for(const [y,r] of [[9.758,.16],[10.033,.129],[10.25,.118]])floralBoss(f,stone,trim,x,y,.289,r,7);
}

function gate(batch,f){
  part(batch,'portal.grille');
  const metal='metal',iron=0x45443e;
  for(let j=-17;j<=17;j++){
    const u=j*.1498,h=2.476+.029*(j%2);
    const head=2.623+.23*Math.cos(u*3.17)**2+.14*Math.cos(u*1.57)**4;
    f.box(metal,iron,u,(2.53+head)/2,-1.042,.028,head-2.53,.041);
    if(!(j%2)){
      f.ring(metal,0x88745b,u,head-.077,-1.015,.059,.019,9);
      f.box(metal,0xac9062,u,head,-1.037,.056,.069,.063);
    }
    f.box(metal,iron,u,.122+h/2,-1.042,.027,h,.036);
    if(!(j%2))f.ring(metal,0x625b50,u,2.363,-1,.099,.02,13);
    if(j%3===0)f.box(metal,0x7b6956,u,2.645,-1.042,.055,.092,.054);
  }
  for(const y of [.145,.254,1.172,1.411,2.206,2.498])
    f.box(metal,iron,0,y,-1.019,5.41,.047,.092);
  for(const s of [-1,1]){
    f.strip(metal,iron,[s*.046,1.161],[s*.822,.227],-.983,.049);
    f.strip(metal,iron,[s*.046,1.416],[s*.822,2.229],-.983,.049);
    for(const j of [0,.974,1.923,2.659]){
      f.box(metal,iron,s*(j+.042),1.371,-1.083,.062,2.496,.147);
      if(j<.01||j>1.11)continue;
      const [x,,z]=f.point(s*j,0,-1.049);
      turn(batch,x,z,[[2.488,.114],[2.691,.127,iron,metal],[2.763,.154,base,metal],
        [3.315,.047,iron,metal],[3.446,.016,iron,metal]],6);
      for(const t of [-1,1]){
        f.strip(metal,iron,[s*j,3.063],[s*j+t*.131,3.377],-.997,.041);
        f.ring(metal,iron,s*j+t*.133,3.37,-.972,.043,.026);
      }
    }
  }
}

// Seen behind the pendant in KE-WM-11118786. Both canopies have an
// open point above the stepped shoulders, with two higher blind bays.
function innerDoors(batch,f){
  const d=-5.04;
  part(batch,'portal.doors');
  f.box('bandStone',0xb0a395,0,4.324,d-.134,5.496,8.648,.237);
  for(const sign of [-1,1]){
    const u=sign*1.005;
    part(batch,'portal.doors');
    f.arch('joinery',0x402d26,u,.109,d+.052,1.673,4.711,.819,.082,pale);
    for(let i=-4;i<=4;i++)f.box('joinery',i%3?0x423026:0x483429,u+.168*i,2.118,d+.081,.161,3.95,.036);
    for(const v of [.628,1.846,3.619]){
      f.box('metal',0x554434,u,v,d+.112,1.62,.068,.042);
      for(const side of [-1,1])f.ring('metal',0x312c29,u+side*.528,v+.096,d+.132,.117,.038,11);
    }
    cuspedArch(f,u,4.047,d+.164,1.698,.79,.102,5,trim);
    for(const t of [-1,1])f.box(stone,pale,u+t*.861,2.068,d+.152,.163,3.942,.249);
    part(batch,'portal.doors.canopies');
    for(const side of [-1,1]){
      for(const [offset,r] of [[0,.068],[.172,.044],[.267,.056]]){
        const path=t=>[u+side*(.654+offset)*(1-t*t),6.024+(1.143+offset)*Math.sin(t*pi/2)+.338*t**3];
        moulding(f,stone,pale,path,d+.112,r,19);
        f.box(stone,pale,u+side*(.654+offset),5.691,d+.112,2*r,.665,2*r);
      }
      // A lower blind head flanks the principal one.
      if(side===sign)cuspedArch(f,u+side*1.123,5.873,d+.131,.668,.588,.064,3,base);
      const shoulder=[[side*1.056,4.183],[side*.797,4.521],[side*.526,4.646],[side*.341,4.993],[0,4.993]];
      for(let j=0;j<4;j++){
        const pt=i=>[u+shoulder[i][0],shoulder[i][1]];
        f.strip(stone,base,pt(j),pt(j+1),d+.316,.21);
        f.strip(stone,trim,pt(j),pt(j+1),d+.354,.113);
      }
      const slope=t=>[u+side*.908*(1-t),5.146+1.398*t];
      for(const [v,r] of [[-.137,.08],[0,.053],[.092,.084]])
        moulding(f,stone,v===0?base:pale,t=>[slope(t)[0],slope(t)[1]+v],d+.309,.78*r,3);
      for(let i=0;i<6;i++){
        const [x,y]=slope(i/6);
        floralBoss(f,stone,trim,x+.061*side,y+.184,d+.299,.092,5);
      }
      cuspedArch(f,u+side*.317,5.049,d+.342,.593,.257,.049,3,trim);
    }
    f.box(stone,trim,u,5.411,d+.24,1.463,.129,.353);
    piercedDiamond(f,u,5.791,d+.19,.633,.741,.178);
    floralBoss(f,stone,pale,u,6.723,d+.279,.163,6);
    for(const t of [-1,1])pinnacle(batch,f,u+t*.754,5.388,d+.14,1.447);
  }
  for(const x of [-1.881,0,1.881]){
    f.box(stone,base,x,6.276,d+.134,.139,2.611,.163);
    pinnacle(batch,f,x,7.495,d+.179,.429);
  }
  cuspedArch(f,0,6.229,d+.303,.462,.366,.055,3,pale);
  part(batch,'portal.doors.trumeau');
  f.box(stone,pale,0,2.426,d+.216,.398,4.852,.48);
  f.box(stone,base,0,1.896,d+.487,.44,.138,.359);
  drapedFigure(batch,f,0,1.958,d+.549,1.438,5,false,true);
  pinnacle(batch,f,0,3.435,d+.463,.921);
}

export function southPortal(batch,f){
  part(batch,'portal');
  for(const s of [-1,1]){
    f.box('bandStone',pale,s*3.437,4.999,-2.642,1.394,10.01,5.297);
    f.box('bandStone',base,s*3.437,.52,-2.702,1.423,1.031,5.521);
    for(const [r,d,c] of [[.072,.129,base],[.126,.197,pale],[.181,.236,trim],[.28,.323,pale]]){
      f.box(stone,c,s*(2.736+r),2.811,d,.113,5.352,.219);
    }
  }
  porchVault(batch,f);
  innerDoors(batch,f);
  gate(batch,f);
  porchArch(batch,f);
  part(batch,'portal.frieze');
  f.box('bandStone',trim,0,11.025,.212,6.107,.118,.401);
  for(let j=-6;j<=6;j++){
    const u=j*.453;
    cuspedArch(f,u,10.581,.184,.453,.347,.035);
    floralBoss(f,stone,pale,u-.226,10.546,.262,.077,6);
  }
  part(batch,'portal.arms');
  for(const sign of [-1,1])shield(f,sign);
  pinnacle(batch,f,0,8.798,.287,1.729);
  floralBoss(f,stone,pale,0,10.573,.379,.259,9);
  part(batch,'portal.jambs');
  for(const s of [-1,1]){
    const u=s*3.321;
    f.box(stone,base,u,2.214,1.089,.476,.189,.424);
    drapedFigure(batch,f,u,2.31,1.141,1.353,s===1?4:9,false,true);
    pinnacle(batch,f,u,3.723,1.063,1.574);
    for(const t of [-1,1]){
      f.box(stone,pale,u+t*.217,3.481,1.088,.076,2.071,.116);
    }
  }
  part(batch,'portal.steps');
  for(let i=0;i<3;i++)f.box('bandStone',base,0,.045+i*.038,.59,6.8-i*.45,.088,2.2-i*.48);
}
