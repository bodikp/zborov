// Košice Old Town frame. See docs/landmarks/ke-elisabeth/versions/2026.md.
// First-cycle height grids and roof parts constrain the silhouette. Profiles,
// openings and the nave section are a provisional photo-based interpretation.
import {interior} from './ke-elisabeth-interior.js';
import {elevation,turn,wall,hip} from './stonework.js';

export const elisabeth={id:'ke-elisabeth',en:'St Elisabeth Cathedral',sk:'Dóm svätej Alžbety',
  year:2026,way:22895889,anchors:{west:[16,0,-9.5],crossing:[38.7,0,-9.5],
    tower:[20,59,-21.8],altar:[64,0,-9.5]},inventory:'docs/landmarks/ke-elisabeth/evidence.md'};
const stone='dressedCourse',pale=0xd4c8b4,trim=0xe8dec6,base=0x97887a,dark=0x665749,
  glass=0x293b42,bronze=0x413933,gold=0xdca843,pi=Math.PI;
const face=(b,x,z,a)=>elevation(b,wall(x,z,a));

function lancet(f,x,y,z,w,h,count=3,light=glass){
  const rise=w*.71,edge=Math.min(.22,w*.095),pitch=w/count;
  f.arch(stone,dark,x,y-.13,z,w+.36,h+.29,rise+.09,.16,base);
  const pane=light===glass?'glass':'leadedLight';
  f.arch(pane,light===glass?light:0xe0ceaa,x,y,z+.1,w,h,rise,edge,trim);
  if(w>2.9)for(const s of [-1,1]){
    for(const [d,b] of [[.24,.16],[.32,.073]]){
      f.box(stone,pale,x+s*(w*.5+d),y+(h-rise)/2,z+d*.43,b,h-rise,b*1.6);
      for(let j=0;j<14;j++){
        const p=t=>[x+s*(w+2*d)*(Math.cos(t*pi/3)-.5),y+h-rise+(rise+d)*Math.sin(t*pi/3)/.866];
        f.strip(stone,b>.1?base:trim,p(j/14),p((j+1)/14),z+d*.47,b);
      }
    }
    for(let i=0;i<3;i++)f.ring(stone,pale,x+s*w*(.085+.088*i),y+h-rise*.89,z+.2,w*.049,.055,10);
  }
  f.box(stone,pale,x,y-.16,z+.07,w+.72,.21,.4);
  const top=y+h-rise;
  for(let i=1;i<count;i++)f.box(stone,pale,x-w/2+i*pitch,(top+y)/2,z+.15,.09,top-y,.12);
  for(let i=0;i<count;i++){
    const cx=x-w/2+(i+.5)*pitch;
    f.arch(pane,light,cx,top-.42*pitch,z+.15,pitch*.91,pitch*.84,pitch*.52,.046,pale);
    for(const s of [-1,1])f.strip('metal',0x69614f,[cx+s*pitch*.16,y],[cx+s*pitch*.16,top-.33],z+.17,.026);
  }
  for(let j=1;j<(h-rise)/.86;j++)f.pane('metal',0x756957,x,y+j*.86,z+.18,w,.036);
  if(w>1.6){
    f.ring(stone,pale,x,top+w*.324,z+.18,w*.163,.083,14);
    for(let i=0;i<4;i++)f.ring(stone,pale,x+w*.084*Math.cos(i*pi/2),top+w*(.324+.084*Math.sin(i*pi/2)),z+.19,w*.069,.038,8);
  }
}
// Low relief is built in layers. These small stone masses indicate niches,
// heads, mantles and canopies without claiming to reconstruct the iconography.
function niche(batch,f,x,y,z,size){
  const [u,,v]=f.point(x,0,z);
  const profile=[[0,.19],[.09,.21,base],[.16,.15,pale],[.38,.12,trim],[.6,.16,pale],
    [.69,.072,base],[.79,.096,trim],[.87,.083,trim],[.92,.01,base]];
  turn(batch,u,v,profile.map(([h,r,c])=>[y+h*size,r*size,c]),7);
  f.box(stone,pale,x,y+.99*size,z,.43*size,.074*size,.46*size);
  finial(batch,u,v,y+size,.25*size);
}

function portal(batch,f,kind){
  const foil=(u,y,z,r)=>{
    f.ring(stone,base,u,y,z,r,.082,16);
    for(let i=0;i<4;i++)f.ring(stone,trim,u+Math.cos(i*pi/2)*r*.53,y+Math.sin(i*pi/2)*r*.53,z+.048,r*.41,.048,9);
  };
  const north=kind==='north',south=kind==='south';
  if(south){
    // A porch with an actual recess. Its jambs carry a smaller ribbed vault.
    for(const s of [-1,1]){
      f.box(stone,pale,s*3.43,4.95,-2.67,1.39,9.9,5.42);
      f.box(stone,base,s*3.43,.73,-2.67,1.58,1.46,5.61);
      for(let j=0;j<15;j++){
        const edge=t=>[s*2.74*(1-t),6.64+2.91*(1-(1-t)**1.35)];
        const a=edge(j/15),b=edge((j+1)/15);
        f.quad(stone,pale,[...a,0],[...b,0],[b[0],10,0],[a[0],10,0]);
        f.quad(stone,base,[...a,0],[...b,0],[...b,-5.41],[...a,-5.41]);
        f.strip(stone,trim,a,b,.09,.23);
        for(let k=1;k<=3;k++){
          const inset=([x,y])=>[x+s*k*.061,y+k*.079];
          f.strip(stone,k%2?base:trim,inset(a),inset(b),.09+.058*k,.105);
        }
        if(j%2){
          f.ring(stone,trim,a[0],a[1]+.38,.28,.104,.086,7);
          const mid=edge((j+.5)/15);
          for(const sign of [-1,1])f.strip(stone,trim,[mid[0],mid[1]-.21],[mid[0]+.166*sign,mid[1]],.19,.053);
        }
        for(const t of [-1,1]){
          const rib=(p,d)=>[p[0],p[1]-.1,-2.7+t*p[0]+d];
          f.quad(stone,trim,rib(a,-.1),rib(a,.1),rib(b,.1),rib(b,-.1));
        }
      }
      // Solid corbel and shield. The crest is simplified.
      const u=s*1.82;
      f.box(stone,base,u,9.98,.102,.62,.67,.259);
      for(let j=0;j<8;j++){
        const edge=t=>[u+s*.38*Math.cos(t*pi),9.89-.39*Math.sin(t*pi)];
        const a=edge(j/8),b=edge((j+1)/8);
        f.quad(stone,pale,[...a,.253],[...b,.253],[b[0],10.26,.253],[a[0],10.26,.253]);
        f.quad(stone,base,[...a,.014],[...b,.014],[...b,.253],[...a,.253]);
        f.strip(stone,trim,a,b,.262,.057);
      }
      f.box(stone,trim,u,10.28,.167,.87,.084,.317);
      for(const t of [-1,1]){
        f.strip(stone,base,[u+t*.28,10.27],[u,10.62],.24,.085);
        f.ring(stone,trim,u+t*.208,10.51,.24,.133,.054);
        f.box(stone,trim,u+t*.37,10.07,.14,.044,.43,.28);
      }
      for(let j=1;j<=6;j++){
        const u=s*j*.435;
        f.ring(stone,base,u,11.56,.18,.214,.061,12);
        f.box(stone,trim,u,11.26,.163,.104,.33,.23);
        for(const sign of [-1,1])f.strip(stone,trim,[u,11.4],[u+sign*.198,11.76],.29,.053);
      }
      f.strip(stone,trim,[s*.29,9.65],[0,10.4],.34,.13);
    }
    foil(0,10.96,.31,.37);
    niche(batch,f,0,9.88,.27,.61);
    const [x,,z]=f.point(0,0,-2.7);
    turn(batch,x,z,[[8.65,.02],[8.94,.24,trim],[9.23,.14,base],[9.5,.43,pale]]);
  }
  const depth=south?-5.11:.04;
  const door=(x,w,h)=>{
    f.arch('joinery',0x41261b,x,.12,depth+.19,w,h,1.04,.13,trim);
    for(let i=-2;i<=2;i++)f.pane('joinery',0x291e18,x+i*w*.18,2.13,depth+.22,.022,3.95);
    for(const y of [.7,2.4,3.63]){
      f.pane('metal',bronze,x,y,depth+.24,w,.087);
      for(const s of [-1,1])f.ring('metal',bronze,x+s*w*.28,y,depth+.25,.134,.054,9);
    }
    for(let i=-2;i<=2;i++){
      const u=i*w*.18;
      f.ring(stone,trim,x+u,h-.24-.7*(u*2/w)**2,depth+.32,.13,.068,9);
    }
  };
  for(let j=0;j<4;j++)f.arch(stone,j%2?base:dark,0,.1,depth+.04*j,5.2-.31*j,7.97-.24*j,2.68-.14*j,.16,trim);
  if(north||south){
    for(const side of [-1,1])door(side*1.03,1.56,4.88);
    if(south)niche(batch,f,0,2.42,depth+.48,1.56);
    f.box(stone,pale,0,1.28,depth+.35,.45,2.52,.46);
  }else{
    door(0,2.5,5.16);
    for(const side of [-1,1]){
      const x=side*6.41;
      f.arch(stone,dark,x,.1,.11,2.41,6.86,1.88,.17,pale);
      door(x,1.84,4.91);
      lancet(f,x,7.9,.1,1.79,4.62,2);
    }
    lancet(f,0,8.69,.12,1.64,3.93,2);
  }
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const u=side*(2.15+.36*i);
      f.box(stone,i%2?pale:base,u,3.47,depth+.17,.19,6.94,.73-i*.09);
      if(!north||i!==1)niche(batch,f,u,2.36,depth+.57,1.28);
    }
  }
  if(north){
    // Project the centre statue and its canopy ahead of the pier.
    niche(batch,f,0,2.14,.84,1.59);
    f.box(stone,base,0,1.11,.68,.48,2.1,.62);
    for(const sign of [-1,1]){
      for(let j=0;j<20;j++){
        const width=j%3===0?1.41:1.04;
        f.box(stone,j%2?0x736664:0x615957,sign*(4.45-width/2),.28+j*.45,.057,width,.438,.106);
      }
      for(let k=0;k<2;k++){
        const u=sign*(3.86-k*.92);
        f.arch(stone,base,u,8.85,.07,.81,2.82,.92,.095,pale);
        f.arch(stone,pale,u,8.91,.101,.65,2.52,.71,.063,trim);
      }
      for(let k=0;k<6;k++){
        const u=sign*(1.95+.224*k);
        f.box(stone,k%2?pale:base,u,3.52,.56,.098,6.56,.14);
        f.box(stone,trim,u,.92,.57,.146,1.61,.21);
      }
    }
  }
  // Stepped relief panels only over the northern doors.
  if(north)for(let i=-2;i<=2;i++){
    const x=i*1.23,y=8.86-Math.abs(i)*1.58;
    f.box(stone,base,x,y+.48,.16,1.31,1.86,.36);
    f.box(stone,dark,x,y+.48,.376,1.12,1.51,.116);
    for(let j=-1;j<=1;j++)niche(batch,f,x+j*.36,y-.22,.551,.94);
    f.box(stone,trim,x,y+1.46,.24,1.4,.12,.56);
    for(const s of [-1,1]){
      f.box(stone,pale,x+s*.598,y+.5,.44,.094,1.96,.174);
      f.box(stone,trim,x+s*.41,y+1.59,.32,.19,.23,.33);
      f.strip(stone,trim,[x+s*.55,y+.93],[x,y+1.36],.53,.068);
    }
    for(let j=-1;j<=1;j++)foil(x+j*.34,y+1.2,.46,.133);
  }
  for(let row=0;row<2;row++)for(let i=row-3;i<=3-row;i++)
    niche(batch,f,i*.48,5.26+row*.68,depth+.32,.55);
  for(let i=0;i<3;i++)f.box(stone,base,0,.045+i*.038,.59,6.8-i*.45,.088,2.2-i*.48);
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
function front(batch,f,w,kind){
  const south=kind==='south',west=kind==='west';
  const e=w/2,peak=south?30:34,ledge=west?13.1:12,sill=west?15.6:14,span=south?3.4:west?4.44:5.4;
  const h=south?23:23.4;
  f.box(stone,pale,0,(h+(south?10:0))/2,-.33,w,h-(south?10:0),.66);
  if(!south)f.box(stone,base,0,.52,.05,w,1.04,.29);
  portal(batch,f,kind);
  for(const y of [ledge,sill-.17,h-.39,h])f.box(stone,trim,0,y,.13,w,.22,.57);
  lancet(f,0,sill,.13,span,22.24-sill,west?5:4);
  const count=west?7:south?4:6;
  for(let i=0;i<count;i++){
    const pitch=(south?6.16:9.16)/count,u=(i+.5-count/2)*pitch,y=(ledge+sill)/2;
    f.ring(stone,base,u,y,.33,pitch*.47,.14);
    for(let j=0;j<4;j++)f.ring(stone,trim,u+pitch*.24*Math.cos(j*pi/2),
      y+pitch*.24*Math.sin(j*pi/2),.39,pitch*.195,.072,10);
    f.box(stone,pale,u-pitch/2,y,.33,.13,sill-ledge,.33);
  }
  if(south){
    for(let i=-7;i<=7;i++)f.box(stone,trim,i*.408,sill+.081,.378,.21,.292,.224);
    for(let i=-1;i<=2;i++){
      const u=(i-.5)*1.54;
      for(const s of [-1,1])for(let j=0;j<8;j++){
        const p=t=>[u+s*.704*(2*Math.cos(t*pi/3)-1),ledge+.863+.881*Math.sin(t*pi/3)/.866];
        const a=p(j/8),b=p((j+1)/8);
        f.quad(stone,base,[...a,.12],[...b,.12],[...b,.56],[...a,.56]);
        f.strip(stone,trim,a,b,.56,.1);
      }
    }
  }
  const open=south?w:10.7;
  const top=[0,peak,.11];
  f.quad(stone,pale,[-open/2,h,.11],[open/2,h,.11],top,top);
  for(const side of [-1,1]){
    const x=side*(open/2-.94);
    for(const u of [open/2-.32,open/2-1])buttress(batch,f,side*u,h+(open/2-u)*1.83,.89);
    for(let j=0;j<3;j++){
      const u=x+side*.18*(j-1);
      f.box(stone,j===1?trim:base,u,10.9,1.02,.121,21.8,.19);
      const [a,,b]=f.point(u,0,.94);
      finial(batch,a,b,23.48+.44*j,.8);
    }
    for(const y of [ledge-.76,sill+.24,20.53])niche(batch,f,x,y,1.21,.97);
    f.strip(stone,base,[side*open/2,h],[0,peak],.28,.39);
    f.strip(stone,trim,[side*open/2,h],[0,peak],.46,.137);
    f.strip(stone,trim,[side*open*.442,h],[0,peak-.93],.34,.118);
    for(let j=0;j<4;j++){
      const u=side*open*(.145+.069*j),height=(peak-h)*(.62-j*.133);
      f.box(stone,pale,u,h+height/2,.41,.096,height,.194);
      f.ring(stone,trim,u,h+height,.41,.115,.074,8);
    }
    for(let j=1;j<=8;j++){
      const x=side*open*j/18,y=peak-(peak-h)*j/9;
      f.box(stone,trim,x,y,.36,.18,.67,.21);
      f.box(stone,pale,x,y+.12,.36,.39,.16,.29);
    }
  }
  // The three roundels in the west gable sit over an arcade of lancets.
  for(let i=-2;i<=2;i++){
    const rise=(peak-h)*(.36-.066*Math.abs(i)),x=i*open*.126;
    f.arch('glass',dark,x,h+.16,.24,open*.104,rise,.72,.13,trim);
    f.box(stone,pale,x,h+rise*.42,.345,.092,rise*.72,.145);
    for(const s of [-1,1])f.ring(stone,trim,x+s*.023*open,h+rise-.54,.38,.02*open,.071,9);
  }
  for(const [i,t] of [[-1,.45],[1,.45],[0,.665]]){
    const x=i*open*.101,y=h+t*(peak-h),r=open*.092;
    f.ring(stone,dark,x,y,.27,r*.52,r);
    f.ring(stone,trim,x,y,.33,r,.14,22);
    for(let j=0;j<3;j++)f.ring(stone,pale,x+Math.sin(j*2*pi/3)*r*.49,y+Math.cos(j*2*pi/3)*r*.49,.35,r*.4,.086);
  }
  const [x,,z]=f.point(0,0,.1);
  finial(batch,x,z,peak,.39);
}

function tower(batch,north){
  const z=north?-21.8:3.1,x=20,d=elevation(batch),h=north?42:26,paint=north?0xc5b39b:0x827365;
  // Offset stair turret visible beside the octagonal belfry from the west.
  if(north){
    turn(batch,x-3.66,z-3.46,[[0,1.02],[1.12,1.04,base],[41.5,.85,paint],[42,.99,trim],
      [43.63,.94,bronze,'metal'],[44.72,.14,bronze,'metal'],[45,.04,gold,'metal']]);
    for(const y of [7,14,20,27,33.8,40.88,42.5,43.5])
      turn(batch,x-3.66,z-3.46,[[y-.14,.99],[y+.01,1.1,y>42?gold:base],[y+.13,.91,trim]]);
  }
  // The lower shafts are square. Both upper stages turn through eight faces.
  d.box(stone,paint,x,north?9.5:6.9,z,8.15,north?19:13.8,8.15);
  turn(batch,x,z,[[north?19:13.8,4.45],[h,4.45,paint,stone]],8);
  for(let k=0;k<8;k++){
    const a=pi*k/4,f=face(batch,x-4.12*Math.sin(a),z+4.12*Math.cos(a),a);
    if(k%2===0){
      if(k!==0||!north)lancet(f,0,3.5,.03,1.72,6.9,2);
      for(const s of [-1,1])buttress(batch,f,s*3.61,14.38,.74);
    }
    if(north)lancet(f,0,20.4,.025,1.86,5.6,2);
    else{
      for(const s of [-1,1])lancet(f,s*.531,15.26,.025,.717,5.48,1);
      for(let j=0;j<6;j++)f.box(stone,base,0,21.17+j*.19,.211,2.87,.094,.21);
      for(let j=-2;j<=2;j++)f.ring(stone,trim,j*.589,22.54,.27,.253,.077,14);
    }
    for(const s of [-1,1])f.box(stone,base,s*1.59,(h+14)/2,.03,.25,h-14,.43);
    if(north){
      lancet(f,0,27.42,.05,1.71,5.57,2);
      f.arch('boards',bronze,0,34.69,.06,1.88,5.83,1.17,.16,pale);
      for(let j=0;j<12;j++)f.box('boards',0x78604b,0,35+j*.32,.12,1.85,.068,.17);
      if(k%2===0){
        // Project the housing past the widest course at the lower rim.
        const dial=face(batch,x-4.79*Math.sin(a),z+4.79*Math.cos(a),a);
        // Revolve a solid clock housing normal to this octagon face.
        // The inner end penetrates the cap, including at the upper rim.
        for(let i=0;i<48;i++){
          const p=(j,r,d)=>[r*Math.cos(j*pi/24),46.6+r*Math.sin(j*pi/24),d];
          const centre=[0,46.6,.181];
          dial.quad('metal',0x222121,p(i,1.88,-2.14),p(i+1,1.88,-2.14),p(i+1,1.88,.18),p(i,1.88,.18));
          dial.quad('metal',0xede5d6,centre,p(i,1.74,.181),p(i+1,1.74,.181),p(i+1,1.74,.181));
          dial.quad('metal',0x242323,p(i,1.88,.18),p(i+1,1.88,.18),p(i+1,1.738,.18),p(i,1.738,.18));
        }
        dial.ring('metal',gold,0,46.6,.193,1.844,.056,48);
        const ink=0x252327;
        for(const r of [1.07,1.59,1.69])dial.ring('metal',ink,0,46.6,.208,r,.046,56);
        const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
        for(let n=0;n<12;n++){
          const r=n*pi/6,tick=(t,x=0)=>[t*Math.sin(r)+x*Math.cos(r),46.6+t*Math.cos(r)-x*Math.sin(r)];
          for(let j=0;j<roman[n].length;j++){
            const letter=roman[n][j],u=(j-(roman[n].length-1)/2)*.156;
            if(letter==='I')dial.strip('metal',ink,tick(1.15,u),tick(1.53,u),.215,.054);
            else for(const sign of [-1,1])dial.strip('metal',ink,tick(1.15,u+(letter==='V'?0:-sign*.071)),
              tick(1.53,u+sign*.071),.215,.042);
            for(const t of [1.15,1.53])dial.strip('metal',ink,tick(t,u-.069),tick(t,u+.069),.216,.032);
          }
        }
        for(const s of [-1,1])for(const t of [-1,1]){
          dial.ring('metal',gold,s*1.28,46.6+t*1.34,.217,.177,.046,14);
          dial.strip('metal',gold,[s*1.66,46.6+t*.9],[s*.927,46.6+t*1.68],.215,.057);
        }
        dial.strip('metal',gold,[0,46.6],[.3,47.94],.23,.096);
        dial.strip('metal',gold,[0,46.6],[-.83,46.25],.23,.111);
      }
      f.ring('metal',gold,0,43.19,.46,.39,.059);
      for(const s of [-1,1])f.ring('metal',gold,s*.74,46.78,-.42,.62,.105);
    }else{
      for(let j=-2;j<=2;j++)f.box(stone,base,j*.74,24.52,.17,.24,1.54,.48);
      f.arch(stone,dark,0,23.66,.39,1.41,1.69,.63,.09,pale);
      niche(batch,f,0,23.76,.59,.95);
    }
  }
  for(const y of north?[18.94,26.73,33.8,41.03,41.87]:[14,22.8,25.85])
    turn(batch,x,z,[[y-.22,4.48],[y,4.78,base],[y+.16,4.78,pale],[y+.32,4.42,trim]]);
  if(!north){
    turn(batch,x,z,[[26,4.8],[26.93,3.76,0x9c5940,'clay'],[33.47,.086,0x92503d,'clay'],[34.5,0,gold,'metal']]);
    for(let i=0;i<8;i++)finial(batch,x+4.17*Math.cos((i+.5)*pi/4),z+4.17*Math.sin((i+.5)*pi/4),25.55,.68);
    return;
  }
  const cap=[[42,4.69],[42.23,4.92],[42.61,4.67],[44.11,4.67],[44.39,4.85],[45.15,4.63],[45.85,4.4],[46.8,4.11],
    [47.65,3.76],[48.23,3.41],[48.86,2.93],[49.29,2.25],[49.54,2.44],[50.13,2.17],[51.78,2.17],[52.02,2.49],
    [52.79,1.59],[53.25,1.36],[53.58,1.4],[54.56,.53],[55.11,.78],[55.71,.52],[57.1,.045]];
  const gilded=new Set([42.23,44.39,49.54,52.02,53.58,55.71]);
  turn(batch,x,z,cap.map(([y,r])=>[y,r,gilded.has(y)?gold:0x302e2c,'metal']),32);
  for(let i=0;i<8;i++){
    const a=i*pi/4;
    const f=face(batch,x-2.175*Math.sin(a),z+2.175*Math.cos(a),a);
    f.arch('glass',0x181b19,0,50.18,.05,1.08,1.48,.55,.082,gold,false);
    const at=([y,r],s)=>[x+(r+.045)*Math.cos(a+pi/8+s),y,z+(r+.045)*Math.sin(a+pi/8+s)];
    for(let j=1;j<cap.length;j++)batch.quad('metal',gold,at(cap[j-1],-.019),at(cap[j],-.019),at(cap[j],.019),at(cap[j-1],.019));
  }
  d.box('metal',gold,x,57.77,z,.16,2.95,.16);
  d.box('metal',gold,x,58.27,z,1.52,.13,.16);
}

function bay(batch,f,w,upper){
  const y=upper?12.02:.04,h=upper?11.38:11.97;
  f.box(stone,pale,0,y+h/2,-.27,w+.02,h,.54);
  f.box(stone,base,0,y+.53,.025,w,1.06,.19);
  f.box(stone,trim,0,y+h-.14,.08,w,.3,.42);
  lancet(f,0,y+(upper?1.87:2.14),.08,Math.min(3.2,w*.57),upper?7.8:8.06,3);
  if(!upper){
    buttress(batch,f,w*.5,12.53,1.26);
    for(let i=-2;i<=2;i++){
      f.ring(stone,base,i*w*.18,12.47,0,w*.075,.1,9);
      f.box(stone,pale,(i+.5)*w*.18,12.48,0,.11,.78,.17);
    }
    f.box(stone,trim,0,12.9,0,w,.14,.23);
  }else buttress(batch,f,w*.5,23.6,.65);
}

function churchEnd(batch){
  const x=61.4,z=-9.5,r=5.5,d=elevation(batch);
  const points=[[x,z+5.5],[67,z+5.5],[71,z+4.06],[73.4,z+1.77],[73.4,z-1.77],[71,z-4.06],[67,z-5.5],[x,z-5.5]];
  const peak=[66.6,33.25,z],hipEnd=[x,33.25,z];
  for(let i=1;i<points.length;i++){
    const [ax,az]=points[i-1],[bx,bz]=points[i],w=Math.hypot(bx-ax,bz-az);
    const f=face(batch,(ax+bx)/2,(az+bz)/2,Math.atan2(bz-az,bx-ax));
    f.box(stone,pale,0,11.68,-.28,w+.13,23.36,.56);
    for(const y of [1.3,5.4,11.8,22.87,23.33])f.box(stone,trim,0,y,.1,w+.14,.21,.41);
    lancet(f,0,6.29,.045,w*.66,14.6,3);
    buttress(batch,f,w/2,23.14,1.37);
    d.quad('glazedScale',0xffffff,[ax,23.35,az],[bx,23.35,bz],i===7?hipEnd:peak,i===1?hipEnd:peak);
  }
  for(const dz of [-r,r]){
    turn(batch,x,z+dz,[[0,1.38],[22.6,1.38,pale],[23,1.5,trim],[25.5,1.23,base],[28.2,0,bronze,'metal']]);
  }
}
// Reduced from MP-180 parts 972295261, 267, 273, 281 and 972572160.
// Clockwise in the horizontal plane as seen from below. The outward normal
// follows each return, instead of stretching the transept across the chapels.
const aisles=[
  [[23.6,6.62],[23.6,9.18],[26.1,11.16],[30.4,11.33],[34.41,11.66]],
  [[42.72,11.55],[47.23,11.62],[50.76,11.12],[53.69,6.35],[55.87,3.24],[58.56,1.85],[60.72,-1.56],[60.72,-4]],
  [[33.25,-25.36],[28.35,-24.41],[23.9,-25.32]],
  [[70.9,-14.8],[68.54,-19.87],[63.77,-21.12],[59.53,-21.15],[55.85,-21.77],[51.5,-26.18],[48.39,-24.95],[44.05,-25.37]]
];
function aisle(batch,points){
  const d=elevation(batch),south=points[0][1]>0;
  const edge=south?-4.04:-14.96;
  const inner=([x])=>[x,14.25,edge];
  for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j],angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const mid=a.map((v,i)=>(v+b[i])/2),w=Math.hypot(b[0]-a[0],b[1]-a[1]);
    bay(batch,face(batch,...mid,angle),w,false);
    // Interior lights are the inward faces of the same bays.
    lancet(face(batch,...mid,angle+pi),0,2.2,.57,w*.52,8.06,2,0x93613b);
    const roof=p=>[p[0],12.15,p[1]];
    d.quad('standing',0x61504a,roof(a),roof(b),inner(b),inner(a));
    const floor=p=>[p[0],.06,p[1]],back=p=>[p[0],.06,edge];
    d.quad('diagonalFlags',0xffffff,floor(a),floor(b),back(b),back(a));
  }
}

// Four independent strips give rise/run of 1.93–1.96. A short outward
// flare clears the coping without extrapolating the fitted pitch to the drip.
function steepRoof(f,length){
  hip(f,'glazedScale',0xffffff,0,0,length,10,23.55,9.7,length,false);
  const a=length/2;
  for(const s of [-1,1]){
    f.quad('glazedScale',0xffffff,[-a,23.55,5*s],[a,23.55,5*s],[a,23.34,5.71*s],[-a,23.34,5.71*s]);
    f.box('metal',bronze,0,23.31,s*5.69,length,.14,.13);
  }
}

export function buildElisabeth(batch){
  const d=elevation(batch);
  for(const chain of aisles)aisle(batch,chain);
  for(const side of [-1,1]){
    const a=side===1?0:pi;
    for(const [l,r,count] of [[24,33.2,2],[44.2,61.4,3]]){
      const w=(r-l)/count;
      for(let j=0;j<count;j++){
        const x=l+w*(j+.5);
        bay(batch,face(batch,x,-9.5+side*5.5,a),w,true);
        lancet(face(batch,x,-9.5+side*4.93,a+pi),0,14.03,.04,w*.54,7.8,3,0xa8996c);
      }
    }
    const south=side===1,transept=south?6.41:-25.4;
    if(south){
      front(batch,face(batch,38.6,11.9,0),8.28,'south');
      // High gable steps back 5.5 metres behind the roof of the porch.
      const f=face(batch,38.7,transept,0);
      f.box(stone,pale,0,11.69,-.31,11.06,23.38,.64);
      f.quad(stone,pale,[-5.6,23.32,0],[5.6,23.32,0],[0,33.51,0],[0,33.51,0]);
      for(const s of [-1,1]){
        f.strip(stone,trim,[s*5.61,23.3],[0,33.61],.13,.41);
        buttress(batch,f,s*5.08,24.04,.82);
        d.box(stone,pale,38.6+s*3.88,16.52,9.13,.48,13.1,5.51);
      }
      hip(face(batch,38.6,9.13,pi/2),'glazedScale',0xffffff,0,0,5.57,8.51,22.97,6.86,5.57);
    }else front(batch,face(batch,38.7,transept,a),11,'north');
    for(const sign of [-1,1]){
      const length=Math.abs(transept+9.5);
      const f=face(batch,38.7+sign*5.5,transept,-sign*pi/2);
      f.box(stone,pale,side*sign*(length-5.5)/2,17.69,-.2,length-5.45,11.4,.4);
      for(const u of [2.7,7.81])lancet(f,side*sign*u,14.15,.08,2.61,7.62);
    }
  }
  steepRoof(face(batch,38.7,-9.5,0),45.6);
  steepRoof(face(batch,38.7,-9.5,pi/2),31.84);
  front(batch,face(batch,16,-9.5,pi/2),15.6,'west');
  churchEnd(batch);
  for(const s of [-1,1])tower(batch,s<0);
  turn(batch,38.7,-9.5,[[29.7,1.92],[32.62,2,bronze,'metal'],[33,1.55,base],
    [37,1.4,bronze,'metal'],[37.36,1.81,0x5e665f,'metal'],[47.39,.06,0xffffff,'patinatedSheet'],[48,0,gold,'metal']]);
  for(let i=0;i<8;i++){
    const a=i*pi/4;
    finial(batch,38.7+1.38*Math.cos(a),-9.5+1.38*Math.sin(a),36.89,.68);
    const f=face(batch,38.7-1.39*Math.sin(a),-9.5+1.39*Math.cos(a),a);
    f.arch('glass',0x111919,0,33.12,.09,.71,3.54,.78,.09,bronze);
  }
  interior(batch);
}
