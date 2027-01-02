import {elevation} from './stonework.js';
import {casement,chalk,edge,iron,local} from './presov-masonry.js';
import {palace,attic} from './rakoci.js';
import {lines} from '../../places/sk/localities/presov/lines.js';

const pi=Math.PI;

export function buildRakocziPalace(batch){
  const [a,q]=lines[86].line;
  palace(local(batch,edge(a,q)),Math.hypot(q[0]-a[0],q[1]-a[1]));
}

export function museumReturns(batch){
  const b=local(batch,edge(...lines[88].line)),w=Math.hypot(...lines[88].line[0].map((x,i)=>x-lines[88].line[1][i]));
  const f=elevation(b);
  attic(b,w,4,false);
  // No. 88 shares the crest, but has its own three draped panels over
  // brown transomed windows (PO-WM-86568983). Retain the townhouse shell.
  for(let i=0;i<3;i++){
    const x=(i+.5)*w/3;
    for(let j=-1;j<=1;j++)f.box('joinery',0x654333,x+j*.632,6.727,.11,.053,2.34,.056);
    for(let j=-2;j<=2;j++)f.box('joinery',0x694533,x,6.728+j*.458,.113,1.35,.044,.06);
    const swag=t=>[x+.866*t,8.25+.388*t*t];
    for(let j=-8;j<8;j++){
      const p=swag(j/8);
      f.strip('carvedStone',0xb39d80,p,swag((j+1)/8),.158,.091);
      f.box('carvedStone',0xd7c4aa,p[0],p[1]-.094,.117,.059,.149,.082);
    }
    for(const s of [-1,1]){
      f.box('carvedStone',0xc9b495,x+s*.876,8.414,.096,.125,.768,.171);
      f.ring('carvedStone',0xaa9376,x+s*.876,8.647,.196,.091,.06,14);
    }
  }
  for(const x of [1.41,3.77]){
    casement(f,x,1.44,1.167,1.92,.042,0xd6c4ac);
    for(let j=-3;j<=3;j++)f.box('metal',iron,x+j*.162,2.42,.204,.021,1.89,.027);
  }
  // The arch at 88 is the only doorway on this short frontage.
  f.arch('boards',0x37271e,w*.81,.09,.29,2.08,3.77,1.02,.172,0xd4c09c,false);
  for(let j=-5;j<=5;j++)f.box('joinery',0x73603c,w*.81+j*.18,1.46,.36,.037,2.73,.071);
  f.box('joinery',0xb58a5d,w*.81,2.7,.34,2.05,.096,.115);
  // Open segmental arches with a tapered bracket under each spring.
  for(let j=0;j<=6;j++){
    const x=j*w/6;
    for(let k=0;k<5;k++){
      const d=.124+.057*k;
      f.box('carvedStone',0xd6c2a2,x,9.192+.119*k,d,.162+.041*k,.128,d*2);
    }
    if(j<6){
      const p=t=>[x+w/6*t,9.74+.29*Math.sin(t*pi),.724];
      for(let i=0;i<12;i++){
        const a=p(i/12),q=p((i+1)/12);
        f.quad('carvedStone',0x95795a,a,q,[q[0],q[1],0],[a[0],a[1],0],[.86,.86,.44,.44]);
        f.quad('carvedStone',0xe7d8b8,a,q,[q[0],10.24,.724],[a[0],10.24,.724]);
      }
    }
  }
  f.box('bandStone',0xd2b490,w/2,10.241,.33,w,.354,.8);
  const r=elevation(batch,edge(...lines[84].line));
  // The grey panels continue almost to the cornice. They are confined
  // to the three bays on this chord, with a white dividing pier.
  const length=Math.hypot(...lines[84].line[0].map((v,i)=>v-lines[84].line[1][i]));
  for(let i=0;i<3;i++){
    const x=(i+.5)*length/3;
    r.pane('skim',0x938d88,x,8.494,.269,2.406,1.338);
    r.pane('skim',0x938d88,x,4.617,.248,2.406,.605);
    for(const s of [-1,1])r.box('joinery',0x693d2a,x+s*.703,6.31,.104,.066,2.34,.043);
    r.box('joinery',0x693d2a,x,6.31,.101,.072,2.342,.056);
    for(let j=-2;j<=2;j++)r.box('joinery',0x633a26,x,6.311+j*.48,.11,1.471,.059,.05);
  }
  // PO-WM-56824210 shows a full-height break interrupting both orders
  // and a separate, much shorter vent above. Leave both open to the rear.
  const mid=length/2;
  // Keep one wash over the whole upper wall. Restarting the box gradient
  // beside the high slot draws a bright horizontal joint through the plaster.
  function wallBlock(x,w,lo,hi){
    const l=x-w/2,h=x+w/2,tint=y=>.77+.23*(y-8.544)/6.448;
    r.quad('render',chalk,[l,lo,.01],[h,lo,.01],[h,hi,.01],[l,hi,.01],
      [tint(lo),tint(lo),tint(hi),tint(hi)]);
    r.pane('render',chalk,x,(lo+hi)/2,-.45,w,hi-lo,[tint(lo),tint(lo),tint(hi),tint(hi)]);
    for(const u of [l,h])r.quad('render',chalk,[u,lo,-.45],[u,lo,.01],[u,hi,.01],[u,hi,-.45],
      [tint(lo),tint(lo),tint(hi),tint(hi)]);
    for(const y of [lo,hi])r.quad('render',chalk,[l,y,-.45],[h,y,-.45],[h,y,.01],[l,y,.01]);
  }
  wallBlock(mid,length,8.544,9.837);
  wallBlock(mid,length,12.218,13.637);
  wallBlock(mid,length,13.964,14.992);
  for(const s of [-1,1]){
    const width=mid-.308,x=mid+s*(mid-width/2);
    wallBlock(x,width,9.837,12.218);
    wallBlock(mid+s*(mid+.385)/2,mid-.385,13.637,13.964);
    r.box('skim',0x9b917f,x,11.044,.012,width,2.343,.104);
    r.box('bandStone',0xc9bda5,x,11.039,.056,width,.126,.32);
    const pier=mid+s*(mid-.263);
    r.box('carvedStone',0xb4a38c,pier,13.574,.036,.46,2.629,.12);
    r.pane('skim',0x776f66,pier,13.574,.099,.351,2.562);
    for(let j=0;j<12;j++)r.ring('skim',chalk,pier,12.477+j*.204,.106,.075,.029,8);
    for(let j=0;j<8;j++)for(const y of [9.91,11.143]){
      const u=x+(j-3.5)*width/8;
      r.arch('skim',0x70665c,u,y,.083,.326,.97,.16,.046,chalk,false);
      r.box('carvedStone',0xd4c8b5,u-.24,y+.436,.154,.126,.836,.314);
      r.box('carvedStone',0xf1dfc2,u-.24,y+.813,.179,.21,.087,.361);
    }
  }
  for(const y of [9.837,12.234,14.979])r.box('bandStone',0xc9bda5,mid,y,.056,length,.126,.32);
}
