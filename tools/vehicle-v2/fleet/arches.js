import {deformSurface} from '../../../assets/vehicles/body-fit.js';
import {types} from '../../../assets/vehicles/types.js';
import {wheel as alloyWheel} from './coach.js';

const smooth=u=>u<0?0:u>1?1:u*u*(3-2*u);
const pi=Math.PI;

// Split the pressing exactly at the tangent points. A regular X grid
// interpolates across the vertical legs of the opening, leaving spikes.
export function skin({s,x0,x1,top,paint,surface,shoulder,normal,y0,f,b,r,cut,waist}){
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
      const a=cut?cut(x,y,waist):x;
      return [a,y,s*shoulder(a,y)];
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
export function wheel(args,formed=false){
  const {key,a,x,z,s,disc,ring,rod,surface,black,bright,steel,alloy}=args;
  if(key!=='fabia'&&key!=='sprinter')return formed&&key==='kodiaq'?scoutWheel(args):alloyWheel(args);
  const van=key==='sprinter',R=a*(van?.594:.668),n=van?16:formed?6:8;
  const at=(r,t,h)=>[x+R*r*Math.cos(t),a+R*r*Math.sin(t),z+s*h];
  disc(R,.032,.054,black);
  disc(R*.962,.009,.078,formed?black:steel);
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
      const r=mid+c*((formed?(van?.094:.14):(van?.112:.129))*(1-d)+rad*d/f);
      const span=formed?(van?.119:.285+.066*c):(van?.128:.233);
      const az=t+sn*(span*(1-d)+pi/n*d/f);
      const h=h0+(r-inner)/(outer-inner)*(h1-h0);
      const ridge=formed?(van?.005:.008):.003;
      return at(r,az,h+(well?ridge-(ridge+.016)*v:ridge*(1-v)**3));
    }
    surface(alloy,32,5,(u,v)=>edge(u,v,false));
    surface(steel,32,2,(u,v)=>edge(u,v,true));
  }
  ring(.97*R,.003,.103,bright);
  disc(R*(van?.407:.318),.023,.107,van?steel:alloy);
  if(formed&&!van){
    disc(.252*R,.008,.123,alloy);
    ring(.242*R,.002,.127,bright);
    return;
  }
  for(let i=0;i<(van?6:5);i++){
    const t=i*2*pi/(van?6:5);
    rod(at(.254,t,.117),at(.254,t,.12),.011,black,12);
    rod(at(.254,t,.12),at(.254,t,.124),.007,steel,6);
  }
  disc(R*.158,.009,.122,formed?alloy:black);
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

// Front-reference wheel styles. The dish is applied by runningGear after
// the body fit, so every raised edge and spoke shares the same radial profile.
function scoutWheel({a,x,z,s,disc,ring,rod,surface,black,bright,steel,alloy}){
  const R=a*.681;
  const at=(r,t,h)=>[x+R*r*Math.cos(t),a+R*r*Math.sin(t),z+s*h];
  disc(R,.033,.043,black);
  disc(.718*R,.012,.065,steel);
  ring(.985*R,.007,.092,alloy);
  ring(.963*R,.003,.097,bright);
  // Five dark pockets, each enclosed by a milled, flared U-shaped rim.
  for(let i=0;i<5;i++){
    const t=i*2*pi/5+.12;
    const angle=u=>.09+.24*smooth(u/.69)-.071*smooth((u-.68)/.32);
    for(const sign of [-1,1]){
      const point=(u,v,h)=>at(.211+.756*u,t+sign*(angle(u)+(.166-.068*u)*v),h-.013*u);
      surface(steel,24,5,(u,v)=>point(u,v,.107));
      surface(alloy,24,4,(u,v)=>point(u,.42*v,.119-.005*v));
      surface(bright,24,2,(u,v)=>point(u,.09*v,.12));
      surface(black,24,3,(u,v)=>point(u,1,.106-.04*v));
    }
    surface(black,24,9,(u,v)=>at(.24+.675*u,t+(2*v-1)*angle(u),.086-.009*u));
    surface(alloy,8,3,(u,v)=>at(.277+.065*v+.045*(2*u-1)**2,t+(2*u-1)*.162,.116));
  }
  disc(.262*R,.018,.107,alloy);
  for(let i=0;i<5;i++){
    const t=i*2*pi/5;
    rod(at(.218,t,.114),at(.218,t,.118),.012,black,12);
    rod(at(.218,t,.118),at(.218,t,.12),.007,steel,6);
  }
  disc(.145*R,.012,.12,black);
  ring(.14*R,.0025,.126,bright);
}

// Five-spoke option from the yellow hatchback in LS-PH-FABIA-2.
// runningGear maps this workshop section onto the chosen bead and track.
export function fabiaAlloy({a,x,z,s,disc,ring,rod,surface,black,bright,steel,alloy}){
  const R=a*.668;
  const at=(r,t,h)=>[x+R*r*Math.cos(t),a+R*r*Math.sin(t),z+s*h];
  disc(R,.037,.046,black);
  disc(.72*R,.009,.067,steel);
  ring(.966*R,.006,.101,alloy);
  ring(.99*R,.002,.102,bright);
  surface(alloy,90,6,(u,v)=>at(.9+.093*v,2*pi*u,.09+.013*Math.sin(v*pi*.61)));
  disc(.317*R,.025,.103,alloy);
  for(let i=0;i<5;i++){
    const angle=i*2*pi/5+.052;
    const spoke=(u,v,h)=>{
      const t=2*u-1;
      const width=.19+.17*(1-v)**3+.142*v**5;
      return at(.27+.689*v,angle+t*width,.12+.008*Math.sin(pi*v)-.014*v-.012*t**4-h);
    };
    surface(alloy,16,16,(u,v)=>spoke(u,v,0));
    for(const edge of [0,1])surface(alloy,6,16,(u,v)=>spoke(edge,v,.027*u));
    const t=angle+pi/5;
    rod(at(.243,t,.115),at(.243,t,.12),.013,black,12);
    rod(at(.243,t,.12),at(.243,t,.123),.009,steel,6);
  }
  disc(.159*R,.012,.119,black);
  ring(.159*R,.002,.125,bright);
  disc(.094*R,.003,.126,steel);
}
