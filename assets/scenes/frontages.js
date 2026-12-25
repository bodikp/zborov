import * as T from 'three';
import { Strips } from '../ground/geometry.js';
import {random} from '../vegetation/geometry.js';

const V=(...p)=>new T.Vector3(...p), C=(c,a=1)=>new T.Color(c).multiplyScalar(a);
const up=V(0,1,0), q=new T.Quaternion();
const metal=0x525357, iron=0x393932, timber=0x67483a;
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
  function shrub(p,w,h,c,d=w){
    const close=Math.abs(p.z)<34&&!cpu;
    const rand=random(Math.round(p.z*1401+p.x*543));
    const size=close?.78:1;
    item('shrub',p,V(w*size,h*size,d*size),C(c,close?.53:.81),q.setFromAxisAngle(up,rand(-.12,.12)));
    if(!close)return;
    const leaves=Math.min(2000,Math.floor(520*(w*h+.4)));
    for(let j=0;j<leaves;j++){
      const a=rand(0,6.28),s=rand(-.99,1),r=Math.sqrt(1-s*s);
      const ray=V(Math.cos(a)*r,s,Math.sin(a)*r);
      const b=p.clone().add(ray.clone().multiply(V(w,h,d)).multiplyScalar(rand(.36,.51)));
      const tip=b.clone().addScaledVector(ray,rand(.026,.105)).add(V(rand(-.066,.066),rand(.018,.093),rand(-.067,.067)));
      foliage.leaf(b,tip,rand(.021,.046),C(c,rand(.51,1.58)*(.88+.32*s)),p.y-h,rand(-1.2,1.2));
    }
    for(let j=0;j<42;j++){
      const a=rng(0,6.28),s=rng(-.78,.94),r=Math.sqrt(1-s*s);
      const center=p.clone().add(V(Math.cos(a)*r*w*.44,s*h*.44,Math.sin(a)*r*d*.44));
      item('spray',center,V(w*.27,h*.28,d*.3),C(c,rng(.54,.91)),q.setFromAxisAngle(up,a));
    }
  }
  const curve=(u,h,z)=>V(route(z)+u,edge(z)+h,z);
  function roadside(lot){
    const {side:s,wall,lo,hi,from,to,seed}=lot,rand=random(seed);
    const near=Math.abs(lot.drive)<39,low=snp?.09:.15;
    const tone=fence[Math.floor(rand(0,fence.length))];
    const masonry=lot.i%3===1,thin=lot.type==='shoulder';
    const p=(z,y=0)=>curve(s*(wall+.095),low+y,z);
    const front=lot.house&&snp&&lot.i===0;
    for(const [start,end,gate] of [[lo,from,false],[from,to,true],[to,hi,false]]){
      if(front&&!gate&&end-start>1.4)continue;
      if(!gate&&lot.hedge&&end-start>1.1){
        for(let z=start+.38;z<end;z+=.63)shrub(p(z,.84).add(V(s*.49,0,0)),1.14,1.8,C(0x414f20,rand(.69,1.25)),1.34);
      }
      const posts=Math.ceil((end-start)/(gate?5:2.15)),h=gate?1.38:thin?1.09:rand(.96,1.34);
      for(let i=0;i<posts;i++){
        const z=start+(end-start)*i/posts,t=start+(end-start)*(i+1)/posts;
        const w=masonry&&!gate?.25:gate?.119:.066;
        bar(p(z,-.12),p(z,h+.14),w,masonry?0x956649:tone,masonry?'stone':'solid');
        if(masonry)box(p(z,h+.14),.32,.052,.31,0x837e75);
        if(!gate&&!thin)bar(p(z,.081),p(t,.081),.18,0x999183,'stone',.28);
        for(const y of [gate?.1:thin?.09:.3,h])bar(p(z,y),p(t,y),.047,tone);
        if(gate&&lot.i%2===0){
          for(let j=0;j<11;j++)bar(p(z,.137+j*.115),p(t,.137+j*.115),.063,
            C(lot.i?timber:0x614235,rand(.74,1.19)),'solid',.106);
          box(p(z+.25,.86),.108,.056,.21,metal);
        }else if(!cpu||near){
          const n=Math.round((t-z)/(thin?.26:.123));
          for(let j=1;j<n;j++){
            const f=z+(t-z)*j/n;
            bar(p(f,thin?.085:gate?.1:.28),p(f,h+.037),thin?.014:.025,tone);
          }
        }
      }
    }
    if(near&&lot.house){
      box(p(from,.99).add(V(-s*.075,0,0)),.12,.31,.275,0x535454);
      box(p(from,1.07).add(V(-s*.136,0,0)),.024,.038,.213,iron);
      if(lot.type!=='walk'&&lot.i>=0&&Math.abs(lot.i)%2===1)shrub(p(from-.82,.8).add(V(-s*.62,0,0)),1.21,1.66,
        C(0x798433,rand(.72,1.09)),1.14);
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
    const transverse=front||i%3===1||(lot.k===1&&i%3===-1);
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
        block(-.101,y,zz,.023,h-.045,w*.5-.054,rand()<.53?0x526165:0x394a52);
        if(near){
          block(-.114,y+h*.329,zz,.011,h*.24,w*.5-.064,0x647171);
          block(-.116,y-.061,zz+.13*w,.012,h-.19,.12*w,0x7e7d72);
        }
      }
      block(-.126,y-h*.5-.08,z,.29,.055,w+.25,0xc3b7a6);
      if(near) {
        block(-.125,y+ .174,z,.027,.035,w-.07,trim);
        block(-.031,y+h*.5+.131,z,.22,.067,w+.28,C(color,.98));
      }
      if(!flowers||cpu)return;
      block(-.22,y-h*.5+.028,z,.23,.18,w*.8,0x734132);
      for(let j=0;j<23;j++){
        const point=p(-rand(.22,.38),y-h*.5+rand(.045,.257),z+rand(-.44,.44)*w);
        item('spray',point,V(.155,.142,.15),C(j%3?0x455619:0xbb3431,rand(.59,1.28)),q.identity());
      }
    }
    window(-W*.244,pl+1.45,1.51,1.33,near);
    window(W*.244,pl+1.45,1.39,1.33,near);
    if(W>8.5)window(0,pl+1.48,.91,1.14);
    if(H>5)for(const k of [-1,1])window(k*W*.24,pl+4.16,1.48,1.31);
    if(!transverse)window(0,H+(peak-H)*.35,.81,1.04);
    for(const k of [-1,1]){
      const n=Math.floor(D/2.74);
      for(let j=0;j<n;j++){
        const x=D*(j+.5)/n,z=k*(W/2+.028),door=j===1&&k===1;
        block(x,pl+(door?1.06:1.49),z,door?1.04:1.26,door?2.1:1.43,.083,trim);
        block(x,pl+(door?1.46:1.49),z+k*.052,door?.75:1.12,door?.73:1.29,.026,0x4d5a5c);
        if(!door)block(x,pl+1.49,z+k*.078,.05,1.32,.043,trim);
        else for(let j=0;j<4;j++)block(x,pl*(4-j)*.122,z+k*(.16+.3*j),1.54,pl*(4-j)*.244,.323,0x9e9587);
      }
    }
    if(!front&&near&&setback>1.51){
      const m=Math.min(4,Math.floor(W/1.75));
      for(let j=0;j<m;j++){
        let h=rand(.51,1.11);
        shrub(p(-.65,h*.45,(j-(m-1)/2)*1.58),1.04,h,C(0x576621,rand(.71,1.24)),1.3);
      }
    }
    if(!front&&setback>2.2&&i%2!==0)shrub(p(-setback*.57,1.93,W*.37),1.42,4.45,0x364d20);
    if(i%3!==0)shrub(p(D+.6,1.95,-2),1.98,4.12,0x354d22);
  }
  for(const lot of lots){
    if(Math.abs(lot.drive)>83)continue;
    roadside(lot);
    if(lot.house)cottage(lot);
  }

  if(river) {
    for(let j=0;j<49;j++){
      const z=rng(-55,38),u=j%3?-(half+rng(10.2,13.7)):-(half+rng(1.9,2.85));
      const y=layout.elevation(route(z)+u,z),h=rng(.62,2.88);
      if(z>0&&z<22&&u>-9)continue;
      shrub(V(route(z)+u,y+h*.4,z),h*.92,h,C(0x416126,rng(.47,1.04)),h*1.21);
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
  if(foliage.xyz.length){
    const m=new T.Mesh(foliage.geometry(),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
    m.receiveShadow=true;m.castShadow=true;root.add(m);
  }
  for(const [kind,items] of groups){
    let g;
    if(kind==='gable'){
      g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,-.5,-.5,0,.5,-.5,1,0,.5,0,-.5,.5,0,.5,.5,1,0],3));
      g.setIndex([0,1,2,3,5,4,0,2,3,2,5,3,1,4,2,4,5,2]);g=g.toNonIndexed();g.computeVertexNormals();
    }else if(kind==='spire')g=new T.ConeGeometry(1,1,4);
    else if(kind==='shrub'||kind==='spray')g=new T.IcosahedronGeometry(.5,kind==='shrub'?(cpu?1:2):0);
    else g=new T.BoxGeometry();
    const map=['tiles','stone','wall'].includes(kind)?grain(kind):null;
    const m=new T.MeshStandardMaterial({map,roughness:.88,side:T.DoubleSide});
    const mesh=new T.InstancedMesh(g,m,items.length);
    mesh.name='Frontage · '+kind;
    items.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,c)});
    mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  }
}
