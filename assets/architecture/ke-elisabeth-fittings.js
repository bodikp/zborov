// Furnishings wrap the nave axis. Detached studies below the north aisle and
// in the tall tower use provisional levels. They do not imply a surveyed route.
import {identify} from './ke-elisabeth-parts.js';
import {moulding,ogee} from './gothic.js';
import {turn,elevation,wall} from './stonework.js';

const pi=Math.PI,tau=pi*2,gold=0xffc352,iron=0x343033,pale=0xe6d9be,
  stone='skim',metal='metal',bronze=0x78542e,axis=-9.5;

// A lamp has a dark socket, a flared six-fold shade and a recessed pearl.
// Keep the petal rim thin enough to see the underside in the zenith view.
function shade(batch,x,z,y,r,warm){
  const brass=0x53391f,milk=warm?0xd7b77c:0xd6cfbd;
  turn(batch,x,z,[[y-r*1.29,.003],[y-r*1.11,.41*r,milk,stone],
    [y-r*.77,.42*r,0xefe4ce,stone],[y-r*.29,.26*r,milk,stone],
    [y-r*.25,.837*r,brass,metal],[y-r*.053,.933*r,bronze,metal],
    [y+r*.21,.773*r,0x392719,metal],[y+r*.38,.274*r,bronze,metal],
    [y+r*.69,.007,0xc0914c,metal]],12);
  const rim=(i,w,h)=>{
    const t=i*pi/6,k=i%2;
    return [x+r*(w+.131*k)*Math.cos(t),y-r*(h+.172*k),z+r*(w+.131*k)*Math.sin(t)];
  };
  for(let i=0;i<12;i++){
    const a=j=>rim(j,.596,.237),b=j=>rim(j,.765,.788),c=j=>rim(j,1.018,1.051);
    batch.quad(stone,milk,a(i),b(i),b(i+1),a(i+1),.69);
    batch.quad(stone,warm?0xc69b55:0xe3dfd6,b(i),c(i),c(i+1),b(i+1),.74);
  }
}

function pendant(batch,x,y){
  // KE-WM-43598855 from the nave and KE-FM-335227 from below. Six
  // radial stays meet a scalloped hoop. A narrower crown hangs beneath.
  const patina=0x442c20,brass=0xa67436,bead=0xd1984a;
  const id=s=>identify(batch,'interior.crossing.chandelier.'+s);
  turn(batch,x,axis,[[y-.296,.004],[y-.23,.125,bronze,metal],[y-.161,.168,brass,metal],
    [y+.024,.162,patina,metal],[y+.066,.122,brass,metal],[y+.157,.038,bronze,metal],
    [y+1.015,.033,brass,metal],[y+1.027,.175,patina,metal],[y+1.198,.125,brass,metal],
    [y+1.344,.053,bronze,metal],[y+1.457,.022,0x722718,metal],[23.7,.018,iron,metal]],14);
  const radial=a=>elevation(batch,wall(x,axis,a));
  for(let i=0;i<6;i++){
    const f=radial(i*pi/3);
    moulding(f,metal,bronze,t=>[.108+1.071*t,y-.036],0,.024,2);
    for(const h of [.3,.919])f.ring(metal,brass,h,y-.038,0,.034,.033,8);
    // Tension links run over the seam, with the lower crown carried
    // from the outer hoop. The chain and its collars share the same slope.
    for(const [a,b] of [[[.06,y+1.163],[1.151,y+.036]],[[1.151,y+.003],[.634,y-.864]]]){
      const point=t=>a.map((u,j)=>u+(b[j]-u)*t);
      moulding(f,metal,patina,point,0,.012,2);
      for(let j=1;j<11;j++){
        const [u,h]=point(j/11),r=j%3?.017:.035;
        f.ring(metal,j%3?bronze:brass,u,h,0,r,r*.86,6);
      }
    }
  }
  for(const lower of [false,true]){
    id(lower?'lower-crown':'upper-crown');
    const h=lower?y-.829:y,r=lower?.705:1.335,sag=lower?.083:.173;
    const radius=t=>r-sag*(1-Math.sin(pi*t));
    for(let i=0;i<6;i++){
      const a=i*pi/3;
      const point=(t,v,offset)=>{
        const w=radius(t)+offset,b=a+t*pi/3;
        return [x+w*Math.cos(b),h+v,axis+w*Math.sin(b)];
      };
      for(let j=0;j<12;j++){
        const p=(k,v,b=0)=>point((j+k)/12,v,b);
        for(const sign of [-1,1]){
          const v=.051*sign;
          batch.quad(metal,brass,p(0,v),p(1,v),p(1,v,.023),p(0,v,.023));
          batch.quad(metal,patina,p(0,v,.02),p(1,v,.02),p(1,v*1.33,.023),p(0,v*1.33,.023));
          batch.quad(metal,j%2?bronze:brass,p(0,v),p(1,v),p(1,0,.01),p(0,0,.01));
        }
      }
      // Two branches flank each stay on the upper crown. The lower
      // crown has three amber drops per sector, evenly flanking the lobe.
      for(const j of lower?[-1,0,1]:[-2,-1,1,2]){
        const t=.5+j*.192,b=a+t*pi/3,f=radial(b);
        const reach=lower?.857:1.601;
        const arm=u=>[radius(t)+(reach-radius(t))*u,h+.027+.081*Math.sin(u*pi)];
        moulding(f,metal,bronze,arm,0,.016,8);
        f.ring(metal,brass,(radius(t)+reach)/2,h+.018,0,lower?.058:.083,.018,11);
        const [u,,v]=f.point(reach,0,0);
        shade(batch,u,v,h,.093,lower);
        if(!lower&&Math.abs(j)===1){
          const [p,,q]=f.point(1.435,0,0);
          shade(batch,p,q,h+.015,.077,false);
        }
      }
    }
  }
  id('finial');
  turn(batch,x,axis,[[y-1.304,.004],[y-1.279,.062,pale,stone],[y-1.201,.074,pale,stone],
    [y-1.129,.054,bronze,metal],[y-1.048,.147,brass,metal],[y-.979,.07,patina,metal],
    [y-.939,.182,bronze,metal],[y-.896,.139,brass,metal],[y-.823,.056,patina,metal],
    [y-.284,.018,brass,metal],[y-.206,.064,bronze,metal]],16);
  for(let j=0;j<6;j++){
    const f=radial((j+.5)*pi/3);
    moulding(f,metal,bronze,t=>[.084+.627*t,y-.914+.085*t],0,.016,2);
    f.ring(metal,brass,.269,y-.882,0,.063,.02,12);
  }
  for(let i=0;i<32;i++){
    const p=(j,r,w)=>[x+r*Math.sin(j*pi/16),y-1.091-w,axis+r*Math.cos(j*pi/16)];
    const tip=j=>p(j,j%2?.207:.181,j%2?.102:.069);
    batch.quad(stone,0xf5dab0,p(i,.071,0),p(i+1,.071,0),tip(i+1),tip(i),.62);
  }
}

function medallion(batch){
  const x=51.65,y=7.63;
  turn(batch,x,axis,[[y+1.46,.052],[y+1.76,.09,gold,metal],[y+2,.019,bronze,metal],[23.6,.019,iron,metal]]);
  const f=elevation(batch,wall(x,axis,pi/2));
  const pt=(t,r)=>[Math.sin(t)*r,y+1.37*Math.cos(t)*r];
  for(let j=0;j<48;j++){
    const a=tau*j/48,b=tau*(j+1)/48;
    if(batch.medallionGroup){
      // Enamel field beneath two rolled edges. Keep the studs clear of
      // the base on both sides of the hanging frame.
      for(const side of [-1,1]){
        const g=(t,r,w)=>[...pt(t,r),w*side];
        const profile=[[.888,0],[.899,.037,0x704323],[.914,.05,0xc88a38],
          [.94,.037,0x855023],[.95,.007,0x432818],[1.099,.007,0x17293e],
          [1.107,.035,0x412319],[1.124,.048,0xbb7c2c],[1.144,.039,0x8a5627],[1.162,0,0x5b311e]];
        for(let i=1;i<profile.length;i++){
          const [r,d]=profile[i-1],[q,w,c]=profile[i];
          f.quad(i===5?'polychrome':'burnishedSheet',c,g(a,r,d),g(b,r,d),g(b,q,w),g(a,q,w));
        }
      }
    }else{
      for(const [r,w,c] of [[1.13,.08,gold],[1.02,.153,0x1b365a],[.918,.063,gold]])
        f.strip(metal,c,pt(a,r),pt(b,r),0,w);
    }
    const ray=(t,side)=>{
      const curl=j%2?.039*Math.sin(t*2*pi):0;
      return [...pt(a+curl+side*.031*(1-t),1.141+t*(j%2?.29:.47)),side?0:.046];
    };
    for(let k=0;k<9;k++)for(const side of [-1,1])
      f.quad(metal,side<0?0xe4a032:gold,ray(k/9,side),ray(k/9,0),ray((k+1)/9,0),ray((k+1)/9,side));
    f.strip(metal,gold,pt(a,.93),pt(a,.63),.004,.019);
    const [u,v]=pt(a,1.03);
    for(const s of [-1,1]){
      if(j%3===0){
        f.ring(metal,gold,u,v,s*.021,.085,.038,14);
        f.ring('skim',0xefcf9d,u,v,s*.023,.036,.066,13);
      }else{
        for(let k=0;k<5;k++)f.ring(metal,0xf9d785,u+.039*Math.sin(k*tau/5),
          v+.039*Math.cos(k*tau/5),s*.022,.014,.026,6);
        f.ring('skim',0x8a1918,u,v,s*.026,.017,.034,9);
      }
    }
  }
  if(batch.medallionGroup)return batch.medallionGroup(f,y);
  turn(batch,x,axis,[[y-1.24,0],[y-1.16,.201,0x263548,metal],[y-.98,.274,0x36475b,metal],[y-.78,.23,gold,metal],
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
    const len=.16+.43*Math.abs(Math.sin(j*3.61))+(Math.abs(u)>.39&&j%3===0?.32:0);
    const curl=.074*Math.sin(j+.3);
    const point=(t,w)=>{
      const over=Math.min(1,t*2.5),drop=Math.max(0,t-.4)/.6;
      return [u+curl*Math.sin(t*5)+w*Math.cos(t*2+j*.24),
        y+.162-.32*over**2-drop*len+.022*Math.sin(t*13+j),
        v+(depth+.128-v)*Math.sin(over*pi/2)+drop*.054+.036*Math.sin(t*9+j)+w*Math.sin(t*2+j*.24)];
    };
    for(let k=0;k<16;k++)for(let i=0;i<3;i++){
      const lo=(i-1.5)*.025,hi=lo+.025;
      f.quad('skim',[0xa52221,0xfff4dc,0x2a6944][i],point(k/16,lo),point(k/16,hi),
        point((k+1)/16,hi),point((k+1)/16,lo));
    }
  }
}

// Rákóczi crypt. The arms and inscriptions have no measured templates.
function crypt(batch){
  const d=elevation(batch),floor=-5.1,z=-19.2;
  // The paired views constrain the three west ends and the broad arch.
  // The west wall is a cutoff behind the wider lens. Its access is unknown.
  d.box('limestoneFlags',0xd7bd9d,48.2,floor-.1,z,10.6,.2,9);
  d.box('skim',pale,48.2,-.54,z,10.6,.2,9);
  for(const s of [-1,1]){
    d.box('skim',0xcebfa4,48.2,-2.8,z+s*4.42,10.6,4.62,.18);
    d.box('skim',0xc4b7a4,48.2+s*5.21,-2.8,z,.19,4.62,9);
  }
  const arch=48.37;
  // A continuous splayed soffit with stone voussoirs on both faces.
  for(const side of [-1,1]){
    turn(batch,arch,z+side*2.595,[[floor,.166],[floor+.4,.164,pale],
      [floor+.5,.123,0xbda993],[floor+2.18,.123,pale],[floor+2.25,.178,0xc8c1b6]]);
    for(let j=0;j<24;j++){
      const end=t=>[Math.cos(t*pi/48),Math.sin(t*pi/48)];
      function p(t,r,u){
        const [c,v]=end(t);
        return [arch+u,floor+2.237+(1.15+r)*v,z+side*(2.45+r)*c];
      }
      const tint=[0xb5ad9e,0xbdb5a7,0xb8aea0,0xbfb8ab][Math.floor(j/4)%4];
      d.quad(stone,tint,p(j,0,-.235),p(j+1,0,-.235),p(j+1,0,.235),p(j,0,.235));
      for(const u of [-.235,.235]){
        d.quad(stone,tint,p(j,0,u),p(j+1,0,u),p(j+1,.253,u),p(j,.253,u));
        d.quad(stone,0x807768,p(j,.25,u),p(j+1,.25,u),p(j+1,.25,0),p(j,.25,0));
      }
    }
  }
  // Three adjoining webs spring from the back wall above the lids.
  // Keep both visible passages free of freestanding shafts.
  for(let i=-1;i<=1;i++){
    const c=z+i*2.88;
    const rises=(u,v)=>{
      const w=i*2.88+v*1.44;
      const hood=1.186*Math.sqrt(Math.max(0,1-(w/2.57)**2))+.32+.56*Math.sin(pi*u);
      const cell=1.968*Math.sqrt(Math.max(0,1-v*v))+.24*Math.sin(pi*u);
      return {hood:hood*(1-u**3),cell:cell*Math.min(1,.61+1.6*u)};
    };
    const web=(u,v)=>{
      const {cell,hood}=rises(u,v);
      return [arch+u*4.96,floor+2.035+Math.max(hood,cell),c+v*1.44];
    };
    // Follow the actual intersection of the arch hood and each cell.
    // A regular grid straddles the crease in a different place in
    // every strip, producing saw teeth above the tombs.
    const sections=32;
    const row=u=>{
      const p=[];
      for(const side of [-1,1]){
        let lo=0,hi=1;
        for(let k=0;k<22;k++){
          const mid=(lo+hi)/2;
          const {cell,hood}=rises(u,side*mid);
          if(cell>hood)lo=mid;
          else hi=mid;
        }
        const seam=lo<.00001?0:hi>.99999?1:(lo+hi)/2;
        const half=[];
        for(let j=0;j<=12;j++)half.push(web(u,side*seam*Math.sin(j*pi/24)));
        for(let j=1;j<=6;j++)half.push(web(u,side*(seam+(1-seam)*j/6)));
        p.push(...(side<0?half.reverse():half.slice(1)));
      }
      return p;
    };
    let last=row(0);
    for(let j=1;j<=sections;j++){
      const next=row(j/sections);
      for(let k=1;k<next.length;k++){
        const a=last[k-1],b=next[k-1],c=next[k],d1=last[k];
        if(a[2]===d1[2]&&b[2]===c[2])continue;
        if(b[2]===c[2])d.quad(stone,0xd2c3ac,a,b,d1,d1);
        else d.quad(stone,0xd2c3ac,a,b,c,a[2]===d1[2]?c:d1);
      }
      last=next;
    }
    for(const side of [-1,1])for(let j=0;j<20;j++){
      function rib(t,r,h){
        const u=t/20,pt=web(.995-u*.55,side*(1-u**1.33));
        return [pt[0]+r*.08,pt[1]-h,pt[2]+r*side*.153];
      }
      for(const r of [-1,1])d.quad(stone,r>0?0xa39380:0xb9a790,
        rib(j,r,.012),rib(j+1,r,.012),rib(j+1,0,.135),rib(j,0,.135));
    }
  }
  // Adjoining cells share a corbel. Duplicate coplanar faces shadow
  // one another in Cycles even when the live material looks sound.
  for(const offset of [-4.32,-1.44,1.44,4.32]){
    const g=elevation(batch,wall(53.32,z+offset,pi/2));
    for(const [y,w,h] of [[1.61,.18,.83],[1.986,.244,.13],[2.087,.303,.083]])
      g.box(stone,0xb6a996,0,floor+y,0,w,h,w*.79);
  }
  identify(batch,'interior.crypt.tombs');
  // The wider photograph catches the end of a warmer tomb at the right.
  // The long shield face is visible from the central aisle.
  const side=elevation(batch,wall(47.07,z+3.16,pi));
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
    // The side chests are narrower and project further towards the viewer.
    const radius=i?.525:.75,h=i?1.21:1.765,depth=i?1.245:1.375;
    const x=50.115-(i?.975:0)+depth,c=z+i*2.255,f=elevation(batch,wall(x,c,pi/2));
    const tiers=[[0,1],[.147,1],[.156,.95],[.177,.94],[.34,.94],[.377,.865],
      [.448,.854],[.49,.81],[h*.555,.73],[h*.606,.732],[h*.637,.82],
      [h*.659,.861],[h*.71,.963],[h*.86,.995],[h-.145,.991],
      [h-.126,.941],[h-.106,.991],[h,.991]];
    for(let j=1;j<tiers.length;j++){
      const row=([y,r])=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([u,v])=>
        [u*r*radius,floor+y,v*(depth+(r-1)*.75)]);
      const lo=row(tiers[j-1]),hi=row(tiers[j]);
      for(let t=0;t<4;t++)f.quad(stone,j%4===0?0xceb99c:0xd9c4aa,lo[t],lo[(t+1)%4],
        hi[(t+1)%4],hi[t],j===2||j===12?.62:.92);
    }
    const lift=i?.238:.347;
    for(const s of [-1,1])for(let j=0;j<18;j++){
      const p=(k,t)=>[s*radius*.978*Math.cos(k*pi/36),floor+h+lift*Math.sin(k*pi/36),t*(depth-.017)];
      f.quad(stone,0xbca889,p(j,-1),p(j+1,-1),p(j+1,1),p(j,1));
      for(const t of [-1,1]){
        const ctr=[0,floor+h,t*(depth-.017)];
        f.quad(stone,pale,ctr,p(j,t),p(j+1,t),p(j+1,t));
        const rim=k=>[p(k,t)[0]*1.01,p(k,t)[1]+.009,t*depth];
        f.quad(stone,0xa69680,rim(j),rim(j+1),p(j+1,t*.968),p(j,t*.968));
      }
    }
    // Raised scroll and shield outlines only. No invented inscription.
    const w=i?.157:.277,Y=floor+h*.815;
    // Incised bands run right across the face and down the sides.
    for(const y of [h*.698,h-.138,h-.074]){
      f.box(stone,0xb29c83,0,floor+y,depth-.006,radius*1.986,.028,.049);
      for(const side of [-1,1])f.box(stone,0xbca689,side*radius*.981,floor+y,0,.044,.028,depth*2);
    }
    for(const side of [-1,1]){
      const edge=(t,r=1)=>[w*r*side*(1-t**3),Y+w*r*(.8-1.9*t)];
      for(let j=0;j<9;j++){
        const a=edge(j/9),b=edge((j+1)/9);
        if(!i){
          const r=j/9;
          f.quad(stone,0xc2ac8f,[0,Y+w*(.8-1.9*r),depth+.021],[...a,depth+.021],
            [...b,depth+.021],[0,Y+w*(.8-1.9*(j+1)/9),depth+.021]);
        }
        f.strip(stone,0xab9779,a,b,depth+.03,.031);
        f.strip(stone,0xe6d7ba,edge(j/9,.91),edge((j+1)/9,.91),depth+.043,.021);
      }
      f.strip(stone,0xa99681,edge(0),[0,Y+w*.925],depth+.031,.034);
      f.ring(stone,0xcbb499,side*w*.57,Y+w*.872,depth+.053,.081,.017,14);
    }
    if(!i)for(let j=0;j<32;j++){
      const a=j*tau/32;
      const u=.446*Math.cos(a),y=floor+.492+.366*Math.sin(a);
      for(let k=0;k<5;k++){
        const b=a+k*tau/5;
        const pt=(r,w)=>[u+r*Math.cos(b)+w*Math.sin(b),y+r*Math.sin(b)-w*Math.cos(b),1.612+.063*k/5];
        f.quad('joinery',k%2?0x364626:0x4e5633,pt(0,0),pt(.088,.041),pt(.142,0),pt(.071,-.052));
        if(j%3===0)f.ring('skim',j%2?0xf9e4cc:0x9e1f21,u+.049*Math.cos(b),y+.05*Math.sin(b),1.674,.024,.046,8);
      }
    }
    ribbons(f,floor+h+lift,depth,radius*.89);
  }
}

function belfry(batch){
  const z=-21.8,d=elevation(batch),x=20;
  // Iron ladder and tie rails stand off the masonry behind the pair.
  const back=elevation(batch,wall(x-.93,z-2.807,.19));
  for(const side of [-1,1]){
    back.box(metal,iron,side*.26,37.68,.03,.063,6.05,.074);
    for(const y of [35.16,37.58,40.16])back.box(metal,iron,side*.26,y,-.12,.064,.065,.36);
  }
  for(let j=0;j<18;j++)back.box(metal,iron,0,34.98+j*.315,.03,.53,.039,.059);
  // Keep the frame inside the octagon of Sigismund's tower.
  for(const h of [34.5,40.95])d.box('boards',0x6d543c,x,h,z,6.06,.26,6.28);
  for(let j=0;j<8;j++){
    const a=j*pi/4,f=elevation(batch,wall(x,z,a));
    f.box('dressedCourse',j%3?0x917e68:0x736755,0,37.73,-3.38,2.84,6.42,.22);
    if(j%2)continue;
    const u=j===0?-.844:0;
    f.arch('skim',0xfff5da,u,35.41,-3.24,1.6,4.9,1.15,.158,0x9d8b70);
    for(const a of [-.48,.48])f.box(metal,iron,u+a,37.47,-3.19,.038,4.17,.04);
    for(let k=0;k<6;k++)f.box(metal,iron,u,35.6+k*.66,-3.17,1.69,.033,.04);
  }
  for(const s of [-1,1]){
    const f=elevation(batch,wall(x,z+1.6*s));
    for(const h of [34.699,38.89,39.48])f.box(metal,iron,0,h,0,5.5,.16,.18);
    for(const t of [-1,1]){
      f.box(metal,iron,2.6*t,36.84,0,.13,4.27,.14);
      f.box(metal,iron,2.6*t,34.735,0,.396,.21,.352);
      // Angle the entire section with the tie. Put the crossing
      // diagonal on the other face, leaving both ends in the rails.
      const brace=(a,b,layer)=>{
        const dx=b[0]-a[0],dy=b[1]-a[1],w=.0475/Math.hypot(dx,dy);
        const pt=(p,k,r)=>[p[0]-k*dy*w,p[1]+k*dx*w,layer*.046+r*.045];
        for(const k of [-1,1]){
          f.quad(metal,iron,pt(a,-1,k),pt(b,-1,k),pt(b,1,k),pt(a,1,k));
          f.quad(metal,iron,pt(a,k,-1),pt(b,k,-1),pt(b,k,1),pt(a,k,1));
        }
      };
      brace([t*2.59,34.724],[t*.207,38.9],-1);
      if(s<0||t===1)brace([t*2.59,38.9],[s<0?0:.18,34.724],1);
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
  // A single braided rope drops in front of the pair.
  const rope=elevation(batch,wall(19.982,z+1.256));
  for(let k=0;k<3;k++)for(let j=0;j<147;j++){
    const p=t=>[.008*Math.cos(t*1.29+tau*k/3),34.67+.033*t];
    rope.strip('joinery',[0xb49c76,0xe0c49c,0xdac49f][k],p(j),p(j+1),.009*k,.013);
  }
  for(const side of [-1,1]){
    const frame=elevation(batch,wall(x,z+side*1.602));
    for(let j=-8;j<=8;j++){
      frame.box(metal,0x322f2c,j*.295,38.95,.113,.071,.056,.04);
      frame.box(metal,0x8b7363,j*.295,38.95,.143,.036,.042,.032);
    }
  }
  identify(batch,'interior.tower.sigismund.bells');
  for(const s of [-1,1]){
    const u=x+s*1.005,h=s>0?36.92:37.676,r=s>0?.952:.671;
    const cz=z-s*.118,rise=(s>0?1.447:1.114)/1.34,ball=s>0?.218:.277;
    const axle=h+1.42*rise+.266;
    d.box(metal,0x372f2a,u,axle,z,.31,.294,3.74);
    d.box('boards',0x654530,u,axle+.085,z,.35,.171,3.84);
    d.box(metal,iron,u,axle-.16,cz,.21,.47,.16);
    for(const t of [-1,1]){
      d.box(metal,iron,u,axle,z+t*1.584,.39,.52,.19);
      d.box(metal,iron,u,(axle+38.9)/2,z+t*1.584,.226,Math.abs(axle-38.9)+.11,.178);
      for(const q of [-1,1]){
        const arm=elevation(batch,wall(u,cz+t*.127));
        arm.strip(metal,iron,[q*.194,axle+.03],[q*.442*r,h+1.09*rise],0,.069);
        arm.box(metal,0x867564,q*.156,axle,.097,.088,.077,.073);
      }
      d.box(metal,bronze,u,axle,z+t*1.706,.17,.185,.11);
      d.box(metal,iron,u,axle-.13,cz+t*.38,.384,.592,.079);
      d.box(metal,iron,u,axle+.213,cz+t*.38,.433,.073,.135);
    }
    const outline=[[.93,0],[.87,.448],[.53,.59],[.213,.728],[.026,.96],[0,1],
      [.077,1.02],[.13,.96],[.17,.89],[.264,.791],[.362,.736],[.74,.625],[.788,.639],[.812,.617],
      [1.1,.57],[1.18,.59],[1.22,.58],[1.34,.46],[1.37,.22],[1.42,.17],[1.42,0]];
    turn(batch,u,cz,outline.map(([a,b],i)=>[h+a*rise,b*r,
      i<6?0x566959:[7,12,15,18].includes(i)?0xe4b98b:0xb6bdab,'castBronze']),64);
    // Relief below the shoulder and above the skirt, without invented text.
    for(const [level,rad] of [[.232,.835],[1.085,.58]]){
      const radius=r*rad;
      for(let j=0;j<48;j++){
        const a=j*tau/48,f=elevation(batch,wall(u-radius*Math.sin(a),cz+radius*Math.cos(a),a));
        const w=radius*Math.tan(pi/48),y=h+level*rise;
        for(const side of [-1,1]){
          f.strip('castBronze',0xe0b986,[side*w,y-.032],[0,y+.023],.006,.018);
          f.strip('castBronze',0xb7b8a1,[side*w,y+.017],[0,y-.035],.011,.013);
        }
      }
    }
    turn(batch,u,cz,[[h-ball-.4,.021],[h-ball-.37,.036,bronze,metal],[h-ball-.114,.033,bronze,metal],
      [h-ball-.077,.101,bronze,metal],[h-ball,.132,bronze,metal],[h-ball+.081,.106,bronze,metal],
      [h-ball+.119,.052,bronze,metal],[h+.98,.047,iron,metal]],20);
  }
}

// Stone sacrament house north of the chancel steps. The pierced metal
// doors, broad corbel and tall clustered canopy are visible from the nave.
// Station and hidden return follow WM-43587403, WM-43591043 and DSA-09.
function sacramentHouse(batch){
  const x=53.31,z=-13.754,cut='carvedStone',brass='castBronze';
  const grey=0x95897d,cream=0xe2d9c9,light=0xf2ebda;
  identify(batch,'interior.choir.sacrament-house.pedestal');
  turn(batch,x,z,[[.053,.975],[.263,.975,cream,cut],[.446,.842,grey,cut],
    [.519,.84,cream,cut],[.619,.695,light,cut],[2.811,.65,cream,cut],
    [3.037,.754,grey,cut],[3.143,.882,cream,cut],[3.186,.92,grey,cut],
    [3.289,1.011,light,cut],[3.364,1.027,light,cut],[3.497,.879,grey,cut]],8);
  for(let k=0;k<8;k++){
    const a=k*pi/4,f=elevation(batch,wall(x,z,a));
    const at=(u,r)=>f.point(u,0,r);
    const stem=(u,r,profile)=>{
      const [p,,q]=at(u,r);
      turn(batch,p,q,profile.map(([y,b,c])=>[y,b,c,cut]),8);
    };
    f.arch('skim',0x928982,0,.517,.612,.361,2.094,.647,.041,cream);
    f.arch('skim',0xc8bca9,0,.574,.632,.222,1.919,.427,.037,light);
    stem(.286,.665,[[.271,.162],[.595,.147,cream],[.876,.091,grey],[2.344,.099,light],
      [2.568,.154,cream],[2.774,.095,grey],[2.947,.138,cream],[3.188,.134,light]]);
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const dx=.138*j-.321;
      f.ring(cut,light,dx,3.07+s*.011,.769,.073,.041,12);
      f.strip(cut,cream,[dx,3.013],[dx+s*.083,2.87],.744,.044);
    }
  }
  identify(batch,'interior.choir.sacrament-house.grille');
  turn(batch,x,z,[[3.272,.75],[5.019,.75,0x71502b,brass],[5.061,.851,cream,cut],
    [5.224,.9,grey,cut],[5.284,.957,light,cut]],8);
  for(let k=0;k<8;k++){
    const a=k*pi/4,f=elevation(batch,wall(x,z,a));
    f.box(brass,0x62441c,0,4.249,.707,.563,1.579,.061);
    for(let j=-2;j<=2;j++)for(let h=0;h<10;h++){
      const u=j*.094,y=3.564+h*.149;
      f.ring(brass,gold,u,y,.748,.048,.021,8);
      for(const sign of [-1,1])f.strip(brass,gold,[u,y+.037],[u+sign*.049,y+.112],.751,.016);
    }
    f.box(cut,cream,.315,4.213,.731,.119,1.71,.171);
    f.box(cut,light,.315,4.196,.849,.072,1.731,.074);
    ogee(f,cut,light,0,4.931,.89,.682,.687,.054);
    f.ring(cut,grey,0,5.201,.91,.146,.045);
  }
  identify(batch,'interior.choir.sacrament-house.canopy');
  for(let tier=0;tier<3;tier++){
    const base=5.239+tier*1.55,r=.818-.19*tier;
    turn(batch,x,z,[[base,r*.53],[base+1.442,r*.399,cream,cut],[base+1.501,r*.88,grey,cut],
      [base+1.596,r*.854,light,cut]],8);
    for(let k=0;k<8;k++){
      const a=k*pi/4,f=elevation(batch,wall(x,z,a));
      const [u,,v]=f.point(0,0,r);
      turn(batch,u,v,[[base,.103],[base+1.178,.084,light,cut],[base+1.236,.135,grey,cut],
        [base+1.332,.148,cream,cut],[base+2.107,.011,light,cut]],7);
      const side=elevation(batch,wall(x,z,a+pi/8));
      ogee(side,cut,light,0,base+.846,r*.929,.76*r,.538,.047);
      for(const sign of [-1,1]){
        side.strip(cut,cream,[sign*r*.37,base+1.142],[0,base+1.991],r*.907,.054);
        for(let j=0;j<4;j++)side.box(cut,light,sign*r*(.365-j*.091),base+1.2+.193*j,r*.923,.123,.088,.103);
      }
    }
  }
  turn(batch,x,z,[[9.86,.326],[10.13,.295,light,cut],[11.96,.03,cream,cut],
    [12.038,.097,light,cut],[12.217,.01,light,cut]]);
}

export function fittings(batch){
  sacramentHouse(batch);
  identify(batch,'interior.crossing.chandelier');
  pendant(batch,38.95,5.57);
  identify(batch,'interior.nave.medallion');
  medallion(batch);
  identify(batch,'interior.crypt');
  crypt(batch);
  identify(batch,'interior.tower.sigismund');
  belfry(batch);
}
