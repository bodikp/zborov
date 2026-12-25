import {getFinish,span,hard} from './catalog.js';
import {random} from '../ground/catalog.js';

const {min,max,floor,abs,sqrt,imul,round}=Math;
const saturate=t=>max(0,min(1,t));
const mix=(a,b,t)=>a+(b-a)*t;
const mod=(a,k)=>((a%k)+k)%k;
const ease=x=>x*x*(3-2*x);
const step=(a,b,x)=>ease(saturate((x-a)/(b-a)));
function hash(x,y,s){
  let k=imul(x,1597334677)^imul(y,3812015801)^imul(s,71432981);
  k=imul(k^(k>>>15),2246822519);
  return ((k^(k>>>13))>>>0)/4294967296;
}
// All fields wrap at the same millimetre boundary, including particles and normals.
function noise(n,m,rng){
  const f=new Float32Array(n*n),p=new Float32Array((m+1)*(m+1));
  for(let y=0;y<=m;y++)for(let x=0;x<=m;x++)
    p[y*(m+1)+x]=y===m?p[x]:x===m?p[y*(m+1)]:rng()-.5;
  for(let j=0;j<n;j++){
    const y=j*m/n,t=ease(y-floor(y)),k=floor(y)*(m+1);
    for(let i=0;i<n;i++){
      const x=i*m/n,u=ease(x-floor(x)),z=k+floor(x);
      f[j*n+i]=mix(mix(p[z],p[z+1],u),mix(p[z+m+1],p[z+m+2],u),t);
    }
  }
  return f;
}
function base(n){
  return {n,rgb:new Uint8ClampedArray(n*n*4),height:new Float32Array(n*n),
    rough:new Uint8ClampedArray(n*n),cover:new Uint8ClampedArray(n*n)};
}
// Voronoi bisector distance, with separately offset mineral faces.
function flag(x,y,s){
  let a=1e9,b=1e9,key=0;
  for(let j=floor(y/200)-1;j<=floor(y/200)+1;j++)for(let i=floor(x/200)-1;i<=floor(x/200)+1;i++){
    const u=mod(i,6),v=mod(j,6),rand=hash(u,v,s);
    const dx=x-(i+.16+.68*rand)*200,dy=y-(j+.16+.68*hash(v,u,s+9))*200,d=dx*dx+dy*dy;
    if(d<a){b=a;a=d;key=rand}else if(d<b)b=d;
  }
  return [(sqrt(b)-sqrt(a))*.5,key];
}
function blocks(x,y,mode,s){
  let w=200,h=100;
  if(mode==='slab')w=h=400;
  if(mode==='setts')w=h=100;
  if(mode==='lattice'){w=600;h=400}
  if(mode==='herringbone'){
    const q=mod(floor(x/100)-floor(y/100),4);
    if(q>1){w=100;h=200}
    const u=mod(x,100)+(q===1?100:0),v=mod(y,100)+(q===2?100:0);
    return [min(u,v,w-u,h-v),hash(mod(round(x-u),span),mod(round(y-v),span),s),false];
  }
  const row=floor(y/h);
  if(mode==='pavers'||mode==='setts')x+=w*.5*(row&1);
  const col=floor(x/w),u=mod(x,w),v=mod(y,h);
  const key=hash(mod(col,span/w),mod(row,span/h),s),red=mode==='two-tone'&&mod(col+floor(row/2),3)===1;
  const c=mode==='setts'?11:4;
  const dx=max(0,c-min(u,w-u)),dy=max(0,c-min(v,h-v));
  const d=dx||dy?c-sqrt(dx*dx+dy*dy):min(u,w-u,h-v,v);
  return [d,key,red];
}
// Rasterize a distribution of embedded aggregates in relief. Every layer uses
// local millimetres, so increasing resolution never changes the size of a pebble.
function scatter(t,rng,size,count,relief,light,spread,roundness){
  const {n,rgb,height,rough,cover}=t,k=n/span;
  for(let j=0;j<count;j++){
    const x=rng()*n,y=rng()*n,R=(.35+.65*rng())*size*.5,r=R*k;
    const phase=6.28*rng(),c=Math.cos(phase),s=Math.sin(phase),stretch=1.08+.75*rng();
    const tone=light+(rng()+rng()-1)*spread,warm=(rng()-.4)*22,gloss=rng()*36;
    const eccentric=(1-roundness)*.28,tilt=rng()-.5;
    const m=((floor(y)*n+floor(x))%height.length),h0=height[m];
    for(let a=floor(y-r);a<=y+r;a++)for(let b=floor(x-r);b<=x+r;b++){
      const u=(b+.5-x)/r,v=(a+.5-y)/r;
      const dx=u*c+v*s,dy=(v*c-u*s)*stretch;
      const d=dx*dx+dy*dy+eccentric*(dx*dy+abs(dx*2+dy)-.9);
      if(d>=1)continue;
      const i=(a&(n-1))*n+(b&(n-1)),z=i*4;
      if(cover[i])continue;
      const f=step(1,.68,d),grain=hash(b&(n-1),a&(n-1),j)-.5;
      const dome=roundness*sqrt(1-d)+(1-roundness)*min(1,(1-d)*2.9);
      const top=min(2.4,h0*.54)+relief*R*(dome*(.76+.32*dx*tilt)+grain*.05);
      height[i]=mix(height[i],max(height[i],top),f);
      const ink=tone*(.91+.09*dome)+grain*14;
      rgb[z]=mix(rgb[z],ink+warm,f);rgb[z+1]=mix(rgb[z+1],ink,f);
      rgb[z+2]=mix(rgb[z+2],ink-warm-6,f);
      rough[i]=mix(rough[i],168+gloss,f);
    }
  }
}
function layer(f,n,seed,wear){
  const t=base(n),{rgb,height,rough,cover}=t,{kind,color,id}=f,rng=random(seed);
  const A=noise(n,4,rng),B=noise(n,12,rng),C=noise(n,38,rng),D=noise(n,126,rng),E=noise(n,311,rng);
  const r=color>>16,g=(color>>8)&255,b=color&255;
  const block=kind==='block'||kind==='stone',road=kind==='road',loose=kind==='loose',turf=kind==='turf';
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i+.5)*span/n,y=(j+.5)*span/n,p=j*n+i,z=p*4;
    const a=A[p],c=B[p],d=C[p],e=D[p],l=E[p],grain=hash(i,j,seed)-.5;
    const weather=wear*(.48*a+.31*c+.18*d+.09*e),chips=max(0,l+e*.63+grain*.47-.32);
    let h=.44*grain+.6*l+.46*e+.28*d,gloss=202+24*grain+23*e;
    let v=47*grain+22*l+18*e+12*d+63*weather,rr=r,gg=g,bb=b;
    if(block){
      const stone=id==='flagstone',old=id==='setts'||stone,grid=id==='lattice';
      const warp=(old?4:.8)*(.5+wear);
      const X=x+warp*(.84*c+.41*d+.28*e),Y=y+warp*(.8*a+.5*d+.2*l);
      const [dist,key,red]=stone?flag(X,Y,seed):blocks(X,Y,id,seed);
      const gap=old?3.4:1.9,edge=dist-(old?1.3:.7)*e-chips*wear*(old?13:7);
      const joint=step(gap+1.35,gap-.9,edge),bevel=step(gap+.1,gap+(old?6.4:3.2),edge);
      const stain=step(.08,.38,-weather-.12*d);
      const relief=(key-.5)*(old?4:1.7)*(.6+.8*wear);
      if(red){rr=157;gg=105;bb=88}
      v=v*.78+(key-.5)*(old?61:29)+weather*20-stain*21;
      if(stone||old){v+=d*13+a*11;h+=1.6*d+1.3*c;rr+=12*(key-.5);bb-=15*(key-.5)}
      const moss=step(.24,.5,a+.39*c+.28*d)*wear;
      rr=mix(rr,89,joint);gg=mix(gg,77+moss*30,joint);bb=mix(bb,62,joint);
      h+=mix(-7.5,relief,bevel)-wear*chips*1.5;
      gloss+=joint*26;
      if(grid){
        const u=abs(mod(x,100)-50),w=abs(mod(y,100)-50);
        const hole=31-sqrt(max(0,u-16)**2+max(0,w-16)**2)-16+2*e;
        const soil=step(-1,2,hole);
        rr=mix(rr,79,soil);gg=mix(gg,78+27*a,soil);bb=mix(bb,40,soil);
        h-=soil*(9+2*a+2*c);cover[p]=hole>4?255:0;
      }
    }else if(road){
      const tar=id==='new';
      v=grain*62+l*52+e*23+d*13+weather*34-chips*38;
      h=h*.86-.7*chips+.44*a+.34*c;gloss=194+37*l+29*grain;
      if(tar){h*=.83;v*=.74;gloss-=16}
      if(id==='repair'){
        const cut=max(abs(x-608)-358,abs(y-618)-248)+e*5+d*8+c*12;
        const fill=step(2,-2,cut),seal=step(10,2,abs(cut));
        v-=fill*29+seal*32;gloss-=fill*22+seal*56;h+=fill*1.8+seal*.9;
      }
      if(id==='paint'){
        const delta=abs(x-600)+e*2+l*3+d*1.4;
        const paint=step(61,58,delta)*(1-step(.27,.48,-grain*.26+l*.42+e*.26+weather*.9+wear*.18));
        rr=mix(rr,226,paint);gg=mix(gg,222,paint);bb=mix(bb,204,paint);
        v*=1-.48*paint;h+=paint*.85;gloss-=paint*30;
      }
    }else if(kind==='cast'){
      const stroke=Math.sin((y+d*.36+c*.55)*Math.PI/2)*.5;
      const pore=step(.35,.60,l+.4*grain+e*.42);
      v+=stroke*11-pore*48;h+=.22*stroke-pore*.77;
      if(id==='kerb'){
        const u=mod(x+75,150),edge=min(u,150-u)-chips*3;
        h-=step(7,1,edge)*6.4;v-=step(2.8,1,edge)*65;
      }
    }else{
      const bare=id==='track'?step(280,190,abs(x-600)+a*90+c*45+d*22+e*6):0;
      h+=a*4+c*3+d*1.8+e*.5-bare*3;
      v+=e*15+l*13+grain*23+26*a+19*c+16*d;
      if(id==='mud'){gloss=136+74*(c+d);v+=a*18}
      if(turf||id==='track'){
        const strength=id==='track'?1-bare:step(-.52,-.07,a*.7+c*.43+d*.32+.1*e);
        cover[p]=strength*255;
        const hay=id==='hay';
        rr=mix(137,turf?r:110,strength);gg=mix(110,turf?g:116,strength);bb=mix(78,turf?b:56,strength);
        v+=13*l+19*grain;h+=d*.82;
        if(!hay)gg+=a*15;
      }
      if(loose)h*=.62;
    }
    rgb[z]=rr+v;rgb[z+1]=gg+v;rgb[z+2]=bb+v*.94;rgb[z+3]=255;
    height[p]=h;rough[p]=gloss;
  }
  if(road){
    scatter(t,rng,5,57000,.18,id==='new'?77:119,69,.31);
    scatter(t,rng,11,3800,.08,id==='new'?63:115,70,.22);
  }else if(loose){
    scatter(t,rng,7,42000,.3,147,64,.28);
    if(id==='shingle')scatter(t,rng,82,1250,.50,133,74,.97);
    if(id==='gravel')scatter(t,rng,32,6600,.51,144,72,.12);
    scatter(t,rng,id==='grit'?8:14,id==='grit'?43000:4900,.34,153,81,.23);
  }else if(kind==='earth'){
    scatter(t,rng,9,6500,.28,id==='mud'?83:145,59,.42);
    scatter(t,rng,27,310,.31,id==='mud'?80:128,51,.48);
  }
  return t;
}

// Blend from the unlit fields. The first material owns the centre band so the
// outer borders still repeat. The recipe can also take a world-space coverage mask.
export function combine(A,B,weight){
  if(A.n!==B.n || weight.length!==A.n*A.n)throw Error('Incompatible surface fields');
  for(let i=0;i<weight.length;i++){
    const f=weight[i]/255;
    for(let k=i*4;k<i*4+3;k++){
      const a=A.rgb[k],b=B.rgb[k];A.rgb[k]=sqrt(mix(a*a,b*b,f));
    }
    A.height[i]=mix(A.height[i],B.height[i],f);
    A.rough[i]=mix(A.rough[i],B.rough[i],f);
    // These are vegetation probabilities. A paver or rock must never sprout grass.
    A.cover[i]=f<.04?A.cover[i]:f>.96?B.cover[i]:0;
  }
  return A;
}
function edgeMask(a,b,A,B,seed,width){
  const {n}=A,rng=random(seed+857),edge=new Uint8ClampedArray(n*n);
  const coarse=noise(n,6,rng),middle=noise(n,43,rng),fine=noise(n,193,rng);
  const crisp=hard(a)||hard(b),join=crisp?1.8:28;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*n+x,dist=abs((x+.5)/n-.5)*span;
    let delta=.5*width*span-dist;
    if(crisp) delta+=coarse[i]*2+middle[i]*2+fine[i]*1.8;
    else delta+=coarse[i]*103+middle[i]*27+fine[i]*16+(B.height[i]-A.height[i])*2;
    edge[i]=(1-step(-join,join,delta))*255;
    if(crisp){
      const side=hard(a)?B:A;
      if(!hard(a)||!hard(b))side.height[i]-=5;
      const line=step(4,1,abs(delta));
      A.height[i]-=line*3; B.height[i]-=line*3;
    }
  }
  return edge;
}
// Tangent space is +X along U and +Y along V. Quantized height is in 0.16 mm units.
function finish(t,wet){
  const {height:H,rgb,n,rough}=t,N=n*n,normal=new Uint8ClampedArray(N*4),ormh=new Uint8ClampedArray(N*4);
  const mask=n-1,unit=.5*n/span;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const p=j*n+i,k=p*4,h=H[p];
    const l=H[j*n+((i-1)&mask)],r=H[j*n+((i+1)&mask)],d=H[((j-1)&mask)*n+i],u=H[((j+1)&mask)*n+i];
    const x=(l-r)*unit,y=(d-u)*unit,z=127.5/sqrt(1+x*x+y*y);
    normal[k]=127.5+x*z;normal[k+1]=127.5+y*z;normal[k+2]=127.5+z;normal[k+3]=255;
    const local=max(0,l+r+d+u-4*h),wide=max(0,H[j*n+((i-7)&mask)]+H[j*n+((i+7)&mask)]+H[((j-7)&mask)*n+i]+H[((j+7)&mask)*n+i]-4*h);
    ormh[k]=255-min(139,local*13+wide*5.5);
    const damp=wet*(.62+.38*step(4,-2,h));
    ormh[k+1]=mix(rough[p],50,damp);ormh[k+2]=128+h/.16;ormh[k+3]=255;
    if(wet)for(let a=k;a<k+3;a++)rgb[a]*=1-.29*damp;
  }
  return {n,rgb,normal,ormh,cover:t.cover};
}
export function makeTile(id,{n=1024,seed=17,wear=.65,wet=0,partner=null,width=.5}={}){
  if(![128,256,512,1024,2048].includes(n))throw RangeError('Unsupported tile resolution');
  if(![wear,wet,width].every(x=>x>=0&&x<=1&&Number.isFinite(x))||!Number.isInteger(seed))throw RangeError('Invalid finish parameters');
  const f=getFinish(id),A=layer(f,n,seed,wear);
  let edge;
  if(partner){
    const g=getFinish(partner),B=layer(g,n,seed+2571,wear);
    edge=edgeMask(f,g,A,B,seed,width);
    combine(A,B,edge);
  }
  return {...finish(A,wet),id,partner,edge,seed,wear,wet,width};
}
