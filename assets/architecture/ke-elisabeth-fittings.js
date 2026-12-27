// Furnishings wrap the nave axis. Detached studies below the north aisle and
// in the tall tower use provisional levels. They do not imply a surveyed route.
import {identify} from './ke-elisabeth-parts.js';
import {turn,elevation,wall} from './stonework.js';

const pi=Math.PI,tau=pi*2,gold=0xffc352,iron=0x343033,pale=0xe6d9be,
  stone='skim',metal='metal',bronze=0x78542e,axis=-9.5;

function pendant(batch,x,y){
  const d=elevation(batch);
  turn(batch,x,axis,[[y-1.28,.001],[y-1.04,.2,gold,metal],[y-.68,.09,bronze,metal],
    [y-.23,.3,gold,metal],[y+.33,.07,bronze,metal],[y+.62,.18,gold,metal],
    [y+1,.018,bronze,metal],[23.7,.018,iron,metal]]);
  for(const k of [0,1]){
    const r=k?.83:1.65,h=y-k*.58;
    for(let j=0;j<20;j++){
      const a=j*tau/20,f=elevation(batch,wall(x,axis,a));
      const p=t=>[x+Math.cos(a+t)*r,h,axis+Math.sin(a+t)*r];
      const A=p(0),B=p(tau/20);
      d.quad(metal,bronze,A,B,[B[0],h+.115,B[2]],[A[0],h+.115,A[2]]);
      f.strip(metal,gold,[0,h-.34],[r,h],0,.039);
      if(j%4===0)f.strip(metal,bronze,[0,y+1.3],[r,h],0,.026);
      const [u,,v]=A;
      turn(batch,u,v,[[h-.46,.002],[h-.34,.057,pale,'glass'],[h-.13,.022,gold,metal],
        [h+.03,.1,bronze,metal],[h+.13,.045,gold,metal],[h+.22,.077,0xffefce,'skim'],
        [h+.32,0,0xfff4e1,'skim']],6);
    }
  }
}

function medallion(batch){
  const x=51.23,y=7.07;
  turn(batch,x,axis,[[y+1.46,.052],[y+1.76,.09,gold,metal],[y+2,.019,bronze,metal],[23.6,.019,iron,metal]]);
  const f=elevation(batch,wall(x,axis,pi/2));
  const pt=(t,r)=>[Math.sin(t)*r,y+1.37*Math.cos(t)*r];
  for(let j=0;j<48;j++){
    const a=tau*j/48,b=tau*(j+1)/48;
    for(const [r,w,c] of [[1.13,.08,gold],[1.02,.153,0x394853],[.918,.063,gold]])
      f.strip(metal,c,pt(a,r),pt(b,r),0,w);
    f.strip(metal,gold,pt(a,.96),pt(a,j%3?1.44:1.59),.004,.026);
    f.strip(metal,gold,pt(a,.93),pt(a,.63),.004,.019);
    if(j%3===0)f.ring(metal,gold,...pt(a,1.035),.012,.074,.033,9);
  }
  turn(batch,x,axis,[[y-1.22,0],[y-.94,.26,bronze,metal],[y-.78,.23,gold,metal],
    [y-.73,.33,0x902618,'joinery'],[y+.05,.17,0xbf3820,'joinery'],[y+.47,.32,gold,metal],
    [y+.57,.11,bronze,'joinery'],[y+.74,.173,0xefbd89,'joinery'],[y+.91,.1,bronze,'joinery'],
    [y+1.03,.15,gold,metal]],10);
  for(const s of [-1,1]){
    // Face both ways along the aisle. The Child is to the viewer's right.
    for(let i=0;i<8;i++){
      const edge=(j,t)=>[s*((j-4)*(.095-.053*t)+.076*Math.sin(t*pi)),y-.762+t*1.119,
        s*(.253-.006*(j-4)**2+.039*(j%2))];
      f.quad('joinery',i===2?gold:i%2?0x913322:0x71241b,edge(i,0),edge(i+1,0),edge(i+1,1),edge(i,1));
    }
    f.strip(metal,gold,[s*.18,y+.39],[s*.42,y+.19],s*.191,.116);
    f.strip(metal,gold,[s*.42,y+.2],[s*.28,y+.52],s*.191,.092);
    f.strip(metal,gold,[s*.13,y+.12],[-s*.24,y-.72],.31*s,.064);
    f.ring(metal,gold,0,y+.737,s*.097,.244,.023,21);
    f.box(metal,gold,-s*.427,y+.174,s*.118,.032,.972,.039);
    turn(batch,x-s*.291,axis+.264*s,[[y+.051,.042],[y+.26,.1,gold,metal],[y+.34,.048,bronze,metal],
      [y+.43,.091,0xf7c49b,'joinery'],[y+.54,.042,gold,metal]]);
    f.ring(metal,gold,s*.264,y+.47,.29*s,.143,.022,16);
  }
}

// Separate folds over the crown and the drop down the end of the lid.
function ribbons(f,y,depth,spread){
  for(let j=0;j<23;j++){
    const u=spread*Math.sin(j*2.4),v=depth-.286-.326*Math.cos(j*2.4);
    for(let k=0;k<5;k++){
      const a=tau*k/5+j,h=y+.128+.092*Math.sin(j);
      const p=(t,w)=>[u+t*Math.cos(a)+w*Math.sin(a),h+t*.48,v+t*Math.sin(a)-w*Math.cos(a)];
      f.quad('joinery',k%2?0x394329:0x52602a,p(0,0),p(.079,.051),p(.165,0),p(.084,-.051));
      const q=(t,w)=>[u+t*Math.cos(a)+w*Math.sin(a),h+.077+t*.56,v+t*Math.sin(a)-w*Math.cos(a)];
      f.quad('skim',j%2?0xffe6cc:0xa12c2d,q(0,0),q(.058,.036),q(.072,0),q(.05,-.036));
    }
    if(j%2)continue;
    const len=.48+.731*Math.abs(Math.sin(j*3.61)),curl=.124*Math.sin(j+.3);
    const point=(t,w)=>{
      const over=Math.min(1,t*2.5),drop=Math.max(0,t-.4)/.6;
      return [u+curl*Math.sin(t*5)+w*Math.cos(t*2+j*.24),
        y+.162-.517*over**2-drop*len+.022*Math.sin(t*13+j),
        v+(depth+.128-v)*Math.sin(over*pi/2)+drop*.054+.036*Math.sin(t*9+j)+w*Math.sin(t*2+j*.24)];
    };
    for(let k=0;k<16;k++)for(let i=0;i<3;i++){
      const lo=(i-1.5)*.031,hi=lo+.031;
      f.quad('skim',[0xa52221,0xfff4dc,0x2a6944][i],point(k/16,lo),point(k/16,hi),
        point((k+1)/16,hi),point((k+1)/16,lo));
    }
  }
}

// Rákóczi crypt. The arms and inscriptions have no measured templates.
function crypt(batch){
  const d=elevation(batch),floor=-5.1,z=-19.2;
  d.box('limestoneFlags',0xf5dcb9,49,floor-.1,z,9,.2,9);
  d.box('skim',pale,49,-.54,z,9,.2,9);
  for(const s of [-1,1]){
    d.box('skim',pale,49,-2.8,z+s*4.42,9,4.62,.18);
    d.box('skim',pale,49+4.4*s,-2.8,z,.19,4.62,9);
  }
  for(const s of [-1,1])for(const x of [44.7,49,53.32]){
    turn(batch,x,z+s*1.44,[[floor,.185],[floor+.37,.187,pale],[floor+2.23,.13,0xbfb9a9],
      [floor+2.44,.22,pale]]);
  }
  // Six contiguous groin vaults. Each arris reaches a post at the
  // intersection of the two barrels. No vertical curtain between bays.
  for(const x of [46.8,51.2])for(let i=-1;i<=1;i++){
    const c=z+i*2.88;
    const web=(u,v,drop=0)=>{
      const arch=t=>Math.sqrt(Math.max(0,1-t*t))*(1-.17*Math.abs(t));
      return [x+u*2.2,floor+2.23+1.862*Math.max(arch(u),arch(v))-drop,c+v*1.44];
    };
    for(let j=0;j<24;j++)for(let k=0;k<24;k++){
      const u=j/12-1,v=k/12-1,q=1/12;
      d.quad('skim',0xe0d8c7,web(u,v),web(u+q,v),web(u+q,v+q),web(u,v+q));
    }
    for(const s of [-1,1])for(const t of [-1,1])for(let j=0;j<16;j++){
      const a=j/16,b=(j+1)/16;
      for(const sign of [-1,1]){
        const p=(k,r)=>[x+s*k*2.2+sign*r*.052,web(k,k,r?.019:.115)[1],c+t*k*1.44-sign*r*s*t*.067];
        d.quad(stone,sign>0?0xb9ad96:0xd9cdb6,p(a,0),p(b,0),p(b,1),p(a,1));
      }
      const rib=(k,r)=>web(s*(1-r*.032),t*k,.092);
      d.quad(stone,0xb9af9c,rib(a,0),rib(a,1),rib(b,1),rib(b,0));
    }
    turn(batch,x,c,[[floor+3.87,.03],[floor+3.981,.158,bronze],[floor+4.11,.136,pale]]);
  }
  identify(batch,'interior.crypt.tombs');
  // The wider photograph catches the end of a warmer tomb at the right.
  // The long shield face is visible from the central aisle.
  const side=elevation(batch,wall(47.61,z+3.44,pi));
  for(const [y,w,h,depth] of [[.078,3.2,.156,1.61],[.231,2.96,.151,1.46],[.59,2.53,.32,1.14],
    [.943,2.83,.437,1.294],[1.188,3.01,.112,1.362],[1.32,2.931,.148,1.29],[1.484,2.832,.184,1.141]]){
    side.box(stone,0xc3a170,0,floor+y,0,w,h,depth);
  }
  for(const s of [-1,1]){
    side.box(stone,0xb09462,s*.97,floor+.372,0,.417,.151,1.055);
    side.strip(stone,pale,[s*.253,floor+1.037],[0,floor+.734],.678,.076);
    side.ring(stone,pale,s*.126,floor+1.076,.681,.139,.056,12);
  }
  ribbons(side,floor+1.55,.59,1.16);
  for(let i=-1;i<=1;i++){
    const x=i?51.07:51.49,c=z+i*2.32,f=elevation(batch,wall(x,c,pi/2)),h=i?1.44:1.73;
    for(const [y,w,a] of [[.08,1.52,.16],[.25,1.43,.18],[.56,1.25,.53],[.84,1.33,.1],[.945,1.46,.11],
      [(1+h)/2,1.38,h-1],[h,1.54,.14]])f.box(stone,pale,0,floor+y,0,w,a,w+1.23);
    // Profiled barrel lids above the level shoulder course.
    for(const s of [-1,1])for(let j=0;j<14;j++){
      const p=(k,t)=>[s*.77*Math.cos(k*pi/28),floor+h+.064+.463*Math.sin(k*pi/28),t*1.38];
      f.quad(stone,pale,p(j,-1),p(j+1,-1),p(j+1,1),p(j,1));
      for(const t of [-1,1]){
        const ctr=[0,floor+h+.063,t*1.38];
        f.quad(stone,pale,ctr,p(j,t),p(j+1,t),p(j+1,t));
        const rim=k=>[p(k,t)[0]*1.012,p(k,t)[1]+.009,t*1.382];
        f.quad(stone,0xbab2a3,rim(j),rim(j+1),p(j+1,t*.968),p(j,t*.968));
      }
    }
    f.ring(stone,0xc2b69e,0,floor+(h+1)/2,1.314,.21,.045,16);
    if(!i)for(const s of [-1,1]){
      const a=[0,floor+1.132],b=[s*.208,floor+1.28],c=[s*.208,floor+1.583];
      f.quad(stone,0xb7a58a,[...a,1.338],[...b,1.338],[...c,1.338],[0,c[1],1.338]);
      f.strip(stone,pale,a,b,1.35,.032);
      f.strip(stone,pale,b,c,1.35,.032);
    }
    if(!i)for(let j=0;j<32;j++){
      const a=j*tau/32;
      const u=.52*Math.cos(a),y=floor+.614+.46*Math.sin(a);
      for(let k=0;k<5;k++){
        const b=a+k*tau/5;
        const pt=(r,w)=>[u+r*Math.cos(b)+w*Math.sin(b),y+r*Math.sin(b)-w*Math.cos(b),1.51+.063*k/5];
        f.quad('joinery',k%2?0x364626:0x4e5633,pt(0,0),pt(.088,.041),pt(.142,0),pt(.071,-.052));
        if(j%3===0)f.ring('skim',j%2?0xf9e4cc:0x9e1f21,u+.049*Math.cos(b),y+.05*Math.sin(b),1.599,.024,.046,8);
      }
    }
    ribbons(f,floor+h+.51,1.38,.643);
  }
}

function belfry(batch){
  const z=-21.8,d=elevation(batch),x=20;
  // Keep the frame inside the octagon of Sigismund's tower.
  for(const h of [34.5,40.95])d.box('boards',0x6d543c,x,h,z,6.06,.26,6.06);
  for(let j=0;j<8;j++){
    const a=j*pi/4,f=elevation(batch,wall(x,z,a));
    f.box('dressedCourse',0x8f7e66,0,37.73,-3.38,2.84,6.42,.22);
    if(j%2)continue;
    f.arch('skim',0xfff5da,0,35.41,-3.24,1.6,4.9,1.15,.26,0x9d8b70);
    for(const u of [-.48,0,.48])f.box(metal,iron,u,37.47,-3.19,.038,4.17,.04);
    for(let k=0;k<6;k++)f.box(metal,iron,0,35.6+k*.66,-3.17,1.69,.033,.04);
  }
  for(const s of [-1,1]){
    const f=elevation(batch,wall(x,z+1.6*s));
    for(const h of [34.699,38.89,39.48])f.box(metal,iron,0,h,0,5.5,.16,.18);
    for(const t of [-1,1]){
      f.box(metal,iron,2.6*t,36.84,0,.13,4.27,.14);
      f.box(metal,iron,2.6*t,34.735,0,.396,.21,.352);
      const brace=(a,b)=>{
        const w=.045;
        for(const depth of [-w,w])f.strip(metal,iron,a,b,depth,.095);
        for(const k of [-1,1]){
          const edge=(p,d)=>[p[0]+k*w,p[1],d];
          f.quad(metal,iron,edge(a,-w),edge(b,-w),edge(b,w),edge(a,w));
        }
      };
      brace([t*2.59,34.724],[t*.207,38.9]);
      if(s<0)brace([t*2.59,38.9],[0,34.724]);
      for(const h of [34.94,38.83,39.51]){
        f.box(metal,0x28272a,t*2.56,h,0,.318,.299,.201);
        for(const k of [-1,1])f.box(metal,0x827365,t*2.56+k*.088,h,.098,.054,.058,.035);
      }
    }
  }
  for(let j=-3;j<=3;j++){
    d.box('boards',j%2?0x60442e:0x825332,x+j*.89,40.45,z,.238,.34,5.83);
    d.box('boards',0x5c3827,x,40.08,z+j*.87,5.856,.39,.249);
  }
  for(const s of [-1,1])for(const h of [34.76,38.9,39.48])
    d.box(metal,iron,x+s*2.596,h,z,.146,.18,3.35);
  identify(batch,'interior.tower.sigismund.bells');
  for(const s of [-1,1]){
    const u=x+s*1.16,h=s>0?36.87:37.74,r=s>0?.92:.68;
    d.box('boards',0x654530,u,h+1.72,z,.35,.38,3.84);
    d.box(metal,iron,u,h+1.5,z,.21,.62,.16);
    for(const t of [-1,1]){
      d.box(metal,iron,u,h+1.717,z+t*1.584,.39,.52,.19);
      d.box(metal,bronze,u,h+1.72,z+t*1.706,.17,.185,.11);
      d.box(metal,iron,u,h+1.577,z+t*.38,.384,.592,.079);
      d.box(metal,iron,u,h+1.927,z+t*.38,.433,.073,.135);
    }
    const outline=[[.93,0],[.87,.448],[.53,.59],[.213,.728],[.026,.96],[0,1],
      [.077,1.02],[.13,.96],[.17,.89],[.264,.791],[.362,.736],[.74,.625],[.788,.639],[.812,.617],
      [1.1,.57],[1.18,.59],[1.22,.58],[1.34,.46],[1.37,.22],[1.42,.17],[1.42,0]];
    turn(batch,u,z,outline.map(([a,b],i)=>[h+a,b*r,i<6?0x101210:[7,12,15,18].includes(i)?0x826442:0x535647,metal]),40);
    turn(batch,u,z,[[h-.706,.021],[h-.673,.042,bronze,metal],[h-.411,.039,bronze,metal],
      [h-.378,.101,bronze,metal],[h-.302,.132,bronze,metal],[h-.229,.106,bronze,metal],
      [h-.184,.052,bronze,metal],[h+1,.047,iron,metal]],12);
    d.box('joinery',0xbaa886,u-s*.787,37.085,z+1.39,.026,4.883,.026);
  }
}

export function fittings(batch){
  identify(batch,'interior.crossing.chandelier');
  pendant(batch,40.79,6.41);
  identify(batch,'interior.nave.medallion');
  medallion(batch);
  identify(batch,'interior.crypt');
  crypt(batch);
  identify(batch,'interior.tower.sigismund');
  belfry(batch);
}
