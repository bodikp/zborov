import {drapery} from './church-carving.js';
// Local study axes in metres. Figures use visitor-distance silhouettes.
// D12 and D17 show different orders, crowns and arrangements on the two
// nave piers. D21 resolves the three separate canopies across the shrine.
import {elevation,turn,wall} from './stonework.js';
const wood=0x70432a,stone=0xb09777;
const face=(b,x,z)=>elevation(b,wall(x,z,Math.PI/2));

function shaft(b,x,z,lo,hi,r){
  const h=hi-lo;
  turn(b,x,z,[[lo,0],[lo,1.45*r],[lo+.065*h,1.45*r],[lo+.092*h,r],
    [hi-.15*h,.86*r],[hi-.072*h,r*1.5],[hi,1.5*r],[hi,0]].map(
    ([y,t])=>[y,t,wood,'boards']),12);
}

function carving(b,x,z,base,h){
  const d=face(b,x,z);
  const body=(u,v,profile)=>turn(b,x-v*h,z+u*h,
    profile.map(([y,r])=>[base+y*h,r*h,stone,'carvedStone']),10);
  const head=(u,v,y,r)=>body(u,v,[[y-r,0],[y-.6*r,.67*r],[y,.8*r],[y+.7*r,.68*r],[y+r,0]]);
  return {d,body,head};
}

// The tower and porch carvings are stone. Only the large retable
// figures wear separately modelled polychrome robes.
export function stoneFigure(b,x,z,base,h,pose){
  const {d,body,head}=carving(b,x,z,base,h);
  body(0,0,[[0,0],[0,.143],[.035,.148],[.32,.105],[.55,.122],[.61,.087],
    [.74,.133],[.79,.106],[.82,.045],[.91,.047]]);
  head(.004,.012,.884,.089);
  for(const s of [-1,1]){
    const open=pose==='open'||(s<0&&pose==='mother');
    const u=open?.292:.06,v=pose==='prayer'?.745:open?.56:.611;
    d.strip('carvedStone',stone,[s*.107*h,base+.757*h],[s*.154*h,base+.598*h],.072*h,.098*h);
    d.strip('carvedStone',stone,[s*.154*h,base+.598*h],[s*u*h,base+v*h],.098*h,.071*h);
    head(s*u,.101,v,.042);
  }
}

export function figure(b,x,z,base,h,pose){
  if(h<=.69)return stoneFigure(b,x,z,base,h,pose);
  const {d,body,head}=carving(b,x,z,base,h);
  const color=pose==='bishop'?0xad7836:pose==='mother'?0x284356:pose==='prayer'?0x805131:0x81633c;
  // The paired attendants have different turns, sleeves and mantles.
  const sash=pose==='bishop'?0x693529:pose==='mother'?0x664238:
    pose==='open'?(z<0?0x55646a:0x844838):z<0?0x5d4933:0x453a35;
  drapery(d,0,base,0,h,color,1,false,z*2.74+x*1.1,sash);
  if(pose==='bishop'){
    body(0,0,[[.918,.077],[.961,.089],[1.04,.009]]);
    d.box('carvedStone',wood,-.18*h,base+.415*h,.1*h,.015*h,.83*h,.015*h);
    d.ring('carvedStone',wood,-.18*h,base+.862*h,.1*h,h*.039,h*.017,12);
  }
  if(pose==='mother'){
    body(.113,.117,[[.55,.036],[.648,.071],[.72,.044],[.75,0]]);
    head(.12,.126,.774,.046);
    d.strip('carvedStone',wood,[-.29*h,base+.56*h],[-.41*h,base+.72*h],h*.1,h*.02);
  }
}

export function pierRetable(b,sign){
  const south=sign>0,z=sign*4.32,d=face(b,3.69,z);
  const block=(x,y,w,h,t=.3,depth=.18)=>d.box('boards',wood,x,y,t,w,h,depth);
  const band=(y,w,t=.46)=>block(0,y,w,.078,t,.22);
  block(0,2.91,1.58,2.73,.14,.31);
  block(0,1.72,1.62,.44);
  block(0,1.37,1.46,.28);
  band(1.51,1.87);
  band(1.95,1.56);
  d.arch('boards',wood,0,1.98,.339,1.02,1.87,.49,.065,stone,false);
  for(const s of [-1,1]){
    shaft(b,3.23,z+s*.655,1.94,3.76,.072);
    block(s*.644,3.88,.27,.24,.387,.35);
    block(s*.932,1.64,.285,.214,.284,.395);
    block(s*.935,1.793,.321,.096,.312,.48);
    figure(b,3.39,z+s*.945,1.84,.774,south&&s===1?'bishop':s<0?'open':'prayer');
  }
  if(south){
    block(0,4.375,.84,1.025,.17,.29);
    for(const s of [-1,1]){
      block(s*.42,4.49,.105,.878);
      block(s*.65,4.033,.402,.114,.33,.42);
      figure(b,3.33,z+s*.65,4.09,.547,'open');
      figure(b,3.39,z+s*.29,4.99,.297,'prayer');
    }
    block(0,4.441,.594,.549,.333,.131);
    band(4.106,1);
    band(4.941,1.02);
    for(let i=0;i<28;i++){
      const a=2*Math.PI*i/28,r=i%2?.334:.48;
      d.strip('carvedStone',stone,[0,5.493],[r*Math.cos(a),5.493+r*Math.sin(a)],.265,.023);
    }
    d.ring('carvedStone',stone,0,5.493,.28,.088,.125,20);
    block(0,5.12,.052,.624,.14,.069);
  }else{
    band(3.96,1.95);
    for(const s of [-1,1]){
      for(const [a,c,y,r] of [[0,.28,4.278,-.326],[.28,.831,3.952,0],[.302,.73,4.644,-.202]]){
        d.strip('carvedStone',wood,[s*a,y],[s*c,y+r],.46,.081);
      }
      figure(b,3.26,z+s*.578,4.006,.306,'open');
    }
    block(0,4.975,.89,1.006,.211,.308);
    for(const r of [.31,.387,.445])d.ring('carvedStone',stone,0,4.96,.401,r,.064,32);
    band(4.497,.97);
    band(5.448,.895);
    figure(b,3.39,z,5.489,.39,'prayer');
  }
}

export function shrine(b){
  const d=face(b,21,0);
  for(const i of [-1,0,1]){
    const z=i*.89;
    d.box('boards',wood,z,3.42,.708,.831,.284,.581);
    figure(b,20.24,z,3.56,1.96,i?'bishop':'mother');
    for(const s of [-1,1]){
      const u=z+s*.429;
      shaft(b,20.017,u,3.31,5.57,.049);
      d.strip('carvedStone',wood,[u,5.57],[z,6.028],1.005,.073);
    }
  }
  d.box('boards',wood,0,2.34,.883,.928,1.65,.75);
  for(const s of [-1,1]){
    shaft(b,19.725,s*.38,1.64,3.056,.057);
    d.box('boards',wood,.155*s,2.374,1.279,.287,1.042,.094);
    d.box('boards',wood,s*1.258,1.69,.92,.583,.232,.84);
    figure(b,20.07,s*1.26,1.809,1.02,'prayer');
    for(const t of [-1,1]){
      const z=s*(t<0?2.89:2.014);
      d.box('boards',wood,z,3.41,.465,.82,.183,.904);
      figure(b,20.35,z,3.506,1.861,t<0?'open':'bishop');
      d.box('boards',wood,z,6.932,.431,.741,.202,.872);
      figure(b,20.38,z,7.039,1.463,'prayer');
    }
    for(const i of [0,1,2]){
      const u=.46+.49*i;
      d.box('boards',wood,s*u,9.26,.376,.49,.21,.779);
      figure(b,20.47,s*u,9.369,1.061-.09*i,'open');
    }
  }
  figure(b,20.4,0,7.145,1.82,'open');
}
