import {deformSurface} from '../../../assets/vehicles/body-fit.js';
import {types} from '../../../assets/vehicles/types.js';
import {wheel as alloyWheel} from './coach.js';

const smooth=u=>u<0?0:u>1?1:u*u*(3-2*u);
const pi=Math.PI;

// Split the pressing exactly at the tangent points. A regular X grid
// interpolates across the vertical legs of the opening, leaving spikes.
export function skin({s,x0,x1,top,paint,surface,shoulder,normal,y0,f,b,r}){
  const radius=r+.041;
  const cuts=[x0,x1];
  for(const ax of [f,b])for(const x of [ax-radius,ax+radius])if(x>x0&&x<x1)cuts.push(x);
  cuts.sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i++){
    const lo=cuts[i-1],hi=cuts[i];
    const ax=[f,b].find(a=>Math.abs((lo+hi)/2-a)<radius);
    const angle=x=>Math.acos(Math.max(-1,Math.min(1,(x-ax)/radius)));
    const arc=ax!==undefined;
    const count=arc?Math.ceil(24*(angle(lo)-angle(hi))):Math.ceil((hi-lo)*46);
    surface(paint,count,18,(u,v)=>{
      const t=arc?(1-u)*angle(lo)+u*angle(hi):0;
      const x=arc?ax+radius*Math.cos(t):lo+(hi-lo)*u;
      const bottom=arc?r+radius*Math.sin(t):y0;
      const y=bottom+(top(x)-bottom)*v;
      return [x,y,s*shoulder(x,y)];
    },normal);
  }
}

export function rim({key,ax,s,r,w,y0,shoulder,surface,black,paint}){
  const suv=key==='kodiaq',radius=r+.041;
  const width={fabia:.041,kodiaq:.073,sprinter:.037,t5:.047}[key];
  const flare=suv?.023:.013;
  // One path from the forward sill around the crown to the trailing sill.
  const steps=84;
  function path(u,d){
    const t=(u*steps-6)/72,a=pi*Math.max(0,Math.min(1,t));
    const leg=Math.max(-t,t-1,0)*12;
    return [ax+(radius+d)*Math.cos(a),r+(radius+d)*Math.sin(a)-(r-y0)*leg];
  }
  const profile=[[0,-.016],[.05,.005],[.18,flare],[.71,flare*.83],[.94,.004],[1,-.004]];
  surface(suv?black:paint,steps,profile.length-1,(u,v)=>{
    const [t,h]=profile[Math.round(v*(profile.length-1))];
    const [x,y]=path(u,width*t-.002);
    return [x,y,s*(shoulder(x,y)+h)];
  });
  const depth=w-(ax>0?.432:.33);
  surface(black,steps,6,(u,v)=>{
    const [x,y]=path(u,.001+.012*v);
    return [x,y,s*((1-v)*(shoulder(x,y)-.009)+v*depth)];
  });
  // Inboard splash shield. Keep the outer edge of the shield well behind
  // the swept tyre at full steering lock.
  surface(black,steps,8,(u,v)=>{
    const [x,y]=path(u,.013);
    return [ax+(x-ax)*v,y0+(y-y0)*v,s*(depth-.015*(1-v))];
  });
  if(key==='t5'){
    surface(black,8,12,(u,v)=>[ax-radius-.026-.019*(1-v),.116+.211*v,s*(w-.199+.184*u)]);
  }
}

// Revolve a dished wheel face, then connect each sector to an elliptical
// opening with a rolled return. Keep the original moving wheel pivot.
export function wheel(args){
  const {key,a,x,z,s,disc,ring,rod,surface,black,bright,steel,alloy}=args;
  if(key!=='fabia'&&key!=='sprinter')return alloyWheel(args);
  const van=key==='sprinter',R=a*(van?.594:.668),n=van?16:8;
  const at=(r,t,h)=>[x+R*r*Math.cos(t),a+R*r*Math.sin(t),z+s*h];
  disc(R,.032,.054,black);
  disc(R*.962,.009,.078,steel);
  const profile=van?[[.38,.109],[.5,.099],[.604,.091],[.89,.091],[.935,.104],[.985,.104],[1,.091]]:
    [[.307,.118],[.481,.117],[.575,.114],[.91,.102],[.961,.101],[1,.093]];
  for(let j=1;j<profile.length;j++){
    const [p,h]=profile[j-1],[q,k]=profile[j];
    if(p<.75&&q>.75)continue;
    surface(alloy,n*16,2,(u,v)=>at(p+(q-p)*v,u*2*pi,h+(k-h)*v));
  }
  for(let i=0;i<n;i++){
    const t=i*2*pi/n;
    function edge(u,v,well){
      const angle=u*2*pi,c=Math.cos(angle),sn=Math.sin(angle);
      const f=Math.max(Math.abs(c),Math.abs(sn));
      const [inner,h0]=profile[2],[outer,h1]=profile[3];
      const rad=(outer-inner)/2,mid=(inner+outer)/2;
      const d=well?0:v;
      const r=mid+c*((van?.112:.129)*(1-d)+rad*d/f);
      const az=t+sn*((van?.128:.233)*(1-d)+pi/n*d/f);
      const h=h0+(r-inner)/(outer-inner)*(h1-h0);
      return at(r,az,h+(well?.003-.015*v:.003*(1-v)**3));
    }
    surface(alloy,32,5,(u,v)=>edge(u,v,false));
    surface(steel,32,2,(u,v)=>edge(u,v,true));
  }
  ring(.97*R,.003,.103,bright);
  disc(R*(van?.407:.318),.023,.107,van?steel:alloy);
  for(let i=0;i<(van?6:5);i++){
    const t=i*2*pi/(van?6:5);
    rod(at(.254,t,.117),at(.254,t,.12),.011,black,12);
    rod(at(.254,t,.12),at(.254,t,.124),.007,steel,6);
  }
  disc(R*.158,.009,.122,black);
  ring(R*.158,.002,.127,bright);
}

export function corners(car){
  const {L,O,B,r,W}=types[car.name],f=L/2-O;
  const [front,back]={fabia:[.041,.067],kodiaq:[.015,.05],sprinter:[.025,.012],t5:[.019,.014]}[car.name];
  const adapt=deformSurface((x,y,z,out)=>{
    out.fill(0);
    const end=x>0?x-f:f-B-x;
    const u=smooth((end-r+.012)/.069);
    const belt=smooth((Math.abs(z)-W*.292)/.219);
    out[1]=(x>0?front:back)*u*belt*smooth((.431-y)/.22)*smooth((L/2-Math.abs(x))/.32);
  });
  for(const m of car.children){
    if(m.userData.joint?.startsWith('wheel:')||m.geometry.boundingBox.min.y>.431)continue;
    adapt(m.geometry);
    m.geometry.computeBoundingBox();
    m.geometry.computeBoundingSphere();
  }
}
