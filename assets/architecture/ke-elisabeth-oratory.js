// Royal oratory and the folded front of the double stair. The repeat
// and cross positions are provisional reconstructions from KE-WM-41185465.
// KE-WM-11355024 also shows the shafts, backs and two timber props.
import {elevation,wall,turn} from './stonework.js';
import {moulding,cuspedLight,paintedLancets} from './gothic.js';
import {identify} from './ke-elisabeth-parts.js';

const stone='carvedStone',chalk=0xf2ead8,cream=0xdecfb7,ash=0xa89984,wood=0x48291c,
  dark=0x221a19,gold=0xd69f43,pi=Math.PI;
const face=(b,x,z,a=pi)=>elevation(b,wall(x,z,a));
const id=(batch,path)=>identify(batch,'interior.gallery.south.'+path);

function entrance(batch,g){
  id(batch,'entrance');
  // Two tall folded leaves below the blank tympanum. Preserve the
  // entrance behind them. The inner door leaf positions are conjectural.
  const radius=2.067,top=4.8,rise=1.62;
  g.box('skim',0xbba687,0,2.611,-.401,4.12,5.203,.166);
  g.box('skim',cream,0,6.273,-.04,4.12,2.95,.348);
  for(const s of [-1,1]){
    const edge=t=>[s*radius*Math.sin(t*pi/2),top-rise*(1-Math.cos(t*pi/2))];
    for(let i=1;i<=24;i++){
      const a=edge((i-1)/24),b=edge(i/24);
      g.quad('skim',cream,[...a,.132],[...b,.132],[b[0],top+.01,.132],[a[0],top+.01,.132]);
      g.quad('skim',ash,[...a,.132],[...b,.132],[...b,-.17],[...a,-.17]);
    }
    moulding(g,stone,cream,edge,.18,.051,24);
    g.box('skim',cream,s*2.124,1.63,0,.155,3.22,.49);
    g.box('boards',dark,s*1.025,1.51,-.24,2.02,2.98,.125);
    for(let j=0;j<11;j++){
      const a=(j+.5)/11,h=3.04+.573*Math.min(1,4*a,4*(1-a));
      g.box('joinery',0x302527,s*(.031+a*1.97),h*.5,-.127,.171,h,.108);
    }
    for(const h of [.51,1.16,1.79,2.45,3.03])
      g.box('joinery',dark,s*1.017,h,.005,2.01,.075,.111);
  }
  // Projecting screen of framed wood panels on the stair side.
  for(let i=0;i<=6;i++)g.box('joinery',wood,-.424+i*.382,1.222,.304,.084,2.42,.272);
  for(let i=0;i<6;i++){
    const x=-.233+i*.382;
    g.box('boards',i%2?0x5d3626:wood,x,.804,.242,.334,1.268,.12);
    g.box('joinery',0x382120,x,.823,.31,.234,1.12,.055);
    g.box('joinery',0x211818,x,1.875,.155,.318,.746,.09);
  }
  for(const [y,w] of [[.13,.16],[1.467,.129],[2.243,.11],[2.363,.071],[2.431,.044]])
    g.box('joinery',wood,.706,y,.368,2.437,w,.196);
  for(let i=0;i<32;i++)g.box('joinery',0x583826,-.469+.075*i,2.469,.383,.041,.057,.068);
  // The tablet is readable in photographs. Leave the lettering unfilled
  // until the complete inscription and its line breaks are transcribed.
  id(batch,'inscription');
  g.box('skim',0xb7905d,0,6.18,.148,3.62,1.6,.091);
  g.pane('skim',0xebdab6,0,6.18,.201,3.461,1.448);
  for(const s of [-1,1])for(const t of [0,.104]){
    g.box('skim',t?ash:cream,0,6.18+s*(.8-t),.216,3.62-t*2,t?.018:.064,.064);
    g.box('skim',t?ash:cream,s*(1.81-t),6.18,.216,t?.018:.064,1.6-t*2,.064);
  }
}

function canopy(batch,g){
  id(batch,'canopy');
  const r=2.27;
  // The upper screen returns across the full arm above the Calvary.
  // A single lining meets the western respond under the star vault.
  g.box('skim',cream,3.23,19.616,-.119,10.178,8.225,.236);
  // Turn behind the upper winders. The opening is narrower than the arm.
  g.box('skim',cream,3.291,15.554,-1.601,2.641,.14,3.115);
  for(const s of [-1,1]){
    g.box(stone,chalk,3.286+s*1.205,15.769,-.037,.132,.609,.173);
    moulding(g,stone,chalk,t=>[3.286+s*1.205*Math.cos(t*pi/2),16.073+1.439*Math.sin(t*pi/2)],.026,.095,14);
  }
  g.box('skim',cream,-2.233,11.875,-.321,.271,7.688,.472);
  // Recessed bay behind the Calvary with a front arch, two transverse
  // ribs and a slender inner light. Stop short of the external glazing.
  const vault=(t,z)=>[r*Math.sin(t*pi/2),11.83+3.13*Math.cos(t*pi/2),z];
  for(const side of [-1,1]){
    g.box('skim',cream,side*(r+.115),9.79,-1.612,.24,4.195,3.52);
    for(let k=1;k<=17;k++){
      const a=side*(k-1)/17,b=side*k/17;
      g.quad('skim',0xeaca84,vault(a,.003),vault(b,.003),vault(b,-3.35),vault(a,-3.35));
      const p=vault(a,0),q=vault(b,0);
      g.quad('skim',cream,p,q,[q[0],15.558,0],[p[0],15.558,0]);
    }
    for(const [z,b] of [[.029,.14],[.155,.086],[-.193,.081],[-1.514,.066],[-3.15,.104]]){
      moulding(g,stone,chalk,t=>vault(side*t,z),z,b,21);
      g.box(stone,chalk,r*side,9.78,z,b*1.8,4.13,b*1.8);
    }
    for(const z of [0,-3.02])for(let i=1;i<=18;i++){
      const a=t=>vault(t*side,z+(z?1:-1)*(1-t)*1.51);
      const p=a((i-1)/18),q=a(i/18);
      const edge=([u,h,d],v)=>[u,h-(v?.013:.116),d+v*.078];
      for(const s of [-1,1])g.quad(stone,s===1?chalk:cream,edge(p,s),edge(p,0),edge(q,0),edge(q,s));
    }
  }
  g.box('skim',cream,0,11.53,-3.17,4.6,7.69,.14);
  paintedLancets(g,0,8.22,-2.922,1.59,4.981,[[6,3,2],[6,5,2]]);
}

function parapet(batch,g){
  id(batch,'balustrade');
  for(const [y,h,d,c] of [[7.098,.122,.413,ash],[7.228,.174,.465,cream],[7.385,.154,.58,chalk],
    [7.582,.237,.594,cream],[7.756,.131,.715,chalk],[7.866,.083,.728,ash],[7.968,.123,.809,chalk],
    [8.124,.195,.421,cream],[8.264,.083,.491,chalk],[8.894,.074,.416,chalk]]){
    g.box(stone,c,0,y,.059,4.039,h,d);
  }
  for(let j=0;j<4;j++){
    const u=(j-1.5)*.981;
    for(const a of [-.234,.234]){
      // Lobes in opposite pairs with pinched waists and an open field.
      moulding(g,stone,chalk,t=>{
        const angle=2*pi*t,r=.206+.048*Math.cos(4*angle);
        return [u+a+r*Math.cos(angle),8.57+1.16*r*Math.sin(angle)];
      },.231,.039,32,5);
    }
    for(const sign of [-1,1])g.box(stone,chalk,u+sign*.483,8.571,.223,.081,.693,.195);
  }
}

function calvary(batch,g,figure){
  id(batch,'calvary');
  const brass='joinery';
  g.box(brass,dark,0,10.775,.07,.156,3.43,.179);
  g.box(brass,dark,0,11.71,.07,2.824,.145,.176);
  for(const [x,y] of [[0,12.49],[0,9.25],[-1.4,11.71],[1.4,11.71]]){
    g.arch(brass,0x5b3923,x,y-.212,.188,.426,.412,.223,0,gold,false);
    for(let j=0;j<4;j++){
      const a=j*pi/2,u=x+.129*Math.cos(a),v=y+.129*Math.sin(a);
      g.ring(brass,gold,u,v,.196,.125,.038,15);
      g.strip(brass,gold,[x,y],[u,v],.202,.051);
    }
    g.ring(brass,gold,x,y,.208,.123,.038,12);
  }
  for(const s of [-1,1]){
    const x=s*.94;
    figure(batch,g,x,8.94,.225,1.42,s<0?0x966024:0xbf832b);
    g.box(brass,wood,x,9.443,-.083,.077,1.074,.085);
    g.box(brass,wood,x,8.957,-.026,.491,.061,.283);
    g.strip(brass,gold,[x+s*.191,9.117],[x-s*.175,10.022],.406,.073);
  }
  // Inclined limbs in the round. Do not project the reference onto a plane.
  const limb=(a,b,r,c)=>moulding(g,brass,c,t=>a.map((x,i)=>x+(b[i]-x)*t),.302,r,1,8);
  const ivory=0xe0bb8c;
  for(const s of [-1,1]){
    limb([s*.112,11.321],[s*.576,11.445],.057,ivory);
    limb([s*.576,11.445],[s*.985,11.684],.044,ivory);
    limb([s*.067,10.633],[s*.136-.072,10.184],.071,ivory);
    limb([s*.136-.072,10.184],[-.138+s*.037,9.815],.052,ivory);
  }
  const [x,,z]=g.point(0,0,.308);
  turn(batch,x,z,[[10.551,.17],[10.797,.201,gold,brass],[10.954,.107,ivory,brass],
    [11.257,.181,ivory,brass],[11.369,.105,ivory,brass],[11.416,.068,ivory,brass],
    [11.512,.136,ivory,brass],[11.631,.128,wood,brass],[11.678,.015,wood,brass]],11);
}

export function oratory(batch,figure){
  const d=elevation(batch),g=face(batch,41.93,2.32);
  d.box(stone,cream,41.969,7.48,3.91,3.731,.46,3.111);
  d.box(stone,cream,38.6,7.48,5.27,3.376,.46,.391);
  const back=face(batch,38.7,5.474);
  back.box('skim',0xb5a184,0,7.936,0,6.802,15.826,.259);
  const right=face(batch,35.071,2.881);
  id(batch,'west-return');
  right.box('skim',cream,0,11.646,0,4.426,23.147,.403);
  right.arch('skim',0x847b73,0,.087,.215,2.746,10.341,2.218,.186,chalk);
  right.arch('skim',0x50443c,0,.087,.25,2.217,9.923,2.313,.149,cream);
  for(const sign of [-1,1]){
    for(const [r,z] of [[1.695,.276],[1.852,.234],[1.992,.192]]){
      const x=sign*r;
      right.box(stone,chalk,x,4.14,z,.128,8.21,.211);
      moulding(right,stone,chalk,t=>[x*(2*Math.cos(t*pi/3)-1),8.211+r*1.53*Math.sin(t*pi/3)],z,.081,20);
    }
    const [x,,z]=right.point(sign*2.103,0,.274);
    turn(batch,x,z,[[0,.228],[.673,.293,ash],[.806,.217,chalk],[11.461,.215,cream],
      [11.651,.242,chalk],[20.757,.21,cream]]);
  }
  entrance(batch,g);
  canopy(batch,g);
  parapet(batch,g);
  calvary(batch,g,figure);
}

// KE-WM-41185465. Four rows on three facets, then a narrower continuation.
// The mirrored treads and their common landings are built separately.
export function stairFront(batch){
  const d=elevation(batch),cx=38.69;
  id(batch,'stair.screen');
  const facet=(a,b)=>{
    const [x,z]=a,[u,v]=b;
    return [face(batch,(x+u)/2,(z+v)/2,Math.atan2(v-z,u-x)),Math.hypot(u-x,v-z)];
  };
  const joints=[[39.884,2.58],[39.13,2.10],[38.25,2.10],[37.496,2.58]];
  for(let i=0;i<3;i++){
    const [f,w]=facet(joints[i],joints[i+1]),s=i-1,offset=s?.344:0;
    const front=i===1;
    f.box(stone,cream,0,.91-offset/2,0,w,1.827-offset,.218);
    for(let j=0;j<4;j++){
      const top=3.495+j*2.19-offset,base=top-1.587;
      cuspedLight(f,0,base,w,1.587,.238);
      const head=top+.218;
      for(const t of [-1,1]){
        const a=[0,head+.037],b=[t*w*.511,head-.181];
        for(const z of [.115,.17])moulding(f,stone,z<.15?ash:chalk,
          k=>[k*b[0],a[1]+k*(b[1]-a[1])],z,z<.15?.067:.033,2,6);
      }
      if(j<3){
        const y=head+.126;
        f.box(stone,cream,0,y,0,w,.267,.22);
        f.box(stone,chalk,0,y+.149,0,w,.092,.296);
      }
    }
    for(const h of [.337,1.801,1.869])
      f.box(stone,h<1?ash:chalk,0,h-offset,0,w,.073,.331);
    if(front){
      f.arch('boards',dark,0,.084,.119,.561,.611,.193,.076,cream,false);
      for(const t of [-1,1]){
        f.strip(stone,ash,[0,1.865],[t*w*.5,1.735],.13,.092);
        f.strip(stone,chalk,[0,1.835],[t*w*.5,1.694],.142,.054);
      }
      const red=0x832d1c;
      f.box('skim',red,0,1.454,.135,.049,.623,.026);
      f.box('skim',red,0,1.527,.135,.496,.049,.026);
      for(const [x,y] of [[0,1.757],[0,1.211],[-.228,1.527],[.228,1.527],[0,1.527]])
        f.ring('skim',red,x,y,.152,.041,.044,9);
    }
    // Small pinnacles end each gable. No rail crosses the open heads.
    const [x,,z]=f.point(0,0,.141),h=10.282-offset;
    turn(batch,x,z,[[h,.124],[h+.082,.136,ash,stone],[h+.192,.052,chalk,stone],
      [h+.247,.091,cream,stone],[h+.359,.015,chalk,stone]]);
  }
  for(const [x,z] of joints){
    const top=10.119-(Math.abs(x-cx)>1?.22:0);
    turn(batch,x,z,[[.064,.127],[.356,.146,cream,stone],[.423,.103,chalk,stone],
      [top,.103,chalk,stone],[top+.246,.074,cream,stone],[top+.326,.136,chalk,stone],
      [top+.534,.022,chalk,stone]]);
    for(const y of [1.87,3.75,5.91,8.07,9.916]){
      d.box(stone,chalk,x,y,z,.268,.062,.271);
      d.box(stone,ash,x,y-.061,z,.248,.055,.25);
    }
    for(const s of [-1,1])d.box(stone,chalk,x+s*.101,5.029,z-.093,.027,9.622,.065);
  }
  for(const s of [-1,1]){
    const [f,w]=facet([cx+s*1.194,2.58],[cx+s*2.048,3.744]);
    for(let j=0;j<4;j++){
      const y=1.564+2.19*j;
      cuspedLight(f,0,y,w,1.614,.205,cream);
      f.box(stone,cream,0,y-.215,0,w,.349,.213);
    }
    f.box(stone,cream,0,.714,0,w,1.378,.208);
  }
  id(batch,'stair.upper');
  // An octagonal housing on the upper single flight.
  for(let i=0;i<8;i++){
    const a=i*pi/4,b=face(batch,39.15-Math.sin(a)*1.115,3.91+Math.cos(a)*1.115,a);
    for(let j=0;j<3;j++){
      const y=9.897+j*1.957;
      cuspedLight(b,0,y,.926,1.316,.166,cream);
      b.box(stone,cream,0,y-.274,0,.93,.456,.161);
      for(const t of [-.458,-.099])b.box(stone,chalk,0,y+t,0,.944,.071,.236);
    }
    b.box(stone,chalk,.454,11.713,0,.112,8.067,.234);
    b.box(stone,cream,0,15.466,0,.94,.187,.274);
  }
}
