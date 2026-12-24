// Reusable illustrative surroundings. The threshold and cart route belong to
// the house. Fences, trees and the track beyond them are scenery only.
import * as T from 'three';
import { Strips, point, tint } from '../ground/geometry.js';
import { Surface, random, radial, turn } from '../vegetation/geometry.js';

const {sin,cos,abs,max,min,PI}=Math;
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);

function grit(cpu){
  const rand=random(461);
  const data=new Uint8Array(128*128*4);
  for(let i=0;i<data.length;i+=4){
    // The software rasterizer has no mipmaps. Keep distant fields quiet.
    const n=(rand()**.4-.715)*(cpu?49:126);
    data.set([210+n,210+.92*n,210+.84*n,255],i);
  }
  const tex=new T.DataTexture(data,128,128);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.generateMipmaps=true;
  tex.magFilter=T.LinearFilter;
  tex.minFilter=T.LinearMipmapLinearFilter;
  tex.needsUpdate=true;
  return tex;
}

export function yard(id,house,bounds,cpu=false){
  const group=new T.Group();
  group.name='Farmyard';
  const add=(name,geometry,ground=false)=>{
    const mat=new T.MeshStandardMaterial({
      side:T.DoubleSide,vertexColors:true,roughness:.94,map:ground?grit(cpu):null
    });
    const mesh=new T.Mesh(geometry,mat);
    mesh.name=name;
    mesh.castShadow=!ground;
    mesh.receiveShadow=true;
    group.add(mesh);
  };
  const seed=5579*id.charCodeAt(1),rand=random(seed);
  const {min:{x:l,z:b,y:y0},max:{x:r,z:f}}=bounds;
  const [door,step]=house.entry,cart=house.cart;
  const bend=cart?Math.sign(door-cart.axis):rand()<.5?-1:1;
  const phase=rand(-3,3);
  const orchard=[[l-2.85,b-.4,rand(.92,1.17)],[r+2.92,b+2.5,rand(.84,1.24)],
    [l+.4*(r-l),b-5.5,rand(1.04,1.37)]];
  // The inside corner of the L remains open. Keep the trampled strip under
  // the eaves separate from the track approaching the main household door.
  function yardDistance(x,z) {
    return max(0,l-x,x-r,b-z,z-f,cart?min(z-step,
      (x-cart.axis)*bend-(r-l)/2+abs(cart.axis-(l+r)*.5)):0);
  }
  function wear(x,z){
    const t=max(0,z-step);
    const track=door+bend*(.21*t+.35*sin(t*.59))+.013*t*t;
    const drift=.084*sin(z*3.5+x)+.037*sin(12*x+z*7);
    const path=1-smooth(.24,.98,abs(x-track)+drift+max(0,step-z-.45));
    const apron=(1-smooth(.23,1.16,abs(z-step-.82)+drift))*
      smooth(l-.2,l+1.2,x)*(1-smooth(r-1.3,r,x));
    const wheels=cart?(1-smooth(.11,.67,abs(abs(x-cart.axis)-.74)+drift))*smooth(f-1.1,f,z):0;
    return max(path,apron*.79,wheels);
  }
  const patch=(x,z)=>.47*sin(.73*x+cos(.89*z)+phase)+.35*cos(1.34*z+.63*sin(x))+.15*cos(3*x+2*z);
  function height(x,z,d=yardDistance(x,z),w=wear(x,z)){
    return y0+.006+smooth(.1,3,d)*(.09*patch(x,z)-w*.043)+
      smooth(2,24,d)*(.85+.63*sin(x*.14+phase)+.37*cos(.27*z+x*.16));
  }
  const at=(x,z)=>point(x,height(x,z),z);
  // Concentrate vertices in the working yard and ease the outer mesh into
  // the slopes beyond the house, without a rim or vertical plinth.
  const ground=new Strips(),n=cpu?74:112;
  function coord(i,a,b){
    const u=i*2/n-1;
    return (a+b)/2+u*((b-a)/2+5.7)+Math.sign(u)*(3*u*u+48*abs(u)**15);
  }
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const x=coord(i,l,r)+rand(-.054,.054),z=coord(j,b,f)+rand(-.054,.054);
    const d=yardDistance(x,z),w=wear(x,z),p=patch(x,z);
    const near=1-smooth(5,15,d);
    const color=tint(0x586038).lerp(tint(0xa69553),.49+.45*p)
      .lerp(tint(0x89704e),.85*(1-smooth(.1,1.06,d)))
      .lerp(tint(0xc4a779),w)
      .lerp(tint(0x88965f),.92*(1-near))
      .lerp(tint(0xbac4ba),.83*smooth(12,46,d));
    let shade=.58+.51*smooth(.01,1.12,d);
    for(const [tx,tz,size] of orchard)
      shade*=.55+.45*smooth(.25,2.6*size,Math.hypot(x-tx,z-tz));
    const k=ground.vertex(point(x,height(x,z,d,w),z),color.multiplyScalar(shade*(1+near*rand(-.17,.22))));
    ground.uv[2*k]=x*.52;
    ground.uv[2*k+1]=z*.52;
    if(i&&j){
      ground.face(k-n-2,k-1,k-n-1);
      ground.face(k-1,k,k-n-1);
    }
  }
  add('Meadow and threshold track',ground.geometry(),true);
  const timber=new Surface(),green=new Strips();
  const post=tint(0x78634b),bark=tint(0x554431);
  // A pair of short fence runs, with uneven split rails and a missing board.
  for(const side of [-1,1]){
    let prev;
    const count=side<0?4:6;
    for(let i=0;i<count;i++){
      const x=(side<0?l:r)+side*(1.43+.19*i+rand(-.12,.12));
      const z=b+.48+i*1.78;
      const a=at(x,z),base=a.clone().add(point(0,-.11,0));
      const top=a.clone().add(point(rand(-.1,.1),rand(.91,1.16),.033));
      timber.tube([base,top],.098,.077,4,tint(post,rand(.68,1.15)),.72);
      if(prev)for(const y of [.35,.79]){
        if(i===2&&side<0&&y<.4)continue;
        const from=prev.clone().add(point(-side*.074,y,0));
        const to=a.clone().add(point(-side*.074,y+rand(-.088,.087),0));
        timber.tube([from,from.clone().lerp(to,.56).add(point(.025,-.028,.017)),to],.062,.049,5,tint(post,rand(.86,1.36)));
      }
      prev=a;
    }
  }
  // Each shoot grows out of a real fork. Keep the same limb structure on
  // both renderers, thinning only the individual leaves for the CPU view.
  const leaves=random(seed+1);
  for(const [x,z,s] of orchard){
    const base=at(x,z),fork=base.clone().add(point(.18,1.47*s,-.19));
    timber.tube([base.clone().add(point(0,-.17,0)),base.clone().add(point(.04,.78*s,-.19)),fork],.164,.108,8,bark,.4,.43);
    for(let i=0;i<9;i++){
      const angle=i*turn+phase;
      const start=base.clone().lerp(fork,rand(.7,1));
      const elbow=start.clone().add(radial(angle,.68*s,rand(.45,.99)*s));
      const tip=elbow.clone().add(radial(angle+.29,rand(.3,.93)*s,(.56+i*.146)*s));
      timber.tube([start,elbow,tip],.07,.019,5,bark);
      for(let j=0;j<6;j++){
        const a=elbow.clone().lerp(tip,j/5),h=rand(.32,.79)*s;
        const b=a.clone().add(radial(j*turn+angle,rand(.37,.81)*s,h));
        green.stem(a,b,.021,bark,base.y);
        const c=tint(0x3d5827).lerp(tint(0x82913f),rand(.13,.93));
        const steps=cpu?10:23;
        for(let m=0;m<steps;m++){
          const p=a.clone().lerp(b,m/steps);
          const q=p.clone().add(radial(m*turn+angle,leaves(.14,.36)*s,leaves(-.11,.24)*s));
          green.leaf(p,q,(cpu?.128:.088)*s,tint(c,leaves(.61,1.24)),base.y,leaves(-1,1));
        }
      }
    }
  }
  add('Split rails and orchard limbs',timber.finish());
  // Patches follow the same wear field as the terrain, so changing the
  // doorway shifts both the gravel and the meadow edge together.
  const loose=new Strips();
  for(let i=0;i<(cpu?310:690);i++){
    const x=rand(l-1.3,r+1.3),z=step+rand(.19,5);
    const d=yardDistance(x,z),w=wear(x,z);
    if(d<.15||rand()>w+.16)continue;
    const h=height(x,z,d,w),size=rand(.026,.109);
    const c=tint(0x776655).lerp(tint(0xc2b296),rand());
    const top=loose.vertex(point(x,h+size*.41,z),tint(c,1.18));
    for(let j=0;j<5;j++)loose.vertex(point(x+size*cos(j*2*PI/5),h-.01,z+.69*size*sin(j*2*PI/5)),tint(c,.68));
    for(let j=0;j<5;j++)loose.face(top,top+1+(j+1)%5,top+1+j);
  }
  add('Track gravel',loose.geometry());
  for(let i=0;i<(cpu?365:810);i++){
    const cx=rand(l-5,r+5),cz=rand(b-4,f+6),p=patch(cx,cz);
    if(yardDistance(cx,cz)<.2)continue;
    const color=tint(0x52622a).lerp(tint(0xb3a34e),.42+.39*p);
    for(let j=0;j<10;j++){
      const x=cx+rand(-.66,.66),z=cz+rand(-.66,.66);
      const w=wear(x,z),d=yardDistance(x,z);
      if(d<.18||rand()<w)continue;
      const root=at(x,z);
      root.y-=.029;
      const h=(1-.81*w)*rand(.096,.34)*(.92+.42*p);
      for(let blade=0;blade<4;blade++){
        const a=rand(0,2*PI),height=h*rand(.55,1.15);
        const width=radial(a+PI/2,rand(.011,.027));
        const tip=root.clone().add(radial(a,rand(.2,1.18)*height,height));
        const k=green.vertex(root.clone().sub(width),tint(color,.52));
        green.vertex(root.clone().add(width),tint(color,.68));
        green.vertex(tip,tint(color,rand(1.23,1.81)));
        green.face(k,k+1,k+2);
      }
      if(j===1 && h>.19){
        const head=root.clone().add(point(.041,h*1.45,.028));
        green.stem(root,head,.004,color,root.y);
        green.leaf(head,head.clone().add(point(.044,.102,.044)),.013,tint(0xc2ad62),root.y);
      }
    }
  }
  add('Grass clumps and orchard foliage',green.geometry());
  return group;
}
