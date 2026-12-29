import {merchantTrim,turretReturn} from './kosice-stucco.js';
// Local exceptions to the shared merchant, palace and tenement frames.
// Projections and moulding depths remain estimates from the street.
import {elevation,wall,turn,hip} from '../architecture/stonework.js';

const iron=0x3e3a35;
export function streetBays(b,a){
  const {angle,address,width:w,ground:g,storey,eave:h,trim,paint,base}=a;
  const origin=wall(a.x,a.z,a.angle);
  const f=elevation(b,(u,y,d)=>origin(w/2+u,y+base,d));
  merchantTrim(f,a);
  if(a.turret)turretReturn(f,elevation(b,(u,y,d)=>origin(-d,base+y,u-a.depth/2)),a);
  // A filled roundel needs a fan. Wide moulding strips leave radial gaps.
  const disk=(material,tint,u,y,d,r)=>{
    const edge=i=>[u+r*Math.cos(i*Math.PI/16),y+r*Math.sin(i*Math.PI/16),d];
    for(let j=0;j<32;j++)f.quad(material,tint,[u,y,d],edge(j),edge(j+1),edge(j+1));
  };
  if(address==='87'){
    // KE-WM-131332896. Paired ribbon windows, a red attic frieze and
    // an offset display above a continuous dark dado.
    f.box('bandStone',0x6b3e31,0,.278,.103,w,.556,.22);
    for(const y of [g-.34,g+storey-.12,h-.65])
      f.box('skim',trim,0,y,.124,w,.24,.242);
    for(const s of [-1,1]){
      f.box('skim',trim,s*(w/2-.172),h*.5,.112,.325,h,.193);
      for(const i of [1,3])f.pane('boards',0x63342b,s*i*w/8,h-.945,.133,.641,.204);
    }
    for(let j=0;j<2;j++){
      const y=g+storey*(j+.48);
      f.box('skim',trim,0,y-storey*.25-.105,.185,w*.838,.225,.24);
      f.box('skim',trim,0,y+storey*.25+.122,.17,w*.838,.235,.24);
    }
    f.ring('metal',0xad8e53,0,g+storey,.306,.384,.083,32);
    disk('glass',0x595647,0,g+storey,.315,.323);
    f.box('boards',0xd3bd9c,-.18*w,.645,.017,w*.49,.31,.235);
  }
  if(address==='106'){
    // Separate wall courses and the small pavement-side notice case.
    for(let j=0;j<6;j++)f.box('skim',0xf2e7d5,0,.46+j*.525,.042,.985,.114,.096);
    f.box('metal',0x473638,w*.447,2.01,.151,.64,.89,.136);
    f.pane('boards',0xf5ecd3,w*.447,2.01,.223,.55,.79);
    for(let i=0;i<6;i++)f.pane('render',i%2?0x6f5446:0xb2a08c,w*.447,2.28-i*.099,.228,.38,.028);
  }
  if(address==='11'){
    // A low attic screen, with three round lights over the sash axes.
    f.box('skim',paint,0,h+.85,-.19,w,2.06,.43);
    f.box('bandStone',trim,0,h+1.89,-.19,w,.095,.54);
    for(const x of [-w/3,0,w/3]){
      disk('glass',0x48423d,x,h+.89,.046,.293);
      f.ring('bandStone',trim,x,h+.89,.073,.36,.16,24);
      f.ring('skim',0xaaa395,x,h+.89,.097,.49,.06,24);
    }
  }
  if(address==='69'){
    // KE-WM-48807779. A single curtain wall below a row of punched
    // openings. The dark intermediate transom is continuous across bays.
    const metal=0x373e42,frame=0xf0eee8;
    const bottom=g+.28,top=h-3.32;
    f.box('skim',frame,0,(h+g)/2,.43,w,h-g,.16);
    for(let j=0;j<7;j++){
      const x=w*((j+.5)/7-.5);
      f.pane('glass',0x29353a,x,h-1.79,.521,.65,1.69);
      f.box('metal',metal,x,h-2.63,.546,.69,.064,.114);
      for(const t of [-1,1])f.box('skim',0xd1cdc3,x+t*.362,h-1.78,.574,.07,1.78,.151);
      for(let k=0;k<3;k++){
        const step=(top-bottom)/3;
        f.pane('glass',k===1?0x768a97:0x536774,x,bottom+(k+.5)*step,.541,w/7-.042,step-.03,
          [.69,.7,.97,1]);
        f.box('metal',metal,x,bottom+step*k,.58,w/7,.066,.093);
      }
      f.box('metal',metal,x-w/14,(top+bottom)/2,.589,.069,top-bottom,.126);
    }
    f.box('metal',metal,w/2,(top+bottom)/2,.589,.069,top-bottom,.126);
    for(const y of [bottom,top])f.box('metal',metal,0,y,.61,w,.12,.19);
  }
  if(address==='71'){
    // The painted tympanum sits below a curved gable in KE-WM-54461113.
    // Only the colour fields are represented here.
    for(const s of [-1,1]){
      const p=t=>[s*3.39*(1-t)**1.72,h+3.13*t];
      for(let j=0;j<16;j++){
        const a=p(j/16),c=p((j+1)/16);
        f.quad('skim',paint,[0,a[1],.19],[...a,.19],[...c,.19],[0,c[1],.19]);
        f.strip('bandStone',trim,a,c,.27,.17);
        if(j%4===0)f.box('skim',trim,a[0],a[1]+.14,.22,.26,.46,.28);
      }
      f.strip('skim',trim,[s*2,h-.54],[0,h+.72],.36,.17);
    }
    for(const [r,tint,z] of [[1.51,0xc8b787,.32],[1.29,0x9f8570,.33],[.88,0xb69d78,.34]])
      disk('render',tint,0,h-.17,z,r*.82);
    const [x,,z]=f.point(0,0,.06);
    turn(b,x,z,[[0,.36],[.16,.35],[.28,.14],[.94,.19],[1.14,.09],[1.24,.14],[1.39,.12],[1.42,.01]]
      .map(([dy,r])=>[base+h+3.1+dy,r,0x53514b,'metal']),10);
  }
  if(address==='72'){
    // The balcony is carried by four pairs of columns, unlike the portico at 10.
    const stone=0x8a6848;
    for(const u of [-4.39,-1.46,1.46,4.39])for(const s of [-1,1]){
      const [x,,z]=f.point(u+s*.32,0,1.56);
      turn(b,x,z,[[0,.36],[.14,.36],[.29,.31],[.72,.31],[.79,.24],
        [g-.71,.19],[g-.65,.26],[g-.58,.27],[g-.41,.32]]
        .map(([dy,r])=>[base+dy,r,stone,'bandStone']),12);
    }
    f.box('bandStone',stone,0,g-.22,1,10.6,.42,2.19);
    for(const y of [g+.09,g+1.07])f.box('metal',iron,0,y,1.99,10.37,.069,.079);
    for(let j=-31;j<=31;j++){
      f.box('metal',iron,j*.165,g+.58,1.99,.031,1.02,.041);
      if(j%2===0)f.ring('metal',iron,j*.165,g+.61,2.03,.156,.021,12);
    }
    for(const s of [-1,1]){
      f.box('metal',iron,s*5.17,g+1.07,.97,.064,.076,2.12);
      for(let j=0;j<5;j++)f.ring('metal',0xb79254,s*(.66+j*.298),h+.93-j*.09,.313,.209-j*.022,.061,16);
    }
  }
  if(address==='81'){
    // Faceted pavilion on the southern corner. Alternate diamond courses.
    const [x,,z]=f.point(w/2-3.18,0,-2.78);
    turn(b,x,z,[[h-1.22,3.47],[h-1.13,3.71],[h-.31,3.79],[h-.21,3.98],[h,4.59]]
      .map(([dy,r])=>[base+dy,r,trim,'bandStone']),8,Math.PI/8+angle);
    const levels=[[0,4.59],[.27,4.43],[.68,3.82],[4.97,1.84],[5.31,1.84],[5.47,.12],[6.68,.062]];
    turn(b,x,z,levels.map(([dy,r])=>[base+h+dy,r,0x738087,'standing']),8,Math.PI/8+angle);
    for(let i=0;i<8;i++){
      const t=i*Math.PI/4+angle;
      const pt=(u,v)=>{
        const d=(3.82-(v-.68)*1.98/4.29)*Math.cos(Math.PI/8)+.022;
        return [x+d*Math.cos(t)-u*Math.sin(t),base+h+v,z+d*Math.sin(t)+u*Math.cos(t)];
      };
      for(const y of [1.49,2.84,4.19]){
        for(const [r,c,lift] of [[.64,0xbe6445,0],[.38,0xe5c897,.015]]){
          const p=(u,v)=>{const a=pt(u,v);a[0]+=lift*Math.cos(t);a[2]+=lift*Math.sin(t);return a;};
          b.quad('clay',c,p(0,y-r),p(r,y),p(0,y+r),p(-r,y));
        }
      }
    }
  }
  if(address==='75'){
    const v=g+storey;
    f.box('bandStone',trim,0,v,.47,2.29,.22,1.13);
    for(const s of [-1,1]){
      f.box('skim',trim,s*.71,v-.39,.37,.26,.65,.81);
      f.box('metal',iron,s*1.07,v+.97,.49,.038,.044,1.03);
      for(const y of [g+.25,v+.25,h-.64])f.box('skim',trim,s*w*.449,y,.242,.49,.31,.352);
    }
    for(const y of [.22,.97])f.box('metal',iron,0,v+y,1.01,2.18,.045,.046);
    for(let j=-7;j<=7;j++)f.box('metal',iron,j*.152,v+.59,1.009,.031,.788,.036);
    for(let j=-5;j<=5;j++)f.ring('metal',iron,j*.193,v+.61,1.044,.096,.018,12);
  }
  if(address==='10'){
    // KE-WM-131221842. The projecting portico spans three upper bays,
    // with a fanlight above the middle one and a deep shadow below.
    const span=12.61;
    for(const u of [-5.75,-3.91,-2.23,2.23,3.91,5.75]){
      const [x,,z]=f.point(u,0,1.89);
      const courses=[[0,.43],[.24,.43],[.31,.36],[.44,.34],[.52,.28],
        [g-.85,.243],[g-.76,.28],[g-.61,.285],[g-.52,.39],[g-.39,.4]];
      turn(b,x,z,courses.map(([y,r])=>[base+y,r,0xb59986,'bandStone']),16);
    }
    f.box('bandStone',0xb99d88,0,g-.25,1.11,span,.41,2.47);
    f.box('skim',trim,0,g-.03,1.17,span+.24,.13,2.55);
    for(let j=-35;j<=35;j++){
      f.box('metal',iron,j*.174,g+.55,2.345,.027,1.06,.032);
      if(j%2===0)f.ring('metal',iron,j*.174,g+.55,2.375,.145,.026,12);
    }
    for(const y of [.17,1.04])f.box('metal',iron,0,g+y,2.351,span,.062,.062);
    for(const s of [-1,1]){
      f.box('metal',iron,s*span/2,g+1.04,1.18,.064,.061,2.36);
      for(let j=0;j<14;j++)f.box('metal',iron,s*span/2,g+.55,.17*j,.032,1.06,.032);
      const x=s*5.36;
      f.box('render',paint,x,(g+h)/2,.254,.59,h-g,.55);
      for(const y of [g+.27,h-.77])f.box('skim',trim,x,y,.412,.78,.274,.61);
      f.arch('glass',0x50575a,s*3.58,g+.15,.396,1.31,storey*.74,.68,.17,trim,false);
      f.box('joinery',trim,s*3.58,g+1.89,.439,.074,3.57,.095);
    }
    const spring=g+storey*.65;
    f.arch('glass',0x465559,0,g+.16,.412,3.77,spring-g+1.46,1.62,.24,trim,false);
    for(let j=-2;j<=2;j++)f.box('joinery',trim,j*.783,(g+spring)/2,.495,.115,spring-g,.159);
    f.box('skim',trim,0,spring,.541,4.51,.22,.53);
    for(let j=1;j<10;j++){
      const t=j*Math.PI/10;
      f.strip('joinery',trim,[0,spring],[1.875*Math.cos(t),spring+1.62*Math.sin(t)],.499,.054);
    }
    for(const s of [-1,1])for(let j=2;j<=5;j++){
      const x=w*s*j/11,y=3.09;
      for(let k=0;k<12;k++){
        const p=i=>[x+1.08*Math.cos(i*Math.PI/12),y+.72*Math.sin(i*Math.PI/12)];
        f.strip('skim',trim,p(k),p(k+1),.244,.111);
      }
    }
  }
  if(address==='65'){
    // KE-WM-180760621. Projecting enclosed bay above the arched door.
    const y=g+storey*.48,u=w*.105;
    f.box('render',paint,u,y,.37,2.96,storey*.77,1.18);
    for(const sign of [-1,1]){
      const x=u+sign*.628;
      f.pane('glass',0x394141,x,y,.981,.96,2.08,[.43,.49,.92,1]);
      for(const s of [-1,1]){
        f.box('joinery',0x53392b,x+s*.501,y,1.013,.077,2.26,.11);
        f.box('joinery',0x53392b,x,y+s*1.074,1.013,1.06,.097,.11);
      }
      f.box('joinery',0x735747,x,y,1.024,.047,2.11,.118);
      f.box('joinery',0x735747,x,y+.436,1.023,1.06,.064,.125);
      f.box('bandStone',0x968978,u+sign*1.06,y-1.68,.517,.291,.66,.944);
      f.box('metal',iron,sign*.098,1.29,.319,.062,.55,.097);
      for(let k=0;k<3;k++)f.box('boards',0x62402c,sign*.514,.719+k*.771,.29,.78,.679,.069);
    }
    f.box('bandStone',0xb2a08d,u,y-1.38,.48,3.25,.17,1.29);
    f.box('standing',0x645449,u,y+1.38,.49,3.41,.09,1.44);
    hip(f,'clay',0x8f4734,u,.47,3.48,1.57,y+1.41,.79,1.04);
    f.ring('bandStone',trim,0,3.71,.51,.371,.144,20);
    f.ring('castBronze',0x81603a,0,3.71,.55,.163,.326,18);
  }
  if(address==='63'){
    // KE-WM-11379700. Three raised heads over a continuous dark rail.
    for(const j of [-1,0,1]){
      const x=j*w*.318,r=w*.132;
      const p=i=>[x+r*Math.cos(i*Math.PI/24),h+.08+(j?1.41:2.43)*Math.sin(i*Math.PI/24)];
      for(let i=0;i<24;i++){
        const l=p(i),right=p(i+1);
        f.quad('render',paint,[l[0],h,.12],[...l,.12],[...right,.12],[right[0],h,.12]);
        f.quad('standing',a.roof,[...l,.26],[...right,.26],[...right,-.48],[...l,-.48]);
        f.strip('bandStone',trim,l,right,.26,.16);
      }
      f.ring('skim',trim,x,h+(j?.54:1.03),.22,j?.36:.69,.115,24);
      for(const s of [-1,1]){
        const u=x+s*r;
        f.box('skim',trim,u,(g+h)/2,.229,.289,h-g+1,.33);
        f.box('bandStone',trim,u,h+.48,.18,.455,.329,.51);
      }
    }
    // Painted frieze between the upper tiers. Keep decoration at
    // motif scale, without inventing readable advertisements.
    for(let row=1;row<=2;row++)for(let j=-2;j<=2;j++){
      const x=j*w/5,y=g+row*storey+.12;
      f.box('skim',0xc9ac78,x,y,.145,2.15,.61,.17);
      f.pane('ceramic',row===1?0x638a90:0x68818b,x,y,.24,2.023,.484);
      for(let i=-3;i<=3;i++){
        const u=x+.273*i;
        f.ring('ceramic',0xb6a976,u,y,.251,.111,.042,8);
        f.strip('ceramic',0xb49863,[u-.108,y-.178],[u+.108,y+.178],.255,.032);
      }
    }
    for(const s of [-1,1])for(const t of [.215,.469]){
      const x=w*s*t;
      f.box('skim',0xb39667,x,(g+h)/2,.208,.189,h-g,.292);
      for(const y of [g+.48,h-.83])f.box('bandStone',trim,x,y,.344,.334,.47,.292);
    }
    f.box('bandStone',trim,0,g,.41,w-.72,.19,1.04);
    for(const y of [.2,.96])f.box('metal',iron,0,g+y,.95,w-.72,.061,.066);
    for(let j=-36;j<=36;j++)f.box('metal',iron,j*.185,g+.48,.942,.034,.95,.034);
  }
  if(address==='76'||address==='59'){
    // Balustrade with short piers, KE-WM-20757622 and KE-WM-119740710.
    for(const s of [-1,1]){
      const start=address==='59'?4.85:0,end=w*.44;
      f.box('skim',trim,s*(start+end)/2,h+1.02,-1.04,end-start,.163,.31);
      for(let j=0;j<(end-start)/.24;j++){
        const [x,,z]=f.point(s*(start+j*.24),0,-1.04);
        turn(b,x,z,[[h,.091],[h+.36,.061],[h+.54,.088],[h+.81,.042],[h+.97,.082]]
          .map(([y,r])=>[y+base,r,trim,'bandStone']),8);
      }
    }
    if(address==='76'){
      const y=g+storey*1.52;
      for(let j=-1;j<=1;j++){
        const x=j*w*.157;
        disk('glass',0x495258,x,y,.315,1.05);
        f.ring('skim',trim,x,y,.341,1.15,.23,32);
        for(let k=0;k<8;k++){
          const t=k*Math.PI/4;
          f.strip('joinery',trim,[x,y],[x+1.05*Math.cos(t),y+1.05*Math.sin(t)],.351,.051);
        }
      }
    }
  }
}

// Street-scale church front on a shared pitched shell. The nave and rear
// elevations are outside the street view. The tower positions matter even
// at the far end of the block.
export function churchFront(b,a,twin){
  const {width:w,x,z,angle,base,eave:h,paint,trim}=a;
  const axis=wall(x,z,angle),point=(u,y,v)=>axis(w/2+u,y+base,v);
  const f=elevation(b,point);
  const stone=0xbaa48b;
  f.box('render',paint,0,h/2,.28,w-.03,h,.58);
  f.box('bandStone',stone,0,.38,.56,w,.76,.21);
  const g=twin?8.4:6.17;
  for(const y of [g-.47,g,h-.57,h-.12]){
    f.box('bandStone',trim,0,y,.61,w+.12,.247,.58);
    f.box('skim',stone,0,y+.16,.72,w+.18,.092,.54);
  }
  for(const s of [-1,1]){
    for(const u of [.136,.195,.39,.472]){
      const x=w*s*u;
      for(const [lo,hi] of [[.6,g-.47],[g+.16,h-.57]]){
        f.box('skim',trim,x,(lo+hi)/2,.64,.548,hi-lo,.32);
        for(const y of [lo+.25,hi-.26]){
          f.box('bandStone',stone,x,y,.67,.739,.34,.53);
          f.box('skim',trim,x,y+.204,.71,.81,.116,.61);
        }
      }
    }
    for(const y of [2.42,g+1.79]){
      const u=w*.297*s;
      f.arch('glass',0x45413b,u,y,.65,1.58,3.12,.83,.214,trim,false);
      f.box('joinery',iron,u,y+1.48,.723,.089,2.99,.1);
      for(let j=0;j<4;j++)f.box('joinery',iron,u,y+.58+j*.56,.745,1.61,.046,.064);
      f.box('bandStone',trim,u,y,.769,2.18,.26,.55);
    }
  }
  f.arch('boards',0x49312a,0,.05,.682,3.08,4.62,1.24,.34,stone,false);
  for(const s of [-1,1]){
    for(let j=0;j<4;j++)f.box('boards',0x6a4732,s*.746,.542+.774*j,.709,1.26,.619,.08);
    f.box('metal',0xa68251,s*.204,1.32,.799,.05,.54,.08);
    f.box('bandStone',trim,s*1.97,2.38,.79,.56,4.75,.714);
    f.strip('bandStone',trim,[s*2.69,4.81],[0,5.92],1.13,.314);
  }
  f.box('skim',trim,0,4.78,.84,5.13,.344,.79);
  f.arch('glass',0x47494a,0,g+.94,.619,3.29,h-g-2.39,1.47,.302,trim,false);
  for(let j=-2;j<=2;j++)f.box('joinery',iron,j*.63,(g+h)/2-.54,.696,.069,h-g-3,.11);
  for(let j=0;j<3;j++)f.box('joinery',iron,0,g+1.72+j*.89,.69,3.23,.07,.09);
  const peak=twin?5.64:6.4;
  for(const s of [-1,1]){
    const pt=t=>[s*w*.455*t,h+peak*(1-t)**1.54];
    for(let j=0;j<18;j++){
      const l=pt(j/18),r=pt((j+1)/18);
      f.quad('render',paint,[l[0],h-.15,.52],[...l,.52],[...r,.52],[r[0],h-.15,.52]);
      f.quad('standing',0x5e5651,[...l,.65],[...r,.65],[...r,-.47],[...l,-.47]);
      f.strip('skim',trim,l,r,.72,.26);
    }
  }
  f.ring('glass',0x464441,0,h+1.8,.556,.44,.88,28);
  f.ring('skim',trim,0,h+1.8,.636,.915,.22,28);
  const cross=(u,y,v)=>{
    f.box('metal',iron,u,y+.736,v,.09,1.81,.09);
    f.box('metal',iron,u,y+1.08,v,.93,.09,.09);
  };
  cross(0,h+peak,.46);
  for(const side of twin?[-1,1]:[0]){
    const u=side*w*.342,v=twin?-2.44:-33.6,r=twin?3.26:2.92;
    const top=twin?26.7:37.4;
    f.box('render',paint,u,top/2,v,r*2,top,r*2);
    const [cx,,cz]=point(u,0,v);
    for(let j=0;j<4;j++){
      const side=wall(cx,cz,angle+j*Math.PI/2);
      const d=elevation(b,(a,b,c)=>side(a,b+base,c+r));
      for(const y of [g,h,top-7,top-.45,top])d.box('bandStone',trim,0,y,.13,2*r+.68,.36,.41);
      for(const s of [-1,1])d.box('skim',trim,s*(r-.42),top-3.75,.08,.43,6.2,.25);
      for(const [y,width,height] of [[2.87,.84,1.91],[g+1.44,1.11,2.36],[top-5.91,2.01,3.77]]){
        d.arch('boards',0x473b32,0,y,.03,width,height,width*.41,.214,trim,false);
        for(let k=1;k*.174<height-width*.41;k++)
          d.box('boards',0x554940,0,y+k*.174,.087,width,.097,.134);
      }
      d.ring('skim',trim,0,top-1.43,.07,.579,.141,18);
    }
    if(!twin){
      // St Anthony from the convent court, KE-WM-43646343.
      hip(f,'standing',0x797879,u,v,6.31,6.31,top,10.74,.09);
      cross(u,top+10.74,v);
      continue;
    }
    turn(b,cx,cz,[[0,1.51],[.27,1.37],[1.28,.88],[2.35,.79],[2.82,.91],[3.02,.89],
      [3.22,.51],[4.32,.3],[4.76,.057],[4.98,.111],[5.16,.01]]
      .map(([y,d])=>[base+top+y,d*r,0x544846,'standing']),8,angle+Math.PI/8);
    cross(u,top+5.16,v);
  }
}
