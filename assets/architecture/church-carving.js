// Additional relief for the painted figures in the church finish studies.
// All dimensions are fractions of the previously allocated statue height.
// The folds, faces, embroidery and hand positions are inferred at aisle scale.
const {sin,cos,PI}=Math;
const tau=2*PI,brass=0xe1a348,skin=0xe6b490,hair=0x68402d;

function sculpt(panel){
  // Closed cross sections with a changing phase, so gathers soften where
  // they are pulled taut. Keep the gilt hem on the same folded surface.
  function loft(rows,n,phaseOffset=0){
    const point=([v,u,w,a,b,,fold=0],j)=>{
      const t=tau*j/n,k=phaseOffset+t*7+3.5*v;
      const pleat=1+fold*(sin(k+.6*sin(t-v))+.44*cos(k*2.0+t));
      return [u+a*sin(t)*pleat,v,w+b*cos(t)*pleat];
    };
    for(let j=0;j<n;j++)for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      panel(b[5],point(a,j),point(a,j+1),point(b,j+1),point(b,j));
    }
  }
  function oval(c,u,v,w,a,b,d,n=10){
    loft(Array.from({length:7},(_,i)=>{
      const t=(i/6-.5)*PI;
      return [v+b*sin(t),u,w,a*cos(t),d*cos(t),c];
    }),n);
  }
  function limb(c,a,b,r1,r2){
    const [u,v,w]=a,[du,dv,dw]=b.map((x,i)=>x-a[i]);
    const d=Math.hypot(du,dv),l=Math.hypot(du,dv,dw);
    const section=(t,i)=>{
      const angle=i*tau/9,r=t?r2:r1;
      return [u+t*du+r*(cos(angle)*dv/d+sin(angle)*du*dw/(l*d)),
        v+t*dv+r*(-cos(angle)*du/d+sin(angle)*dv*dw/(l*d)),
        w+t*dw-r*sin(angle)*d/l];
    };
    for(let i=0;i<9;i++)panel(c,section(0,i),section(0,i+1),section(1,i+1),section(1,i));
  }
  return {loft,oval,limb};
}

// H09, looking east. Keep the Blender cross, with the palms on its
// horizontal member, and sculpt in the plane facing the nave. The lowered
// shoulder, turned head, bent knees and folds of the cloth are inferred.
export function calvaryBody(f,y,{flesh,hair,linen}){
  const P=([u,v,w])=>[u,y+v,w];
  const {loft,oval,limb}=sculpt((c,a,b,d,e)=>f.quad('polychrome',c,P(a),P(b),P(d),P(e)));
  loft([[1.31,.032,.18,.103,.07],[1.455,.041,.185,.166,.102,flesh],
    [1.61,.056,.202,.132,.104,flesh],[1.72,.037,.214,.139,.099,flesh],
    [1.86,-.017,.22,.178,.121,flesh],[1.98,-.029,.22,.207,.13,flesh],
    [2.074,-.029,.2,.219,.105,flesh],[2.105,-.032,.186,.179,.095,flesh],
    [2.157,-.048,.206,.073,.065,flesh],[2.21,-.061,.23,.061,.054,flesh]],20);
  for(const s of [-1,1]){
    oval(flesh,s*.085-.03,2.006,.312,.106,.062,.034);
    const shoulder=[s*.187-.03,2.045,.207],elbow=[s*.558,2.139+s*.018,.164];
    const wrist=[s*.867,2.305,.13];
    oval(flesh,...shoulder,.089,.078,.08);
    limb(flesh,shoulder,elbow,.073,.047);
    oval(flesh,...elbow,.052,.049,.06);
    limb(flesh,elbow,wrist,.058,.029);
    oval(flesh,s*.924,2.336,.11,.078,.044,.031);
    for(let j=0;j<4;j++)oval(flesh,s*(.956+j*.008),2.36-j*.014,.117,.041,.008,.013);
    const knee=[.115+s*.073,1.004+s*.063,.37-s*.034],ankle=[s*.017-.031,.58,.171+s*.046];
    limb(flesh,[.032+s*.081,1.402,.196],knee,.089,.059);
    oval(flesh,...knee,.066,.076,.061);
    limb(flesh,knee,ankle,.064,.036);
    oval(flesh,ankle[0],.538,ankle[2]+.049,.047,.074,.083);
  }
  loft([[1.24,.019,.24,.21,.15],[1.30,.056,.229,.202,.154,linen,.169],
    [1.44,.021,.207,.202,.161,linen,.11],[1.53,.04,.204,.178,.119,linen,.14],
    [1.574,.04,.195,.184,.114,0xbc9e6d,.084]],36,.34);
  loft([[1.066,-.182,.326,.01,.018],[1.245,-.195,.289,.079,.079,linen,.23],
    [1.415,-.111,.296,.044,.045,linen,.21],[1.504,-.119,.3,.081,.05,linen,.11]],21);
  oval(hair,-.09,2.268,.228,.137,.152,.125,16);
  oval(flesh,-.121,2.232,.293,.103,.133,.1,16);
  oval(hair,-.136,2.135,.327,.085,.078,.054);
  for(const s of [-1,1]){
    oval(hair,s*.098-.108,2.24,.302,.032,.129,.046);
    oval(hair,s*.035-.129,2.233+s*.013,.385,.023,.006,.006);
  }
  oval(flesh,-.139,2.203,.395,.024,.032,.015);
  for(let i=-5;i<=5;i++){
    oval(hair,.112*sin(.35*i)-.102,2.324+.02*sin(i*1.6),.266+.088*cos(.35*i),.038,.049,.046);
  }
}

export function drapery(f,x,y,z,h,pigment,side=1,pendant=false,variant=0,sash=null){
  const phase=8.73*x+5.12*y+z+variant;
  const pose=sin(phase)<0?-1:1;
  const turn=pendant?-.16:sin(phase*1.32)*.42;
  const P=(u,v,w)=>[x+h*side*(u*cos(turn)+w*sin(turn)),y+h*v,z+h*side*(w*cos(turn)-u*sin(turn))];
  const panel=(c,a,b,d,e)=>f.quad(c===brass?'burnishedSheet':'polychrome',c,P(...a),P(...b),P(...d),P(...e));
  const {loft,oval,limb}=sculpt(panel);
  const lean=.035*pose;
  const silk=sash??(pendant?0x303e62:pigment===0xd5a349?0x80211a:
    pigment===0x935334?0x5c3731:pigment===0x64421f?0x324e57:0x823326);
  const fall=.143+.092*cos(phase*3.1);
  const featured=pendant||h>2.5&&[0xd5a349,0x935334,0x64421f].includes(pigment);
  if(featured){
    // Construct the mantle on the same curved section as the dress. The
    // opening moves around the waist while the heavy hem falls on the knee.
    // A flat strip intersected several folds and appeared as separate loops.
    const ribs=[[0,.146,.103],[.08,.146,.099],[.4,.109,.094],[.56,.089,.077],
      [.624,.086,.068],[.724,.123,.087],[.76,.129,.08],[.779,.112,.068],[.811,.043,.042]];
    const gown=(v,a,outer=0)=>{
      let j=1;
      while(j<ribs.length-1&&ribs[j][0]<v)j++;
      const [lo,lw,ld]=ribs[j-1],[hi,hw,hd]=ribs[j],mix=(v-lo)/(hi-lo);
      const swell=1+.09*sin(7*a+v*4+phase)+.041*sin(13*a-v*8)+.052*cos(5*a+v*12);
      const pleat=swell*(1+.049*sin(11*a+2*sin(v*7)));
      if(pendant){
        const hem=1-Math.min(1,v/.61);
        return [lean*(v-.46)+.025*hem+((hw-lw)*mix+lw+outer)*sin(a)*pleat,
          v+(.009*cos(a*3)+.038*sin(a+.8)*hem)*(1-v),
          .047*sin(v*PI)+((hd-ld)*mix+ld+outer)*cos(a)*swell];
      }
      return [lean*(v-.413)+((hw-lw)*mix+lw+outer)*sin(a)*pleat,
        v+.009*cos(a*3)*(1-v),.019*sin(v*PI)+((hd-ld)*mix+ld+outer)*cos(a)*swell];
    };
    const tinted=(c,k)=>{
      const channel=q=>Math.min(255,Math.round((q&255)*k));
      return (channel(c>>16)<<16)+(channel(c>>8)<<8)+channel(c);
    };
    const dye=pendant?0x93291d:pigment===0xd5a349?0xbc8235:pigment;
    for(let a=0;a<52;a++)for(let j=0;j<32;j++){
      const at=(u,v)=>gown(.021+.79*v/32,tau*u/52);
      const k=.905+.118*cos(7.0*(a+.5)*tau/52+phase+j*.096)+.038*sin(a*3+j*.29);
      panel(j===1||j===30?brass:tinted(dye,k),at(a,j),at(a+1,j),at(a+1,j+1),at(a,j+1));
    }
    if(pendant){
      for(let i=0;i<52;i++){
        const a=gown(.021,tau*i/52),b=gown(.021,tau*(i+1)/52);
        const under=([u,v,w])=>[u*.82,v-.027,w*.84];
        panel(0x9c6327,a,b,under(b),under(a));
        panel(0x6c381c,under(a),under(b),[0,-.014,0],[0,-.014,0]);
      }
    }
    // One side hangs in a long return, the other gathers at the raised wrist.
    const shawl=(u,v)=>{
      const t=u/44,w=v/32;
      const a=pose*(-1.96+3.7*t+.087*sin(w*PI*1.6));
      const upper=.773-.206*sin(t*PI)-.084*t+.042*sin(2*PI*t);
      const y=upper-w*(.588-.306*sin(t*PI)-.175*t+.038*cos(3*PI*t));
      if(pendant){
        // Fold the gold mantle diagonally to the knee leaving a sweep of
        // red below the raised hand, as seen in KE-FM-335231.
        const at=-2.08+3.67*t+.22*w+.084*sin(w*tau);
        const high=.786-.193*sin(t*PI)-.045*t;
        const low=.128+.326*t+.059*cos(7*t)-.096*sin(t*PI);
        const fold=.024*cos(43*t+3*w)+.012*sin(26*t-5*w);
        return gown(high+(low-high)*w,at,.04+fold+.017*w);
      }
      const fold=sin(PI*(w*7+.83*sin(t*PI*2)));
      return gown(y,a,.031+.014*fold+.011*cos(PI*(w*4-t*3))+.013*w);
    };
    const mantleDye=pendant?0xb17532:pigment===0xd5a349?0x79221b:silk;
    for(let i=0;i<44;i++)for(let j=0;j<32;j++){
      const lit=pendant?.86+.24*cos(43*(i+.5)/44+3*j/32):.948+.137*sin(PI*(j/32*7+.83*sin(i*PI/22)));
      panel(j===31||j===0||j===28?brass:tinted(mantleDye,lit),
        shawl(i,j),shawl(i+1,j),shawl(i+1,j+1),shawl(i,j+1));
    }
    loft([[.785,0,0,.048,.035],[.835,.01*pose,.018,.044,.037,skin]],22);
    for(const s of [-1,1])oval(0x552c1a,.064*s,.835,.001,.027,.121,.056);

  }else{
    loft([[.021,-lean,0,.003,.003],[.023,-lean,0,.172,.103,pigment,.14],
      [.036,-lean,0,.168,.106,brass,.14],[.058,-lean,0,.162,.104,pigment,.14],
      [.066,-lean,0,.155,.104,brass,.14],[.175,-lean,0,.144,.112,pigment,.156],
      [.355,-lean,.019,.117,.099,pigment,.139],[.469,-lean/3,.004,.104,.086,pigment,.114],
      [.581,0,0,.094,.083,pigment,.11],[.604,0,0,.099,.085,brass,.09],
      [.706,0,0,.137,.091,pigment,.072],[.749,0,0,.147,.079,pigment,.04],
      [.775,0,0,.123,.073,pigment],[.804,0,0,.058,.043,brass],
      [.859,0,0,.037,.041,skin]],36,phase);
    const mantle=(t,s)=>[
      pose*(.154-.292*t+.029*sin(PI*t)+.021*sin(4*s+phase)*t),
      .745-(.247+.115*sin(phase))*t-s*(fall+.161*t)-(.057+.094*s)*sin(t*PI),
      .071+.058*sin(t*PI)+.018*cos(5.7*PI*s+2.7*t+phase)+.014*sin(8*t)];
    for(let i=0;i<14;i++)for(let j=0;j<18;j++){
      const m=(k,l)=>mantle((i+k)/14,(j+l)/18);
      panel(j===0||j===17?brass:silk,m(0,0),m(1,0),m(1,1),m(0,1));
    }
  }
  oval(hair,.012*pose,.894,-.011,.083,.104,.071,14);
  const chin=.012*pose;
  loft([[.808,chin,.051,.003,.003],[.819,chin,.056,.031,.042,skin],
    [.847,chin,.045,.047,.055,skin],[.884,chin,.038,.063,.066,skin],
    [.924,chin,.032,.065,.062,skin],[.956,chin,.028,.038,.044,skin],[.97,chin,0,.002,.002,skin]],18);
  for(let i=-3;i<=3;i++)oval(hair,chin+.06*sin(i*.47),.943+.008*sin(i*3+phase),
    .013+.063*cos(i*.47),.017,.023,.024);
  oval(skin,.012*pose,.879,.1,.01,.017,.015);
  for(const s of [-1,1]){
    oval(hair,chin+s*.024,.893,.098,.012,.004,.004);
    oval(hair,chin+s*.025,.905,.095,.017,.003,.003);
    oval(skin,chin+s*.061,.882,.023,.009,.018,.014);
    for(let j=0;j<3;j++)oval(hair,.012*pose+s*(.063+j*.009),.867-j*.011,.031-j*.018,.019,.077,.02);
    const upper=[s*.102,.736,.018],elbow=[s*.141,.562,featured?.102:.062];
    const hand=[s*(pendant?.107:.082+.054*cos(phase*3+s)),s===pose?.639+.097*sin(phase):.465+.13*cos(2*phase),.152];
    if(featured){hand[1]=s>0?.607:.546;hand[2]=.208;}
    limb(pigment,upper,elbow,.063,.049);
    oval(pigment,...elbow,.052,.053,.055);
    limb(pigment,elbow,hand,.048,.035);
    limb(brass,hand.map((q,i)=>q*.84+.16*elbow[i]),hand,.04,.039);
    oval(skin,...hand,.026,.038,.032);
    if(featured){
      for(let j=-1;j<=2;j++)oval(skin,hand[0]+.011*j,hand[1]+.032,hand[2]+.007,.006,.023,.008);
    }
  }
  oval(0x994c39,.012*pose,.853,.098,.016,.003,.004);
  if(pendant||pigment===0xd5a349){
    loft([[.939,0,0,.081,.078],[.957,0,0,.084,.08,brass],[.987,0,0,.104,.09,brass,.06]],20);
  }
  f.ring('burnishedSheet',brass,x,y+.904*h,z-.066*side*h,.109*h,.011*h,28);
}

// Two painted faces on the central medallion, including both small figures.
export function medallionGroup(f,y){
  for(const s of [-1,1]){
    drapery(f,0,y-.884,.064*s,1.91,0xa82b22,s,true);
    drapery(f,.287*s,y+.054,.293*s,.527,0xf1ce8b,s);
    f.box('burnishedSheet',brass,-s*.396,y+.164,s*.334,.027,.996,.028);
    f.ring('burnishedSheet',brass,-s*.396,y+.685,s*.334,.061,.017,16);
  }
  // KE-FM-335231. A blue orb with a raised gilt face supports the
  // figures above the lower enamel rim. The reverse mirrors the front.
  const {loft,oval}=sculpt((c,a,b,d,e)=>f.quad(c===brass?'burnishedSheet':'polychrome',c,a,b,d,e));
  const cobalt=0x1d3045;
  loft([[y-1.271,0,0,.032,.032],[y-1.239,0,0,.125,.121,0x785329],
    [y-1.18,0,0,.199,.191,cobalt],[y-1.069,0,0,.259,.232,cobalt],
    [y-.996,0,0,.256,.246,0x344966],[y-.957,0,0,.287,.269,brass],
    [y-.918,0,0,.312,.283,0x8b5627],[y-.866,0,0,.319,.303,brass],
    [y-.827,0,0,.27,.249,0x9c692d],[y-.787,0,0,.17,.14,0x765129]],36);
  for(const s of [-1,1]){
    oval(0xae752c,0,y-1.138,s*.192,.132,.136,.104,18);
    f.ring('burnishedSheet',brass,0,y-1.138,s*.272,.087,.025,22);
    oval(0x62391e,0,y-1.138,s*.291,.054,.068,.022,16);
  }
}

// Shallow and full-round carvings share a flexible garment. Every pose
// keeps the original bay, height and narrative gesture. Drapery and facial
// features below the resolution of the sources are inferred.
export function stoneFigure(f,x,y,z,h,sign,pose,index=null){
  const jamb=index!==null,seat=pose==='seat',q=x*11.3+y*7.5+h*17;
  const size=jamb?1:.87+.105*sin(q),lean=.044*sin(q*2);
  const turn=jamb?-index*.166:.35*sign+.28*cos(q);
  const stone='carvedStone',ivory=jamb?0xe6dcca:0xc7b9a6;
  const shadow=jamb?0xb7a996:0x9d8c77,lip=jamb?0xd3c6b4:0xbaa990;
  const high=jamb?20:12;
  function point([u,v,w]){
    u*=size;
    return [x+h*(u*cos(turn)+w*sin(turn)+lean*(v-.26)),
      y+h*v,z+h*(w*cos(turn)-u*sin(turn))*(jamb?1:.76)];
  }
  function patch(c,n,m,at){
    let a=Array.from({length:m+1},(_,j)=>point(at(0,j/m)));
    for(let i=1;i<=n;i++){
      const b=Array.from({length:m+1},(_,j)=>point(at(i/n,j/m)));
      for(let j=0;j<m;j++)f.quad(stone,c,a[j],b[j],b[j+1],a[j+1]);
      a=b;
    }
  }
  function bead(c,u,v,w,a,b,d){
    patch(c,jamb?6:4,jamb?10:7,(t,s)=>{
      const lat=(t-.5)*PI;
      return [u+a*sin(tau*s)*cos(lat),v+b*sin(lat),w+d*cos(tau*s)*cos(lat)];
    });
  }
  const k=sign*(.48+.22*sin(q)),hem=jamb&&index!==0?.112+.063*cos(2*index+q):.022;
  // The long dress gathers at the waist. Seated figures carry the cloth
  // forward over their knees. In the jambs one foot projects below the hem.
  for(const s of [-1,1]){
    bead(lip,s*.057,.028,.043+s*.019,.04,.029,.086);
    if(hem>.06)bead(shadow,s*.057,.121,.008,.034,.103,.04);
  }
  const rings=[
    [hem,0,.006,.124+.021*sin(q),.091],[hem+.024,0,.007,.138+.026*sin(q),.09],
    [.246,k*.04,.023,.124,.092],[.374,k*.071,seat?.104:.019,seat?.161:.107,seat?.153:.091],
    [.482,k*.052,seat?.069:.011,.108,.087],[.584,0,0,.088,.076],
    [.693,-k*.06,.004,.131,.088],[.756,-k*.035,.006,.129,.076],
    [.798,0,0,.056,.052],[.864,0,.013,.039,.04]
  ];
  patch(ivory,rings.length-1,high,(t,s)=>{
    const [v,u,w,a,b]=rings[Math.round(t*(rings.length-1))],angle=tau*s;
    const flutes=1+.13*sin(5*angle+6*v+q)+.045*sin(9*angle-2*v-q);
    return [u+a*sin(angle)*flutes,v+.011*sin(3*angle+q),w+b*cos(angle)*flutes];
  });
  // A separate swept edge changes both silhouette and shadow across the
  // carved robe. Reversing its fall keeps the two jambs distinct.
  const mantle=(t,s)=>{
    const v=.771-.177*t-s*(.286+.241*t)-(.102+.031*cos(q))*sin(t*PI);
    const pleat=.018*sin(s*21+t*2+q)+.012*cos(7*t+9*s);
    return [sign*(.132-.254*t+.024*sin(5*s+q)),v,
      .061+.069*sin(PI*t)+pleat+(seat?.108*Math.max(0,1-Math.abs(v-.375)*7):0)];
  };
  patch(lip,jamb?12:7,high,mantle);
  // Each arm follows one continuous sweep through a bent elbow. Sleeve
  // radius tapers from shoulder to wrist, with a low ridge at the cuff.
  for(const s of [-1,1]){
    const side=s*sign,flank=side>0;
    const hand=pose==='lift'?[sign*.184,.914+s*.08,.158]:
      seat?[s*.214,.802,.14]:pose==='reach'?[sign*.252,.57+s*.1,.17]:
      [s*(flank?.041:.107),.547+.142*sin(q+s*1.4),.157];
    const a=[s*.103,.737,.014],b=[s*(.214+.029*cos(q+s)),pose==='lift'?.825:.477+.065*cos(q),.078];
    patch(ivory,8,jamb?9:7,(t,j)=>{
      const u=1-t,dx=(b[0]-a[0])*u+(hand[0]-b[0])*t,dy=(b[1]-a[1])*u+(hand[1]-b[1])*t;
      const r=.058-.024*t+.007*sin(22*t+q),dr=r*cos(tau*j)/Math.hypot(dx,dy);
      const center=a.map((p,i)=>u*u*p+2*u*t*b[i]+t*t*hand[i]);
      return [center[0]+dy*dr,center[1]-dx*dr,center[2]+r*sin(tau*j)];
    });
    bead(lip,...hand,.028,.044,.027);
  }
  const head=.014*sin(q);
  bead(shadow,head,.913,-.008,.084,.092,.079);
  bead(ivory,head,.893,.036,.064,.082,.069);
  bead(lip,head,.882,.104,.011,.021,.014);
  for(const s of [-1,1]){
    bead(shadow,head+s*.024,.895,.099,.015,.005,.005);
    bead(lip,head+s*.063,.875,.009,.021,.072+.021*sin(q),.047);
  }
  if(jamb){
    for(let j=0;j<7;j++)bead(lip,head+.071*sin(j*1.78),.935+.017*cos(j*2),.034+.035*cos(j*1.78),.021,.031,.028);
    if(!index){
      // The small child supported on the trumeau, below the carved crown.
      bead(lip,-.078,.638,.161,.057,.112,.044);
      bead(ivory,-.089,.752,.164,.047,.054,.046);
      for(let i=-3;i<=3;i++)f.box(stone,lip,...point([i*.019,.994,.057]),h*.014,h*(i%2?.035:.061),h*.029);
    }else if(Math.abs(index)===1){
      f.box(stone,lip,...point([sign*.06,.578,.167]),h*.095,h*.127,h*.031);
      f.box(stone,ivory,...point([sign*.06,.578,.187]),h*.083,h*.113,h*.01);
    }else{
      f.box(stone,lip,...point([sign*.102,.463,.154]),h*.014,h*.506,h*.021);
      f.box(stone,lip,...point([sign*.102,.657,.154]),h*.109,h*.019,h*.021);
    }
  }else if(pose==='saint')f.ring(stone,lip,x+lean*h*.64,y+.9*h,z-.03,.112*h,.022*h,14);
}
