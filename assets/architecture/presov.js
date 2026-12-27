// Exterior studies at street distance. All builders take the same east/up/south
// frame. A facade's local +Z points outwards. Sources and limits live in Prešov.
import {elevation, hip, turn, wall} from './stonework.js';
import {lines} from '../../places/sk/localities/presov/lines.js';

const pi=Math.PI, tau=pi*2;
const iron=0x353532, stone=0xb09777, chalk=0xf4ead3, shadow=0x493327;
const copper=0x477871, clay=0x913724, gold=0xbc9045;

export function edge(a,b){
  return wall(...a,Math.atan2(b[1]-a[1],b[0]-a[0]));
}

function local(batch,point){
  return {quad:elevation(batch,point).quad,part:id=>batch.part(id)};
}

// Recess, two shoulders and a drip edge. The glass is set behind the jambs.
function light(f,x,y,w,h,z=0,trim=stone,pointed=false,count=pointed?3:2){
  const rise=pointed?w*(count===5?.59:.72):w*.46;
  f.arch('bandStone',0x92765c,x,y,z+.025,w+.23,h+.19,rise,.15,trim,pointed);
  f.arch('glass',0x394752,x,y+.05,z+.057,w,h-.08,rise,.08,shadow,pointed);
  f.box('bandStone',trim,x,y-.035,z+(pointed?.11:.045),w+(pointed?.53:.21),pointed?.16:.11,pointed?.37:.182);
  for(const s of [-1,1])f.box('bandStone',trim,x+s*(w/2+.1),y+(h-rise)/2,z+.08,.115,h-rise,.245);
  // The bottom panes reflect the street. Upper panes catch sky between the bars.
  for(let i=0;i<count;i++){
    const span=w/count,px=x+(i+.5-count/2)*span;
    for(let j=0;j<Math.ceil(h-rise);j++){
      const step=(h-rise)/Math.ceil(h-rise);
      f.pane('glass',j<2?0x393b3c:[0x3e4751,0x354156,0x424944,0x54473d,0x47495a][(j*7+i*13+Math.floor(Math.abs(x*5)))%5],px,y+(j+.5)*step,z+.061,span-.06,step-.03);
    }
  }
  for(let j=1;j<count;j++)f.box('bandStone',trim,x+w*(j/count-.5),y+(h-rise)*.5,z+.09,.085,h-rise,.14);
  for(let j=1;j<Math.ceil(h-rise);j++)f.box('metal',iron,x,y+j*(h-rise)/Math.ceil(h-rise),z+.078,w,.034,.045);
  if(pointed){
    for(let k=0;k<count;k++){
      const cx=x+w*((k+.5)/count-.5),half=w/(count*2)-.072;
      for(let j=0;j*1.17<h-rise-1;j++)for(const s of [-1,1]){
        const y0=y+.17+j*1.17;
        f.strip('metal',0x504844,[cx-s*half,y0],[cx+s*half,y0+.52],z+.083,.009);
        f.strip('metal',0x504844,[cx+s*half,y0+.52],[cx-s*half,y0+1.17],z+.083,.009);
      }
    }
    // Lobed heads rise above each mullion. The central light reaches into
    // the tracery of the five-light portal window.
    const step=w/count,spring=y+h-rise;
    for(let k=0;k<count;k++){
      const cx=x+(k+.5-count/2)*step,lift=count===5&&k===2?.46:.04;
      const at=u=>[cx+step*.485*Math.cos(u),spring+step*.5*Math.sin(u)+lift];
      for(let j=0;j<12;j++)f.strip('carvedStone',trim,at(j*pi/12),at((j+1)*pi/12),z+.132,.076);
      if(lift>.1)for(const s of [-1,1])
        f.box('carvedStone',trim,cx+s*step*.48,spring+lift/2,z+.121,.082,lift,.086);
      for(let j=0;j<3;j++)f.ring('carvedStone',trim,cx+.17*step*Math.sin(j*tau/3),
        spring+lift+.066+.17*step*Math.cos(j*tau/3),z+.127,step*.214,.043,10);
    }
    for(const i of [-1,0,1]){
      if(count===5&&i===0){
        for(const side of [-1,1]){
          const tip=k=>[x+side*(.63*(1-k/16)+.084*Math.sin(k*pi/8)),spring+.48+1.43*k/16];
          for(let k=0;k<16;k++)f.strip('carvedStone',trim,tip(k),tip(k+1),z+.161,.082);
        }
        continue;
      }
      const cx=x+i*w*(count===5?.22:.186),cy=spring+rise*(i?.347:.66),r=w*(i?.136:.109);
      f.ring('carvedStone',trim,cx,cy,z+.14,r,.068,18);
      for(let k=0;k<4;k++)f.ring('carvedStone',trim,cx+.55*r*Math.cos(k*pi/2),cy+.55*r*Math.sin(k*pi/2),z+.144,r*.39,.047,9);
    }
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

function face(batch,a,b,h,paint,trim,opening,panelled=false){
  const w=Math.hypot(b[0]-a[0],b[1]-a[1]), f=elevation(batch,edge(a,b));
  f.box('render',paint,w/2,h/2,-.23,w,h,.46);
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
  function polar(i,r){return [x+Math.sin(i)*r,y+Math.cos(i)*r]}
  f.box('skim',0xeee8d7,x,y,z,3.34,3.34,.12);
  f.ring('metal',iron,x,y,z+.08,1.51,.065,48);
  f.ring('metal',iron,x,y,z+.08,1.14,.036,48);
  f.ring('metal',0x392e27,x,y,z+.083,.456,.926,44);
  for(let j=0;j<60;j++){
    const a=j*tau/60;
    f.strip('metal',0xe3bc78,polar(a,j%5?1.4:1.13),polar(a,1.48),z+.09,j%5?.032:.111);
  }
  f.strip('metal',0xe3bc78,polar(-1,-.23),polar(-1,.91),z+.1,.126);
  f.strip('metal',0xe3bc78,polar(1,-.28),polar(1,1.25),z+.102,.077);
  f.ring('metal',gold,x,y,z+.113,.084,.13);
}

function steeple(b,x,z,y,r,h){
  turn(b,x,z,[[y,r*1.04],[y+.22,r*1.04,iron,'metal'],[y+.43,r,copper,'patinatedSheet'],
    [y+h,.056,copper,'patinatedSheet'],[y+h+.18,.16,gold],[y+h+.46,.05,gold],[y+h+1,.035,iron]],8,pi/8);
  const f=elevation(b);
  f.box('metal',iron,x,y+h+.96,z,.06,.73,.06);
  f.box('metal',iron,x,y+h+1.08,z,.58,.066,.082);
}

export function buildMikulas(batch){
  const name='landmark.sk.presov.mikulas';
  const b=local(batch,wall(0,-2.95,-.096)),f=elevation(b);
  b.part(name+'.hall');
  const h=17.7;
  f.box('render',chalk,-3,h/2,0,32,h,27);
  hip(f,'clay',clay,-3,0,33,28,h,11.3,30);
  // Overlapping tile courses cast thin edges across the long roof slopes.
  for(const s of [-1,1])for(let j=1;j<62;j++){
    const t=j/62,z=s*14*(1-t),y=h+11.3*t,w=33-3*t;
    f.quad('clay',j%5?0x7b3121:0x803022,[-3-w/2,y,z],[-3+w/2,y,z],
      [-3+w/2,y+.026,z+.015*s],[-3-w/2,y+.026,z+.015*s]);
  }
  for(const s of [-1,1]){
    const d=elevation(b,wall(0,s*13.5,s>0?0:pi));
    for(const [y,w,t] of [[.76,1.52,.27],[1.61,.18,.42],[h-.36,.26,.38],[h-.12,.18,.57]])
      course(d,stone,-s*3,y,32,w,t,s<0&&y<2?[9.7,1.22]:null);
    for(const x of [-15.8,-9.7,-3.6,2.5,8.6]){
      if(s<0&&x===-9.7)light(d,-x,6.64,2.78,8.38,0,0xb5916d,true);
      else if(s<0||(x!==-3.6&&x!==-15.8))light(d,s*x,3.4,2.78,11.62,0,0xb5916d,true);
    }
    for(const x of [-18.9,-12.8,-6.7,-.6,5.5,11.6]){
      d.box('bandStone',0xb19873,s*x,7.76,.57,1.04,15.52,1.31);
      for(let k=0;k<4;k++)d.box('bandStone',stone,s*x,1.54+k*4.55,.62,1.18,.22,1.57);
      d.quad('bandStone',stone,[s*x-.52,15.5,1.23],[s*x+.52,15.5,1.23],[s*x+.52,16.8,0],[s*x-.52,16.8,0]);
    }
  }
  for(const s of [-1,1]){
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
  for(let i=0;i<polygon.length-1;i++){
    const a=polygon[i],q=polygon[i+1],{f:d,w}=face(b,a,q,h,chalk,stone);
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
  for(const [a,b,c] of [[eave(3),central,valley],[valley,south,eave(3)],[eave(0),south,valley],
    [eave(7),north,back],[back,central,eave(7)],[eave(9),back,north],[ridge,valley,central],
    [ridge,central,back],[ridge,eave(0),valley],[ridge,back,eave(9)]]){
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
  b.part(name+'.porch');
  // One high, five-light south entrance bay. The sill, masonry spandrel,
  // round oculus and single door are visible together in PO-WM-153985168.
  const bay=elevation(b,wall(-5.27,17.63));
  bay.box('render',chalk,0,8.86,-2.15,7.44,17.72,4.3);
  hip(bay,'clay',0x843122,0,-2.17,7.78,5.06,17.72,2.79,2.08);
  bay.box('metal',0x59443b,0,17.77,.338,7.88,.155,.18);
  bay.box('bandStone',stone,0,17.61,0,7.81,.19,.58);
  bay.box('dressedCourse',0xd4b697,0,3.67,0,6.11,7.34,.16);
  bay.box('bandStone',stone,0,7.41,.075,6.4,.17,.42);
  light(bay,0,7.56,3.78,8.71,0,0xbe9d80,true,5);
  for(const s of [-1,1]){
    bay.box('dressedCourse',0xb59372,s*3.26,8.29,.46,.92,16.58,1.4);
    for(const [a,w,k] of [[.48,1.19,.96],[1.05,1.25,.21],[7.36,1.07,.21],[16.61,1.1,.28]])
      bay.box('bandStone',stone,s*3.26,a,.53,w,k,1.55);
    for(const u of [-.33,-.24,0,.24,.33])bay.box('bandStone',0xc4a27c,s*3.26+u,11.9,1.19,.09,8.86,.19);
    for(let y=8;y<16;y+=1.44)bay.ring('bandStone',stone,s*3.26,y,1.31,.193,.083);
    bay.quad('bandStone',stone,[s*3.26-.46,16.71,1.23],[s*3.26+.46,16.71,1.23],
      [s*3.26+.46,17.43,-.1],[s*3.26-.46,17.43,-.1]);
  }
  bay.arch('bandStone',0xd7b898,0,.21,.13,5.12,5.36,2.09,.13,0xa17f61,true);
  bay.arch('bandStone',0xc7ab8e,0,.21,.158,4.71,5.03,1.99,.08,stone,true);
  door(bay,0,2.41,3.96,0xc2a181,.18);
  bay.ring('glass',iron,0,4.72,.23,.187,.4,32);
  bay.ring('bandStone',stone,0,4.72,.26,.41,.105,32);
  for(let i=1;i<=3;i++)bay.box('bandStone',0x968e83,0,i*.044,1.22-i*.31,6.17-i*.32,i*.088,1.63);
  b.part(name+'.tower');
  const x=-20.66,r=5;
  f.box('render',chalk,x,22.5,0,10,45,10);
  for(let j=0;j<4;j++){
    const d=elevation(b,wall(x,0,pi*j/2));
    for(const [y,th,depth] of [[.6,1.2,.18],[17.4,.23,.29],[26,.24,.25],[32.2,.37,.45],[37.6,.31,.32],[42.2,.3,.43],[42.6,.36,.73],[45.5,.37,.89]])
      d.box('bandStone',y>42?0x695949:stone,0,y,r,10.38,th,depth);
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
    d.box('boards',0x584137,0,44.15,r-.31,10,2.55,.68);
    for(const u of [-2.27,0,2.27]){
      d.arch('boards',0x231d1c,u,43.5,r+.054,1.9,1.78,.44,.123,0x71584a,false);
      d.box('boards',0x89725e,u,43.19,r+.44,2.14,.79,.22);
      for(let j=-2;j<=2;j++)d.ring('carvedStone',0x412e24,u+j*.393,43.16,r+.564,.145,.079);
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
  turn(b,-20.15,5.11,[[0,1.3],[11.75,1.3,0xe3d7be,'render'],[11.98,1.42,stone],
    [13.7,.12,iron,'patinatedSheet'],[14,.06,iron]],8);
  for(const y of [2,5.06,8.17,10.84])f.pane('glass',iron,-20.15,y,6.33,.31,.84);
  b.part(name+'.spire');
  steeple(b,x,0,46.24,5.14,23.66);
  for(const u of [-4.31,4.31])for(const v of [-4.31,4.31]){
    turn(b,x+u,v,[[42,.73],[43.11,1.1,iron],[45.6,1.1,0x564635],[46,1.23,iron]],8);
    steeple(b,x+u,v,46,1.22,7.78);
  }
}

// The window returns follow the three facets of each oriel. The rendered
// parapet is independent of the lower, set-back roof behind it.
function casement(f,x,y,w,h,z,trim,round=false){
  const wood=0x523c2c;
  if(round){
    f.arch('joinery',0x31271d,x,y-.017,z+.048,w+.096,h+.059,w/2+.044,.055,trim,false);
    f.arch('glass',0x9aa9bb,x,y,z+.059,w,h,w/2,.033,shadow,false);
    f.pane('glass',0x8694a6,x,y+h*.29,z+.065,w,.56*h);
    f.pane('glass',0xb4b9ba,x-w*.22,y+h*.665,z+.066,w*.37,h*.21);
    f.box('joinery',wood,x,y+h-w/2,z+.091,w,.041,.051);
  }
  else{
    f.pane('glass',0x263338,x,y+h*.5,z+.05,w,h);
    f.box('bandStone',trim,x,y+h+.088,z+.094,w+.39,.16,.28);
  }
  f.box('bandStone',trim,x,y-.049,z+.081,w+.23,.11,.24);
  for(const s of [-1,1]){
    f.box('bandStone',trim,x+s*(w+.12)/2,y+h*.48,z+.05,.12,h*(round?.825:.96),.167);
    f.box('joinery',wood,x+s*(w-.033)/2,y+h*.446,z+.09,.038,h*.89,.06);
  }
  for(const t of [.27,.53,.79])f.box('joinery',wood,x,y+t*h,z+.09,w,.045,.053);
  if(!round)f.box('joinery',wood,x,y+h*.5,z+.088,.053,h,.063);
}

function frieze(f,start,end,y,z){
  const n=Math.round((end-start)/.34),dx=(end-start)/n;
  f.box('skim',0x8b7b69,(start+end)/2,y,z,end-start,.29,.076);
  for(let i=0;i<n;i++){
    const x=start+i*dx;
    const pt=k=>[x+dx*k/8,y-.083*Math.cos(k*pi/4)];
    for(let k=0;k<8;k++)f.strip('skim',chalk,pt(k),pt(k+1),z+.045,.034);
    f.ring('skim',chalk,x+dx/2,y-.052,z+.046,.041,.032,8);
  }
}

function oriel(b,x){
  const d=elevation(b);
  turn(b,x,-.382,[[3.74,.154],[3.8,.44,0xab855d],[3.89,.486,stone],[3.96,.448,0x907359],
    [4.01,.593,stone],[4.078,.837,0xccb897],[4.18,1.06,0xc9b99c],[4.31,1.21,0xb49b79],
    [4.37,1.32,chalk],[4.43,1.43,stone],[4.48,1.46,0xe8dac6],[4.61,1.46,stone],
    [4.65,1.61,0xe8dac6],[4.74,1.61,stone],[4.79,1.48,0xddcdaa],[5.46,1.48,chalk,'render'],
    [5.52,1.59,stone],[5.62,1.59,0xe4ceb0]],8);
  for(let j=-5;j<=5;j++){
    const a=j*.206,g=elevation(b,wall(x,-.382,a));
    g.box('bandStone',0xf2e0bc,0,4.51,1.379,.106,.17,.112);
    const petal=k=>[4.018+.304*k*k,.602+.627*k];
    for(let k=0;k<6;k++){
      const [y,z]=petal(k/6),[v,t]=petal((k+1)/6);
      g.quad('carvedStone',0xe8d4af,[-.039,y,z],[.039,y,z],[.046,v,t],[-.046,v,t]);
    }
  }
  const p=[[-1.37,0],[-.88,.92],[.88,.92],[1.37,0]];
  for(let j=0;j<3;j++){
    const a=p[j],q=p[j+1],g=elevation(b,edge([a[0]+x,a[1]],[q[0]+x,q[1]]));
    const w=Math.hypot(q[0]-a[0],q[1]-a[1]);
    g.box('render',chalk,w/2,7.07,-.07,w+.015,3.28,.14);
    frieze(g,0,w,5.71,.08);
    g.box('bandStone',stone,w/2,5.95,.08,w+.09,.11,.19);
    g.box('bandStone',stone,w/2,8.34,.08,w+.09,.12,.21);
    for(let i=0,n=j===1?2:1;i<n;i++)casement(g,(i+.5)*w/n,6.04,.52,1.99,0,0xe8ddc3,true);
    g.box('bandStone',0x995142,w/2,8.76,.055,w+.1,.13,.34);
    for(let k=.11;k<w;k+=.18)g.box('bandStone',0xb67058,k,8.63,.115,.089,.14,.2);
    g.box('metal',0x5b493b,w/2,8.849,.064,w+.138,.061,.322);
  }
  d.box('metal',0x554b42,x,8.834,.48,2.47,.049,1.07);
  hip(d,'standing',0x5d554d,x,.093,2.98,2.1,8.871,.391,1.48);
}

export function buildPalac(batch){
  const id='landmark.sk.presov.palac', [a,q]=lines[86].line;
  const b=local(batch,edge(a,q)),f=elevation(b),w=Math.hypot(q[0]-a[0],q[1]-a[1]);
  const trim=0xb69a77,rose=0xb15c4a;
  b.part(id+'.front');
  // Split the front wall for a recessed entrance. The timber leaves sit
  // behind the stone reveal, with a return across both jambs and soffit.
  f.box('render',0xf5eddb,w/2,5.08,-5.27,w,10.16,9.46);
  for(const [a,b] of [[0,5.8],[8.26,w]])f.box('render',0xf5eddb,(a+b)/2,2.16,-.27,b-a,4.32,.54);
  f.box('render',0xf5eddb,w/2,7.24,-.27,w,5.84,.54);
  const pt=(a,z)=>[7.03+1.23*Math.cos(a),3.09+1.23*Math.sin(a),z];
  for(let i=0;i<18;i++){
    const a=i*pi/18,t=(i+1)*pi/18,A=pt(a,0),B=pt(t,0);
    f.quad('bandStone',trim,A,pt(a,-.54),pt(t,-.54),B);
    f.quad('render',chalk,A,[A[0],4.32,0],[B[0],4.32,0],B);
  }
  hip(f,'clay',0x984732,w/2,-5.1,w,9.72,10.12,2.42,13);
  for(const [y,height,z,width,c] of [[5.48,.12,.11,.28,stone],
    [5.95,.105,.125,.25,trim],[8.33,.119,.096,.228,trim],[10.02,.14,.16,.39,rose],
    [10.4,.11,.2,.46,rose],[10.57,.15,.16,.39,trim]])
    f.box('bandStone',c,w/2,y,z,w,height,width);
  frieze(f,0,w,5.71,.069);
  for(const x of [1.38,3.58,10.99,12.09,14.85,15.95]){
    casement(f,x,1.45,.94,1.91,.01,trim);
    for(let k=-2;k<=2;k++)f.box('metal',iron,x+k*.16,2.4,.178,.02,1.84,.03);
  }
  for(const x of [2.6,11.63,15.35])f.pane('metal',iron,x,.33,.16,.6,.29);
  for(const x of [5.45,6.18,6.91,13.05,13.78])casement(f,x,6.05,.49,1.95,0,trim,true);
  b.part(id+'.portal');
  for(const [a,b] of [[0,5.8],[8.26,w]])f.box('bandStone',trim,(a+b)/2,.26,.04,b-a,.51,.18);
  const reveal=elevation(b,wall(0,-.47));
  door(reveal,7.03,2.46,4.1,trim);
  f.box('bandStone',stone,7.03,.09,-.06,3.37,.18,1.02);
  f.box('bandStone',0xb59b7c,7.03,.047,.555,3.65,.095,.46);
  for(let i=0;i<19;i++){
    const a=i*pi/19,t=(i+1)*pi/19;
    const block=(r,k,z)=>[7.03+r*Math.cos(k),3.09+r*Math.sin(k),z];
    f.quad('bandStone',i%3?0xc9ab87:trim,block(1.23,a,.13),block(1.48,a,.13),block(1.48,t,.13),block(1.23,t,.13));
    f.quad('bandStone',stone,block(1.23,a,0),block(1.23,a,.14),block(1.23,t,.14),block(1.23,t,0));
  }
  for(const sign of [-1,1]){
    f.box('bandStone',trim,7.03+sign*1.353,1.56,.068,.243,3.12,.184);
    f.box('bandStone',0xe1c29f,7.03+sign*1.353,3.07,.1,.372,.16,.281);
  }
  reveal.arch('joinery',0x371f16,7.03,.21,.21,2.18,3.79,1.1,.1,shadow,false);
  for(const x of [6.51,7.55]){
    reveal.box('boards',0x553020,x,1.56,.23,.93,2.61,.061);
    for(const y of [.91,2.19])reveal.box('joinery',0x381e12,x,y,.27,.73,1.07,.053);
    reveal.box('metal',gold,7.03+Math.sign(x-7.03)*.11,1.35,.33,.05,.41,.083);
  }
  f.box('bandStone',trim,7.03,4.37,.09,.35,.35,.39);
  for(const x of [5.02,9.21])f.box('castBronze',0x977352,x,2.51,.068,.51,.74,.12);
  for(const x of [.135,w-.135]){
    f.box('metal',0x675846,x,5.22,.163,.108,10.44,.115);
    for(let j=0;j<6;j++)f.box('metal',0x584639,x,.31+j*1.93,.157,.163,.089,.175);
  }
  // The dark inset's inner arched outline is just visible in PO-WM-64027609.
  // Interior and hardware cannot be recovered reliably from this elevation.
  reveal.arch('joinery',0x412d23,7.03,.248,.29,1.83,3.6,.876,.091,0x744d2c,false);
  // Narrow diamond grille clipped inside the arched inset.
  reveal.arch('glass',0x1e2223,7.03,.61,.321,.94,2.86,.47,.091,shadow,false);
  for(const sign of [-1,1])for(let j=-2;j<15;j++){
    const line=t=>[7.03+sign*t,.62+j*.217+t];
    const start=Math.max(-.46,-j*.217);
    const k=j*.217-2.38;
    if(k>.46*Math.SQRT2)continue;
    const end=k<=-.46?.46:(-k+Math.sqrt(2*.46**2-k*k))*.5;
    if(end>start)reveal.strip('metal',0x706757,line(start),line(end),.352,.019);
  }
  for(const sign of [-1,1])reveal.box('joinery',0x674526,7.03+sign*.67,1.79,.323,.11,2.82,.059);
  reveal.box('metal',gold,6.24,1.31,.352,.148,.062,.07);
  b.part(id+'.oriels');
  for(const x of [2.37,11.45,15.47])oriel(b,x);
  b.part(id+'.attic');
  crown(b,w,9,rose);
}

// The silhouette continues across the party wall. Retain the separate
// street chord and change the projecting course under the arcade.
function crown(b,w,spans,rose){
  const f=elevation(b),trim=0xae9577;
  f.box('skim',0x94806d,w/2,11.43,-.235,w,2.05,.47);
  const count=spans*4,dx=w/count;
  for(let i=0;i<2*count;i++)f.box('bandStone',rose,(i+.5)*w/(2*count),10.22,.18,.131,.26,.225);
  for(let i=0;i<count;i++){
    const x=(i+.5)*dx;
    f.arch('skim',i%3===1?0x897e6d:0x837766,x,10.68,.038,dx-.138,1.49,.19,.067,0xcab89f,false);
    if(i%3===1)f.arch('boards',0x30261b,x,11.41,.081,.161,.383,.076,.029,chalk,false);
    for(let j=0;j<5;j++){
      if(i%3===1&&j>2)continue;
      const y=10.79+j*.235,sign=j%2?-1:1;
      f.strip('skim',0xcebea4,[x-.09*sign,y],[x+.091*sign,y+.235],.068,.029);
      f.ring('skim',0xb9af92,x+.067*sign,y+.055,.071,.055,.037,9);
    }
    f.box('bandStone',chalk,i*dx,11.33,.068,.109,1.37,.24);
    f.box('bandStone',0xe3c8a4,i*dx,11.94,.094,.209,.13,.26);
    for(let j=0;j<6;j++)f.ring('skim',0xb6a686,i*dx,10.803+j*.186,.191,.047,.03,4);
  }
  f.box('bandStone',rose,w/2,12.32,.07,w,.168,.36);
  const spacing=w/spans;
  for(let i=0;i<spans;i++){
    const top=t=>[spacing*(i+t),12.79+1.02*Math.pow(Math.abs(t*2-1),2.6),.023];
    for(let j=0;j<10;j++){
      const a=top(j/10),q=top((j+1)/10);
      f.quad('skim',0xe6d6bc,[a[0],12.42,.023],[q[0],12.42,.023],q,a);
      f.strip('metal',0x675449,a,q,.054,.086);
    }
  }
  for(let i=0;i<=spans;i++){
    const x=spacing*i;
    f.box('carvedStone',0xae9875,x,12.931,.082,.117,1.126,.158);
    for(const sign of [-1,1]){
      f.ring('carvedStone',0xae997d,x+sign*.14,13.235,.153,.094,.067);
      f.strip('carvedStone',0xc7b59b,[x+sign*.11,13.22],[x+sign*.27,12.607],.101,.068);
      if((i===0&&sign<0)||(i===spans&&sign>0))continue;
      const tendril=k=>[x+sign*(.34+k*.028),12.566+.068*Math.sin(k*.478)];
      for(let k=0;k<18;k++)f.strip('skim',0xfbedd2,tendril(k),tendril(k+1),.037,.026);
    }
    turn(b,x,-.123,[[12.48,.194],[13.35,.126,trim],[13.47,.241,trim],[13.61,.25,0x715441],
      [13.68,.141,stone],[13.86,.186,chalk],[14.07,.149,trim],[14.2,0,0x694635]]);
  }
}

export function museumReturns(batch){
  const b=local(batch,edge(...lines[88].line)),w=Math.hypot(...lines[88].line[0].map((x,i)=>x-lines[88].line[1][i]));
  const f=elevation(b);
  crown(b,w,4,0xd3b78b);
  f.arch('boards',0x37271e,w*.81,.09,.29,2.08,3.77,1.02,.172,0xd4c09c,false);
  for(let j=-5;j<=5;j++)f.box('joinery',0x73603c,w*.81+j*.18,1.46,.36,.037,2.73,.071);
  f.box('joinery',0xb58a5d,w*.81,2.7,.34,2.05,.096,.115);
  for(let j=0;j<8;j++){
    const x=(j+.5)*w/8;
    f.box('bandStone',0x977456,x,9.47,.176,.31,.82,.51);
    for(let k=0;k<4;k++)f.box('bandStone',0xc5aa7e,x,9.57+.15*k,.137+k*.041,.39+.09*k,.151,.46+.072*k);
    for(const sign of [-1,1])f.strip('skim',0x956f4e,[x,9.24],[x+sign*.32,9.06],.454,.065);
  }
  f.box('bandStone',0xd2b490,w/2,10.24,.125,w,.54,.55);
  const r=elevation(batch,edge(...lines[84].line));
  r.box('render',chalk,4.33,11.1,-.22,8.66,5.12,.46);
  for(let j=0;j<16;j++)for(const y of [9.58,10.78]){
    const x=(j+.5)*.537;
    r.arch('skim',0x907d69,x,y,.08,.336,.94,.17,.046,chalk,false);
    r.box('bandStone',0xede3cb,x-.252,y+.38,.111,.081,.82,.21);
  }
  for(const y of [9.5,10.66,11.91,13.59])r.box('bandStone',0xc9bda5,4.33,y,.056,8.72,.126,.32);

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
    for(let j=0;j<10;j++){
      const p=t=>[.51*Math.cos(t*pi/10),23.24+.54*Math.sin(t*pi/10)];
      f.strip(metal,dark,p(j),p(j+1),1.239,.11);
    }
  }
  turn(b,0,z,[[23.96,0],[23.96,1.61,dark,metal],[24.12,1.83,iron,metal],
    [24.66,1.4,0x433c39,metal],[24.8,1.5,dark,metal],[25.26,.91,0x3a3835,metal],[25.66,.74,iron,metal],
    [25.78,.99,dark,metal],[25.88,.91,dark,metal],[26.08,.55,0x70624e,metal],
    [28.75,.057,dark,metal],[28.95,.214,gold,metal],[29.17,.051,gold,metal],[32.16,.045,iron,metal],[32.32,0,gold,metal]]);
  for(let i=0;i<2;i++){
    const d=elevation(b,wall(0,z,i*pi/2));
    const ray=j=>[Math.sin(j*pi/8)*(j%2?.15:.36),32.16+Math.cos(j*pi/8)*(j%2?.15:.36),.009];
    for(let j=0;j<16;j++)d.quad('metal',0xe2b54f,[0,32.16,0],ray(j),ray(j+1),ray(j+1));
  }
}

function framed(f,x,y=2.79){
  casement(f,x,y,1.13,2.48,.012,chalk);
  f.box('bandStone',chalk,x,y+2.89,.1,2.15,.136,.32);
  for(const s of [-1,1])f.strip('bandStone',chalk,[x+s*1.09,y+2.98],[x,y+3.47],.195,.151);
  f.box('bandStone',stone,x,y+3.18,.178,.18,.32,.176);
  lattice(f,x,y+.04,1.08,2.37);
}

function lattice(f,x,y,w,h){
  for(const sign of [-1,1])for(let t=-w;t<h;t+=.216){
    const a=Math.max(-t,0),q=Math.min(h-t,w);
    if(q-a<1e-6)continue;
    f.strip('metal',0x9c9077,[x+sign*(a-w*.5),y+t+a],[x+sign*(q-w*.5),y+t+q],.173,.024);
  }
}

export function buildTrojica(batch){
  const id='landmark.sk.presov.trojica', b=local(batch,wall(-6.67,-68.49,-.361)),f=elevation(b);
  const ochre=0xf3c266,trim=0xffedc0,red=0xac532f,h=13.16;
  const plan=[[-10.6,0],[-10.6,29],[-7.4,29],[-7.4,34.5],[-3.3,38.3],[3.3,38.3],[7.4,34.5],[7.4,27.4],[10.6,27.4],[10.6,0]];
  b.part(id+'.nave');
  for(let i=0;i<plan.length;i++){
    const a=plan[i],q=plan[(i+1)%plan.length];
    const {f:d,w}=face(b,a,q,h,ochre,trim,i===0?[(q[1]-a[1])*2.5/4,1.06]:null,true);
    for(const x of [.21,w-.21]){
      d.box('render',0xeab159,x,6.9,.079,.39,11.38,.172);
      d.box('bandStone',trim,x,12.54,.128,.61,.26,.315);
    }
    if(i===0||i===8||i===9){
      const bays=i===8?3:4;
      for(let k=0;k<bays;k++){
        const x=w*(k+.5)/bays;
        light(d,x,9.36,1.38,1.97,0,trim);
        if(i===0&&k===2){
          door(d,x,1.86,3.63);
          for(const s of [-1,1]){
            d.box('carvedStone',0x9d7a52,x+s*1.09,1.86,.192,.239,3.72,.37);
            d.box('carvedStone',0xd2b98e,x+s*1.08,3.62,.232,.44,.163,.46);
            d.box('carvedStone',0xa88963,x+s*1.08,.295,.213,.42,.59,.53);
            d.ring('carvedStone',stone,x+s*.76,4.28,.3,.223,.112);
          }
          d.box('carvedStone',stone,x,.096,.65,3.14,.19,1.41);
          d.box('carvedStone',0xba9473,x,4.42,.26,.58,.74,.36);
          for(const s of [-1,1]){
            d.strip('bandStone',stone,[x+s*1.57,4.03],[x,4.78],.25,.19);
            d.box('bandStone',stone,x+s*1.22,3.72,.19,.38,.46,.41);
          }
          d.box('bandStone',stone,x,4.05,.2,3.12,.21,.57);
        }else framed(d,x);
        if(k&&i!==8)d.box('render',0xedb65d,w*k/bays,6.91,.019,.43,11.8,.162);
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
    // Gutter, offset shoes and bands at the rainwater connections.
    d.box('metal',0x793c27,w/2,h-.16,.28,w,.14,.155);
    d.box('metal',0x744636,.013,.64,.22,.143,1.28,.152);
    for(let j=0;j<6;j++)d.box('metal',0x744636,0,1.33+j*2.02,.22,.157,.064,.16);
    d.box('metal',red,0,6.45,.22,.089,12.9,.101);
    const ridge=k=>[0,20.14,k>0&&k<9?30.47:6.4];
    const A=[a[0],h,a[1]],B=[q[0],h,q[1]],C=ridge(i+1),D=ridge(i);
    f.quad('standing',0xa34029,A,B,C,D);
    // Folded seams run up the slope. Stop each one at the ridge or hip.
    const run=(C[0]-A[0])*(B[0]-A[0])/w+(C[2]-A[2])*(B[2]-A[2])/w;
    const back=(D[0]-A[0])*(B[0]-A[0])/w+(D[2]-A[2])*(B[2]-A[2])/w;
    const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
    const lip=([x,y,z])=>[x,y+.046,z];
    for(let k=.293;k<w;k+=.544){
      const a=mix(A,B,k/w);
      const t=k<back?mix(A,D,k/back):k>run?mix(B,C,(w-k)/(w-run)):mix(D,C,(k-back)/(run-back||1));
      f.quad('metal',0x742e1d,a,t,lip(t),lip(a));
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
    if(i===1){
      d.box('metal',0x95442d,0,3.19,.183,.117,6.38,.117);
      for(const y of [.48,2.4,4.42,6.24])d.box('metal',0x713720,0,y,.183,.16,.066,.16);
    }
    for(const x of i===1?[2.76,8.08]:i===0?[1.17]:[]){
      d.pane('glass',0x384042,x,4.066,.029,1.1,2.51);
      for(const sign of [-1,1])d.box('carvedStone',chalk,x+sign*.61,4.066,.047,.123,2.71,.14);
      for(const y of [2.756,5.385])d.box('carvedStone',chalk,x,y,.059,1.34,.136,.157);
      lattice(d,x,2.811,1.073,2.477);
    }
    if(!i){
      d.ring('glass',iron,.235,4.54,.09,.068,.145);
      d.ring('carvedStone',trim,.235,4.54,.12,.173,.065);
    }
  }
  hip(f,'standing',0xc14d2e,6.88,32.93,7.66,11.46,6.4,3.45,.28);
}
