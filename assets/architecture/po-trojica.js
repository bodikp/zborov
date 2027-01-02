import {elevation,hip,turn,wall} from './stonework.js';
import {casement,chalk,course,edge,face,gold,iron,lattice,light,local,stone} from './presov-masonry.js';
import {northPortal} from './trojica-north.js';
import {schoolPortal} from './presov-portals.js';

const pi=Math.PI;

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

export function buildHolyTrinityLutheranChurch(batch){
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
