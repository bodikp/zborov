import {construction} from '../architecture/batch.js';
import {frame} from '../architecture/components.js';
import {gardenShrub} from '../vegetation/garden.js';
import * as T from 'three';
import { Strips } from '../ground/geometry.js';
import {random} from '../vegetation/geometry.js';

const V=(...p)=>new T.Vector3(...p), C=(c,a=1)=>new T.Color(c).multiplyScalar(a);
const up=V(0,1,0), q=new T.Quaternion();
const metal=0x525357, iron=0x393932;
const plaster=[0xf4ebd7,0xd6b48b,0xe7dcc7,0xe8cfa3,0xe0c0a3,0xd5d7be,0xd8aa8e];
const roof=[0x713122,0x50494a,0x783e2c,0x5f4637,0x494846,0x764133];
const fence=[0x666863,0x5a342c,0x375343,0x504544];
function grain(type){
  const n=256,p=new Uint8Array(n*n*4),rng=random(490);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const m=(j*n+i)*4;
    let a=239+rng(-13,14)+6*Math.sin(i*.08+Math.cos(j*.05));
    if(type==='tiles'){
      const u=(i+(j>>4)%2*4)%8, v=j%16;
      a+=Math.sin(u*.7854)*17-(v<1?74:v<3?24:0);
    }
    if(type==='wood'){
      a+=14*Math.sin(j*1.6+2*Math.sin(i*.035+j*.29))+9*Math.sin(j*.33+i*.03)-19;
    }
    if(type==='stone'){
      const u=(i+(j>>6)%2*32)%64,v=j%64;
      a-=u<2||v<4?58:18;
    }
    p[m]=p[m+1]=p[m+2]=Math.max(0,Math.min(a,255));p[m+3]=255;
  }
  const map=new T.DataTexture(p,n,n);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;
  map.anisotropy=4;map.needsUpdate=true;
  return map;
}

// Houses use local coordinates. The gate and crossing share the lot's drive
// interval. Street fixtures follow station samples through every curve.
export function frontages(root,layout,cpu){
  const {definition:def,route,edge,grade,lots,halfRoad:half}=layout;
  const snp=def.id==='snp',river=def.id==='bend',rng=random(def.seed+67);
  const groups=new Map(), foliage=new Strips();
  function item(kind,p,d,c,r){
    if(!groups.has(kind))groups.set(kind,[]);
    groups.get(kind).push([new T.Matrix4().compose(p,r,d),C(c)]);
  }
  function box(p,w,h,l,c,kind='solid',angle=0,roll=0){
    q.setFromEuler(new T.Euler(roll,angle,0,'YXZ'));
    item(kind,p,V(w,h,l),c,q);
  }
  function bar(a,b,w,c,kind='solid',depth=w) {
    const dir=b.clone().sub(a),h=dir.length();
    if(h<.00001)return;
    q.setFromUnitVectors(up,dir.normalize());
    item(kind,a.clone().lerp(b,.5),V(w,h,depth),c,q);
  }
  const beds=construction();
  function border(lot,station,offset,width,height,depth,form){
    const pose=frame(beds,(u,h,v)=>{
      const z=station+u,x=route(z)+lot.side*(lot.wall+offset)+v;
      return [x,layout.elevation(x,z)+h-.015,z];
    });
    (root.userData.shrubs??=[]).push(form);
    gardenShrub(pose,lot.seed+'/'+station,form,{width,height,depth,compact:cpu||Math.abs(station)>27});
  }
  const curve=(u,h,z)=>V(route(z)+u,edge(z)+h,z);
  function roadside(lot){
    const {side:s,wall,lo,hi,from,to,seed}=lot,rand=random(seed);
    const near=Math.abs(lot.drive)<39,low=snp?.074:lot.type==='shoulder'?.026:river?.1:.134;
    const tone=fence[Math.floor(rand(0,fence.length))];
    const masonry=seed%7<2||(!snp&&lot.i===0&&s>0),thin=lot.type==='shoulder';
    const style=thin?'wire':seed%11<3?'slat':seed%11<7?'spear':'bar';
    const wood=C([0x714534,0x826047,0x563629,0x73513a][seed%4]);
    const brick=masonry?(seed%2?0xa29380:0x887267):0x807c72;
    const p=(z,y=0,d=0)=>curve(s*(wall+.125+d),low+y,z);
    function span(start,end,y,w,h,color,mat='iron',d=0){
      const a=p(start,y,d),b=p(end,y,d),v=b.clone().sub(a);
      box(a.lerp(b,.5),w,h,v.length()+.002,color,mat,Math.atan2(v.x,v.z),
        -Math.atan2(v.y,Math.hypot(v.x,v.z)));
    }
    const post=(z,h,w,stone)=>{
      box(p(z,(h-.09)/2),w,h+.19,w,stone?brick:tone,stone?'stone':'iron');
      if(stone){
        box(p(z,h+.062),w+.075,.057,w+.075,0x787568);
        box(p(z,h+.101),w+.023,.027,w+.023,0xa59f92);
      }else if(near)box(p(z,h+.06),w+.017,.034,w+.017,C(tone,1.26));
    };
    const front=lot.house&&snp&&lot.i===0,H=thin?1.1:rand(1.08,1.43);
    for(const [start,end,gate] of [[lo,from,false],[from,to,true],[to,hi,false]]){
      if(front&&!gate&&end-start>1.4)continue;
      if(!gate&&lot.hedge&&end-start>2.3){
        border(lot,(start+end)/2,.63,end-start-1.55,rand(.94,1.64),.68,seed%2?'loose':'hedge');
      }
      const h=gate?Math.max(1.36,H):H,solid=gate&&lot.i%2===0;
      const bays=gate?2:Math.ceil((end-start)/2.15);
      const bottom=gate?.08:thin?.103:.27;
      const w=masonry?.245:gate?.117:thin?.048:.069;
      if(gate){
        for(const [z,k] of [[start,1],[end,-1]]){
          post(z,h+.065,w,masonry);
          if(near)for(const y of [.23,h-.18])box(p(z+k*(w*.5+.035),y,-.034),.068,.126,.082,0x4c4845);
        }
        if(near){
          const m=(start+end)*.5;
          box(p(m-.082,.86,-.05),.074,.203,.101,tone);
          box(p(m-.143,.917,-.096),.044,.027,.165,0x97958c);
          box(p(m-.058,.83,-.092),.027,.034,.036,0x282d2d);
        }
      }
      for(let i=0;i<bays;i++){
        const z=T.MathUtils.lerp(start,end,i/bays),t=T.MathUtils.lerp(start,end,(i+1)/bays);
        const a=z+(gate?(i?.014:w*.5+.017):0),b=t-(gate?(i?w*.5+.017:.014):0);
        if(!gate){
          if(z!==to)post(z,h+.071,w,masonry);
          if(!thin){
            span(z,t,.045,.168,.303,brick,'stone');
            span(z,t,.205,.191,.044,C(0x969489,1.07),'stone');
          }
        }else{
          for(const station of [a+.024,b-.024])box(p(station,(bottom+h)/2),.065,h-bottom,.048,tone,'iron');
        }
        const spear=!gate&&style==='spear';
        for(const y of [bottom,h-(spear?.132:0)])span(a,b,y,thin?.024:.046,thin?.027:.048,tone);
        if(solid){
          for(let j=0;j<11;j++){
            const step=(h-bottom-.068)/11;
            span(a+.035,b-.035,bottom+.034+(j+.5)*step,.041,step-.008,C(wood,rand(.77,1.17)),'wood',.008);
          }
        }else if(!cpu||near){
          if(style==='slat'&&!gate){
            for(let j=0;j<6;j++)span(a,b,bottom+(h-bottom)*(j+.5)/6,.042,(h-bottom)/6-.029,C(wood,rand(.81,1.24)),'wood');
            continue;
          }
          const n=Math.round((b-a)/(thin?.18:.119));
          for(let j=1;j<n;j++){
            const f=T.MathUtils.lerp(a,b,j/n),head=h+(spear?.056*Math.sin(j/n*Math.PI):.019);
            const dia=thin?.011:.023;
            bar(p(f,bottom),p(f,head),dia,tone,'iron');
            if(near&&spear&&j%2===1)box(p(f,head),.033,.045,.034,C(tone,1.3));
          }
          if(thin&&near)for(let j=1;j<7;j++)span(a,b,bottom+(h-bottom)*j/7,.009,.009,tone);
        }
      }
    }
    if(near&&lot.house){
      const m=from-.198,d=masonry?-.179:-.099;
      box(p(m,.99,d),.129,.293,.294,0x535454);
      box(p(m,1.14,d),.166,.028,.322,0x363737);
      box(p(m,1.068,d-.065),.024,.026,.213,0x262828);
      box(p(m,.955,d-.067),.018,.048,.13,0xbcb9a7);
      // Fit a low planting strip beside the fence, leaving the driveway,
      // kerb, worn foot track and paved openings untouched.
      const a=lot.i<0?to:lo,b=lot.i<0?hi:from;
      const spare=lot.frontage-(lot.type==='track'&&lot.i>=0&&lot.i<3?1.41+.118:.52);
      if(lot.type!=='walk'&&!lot.grid&&spare>.82&&b-a>4&&seed%7!==1){
        const length=Math.min(b-a-2,rand(1.35,4.3)), centre=rand(a+1+length/2,b-1-length/2);
        const form=seed%5===0?'spread':seed%5===2?'round':'bank';
        border(lot,centre,-.49,length,form==='bank'?rand(.31,.56):rand(.55,.91),.62,form);
      }
    }
  }
  function cottage(lot){
    const {side:s,seed,wall,i}=lot,rand=random(seed+31);
    const front=snp&&i===0;
    const a=i<0?lot.to:lot.lo,b=i<0?lot.hi:lot.from;
    const z0=(a+b)*.5,angle=Math.atan((route(b)-route(a))/(b-a));
    const near=Math.abs(z0)<41;
    const setback=front?.35:lot.type==='shoulder'?7.9:rand(1.14,3.86);
    const W=Math.min(b-a-1,rand(7.32,10.21)), D=rand(8.75,14.43);
    const base=V(route(z0)+s*(wall+setback),edge(z0)+.12,z0);
    const p=(x,y,z)=>V(s*x,y,z).applyAxisAngle(up,angle).add(base);
    const block=(x,y,z,w,h,l,c,kind='solid',tilt=0)=>box(p(x,y,z),w,h,l,c,kind,angle,tilt);
    const tall=!snp&&s>0&&i===0;
    const pl=tall?1.31:rand(.28,.67),H=pl+rand(2.74,3.33)+(i%5===2?2.74:0);
    const transverse=front||seed%13<5;
    const pitch=transverse?rand(.39,.5):rand(.47,.77),peak=H+Math.tan(pitch)*(transverse?D:W)/2;
    const color=front?(s===1?0xe4d1ae:0xf9f4eb):tall?0xeabf87:plaster[Math.floor(rand(0,plaster.length))];
    const top=front&&s===1?0x4f403a:roof[Math.floor(rand(0,roof.length))],trim=rand()<.47?0x714a35:0xe1ddd0;
    block(D/2,pl*.5-.14,0,D+.06,pl+.28,W+.06,rand()<.48?0x7f6856:0x827b73,'stone');
    block(D/2,(H+pl)*.5,0,D,H-pl,W,color,'wall');
    const incline=Math.tan(pitch);
    if(transverse){
      const w=D/2+.33;
      for(const k of [-1,1]){
        const x=D/2+k*w*.5;
        const tilt=new T.Quaternion().setFromAxisAngle(V(0,0,1),-s*k*pitch);
        const R=new T.Quaternion().setFromAxisAngle(up,angle).multiply(tilt);
        item('tiles',p(x,peak-w*incline*.5,0),V(w/Math.cos(pitch),.16,W+.69),top,R);
        block(D/2+k*w,H-.19,0,.15,.165,W+.74,metal);
        block(-.092,(H-.28)*.5,k*(W/2-.14),.117,H-.1,.117,metal);
        bar(p(-.098,H-.59,k*(W/2-.14)),p(-.32,H-.18,k*(W/2-.14)),.115,metal);
      }
      block(D*.5,peak+.036,0,.14,.16,W+.77,top);
      item('gable',p(D*.5,H,0),V(W,peak-H,D),color,q.setFromAxisAngle(up,angle+Math.PI/2));
    }else{
    for(const k of [-1,1]){
      const w=W/2+.37;
      block(D/2,peak-w*incline*.5,k*w*.5,D+.76,.143,w/Math.cos(pitch)+.076,top,'tiles',pitch*k);
      block(-.362,peak-w*incline*.5-.059,k*w*.5,.086,.184,w/Math.cos(pitch),0x594032,'solid',pitch*k);
      block(D/2,H-.33*incline-.079,k*w,D+.84,.133,.167,metal);
      block(.11,(H-.27)*.5,k*(W/2+.082),.099,H-.12,.098,metal);
      bar(p(.11,H-.26,k*w),p(.11,H-.55,k*(W/2+.082)),.1,metal);
    }
    block(D*.5,peak+.06,0,D+.88,.14,.18,top);
    }
    block(D*.54,peak-.12,W*.155,.54,2.38,.62,0xaa8065,'stone');
    block(D*.54,peak+1.079,W*.155,.68,.13,.75,0x5e5451);
    // Gable prism along the ridge
    if(!transverse)item('gable',p(D*.5,H,0),V(D,peak-H,W),color,q.setFromAxisAngle(up,angle));
    function window(z,y,w,h,flowers=false){
      block(-.029,y,z,.064,h+.19,w+.19,C(color,.8));
      block(-.067,y,z,.06,h+.092,w+.095,trim);
      for(let j=0;j<2;j++){
        const zz=z+w*(j?.25:-.25);
        block(-.101,y,zz,.023,h-.045,w*.5-.054,rand()<.53?0x526165:0x394a52,'glass');
        if(near&&cpu){
          block(-.114,y+h*.329,zz,.011,h*.24,w*.5-.064,0x647171);
          block(-.116,y-.061,zz+.13*w,.012,h-.19,.12*w,0x7e7d72);
        }
      }
      block(-.126,y-h*.5-.08,z,.29,.055,w+.25,0xc3b7a6);
      if(near) {
        block(-.125,y+ .174,z,.027,.035,w-.07,trim);
        block(-.031,y+h*.5+.131,z,.22,.067,w+.28,C(color,.98));
      }
      if(!flowers||cpu||seed%5===2)return;
      const bloom=[0xb62835,0xe74862,0xe7deda,0xb03224][seed%4];
      const flower=random(seed+Math.round(z*1e3));
      block(-.22,y-h*.5+.028,z,.23,.18,w*.8,seed%2?0x84402d:0x5a4739);
      block(-.22,y-h*.5+.116,z,.251,.038,w*.83,0x864634);
      for(let j=0;j<17;j++){
        const base=p(-flower(.18,.287),y-h*.5+.11,z+flower(-.385,.385)*w);
        const tip=base.clone().add(V(-s*flower(.026,.131),flower(.059,.284),flower(-.05,.05)));
        foliage.stem(base,tip,.004,C(0x536332),base.y);
        for(let k=0;k<13;k++){
          const end=base.clone().lerp(tip,flower(.2,.76));
          const a=k*2.4;
          const t=end.clone().add(V(.112*Math.cos(a),flower(-.12,.057),.112*Math.sin(a)));
          foliage.leaf(end,t,flower(.029,.051),C(0x475d22,flower(.61,1.36)),base.y,flower(-1,1));
        }
        if(j%3===0)continue;
        for(let k=0;k<11;k++){
          const a=k*2.4;
          const t=tip.clone().add(V(.051*Math.cos(a),flower(-.02,.043),.047*Math.sin(a)));
          foliage.leaf(tip,t,.023,C(bloom,flower(.73,1.46)),base.y,flower(-1.4,1.4));
        }
      }
    }
    window(-W*.244,pl+1.45,1.51,1.33,near);
    window(W*.244,pl+1.45,1.39,1.33,near);
    if(tall)for(const side of [-1,1]){
      block(-.055,pl-.465,side*W*.244,.126,.49,1.18,trim);
      block(-.123,pl-.465,side*W*.244,.03,.387,1.04,0x354343,'glass');
      block(-.139,pl-.465,side*W*.244,.03,.432,.065,trim);
      block(-.148,pl-.728,side*W*.244,.21,.06,1.27,0xaba098);
    }
    if(W>8.5&&seed%4!==0)window(0,pl+1.48,.91,1.14);
    if(H>5)for(const k of [-1,1])window(k*W*.24,pl+4.16,1.48,1.31);
    if(!transverse)window(0,H+(peak-H)*.35,.81,1.04);
    for(const k of [-1,1]){
      const n=Math.floor(D/2.74);
      for(let j=0;j<n;j++){
        const x=D*(j+.5)/n,z=k*(W/2+.028),door=j===1&&k===1;
        block(x,pl+(door?1.06:1.49),z,door?1.04:1.26,door?2.1:1.43,.083,trim);
        block(x,pl+(door?1.46:1.49),z+k*.052,door?.75:1.12,door?.73:1.29,.026,0x4d5a5c,'glass');
        if(!door){
          block(x,pl+1.49,z+k*.078,.05,1.32,.043,trim);
          block(x,pl+1.68,z+k*.078,1.2,.039,.039,trim);
          block(x,pl+.736,z+k*.046,1.43,.062,.263,0xc5bdb0);
          if(tall)block(x,pl-.47,z,.94,.42,.103,0x3e4544);
        }else{
          const n=Math.max(2,Math.ceil(pl/.172));
          for(let j=0;j<n;j++){
            block(x,pl*(n-j)/n*.5,z+k*(.17+.302*j),1.57,pl*(n-j)/n,.305,0x918d80);
            block(x,pl*(n-j)/n,z+k*(.17+.302*j),1.61,.041,.328,0xb7b2a6);
          }
          block(x,pl+2.35,z+k*.49,1.78,.086,1.14,0x584943,'solid',k*.17);
          for(const dx of [-.68,.68]){
            bar(p(x+dx,pl+1.77,z+k*.035),p(x+dx,pl+2.26,z+k*.71),.043,0x353c40,'iron');
            if(n>3){
              for(const a of [.13,.302*n-.09]){
                const base=pl*(1-a/(.302*n));
                block(x+dx,base+.39,z+k*a,.045,.95,.045,0x434b49,'iron');
              }
              bar(p(x+dx,pl+.87,z),p(x+dx,.87,z+k*.302*n),.055,0x454744,'iron');
            }
          }
          block(x-.36,pl+1.05,z+k*.087,.155,.032,.067,0xb8a883);
          block(x,pl+.426,z+k*.046,.79,.63,.017,C(trim,.78));
        }
      }
    }
    if(!front&&near&&setback>1.62&&!lot.hedge){
      const form=['round','spread','bank','loose','screen'][seed%5];
      const length=form==='screen'?1.08:rand(1.56,W*.66);
      border(lot,z0+rand(-1,1),setback*.55,length,
        form==='screen'?rand(1.6,2.65):form==='bank'?.52:rand(.68,1.13),Math.min(.96,setback-.98),form);
    }
  }
  for(const lot of lots){
    if(Math.abs(lot.drive)>83)continue;
    roadside(lot);
    if(lot.house)cottage(lot);
  }

  // Break the hard edge between dissimilar finishes with small, discrete
  // stones and dry leaves. Keep access thresholds and walking strips clear.
  function margins(){
    const rand=random(def.seed+671);
    for(let i=0;i<(cpu?460:3200);i++){
      const z=rand(-32,33),s=rand()<.5?-1:1;
      const lot=layout.lotAt(+(s>0),z);
      if(lot&&lot.from-.09<z&&z<lot.to+.09)continue;
      const d=rand(),u=half-(.024+.131*d**3),x=route(z)+s*u;
      const y=grade(z)-.018*u;
      const r=rand(.008,.032);
      const color=rand()<.12?0x947440:rand()<.4?0x756657:0x91877b;
      item('rock',V(x,y+.0007,z),V(r,.51*r,1.32*r),C(color,rand(.56,1.43)),q.setFromAxisAngle(up,6*d));
    }
    if(river)for(let i=0;i<(cpu?150:1080);i++){
      const z=rand(-42,39);
      const bands=layout.bands(0,z);
      const sign=i%2?1:-1;
      const u=(sign>0?bands[3][0]+.26:bands[4][0]-.49)+rand(-.36,.38);
      const y=layout.cross(0,z).y(u);
      if(y<edge(z)-2.21)continue;
      const r=rand(.052,.36);
      item('rock',V(route(z)-u,y,z),V(r,r*rand(.52,1.1),r*1.57),
         C(rand()<.5?0x756a59:0x565746,rand(.71,1.33)),q.setFromEuler(new T.Euler(rand(-.54,.45),rand(-3,3),.11)));
    }
    // Recessed cast-iron inlets line the gutter. The orientation and crown
    // come from the same functions as the centreline.
    for(const k of snp?[0,1]:[1])for(let j=-2;j<=2;j++){
      const s=k?1:-1;
      let z=(snp?(k?-.34:9.28):3.77)+j*27.5;
      const lot=layout.lotAt(k,z);
      if(z>=lot.from-.5&&z<=lot.to+.5)z=lot.from-.78;
      const yaw=Math.atan((route(z+.12)-route(z-.12))/.24);
      const x=s*(half-.235),y=grade(z)-.018*Math.abs(x);
      function slot(z0,x0,w,l,col,h){
        const p=V(x0,0,z0).applyAxisAngle(up,yaw).add(V(route(z)+x,y+h,z));
        const angle=new T.Euler(-(grade(z+.5)-grade(z-.5)),yaw,-s*.018,'YXZ');
        item('iron',p,V(w,.005,l),col,q.setFromEuler(angle));
      }
      slot(0,0,.412,.601,0x524d43,.003);
      slot(0,0,.356,.547,0x262724,.006);
      for(let k=-6;k<=6;k++)slot(k*.041,0,.365,.018,0x665f52,.009);
      slot(0,0,.018,.548,0x797469,.01);
    }
  }
  margins();
  if(river) {
    for(let j=0;j<49;j++){
      const z=rng(-55,38),u=j%3?-(half+rng(10.2,13.7)):-(half+rng(1.9,2.85));
      const y=layout.elevation(route(z)+u,z),h=rng(.62,2.88);
      if(z>0&&z<22&&u>-9)continue;
      const pose=frame(beds,(a,b,c)=>[route(z+a)+u+c,layout.elevation(route(z+a)+u+c,z+a)+b,z+a]);
      gardenShrub(pose,'riparian/'+z,'loose',{width:h*1.21,depth:h*.92,height:h,compact:cpu||Math.abs(z)>20});
    }
    // W-beam profile with continuous corrugations, uprights and reflectors.
    const profile=[[.47,0],[.53,.055],[.59,.055],[.65,0],[.72,.055],[.78,.055],[.82,0]];
    const x=-half-.69;
    for(let z=-82;z<83;z++){
      if(z%2===0)bar(curve(x-.052,-.1,z),curve(x-.052,.81,z),.105,0x83898a);
      for(let i=1;i<profile.length;i++){
        const [a,u]=profile[i-1],[b,t]=profile[i];
        const k=x+(u+t)*.5,h=(a+b)*.5;
        bar(curve(k,h,z),curve(k,h,z+1),.038,[0,0xadaba4,0xc1c3be,0x808588,0xd1d0c7,0xaaaead,0x898d8e][i],'solid',b-a+.012);
      }
      if(z%6===0)box(curve(x+.073,.68,z),.036,.082,.15,0xf2edde);
    }
  }
  // Verge poles follow the frontage line and avoid drive openings.
  for(const k of snp?[0,1]:[river?1:0]){
    const side=k?1:-1;
    let prev;
    for(let z=k?-64:-73;z<88;z+=25){
      // Start a span in front of the camera and continue behind it.
      const lot=layout.lotAt(k,z);
      const station=z>lot.from-.31&&z<lot.to+.31?lot.from-.37:z;
      const u=side*(lot.wall-(lot.type==='walk'?.14:.56));
      const p=h=>curve(u,h,station);
      bar(p(0),p(8.56),.19,0x9b9790,'wall');
      box(p(.66),.29,.51,.26,0x8a8377);
      box(p(8.23),1.22,.094,.133,0x635143);
      if(Math.abs(z)%2===1){
        const end=p(7.84).add(V(-1.29*side,.51,0));
        bar(p(7.84),end,.058,metal);
        box(end,.64,.123,.227,0xadaba3);
      }
      for(const dx of [-.51,0,.51]){
        const end=p(8.4).add(V(dx,0,0));
        box(end,.093,.24,.093,0x3b3735);
        if(!prev)continue;
        const at=t=>prev.clone().add(V(dx,0,0)).lerp(end,t).add(V(0,-2.5*t*(1-t),0));
        for(let j=0;j<15;j++)bar(at(j/15),at((j+1)/15),.022,0x373537);
      }
      prev=p(8.4);
    }
  }
  if(snp||river){
    const z=-88,x=route(z)+(snp?8.9:14.5);
    box(V(x,4.05,z),16,8.2,9,0xf1e3ca,'wall');
    box(V(x,.6,z),16.25,1.39,9.2,0x8c806b,'stone');
    for(const dx of [-6.5,-4.2,-1.9,.4,6.55]){
      box(V(x+dx,4.7,z+4.55),1.27,3.26,.12,0xc2b195);
      box(V(x+dx,4.7,z+4.63),.94,2.76,.073,0x484742);
      box(V(x+dx,4.7,z+4.68),.045,2.76,.06,0xb6ae96);
    }
    for(const s of [-1,1])box(V(x,9.45,z+2.46*s),16.5,.23,6.26,0x9c3424,'tiles',0,s*.61);
    box(V(x+3,8.36,z+4),4.2,16.98,4.2,0xe7d7b7,'wall');
    for(const y of [6.2,12,16.47])box(V(x+3,y,z+4),4.65,.26,4.65,0xc0b296);
    for(const y of [7,13.83])box(V(x+3,y,z+6.15),.85,1.79,.072,0x423b37);
    item('spire',V(x+3,20.6,z+4),V(3.36,7.68,3.36),0x55605a,q.setFromAxisAngle(up,.7854));
    box(V(x+3,24.82,z+4),.083,1.6,.08,iron);
    box(V(x+3,25.1,z+4),.82,.08,.08,iron);
  }
  // The long sight lines end against layered, wooded slopes. Keep the
  // relief entirely beyond the playable corridor, including the river.
  const hills=new T.PlaneGeometry(1,1,384,18),points=hills.attributes.position;
  const colors=[];
  for(let i=0;i<points.count;i++){
    const a=points.getX(i)*Math.PI*2, t=.5+points.getY(i);
    const r=1+t*1.9;
    const x=76*r*Math.cos(a),z=100*r*Math.sin(a);
    const h=t*(31+10*Math.sin(7*a)+8*Math.cos(12*a+t*4)+4*Math.sin(21*a+t*3))
      +rng(-.87,.87)*t-2;
    points.setXYZ(i,x,h,z);
    const c=C(0x365239,.69+.16*Math.sin(43*a+t*2)+rng(-.21,.24));
    colors.push(c.r,c.g,c.b);
  }
  hills.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  hills.computeVertexNormals();
  root.add(new T.Mesh(hills,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  for(let j=0;j<430;j++){
    const a=j*2.4,r=rng(1.04,1.41),x=Math.sin(a)*72*r,z=Math.cos(a)*98*r;
    const h=rng(3,10);
    item('shrub',V(x,2,z),V(rng(3,8),h,rng(3,8)),C(0x435537,rng(.51,1.05)),q.identity());
  }
  beds.finish(root,undefined,{label:'Planted margins'});
  if(foliage.xyz.length){
    const m=new T.Mesh(foliage.geometry(),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
    m.name='Frontage · leaves';
    m.receiveShadow=true;m.castShadow=true;root.add(m);
  }
  for(const [kind,items] of groups){
    let g;
    if(kind==='gable'){
      g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,-.5,-.5,0,.5,-.5,1,0,.5,0,-.5,.5,0,.5,.5,1,0],3));
      g.setIndex([0,1,2,3,5,4,0,2,3,2,5,3,1,4,2,4,5,2]);g=g.toNonIndexed();g.computeVertexNormals();
    }else if(kind==='rock')g=new T.IcosahedronGeometry(.5,0);
    else if(kind==='spire')g=new T.ConeGeometry(1,1,4);
    else if(kind==='shrub'||kind==='spray')g=new T.IcosahedronGeometry(.5,kind==='shrub'?(cpu?1:2):0);
    else g=new T.BoxGeometry();
    const map=['tiles','stone','wall','wood'].includes(kind)?grain(kind):null;
    const m=new T.MeshStandardMaterial({map,roughness:kind==='iron'?.53:.88,metalness:kind==='iron'?.24:0,side:T.DoubleSide});
    const mesh=new T.InstancedMesh(g,m,items.length);
    mesh.name='Frontage · '+kind;
    items.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,c)});
    mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  }
}
