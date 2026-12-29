// Street shells only. Dimensions estimated from the mapped chords and the
// photographs listed in the Hlavná survey. All heights above local ground.
import {elevation,wall,turn,hip} from '../architecture/stonework.js';

const iron=0x393432,wood=0x513329,lead=0x574945,stone=0xb7a58e,ivory=0xf4ead8;
const sides=[-1,1];

function ledge(f,x,y,z,w,tint){
  for(const [h,d,t,extra] of [[-.17,.12,.14,0],[-.046,.21,.1,.1],[.09,.29,.18,.22],[.207,.36,.056,.28]])
    f.box('bandStone',tint,x,y+h,z+d/2,w+extra,t,d);
  f.box('standing',lead,x,y+.246,z+.178,w+.32,.032,.392);
  f.box('bandStone',0x847365,x,y-.276,z+.05,w,.069,.18);
}

function oval(f,x,y,z,rx,ry,tint,grid=false){
  const pt=(i,k)=>[x+(rx+k)*Math.cos(i*Math.PI/20),y+(ry+k)*Math.sin(i*Math.PI/20)];
  for(let i=0;i<40;i++){
    const a=pt(i,0),c=pt(i+1,0),p=[x,y,z];
    // Deep blue behind the grille. A separate reveal keeps the edge in shadow.
    f.quad(grid?'metal':'boards',grid?0x25394e:iron,p,[...a,z],[...c,z],[...c,z]);
    f.quad('bandStone',stone,[...a,z],[...c,z],[...c,z+.14],[...a,z+.14]);
    for(const [k,d,w] of [[.023,.146,.07],[.13,.19,.17],[.24,.15,.065]])
      f.strip('skim',tint,pt(i,k),pt(i+1,k),z+d,w);
  }
  if(!grid)return;
  for(const vertical of [true,false]){
    const n=vertical?7:5;
    for(let i=1-n;i<n;i++){
      const t=i/n,l=Math.sqrt(1-t*t),thick=i===0?.114:.054;
      f.box('joinery',iron,x+(vertical?t*rx:0),y+(vertical?0:t*ry),z+.056,
        vertical?thick:2*rx*l,vertical?2*ry*l:thick,.093);
    }
  }
}

function door(f,u,z,w,h,arched){
  const spring=h-(arched?w/2:0);
  if(arched)f.arch('boards',wood,u,0,z,w,h,w/2,.15,stone,false);
  else f.pane('boards',wood,u,h/2,z,w,h);
  for(const s of sides){
    const x=u+s*w/4;
    for(let i=0;i<3;i++){
      const y=(i+.5)*spring/3;
      f.box('boards',0x694532,x,y,z+.029,w*.43,spring*.288,.055);
      f.box('boards',wood,x,y,z+.062,w*.35,spring*.24,.021);
    }
    f.box('metal',0xa57f4c,u+s*.115,1.08,z+.12,.05,.45,.12);
    f.box('bandStone',stone,u+s*(w/2+.085),spring/2,z+.13,.17,spring,.35);
  }
  f.box('joinery',iron,u,spring/2,z+.079,.047,spring,.08);
  f.box('bandStone',stone,u,.069,z+.164,w+.6,.138,.53);
}

function gable(f,x,y,z,w,h,paint,trim){
  const top=[x,y+h,z];
  f.quad('render',paint,[x-w/2,y,z],[x+w/2,y,z],top,top);
  for(const s of sides){
    const a=[x+s*w/2,y];
    f.quad('standing',lead,[...a,z+.28],[...top.slice(0,2),z+.28],[x,y+h,z-.8],[...a,z-.8]);
    for(const [off,d,t] of [[-.42,.082,.095],[-.19,.162,.21],[0,.234,.136]])
      f.strip('skim',trim,[a[0],y+off],[x,y+h+off],z+d,t);
  }
  ledge(f,x,y,z,w,trim);
}

function cross(f,x,y,z){
  f.box('metal',0xb78c4c,x,y+.65,z,.065,1.48,.075);
  f.box('metal',0xb78c4c,x,y+.9,z,.82,.072,.079);
  for(const s of sides)f.box('metal',0xcaa65a,x+s*.38,y+.9,z,.075,.21,.09);
}

// A recessed, divided round head with an outer archivolt and hood.
function light(f,x,y,z,w,h,trim,blind=false){
  const r=w/2;
  f.arch(blind?'render':'glass',blind?0x958370:0x47525a,x,y,z,w,h,r,.11,trim,false);
  for(const s of sides)f.box('bandStone',stone,x+s*(r+.1),y+(h-r)/2,z+.095,.146,h-r,.28);
  for(let i=0;i<16;i++){
    const p=j=>[x+(r+.1)*Math.cos(j*Math.PI/16),y+h-r+(r+.1)*Math.sin(j*Math.PI/16)];
    f.strip('bandStone',stone,p(i),p(i+1),z+.23,.148);
  }
  f.box('bandStone',trim,x,y,z+.135,w+.52,.164,.38);
  f.box('bandStone',trim,x,y+h-r,z+.134,w+.59,.126,.34);
  f.box('bandStone',stone,x,y+h+.25,z+.156,w+.67,.143,.43);
  f.box('bandStone',trim,x,y+h+.35,z+.192,w+.81,.078,.46);
  if(blind)return;
  f.box('joinery',wood,x,y+h/2,z+.059,.09,h,.092);
  for(let j=1;j<4;j++)f.box('joinery',wood,x,y+j*(h-r)/4,z+.061,w,.084,.096);
}

// KE-WM-180760620 and 180895364. The belfry has an open arch above
// a short balustrade. Its copper attic curves around four blind discs.
function trinity(b,f,a){
  const {width:w,eave:h,trim,paint,angle,base}=a;
  const course=11.7,r=w*.15,centre=w/2-r,top=h+11.8;
  for(const s of sides){
    const u=s*centre,v=.63-r;
    f.box('dressedCourse',paint,u,top/2,v,2*r,top,2*r);
    const [x,,z]=f.point(u,0,v);
    for(let j=0;j<4;j++){
      const axis=wall(x,z,angle+j*Math.PI/2);
      const d=elevation(b,(t,y,k)=>axis(t,base+y,r+k));
      for(const y of [course,h,top-3.08,top-.48,top])ledge(d,0,y,0,2*r+.14,trim);
      for(const k of sides){
        d.box('skim',trim,k*(r-.31),top-7.29,.061,.58,8.36,.165);
        d.box('bandStone',trim,k*(r-.31),top-3.54,.125,.78,.36,.28);
      }
      if(j===0){
        for(const y of [2.94,7.03])light(d,0,y,.021,1.16,2.41,trim,true);
      }else{
        for(const y of [3.72,7.56]){
          d.pane('boards',wood,0,y,.018,1.05,1.04);
          d.box('bandStone',trim,0,y+.64,.108,1.48,.17,.26);
        }
      }
      light(d,0,course+.77,.021,1.03,2.36,trim,j!==0);
      d.arch('boards',0x241e1a,0,h+1.68,.028,2.19,5.49,1.1,.146,trim,false);
      for(let i=0;i<13;i++)d.box('boards',0x3c3029,0,h+3.08+i*.231,.07,2.11,.092,.135);
      d.box('bandStone',trim,0,h+2.83,.12,2.41,.19,.36);
      d.box('bandStone',trim,0,h+1.62,.12,2.65,.22,.43);
      for(let n=-2;n<=2;n++){
        const [X,,Z]=d.point(n*.419,0,.148);
        turn(b,X,Z,[[1.68,.13],[1.87,.085],[2.12,.14],[2.47,.064],[2.79,.132]]
          .map(([y,q])=>[base+h+y,q,trim]),8);
      }
      d.pane('boards',iron,0,top-1.96,.017,.57,1.05);
      d.box('bandStone',trim,0,top-1.98,.043,.57,.08,.06);
      d.box('standing',lead,0,top+1.22,-.426,3.37,2.17,.28);
      for(const s of sides){
        d.box('standing',lead,s*2.32,top+.65,-.59,1.35,.96,.72);
        d.ring('metal',iron,s*2.32,top+.66,-.193,.21,.066,14);
      }
      d.ring('metal',iron,0,top+1.32,-.25,1.02,.062,32);
      for(let k=-10;k<10;k++){
        const pt=i=>[i*.178,top+2.39-.0055*i*i];
        d.strip('standing',iron,pt(k),pt(k+1),-.153,.17);
      }
    }
    hip(f,'standing',lead,u,v,2*r+.34,2*r+.34,top+.16,2.67,.05);
    cross(f,u,top+2.83,v);
  }
  for(const y of [course,h])ledge(f,0,y,.14,w,trim);
  for(let i=-19;i<=19;i++)f.box('bandStone',trim,i*.56,course-.57,.282,.374,.64,.279);
  for(const x of [-3.12,0,3.12]){
    light(f,x,6.31,.176,1.84,4.13,trim);
    light(f,x,course+.77,.176,1.28,2.4,trim);
    f.box('bandStone',trim,x,10.9,.269,2.67,.19,.28);
  }
  for(const s of sides){
    const x=s*3.58;
    f.box('bandStone',stone,x,3.87,.2,1.52,1.56,.173);
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)
      f.box('bandStone',trim,x+i*.231,3.87+j*.234,.31,.184,.184,.092+.071*Math.cos(i*j));
    f.box('skim',trim,s*6.08,course/2,.241,.67,course,.34);
  }
  door(f,0,.193,2.08,3.64,false);
  ledge(f,0,3.92,.19,3.27,trim);
  gable(f,0,4.18,.313,3.5,1.13,paint,trim);
  f.box('dressedCourse',paint,0,h+2.64,-.26,w*.4,5.31,1.1);
  for(const s of sides){
    f.pane('boards',wood,s*.83,h+2.31,.314,1.09,2.16);
    f.box('skim',trim,s*1.56,h+2.31,.389,.24,2.31,.26);
    f.ring('skim',trim,s*3.46,h+2.58,.333,.55,.129,24);
  }
  ledge(f,0,h+3.85,.31,3.75,trim);
  gable(f,0,h+5.14,.315,w*.44,3.2,paint,trim);
  oval(f,0,h+6.43,.336,.39,.58,trim);
  cross(f,0,h+8.34,.41);
}

// Stone figures are silhouettes with simplified drapery, not portraits.
function figure(b,f,u,y,z,k){
  const [x,h,v]=f.point(u,y,z);
  turn(b,x,v,[[0,.23],[.17,.215],[.58,.143],[.72,.176],[.8,.058],[.84,.093],
    [.95,.087],[1,.013]].map(([dy,r])=>[h+k*dy,k*r,ivory]),10);
  for(const s of sides){
    f.strip('skim',ivory,[u+s*k*.148,y+k*.72],[u+s*k*.088,y+k*.49],z+k*.151,.101*k);
    f.strip('skim',0xcbbca9,[u+s*k*.036,y+k*.53],[u+s*k*.119,y+.02],z+k*.207,.03*k);
  }
}

function anthony(b,f,a){
  const {width:w,eave:h,trim,paint,angle,base}=a;
  ledge(f,0,h-.14,.146,w+.1,trim);
  ledge(f,0,h-.85,.146,w,trim);
  for(const s of sides){
    // Projecting end pilasters turn back to the nave on the side lane.
    const edge=elevation(b,(u,y,k)=>f.point(s*(w*.487+u*.84-k*.54),y,.23+u*.54+k*.84));
    edge.box('render',paint,0,h/2,0,1.11,h,.56);
    ledge(edge,0,h-.14,.186,1.14,trim);
    ledge(edge,0,h-.85,.186,1.14,trim);
    const x=s*w*.342;
    door(f,x,.164,1.89,3.57,false);
    ledge(f,x,4.02,.16,3.32,stone);
    for(const t of sides){
      const u=x+t*1.11;
      f.box('skim',trim,u,1.92,.223,.32,3.84,.32);
      f.box('bandStone',stone,u,3.66,.27,.48,.36,.44);
    }
    f.arch('render',0x998f82,x,5.78,.183,1.37,2.77,.77,.12,trim,false);
    figure(b,f,x,5.9,.53,1.98);
    f.box('bandStone',trim,x,5.73,.28,1.56,.16,.66);
    f.arch('render',0xd0cdc6,x,9.46,.173,1.18,3.34,.58,.117,trim,false);
    for(const u of [s*w*.232,s*w*.473]){
      f.box('skim',trim,u,h/2,.255,.673,h,.32);
      f.box('bandStone',stone,u,.53,.33,.99,1.11,.49);
      for(let j=-2;j<=2;j++)
        f.strip('bandStone',ivory,[u+j*.113,h-2.17],[u+j*.205,h-1.46],.48,.118);
      f.box('skim',trim,u,h-1.39,.35,1.14,.28,.6);
      for(const t of sides)f.ring('bandStone',stone,u+t*.314,h-1.73,.54,.142,.071,12);
    }
    const u=s*1.744;
    f.box('skim',trim,u,2.24,.32,.43,4.48,.52);
    for(const y of [.46,4.1])f.box('bandStone',stone,u,y,.4,.71,.54,.68);
    // Carved canopies to either side of the portal relief.
    f.box('bandStone',0x958270,s*1.06,6.34,.317,1.02,1.42,.33);
    for(const dx of [-.45,.45]){
      const u=s*1.06+dx;
      f.box('bandStone',stone,u,6.23,.564,.11,1.69,.28);
      f.strip('bandStone',stone,[u,6.74],[s*1.06,7.29],.675,.14);
      f.box('bandStone',stone,u,7.03,.589,.152,.46,.248);
    }
    f.box('bandStone',stone,s*1.06,5.56,.55,1.16,.17,.42);
    f.box('boards',0x57473b,s*1.06,6.34,.5,.47,.71,.09);
    figure(b,f,s*1.81,6.26,.46,1.94);
    for(let i=0;i<4;i++){
      const p=t=>[s*(.46+1.19*t),8.39-.84*t-.49*Math.sin(Math.PI*t)-i*.133];
      for(let j=0;j<8;j++)f.strip('skim',trim,p(j/8),p((j+1)/8),.64,.16);
    }
  }
  door(f,0,.19,2.2,3.9,true);
  ledge(f,0,4.81,.203,4.36,stone);
  f.box('bandStone',0x987c62,0,6.48,.37,1.11,1.83,.48);
  figure(b,f,0,5.67,.686,1.46);
  for(let j=0;j<9;j++){
    const angle=j*Math.PI/8;
    f.strip('bandStone',stone,[.244*Math.cos(angle),7.02+.24*Math.sin(angle)],
      [.495*Math.cos(angle),7.02+.51*Math.sin(angle)],.729,.064);
  }
  oval(f,0,10.66,.183,2.29,1.86,trim,true);
  f.box('render',paint,0,h+3.35,-.34,w*.46,6.78,1.02);
  for(const s of sides){
    const x=s*w*.221;
    f.box('skim',trim,x,h+3.12,.206,.688,6.27,.4);
    f.box('bandStone',trim,x,h+6.13,.319,.96,.44,.48);
    const p=t=>[x+s*w*.248*t,h+1.05+4.78*(1-t)**2];
    for(let j=0;j<22;j++){
      const l=p(j/22),r=p((j+1)/22);
      f.quad('render',paint,[l[0],h,.16],[...l,.16],[...r,.16],[r[0],h,.16]);
      f.quad('standing',lead,[...l,.29],[...r,.29],[...r,-.54],[...l,-.54]);
      f.strip('skim',trim,l,r,.34,.23);
    }
    oval(f,s*w*.338,h+.83,.193,.46,.29,trim);
    oval(f,s*1.63,h+5.42,.2,.32,.426,trim);
    figure(b,f,s*w*.45,h+1.04,.17,1.76);
    for(let k=0;k<6;k++){
      const x=s*(.61+.19*k),y=h+3.68+.33*Math.sin(k*2.47);
      f.ring('skim',trim,x,y,.284,.29,.213,10);
    }
  }
  oval(f,0,h+1.54,.185,1.72,1.11,trim,true);
  figure(b,f,0,h+3.17,.46,2.25);
  gable(f,0,h+6.74,.179,w*.52,3.48,paint,trim);
  cross(f,0,h+10.22,.14);

  // KE-WM-43646343. White belfry and clock below the tapered slate spire.
  const v=-33.6,r=2.92,top=37.4;
  f.box('render',paint,0,top/2,v,2*r,top,2*r);
  const [x,,z]=f.point(0,0,v);
  for(let j=0;j<4;j++){
    const axis=wall(x,z,angle+j*Math.PI/2);
    const d=elevation(b,(u,y,k)=>axis(u,base+y,r+k));
    for(const y of [24,32.65,top-.58,top])ledge(d,0,y,0,2*r+.12,trim);
    for(const s of sides)d.box('skim',trim,s*2.44,30.56,.081,.58,12.86,.28);
    for(const y of [22.56,26.23])d.arch('boards',iron,0,y,.028,1.64,y<24?2.57:4.88,.87,.182,trim,false);
    d.ring('bandStone',0x726e68,0,34.63,.052,.53,1.06,32);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,at=r=>[r*Math.cos(a),34.63+r*Math.sin(a)];
      d.strip('skim',trim,at(.79),at(.99),.109,.069);
    }
    d.strip('metal',iron,[0,34.63],[.34,35.34],.127,.089);
    d.strip('metal',iron,[0,34.63],[-.49,34.47],.127,.099);
  }
  hip(f,'standing',0x656976,0,v,6.31,6.31,top,10.74,.09);
  cross(f,0,top+10.74,v);
}

export function churchFront(b,frame,a){
  const {width:w,depth:d,eave:h,paint,plinth}=a;
  const f=elevation(b,(u,y,z)=>frame.point(w/2+u,y,z));
  f.box(a.twin?'dressedCourse':'render',paint,0,h/2,-d/2+.075,w,h,d+.15);
  f.box('bandStone',stone,0,-plinth/2,-d/2,w,plinth,d);
  if(a.twin)trinity(b,f,a);
  else anthony(b,f,a);
}
