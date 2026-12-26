// Košice Old Town frame. See docs/landmarks/ke-elisabeth/versions/2026.md.
// Mapped roof parts and reported heights constrain the silhouette. Profiles,
// openings and the nave section are a provisional photo-based interpretation.
import {elevation,turn,wall,hip} from './stonework.js';

export const elisabeth={id:'ke-elisabeth',en:'St Elisabeth Cathedral',sk:'Dóm svätej Alžbety',
  year:2026,way:22895889,anchors:{west:[16,0,-9.5],crossing:[38.7,0,-9.5],
    tower:[20,59,-21.8],altar:[64,0,-9.5]},inventory:'docs/landmarks/ke-elisabeth/evidence.md'};
const stone='bandStone',pale=0xd6c5a4,trim=0xe5d7ba,base=0xa38b70,dark=0x665749,
  glass=0x293b42,bronze=0x413933,gold=0xdca843,pi=Math.PI;
const face=(b,x,z,a)=>elevation(b,wall(x,z,a));

function lancet(f,x,y,z,w,h,count=3,light=glass){
  const rise=w*.71,edge=Math.min(.22,w*.095),pitch=w/count;
  f.arch(stone,dark,x,y-.13,z,w+.36,h+.29,rise+.09,.16,base);
  f.arch('glass',light,x,y,z+.1,w,h,rise,edge,trim);
  f.box(stone,pale,x,y-.16,z+.07,w+.72,.21,.4);
  const top=y+h-rise;
  for(let i=1;i<count;i++)f.box(stone,pale,x-w/2+i*pitch,(top+y)/2,z+.15,.09,top-y,.12);
  for(let i=0;i<count;i++){
    const cx=x-w/2+(i+.5)*pitch;
    f.arch('glass',light,cx,top-.42*pitch,z+.15,pitch*.91,pitch*.84,pitch*.52,.046,pale);
    for(const s of [-1,1])f.strip('metal',0x69614f,[cx+s*pitch*.16,y],[cx+s*pitch*.16,top-.33],z+.17,.026);
  }
  for(let j=1;j<(h-rise)/.86;j++)f.pane('metal',0x756957,x,y+j*.86,z+.18,w,.036);
  if(w>1.6){
    f.ring(stone,pale,x,top+w*.324,z+.18,w*.163,.083,14);
    for(let i=0;i<4;i++)f.ring(stone,pale,x+w*.084*Math.cos(i*pi/2),top+w*(.324+.084*Math.sin(i*pi/2)),z+.19,w*.069,.038,8);
  }
}
function doorway(f,w){
  for(let i=0;i<4;i++)f.arch(stone,i%2?base:dark,0,.1,.09+i*.09,w-i*.32,8.45-i*.38,3.45-i*.22,.17,trim);
  for(const s of [-1,1]){
    const x=s*w*.192;
    f.arch('joinery',0x542f20,x,.12,.54,w*.329,4.86,.85,.13,pale);
    for(let i=0;i<5;i++)f.pane('joinery',0x34241c,x+(.5-i/4)*w*.28,2.05,.56,.024,3.79);
    for(const y of [.7,2.5,3.5])f.pane('metal',bronze,x,y,.57,w*.306,.09);
    f.box(stone,pale,s*(w*.5+.27),2.7,.49,.49,5.4,.75);
    f.strip(stone,trim,[s*(w*.5+.42),5.4],[0,9.33],.53,.32);
  }
  f.box(stone,trim,0,2.57,.6,.22,5.14,.4);
  f.ring(stone,pale,0,6.06,.49,.42,.11);
  for(let i=0;i<3;i++)f.box(stone,base,0,.045+i*.038,.59,w+1.69-i*.48,.088,2.5-i*.48);
}

function finial(batch,x,z,y,size=1){
  const h=size;
  turn(batch,x,z,[[y,.32*h],[y+.36*h,.37*h,pale],[y+.5*h,.27*h,trim],
    [y+2.62*h,.043*h,base],[y+2.69*h,.12*h,trim],[y+3.08*h,0,pale]],4,pi/4);
}
function buttress(batch,f,x,h,depth){
  for(const [lo,hi,z] of [[.08,1.3,depth+.28],[1.3,h*.42,depth],[h*.42,h*.8,depth*.76],[h*.8,h,.49]]){
    f.box(stone,lo<1?base:pale,x,(lo+hi)/2,z/2,.72,hi-lo,z);
    f.box(stone,trim,x,hi,.5*z,.89,.19,z+.15);
    f.quad(stone,base,[x-.42,hi+.09,z],[x+.42,hi+.09,z],[x+.42,hi+.5,0],[x-.42,hi+.5,0]);
  }
  const [u,,v]=f.point(x,h,.28);
  finial(batch,u,v,h,h>17?1.37:1.04);
}
function front(batch,f,w,entry=true){
  const e=w/2;
  f.box(stone,pale,0,11.25,-.33,w,22.5,.66);
  f.box(stone,base,0,.52,.05,w,1.04,.29);
  for(const y of [9.1,10.81,21.9,22.4])f.box(stone,trim,0,y,.14,w,.2,.46);
  if(entry)doorway(f,Math.min(6,w*.57));
  lancet(f,0,11.38,.13,Math.min(w*.55,5.7),10.19,5);
  for(let i=-3;i<=3;i++){
    const u=i*w*.108;
    f.ring(stone,base,u,10,.33,w*.048,.12);
    for(const s of [-1,1])for(const t of [-1,1])
      f.ring(stone,trim,u+s*w*.014,10+t*w*.014,.38,w*.018,.053,8);
  }
  for(const side of [-1,1]){
    const x=side*(e-1.64);
    f.box(stone,pale,x,11.2,.21,.44,22.4,.67);
    f.arch(stone,dark,x,3.4,.55,.61,3.1,.78,.1,trim);
    for(const y of [3.3,6.61,9,10.88,18.34,21.73]){
      f.box(stone,base,x,y,.36,.87,.14,.73);
      f.box(stone,trim,x,y+.16,.36,.67,.17,.62);
    }
    for(const y of [6.7,18.6,22.2]){
      const [u,,v]=f.point(x,y,.55);
      finial(batch,u,v,y,.77);
    }
  }
  const peak=[0,30,.14];
  f.quad(stone,pale,[-e,22.43,.14],[e,22.43,.14],peak,peak);
  for(const s of [-1,1]){
    for(const k of [e-.34,e-.99])buttress(batch,f,s*k,22.5+(e-k)*1.7,1.22);
    f.strip(stone,base,[s*e,22.42],[0,30.22],.27,.38);
    for(let i=1;i<=6;i++){
      const x=s*e*i/7,y=30.18-i*1.071;
      f.box(stone,trim,x,y,.36,.21,.88,.24);
      f.box(stone,pale,x,y+.21,.36,.48,.14,.27);
    }
  }
  for(let i=-3;i<=3;i++){
    const h=5.63-Math.abs(i)*1.29;
    f.arch('glass',dark,i*.99,22.83,.22,.58,h,.63,.1,trim);
  }
  const [x,,z]=f.point(0,0,.1);
  finial(batch,x,z,30,.74);
}

function tower(batch,north){
  const z=north?-21.8:3.1,x=20,d=elevation(batch),h=north?40:24.6,paint=north?0xc5ae8a:0xa18972;
  // The lower shafts are square. Both upper stages turn through eight faces.
  d.box(stone,paint,x,7.1,z,8.15,14.2,8.15);
  turn(batch,x,z,[[13.4,4.45],[h,4.45,paint]],8);
  for(let k=0;k<8;k++){
    const a=pi*k/4,f=face(batch,x-4.12*Math.sin(a),z+4.12*Math.cos(a),a);
    if(k%2===0){
      if(k!==0||!north)lancet(f,0,3.5,.03,1.72,6.9,2);
      for(const s of [-1,1])buttress(batch,f,s*3.61,14.38,.74);
    }
    lancet(f,0,15.38,.025,1.86,6.53,2);
    for(const s of [-1,1])f.box(stone,base,s*1.59,(h+14)/2,.03,.25,h-14,.43);
    if(north){
      lancet(f,0,25.25,.05,1.41,4.91,2);
      f.arch('boards',bronze,0,32.77,.06,1.88,4.72,1.17,.16,pale);
      for(let j=0;j<12;j++)f.box('boards',0x78604b,0,33+j*.28,.12,1.85,.068,.17);
      f.ring('metal',gold,0,38.8,.16,.74,.095,20);
      f.pane('metal',bronze,0,38.8,.11,1.4,1.37);
      f.strip('metal',gold,[0,38.8],[.15,39.37],.2,.073);
      f.strip('metal',gold,[0,38.8],[-.37,38.65],.2,.074);
    }
  }
  for(const y of north?[14,22.8,24.4,31.36,32.1,39.87]:[14,22.8,24.4])
    turn(batch,x,z,[[y-.22,4.48],[y,4.78,base],[y+.16,4.78,pale],[y+.32,4.42,trim]]);
  if(!north){
    turn(batch,x,z,[[24.57,4.65],[30.17,.084,0x92503d,'clay'],[30.6,0,gold,'metal']]);
    for(let i=0;i<8;i++)finial(batch,x+4.17*Math.cos((i+.5)*pi/4),z+4.17*Math.sin((i+.5)*pi/4),24.55,.68);
    return;
  }
  const cap=[[40.1,4.69],[40.62,4.9],[41,4.6],[42,4.21],[43.77,3.69],[44.83,2.3],[45.7,1.67],
    [46,1.82],[46.32,1.68],[49.33,1.68],[49.61,1.87],[50.1,1.64],[51.22,1.25],[52.26,.61],
    [53.1,.76],[54.54,.66],[55.36,.17],[57.1,.045]];
  turn(batch,x,z,cap.map(([y,r],i)=>[y,r,[1,7,10,14,17].includes(i)?gold:0x302e2c,'metal']));
  for(let i=0;i<8;i++){
    const a=i*pi/4;
    const f=face(batch,x-1.56*Math.sin(a),z+1.56*Math.cos(a),a);
    f.arch('glass',0x181b19,0,46.44,.05,.79,2.51,.55,.061,gold,false);
    const at=([y,r],s)=>[x+(r+.045)*Math.cos(a+pi/8+s),y,z+(r+.045)*Math.sin(a+pi/8+s)];
    for(let j=1;j<cap.length;j++)batch.quad('metal',gold,at(cap[j-1],-.019),at(cap[j],-.019),at(cap[j],.019),at(cap[j-1],.019));
  }
  d.box('metal',gold,x,57.77,z,.16,2.95,.16);
  d.box('metal',gold,x,58.27,z,1.52,.13,.16);
}

function bay(batch,f,w,upper){
  const y=upper?12.02:.04,h=upper?10.28:11.97;
  f.box(stone,pale,0,y+h/2,-.27,w+.02,h,.54);
  f.box(stone,base,0,y+.53,.025,w,1.06,.19);
  f.box(stone,trim,0,y+h-.14,.08,w,.3,.42);
  lancet(f,0,y+(upper?1.87:2.14),.08,w*.51,upper?7.2:8.06,3);
  if(!upper){
    buttress(batch,f,w*.5,12.53,1.26);
    for(let i=-2;i<=2;i++){
      f.ring(stone,base,i*w*.18,12.47,0,w*.075,.1,9);
      f.box(stone,pale,(i+.5)*w*.18,12.48,0,.11,.78,.17);
    }
    f.box(stone,trim,0,12.9,0,w,.14,.23);
  }else buttress(batch,f,w*.5,22.54,.65);
}

function churchEnd(batch){
  const x=61.4,z=-9.5,r=5.5,d=elevation(batch);
  const points=[[x,z+5.5],[67,z+5.5],[71,z+4.06],[73.4,z+1.77],[73.4,z-1.77],[71,z-4.06],[67,z-5.5],[x,z-5.5]];
  const peak=[66.6,29.5,z],hipEnd=[x,29.5,z];
  for(let i=1;i<points.length;i++){
    const [ax,az]=points[i-1],[bx,bz]=points[i],w=Math.hypot(bx-ax,bz-az);
    const f=face(batch,(ax+bx)/2,(az+bz)/2,Math.atan2(bz-az,bx-ax));
    f.box(stone,pale,0,11.16,-.28,w+.13,22.32,.56);
    for(const y of [1.3,5.4,11.8,21.93,22.29])f.box(stone,trim,0,y,.1,w+.14,.21,.41);
    lancet(f,0,6.29,.045,w*.66,14.6,3);
    buttress(batch,f,w/2,23.14,1.37);
    d.quad('glazedScale',0xffffff,[ax,22.3,az],[bx,22.3,bz],i===7?hipEnd:peak,i===1?hipEnd:peak);
  }
  for(const dz of [-r,r]){
    turn(batch,x,z+dz,[[0,1.38],[22.6,1.38,pale],[23,1.5,trim],[25.5,1.23,base],[28.2,0,bronze,'metal']]);
  }
}
function vault(batch){
  const d=elevation(batch),centre=-9.5;
  d.box('flags',0xbdb398,38.7,.02,centre,44,.07,30);
  d.box('flags',0xbdb398,65,.02,centre,9,.07,10.8);
  // Keep roof undersides out of the view through the choir and organ loft.
  for(const [x,a] of [[23.8,-pi/2],[65.7,pi/2]]){
    const f=face(batch,x,centre,a);
    const east=x>40;
    const sill=east?0:15;
    f.box('skim',trim,0,(sill+22.32)/2,0,10.65,22.32-sill,.18);
    f.quad('skim',trim,[-5.32,22.32,.09],[5.32,22.32,.09],[0,29.3,.09],[0,29.3,.09]);
    if(east)for(const y of [.48,2.67,6.82])f.box(stone,base,0,y,.12,10.42,.18,.38);
    for(const i of east?[-1,0,1]:[0]){
      const u=i*3.18,y=east?7.3:15.3;
      lancet(f,u,y,.11,east?2.35:5.22,east?14.22:7.43,east?2:5,0x3a515e);
      for(let j=0;j<(east?14:4);j++){
        for(let k=0;k<(east?2:5);k++){
          const cx=u+(east?k-.5:k-2)*(east?1.175:1.044),v=y+.47+.853*j;
          f.ring('glass',(k+j)%2?0x996a32:0x7b3531,cx,v,.246,.3,.19);
          f.ring('glass',0xcfb465,cx,v,.248,.12,.075);
        }
      }
    }
  }
  for(const side of [-1,1]){
    for(const [left,right,n] of [[24,33.2,2],[44.2,61.4,3]]){
      for(let i=0;i<=n;i++)turn(batch,left+i*(right-left)/n,centre+side*10.51,
        [[.06,.68],[.52,.68,base],[.86,.53,pale],[11.36,.44,trim],[11.65,.67,base],[12.89,.7,pale]]);
    }
  }
  // A reversible interior sketch. Rib springing and radii are working estimates.
  const stations=[24,28.6,33.2,38.7,44.2,49.9,55.65,61.4];
  for(const x of stations)for(const side of [-1,1]){
    const z=centre+side*5.14;
    turn(batch,x,z,[[.06,.92],[.54,.93,base],[.92,.66,pale],[14.75,.55,trim],[15.1,.91,base],[15.39,.91,pale]]);
    for(let i=0;i<6;i++)turn(batch,x+.54*Math.cos(i*pi/3),z+.54*Math.sin(i*pi/3),
      [[.69,.14],[14.96,.14,0xb8a480]],6);
  }
  stations.push(65.7);
  for(let j=1;j<stations.length;j++){
    const left=stations[j-1],right=stations[j];
    for(const s of [-1,1]){
      const curve=(x,t,dy=0)=>[x,15.24+8.28*Math.sin(t*pi/2)+dy,centre+s*5.13*Math.cos(t*pi/2)];
      for(let k=0;k<12;k++){
        const t=k/12,u=(k+1)/12;
        d.quad('skim',0xe5c77d,curve(left,t),curve(right,t),curve(right,u),curve(left,u));
        for(const v of [0,1,2]){
          const arc=(t,w)=>curve(v===0?left+w:v===1?left+w+(right-left)*t/2:right+w-(right-left)*t/2,t,-.13);
          d.quad(stone,0x847057,arc(t,-.10),arc(t,.1),arc(u,.1),arc(u,-.10));
        }
      }
      // The inner arcades leave the ground plane and sightlines open.
      const z=centre+s*5.04;
      for(const sign of [-1,1])for(let k=0;k<9;k++){
        const edge=t=>[(left+right)/2+sign*(right-left)/2*Math.cos(t*pi/2),10.35+4.96*Math.sin(t*pi/2),z];
        const a=edge(k/9),b=edge((k+1)/9);
        d.quad(stone,pale,a,b,[b[0],15.67,z],[a[0],15.67,z]);
      }
    }
  }
  const west=face(batch,23.6,centre,-pi/2);
  west.box(stone,trim,0,5.6,0,10.3,1.15,2.35);
  for(let i=-1;i<=1;i++)west.arch('boards',0x4a392c,3.28*i,.06,1.21,2.9,5.09,1.6,.19,pale);
  west.box('boards',0x6f4022,0,8.25,0,8.7,5.6,1.8);
  for(let i=-15;i<=15;i++){
    const h=3.65+2.05*Math.cos(i*.48);
    west.box('metal',0xb6ada1,i*.25,7.06+h/2,.96,.19,h,.29);
  }
  for(let i=-6;i<=6;i++)west.box('joinery',gold,i*.64,6.52,1.18,.13,1.33,.11);
  const east=face(batch,65,centre,pi/2);
  east.box('boards',0x864321,0,4.37,0,5.8,8.72,.71);
  for(let i=-3;i<=3;i++){
    const h=8.7-Math.abs(i)*1.14;
    east.arch('boards',i%2?0x973c1d:0x544532,i*.81,2.08,.49,.63,h,1.48,.11,gold);
    finial(batch,65,centre+i*.81,h+2,.71);
  }
  east.box('skim',trim,0,1,.85,5.2,1.22,1.31);
  turn(batch,44,centre-4.25,[[0,.39],[2.5,.44,base],[2.96,1.07,gold],[4.06,1.05,0x794026,'boards'],[4.22,1.12,gold]]);
  for(let i=0;i<8;i++){
    const a=i*pi/4,f=face(batch,44-.99*Math.sin(a),centre-4.25+.99*Math.cos(a),a);
    f.pane('boards',0x542913,0,3.54,.033,.58,.87);
    for(const s of [-1,1])f.box('joinery',gold,s*.33,3.54,.041,.044,1.1,.048);
    f.ring('joinery',gold,0,3.54,.06,.21,.044,8);
  }
}

export function buildElisabeth(batch){
  const d=elevation(batch);
  for(const side of [-1,1]){
    const a=side===1?0:pi;
    for(const [l,r,count] of [[24,33.2,2],[44.2,61.4,3]]){
      const w=(r-l)/count;
      for(let j=0;j<count;j++){
        const x=l+w*(j+.5);
        bay(batch,face(batch,x,-9.5+side*15.5,a),w,false);
        bay(batch,face(batch,x,-9.5+side*5.5,a),w,true);
      }
      const f=face(batch,(l+r)/2,-9.5,a);
      f.quad('standing',0x61504a,[-(r-l)/2,12,15.5],[(r-l)/2,12,15.5],[(r-l)/2,14,5.48],[-(r-l)/2,14,5.48]);
    }
    const transept=side===1?11.85:-25.4;
    front(batch,face(batch,38.7,transept,a),11);
    for(const sign of [-1,1]){
      const length=Math.abs(transept+9.5);
      const f=face(batch,38.7+sign*5.5,transept,-sign*pi/2);
      f.box(stone,pale,side*sign*(length-5.5)/2,17.1,-.2,length-5.5,10.3,.4);
      f.box(stone,pale,side*sign*(length-15.5)/2,6,-.2,length-15.5,12,.4);
      if(side===1)lancet(f,sign*2.86,2.56,.07,2.34,7.67,2);
    }
    d.box(stone,pale,61.1,6,-9.5+side*10.5,.57,12,10);
    for(const x of [24,33.2,44.2,61.34]){
      const tip=[x,14,-9.5+side*5.48];
      d.quad(stone,pale,[x,11.91,-9.5+side*5.48],[x,11.91,-9.5+side*15.5],tip,tip);
    }
    lancet(face(batch,61.45,-9.5+side*10.5,-pi/2),0,2,.08,3.14,8.4);
  }
  hip(d,'glazedScale',0xffffff,38.7,-9.5,45.6,11.42,22.28,7.22,45.6,false);
  hip(face(batch,38.7,-6.75,pi/2),'glazedScale',0xffffff,0,0,37.42,11.37,22.29,7.21,37.42);
  front(batch,face(batch,16,-9.5,pi/2),15.6);
  churchEnd(batch);
  for(const s of [-1,1])tower(batch,s<0);
  turn(batch,38.7,-9.5,[[28.3,1.92],[30.22,2,bronze,'metal'],[30.57,1.5,base],
    [35,1.35,bronze,'metal'],[35.3,1.81,0x5e665f,'metal'],[45.5,.06,0xffffff,'patinatedSheet'],[46.3,0,gold,'metal']]);
  for(let i=0;i<8;i++)finial(batch,38.7+1.38*Math.cos(i*pi/4),-9.5+1.38*Math.sin(i*pi/4),34.85,.68);
  vault(batch);
}
