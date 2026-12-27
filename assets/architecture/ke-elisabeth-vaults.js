// Measured against KE-DSA-34 and KE-WM-11119311 in the same local frame
// as the altar. The height and span are provisional. Keep adjacent webs,
// ribs and relief centres on one surface as the dimensions are refined.
import {vaultRib,leafBoss} from './gothic.js';
import {identify} from './ke-elisabeth-parts.js';
import {elevation} from './stonework.js';

const axis=-9.5,crown=23.71,spring=16.9,span=4.94;
const lime=0xc1a175,stone=0xeee6da;
export const choirCentre=i=>66.8-1.35*i;

// KE-FM-335227. A short spoke ends on the inner octagon. The liernes
// continue to a second ring and split again before the springers. Stations
// follow the photographed junctions in plan, with height taken from the web.
export function armStar(d,pt){
  const rib=(a,b,r=.084)=>{
    const path=t=>pt(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);
    vaultRib(d,path,r,Math.max(3,Math.ceil(14*Math.hypot(a[0]-b[0],a[1]-b[1]))),0xd9cbb9);
  };
  for(const s of [-1,1]){
    rib([0,0],[s*.398,0]);
    rib([0,0],[0,s*.358]);
    for(const t of [-1,1]){
      const axial=[s*.398,0],diagonal=[s*.242,t*.239],transverse=[0,t*.358];
      const lower=[s*.632,t*.244],upper=[s*.244,t*.499];
      rib([0,0],diagonal);
      rib(axial,diagonal);
      rib(diagonal,transverse);
      rib(axial,lower);
      rib(diagonal,lower);
      rib(diagonal,upper);
      rib(transverse,upper);
      rib(lower,[s,0],.106);
      rib(upper,[0,t],.106);
      rib(lower,[s,t],.107);
      rib(upper,[s,t],.107);
    }
  }
  leafBoss(d,pt(0,0),.245,0x847360);
}

function mesh(d,pt,n,m){
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const a=(u,v)=>pt((i+u)/n,(j+v)/m);
    const corner=a(0,0),next=a(1,0);
    const shade=(u,v)=>.97-.19*((j+v)/m)**3-.046*Math.cos((i+u)*Math.PI*2/n);
    const colours=[shade(0,0),shade(1,0),shade(1,1),shade(0,1)];
    if(j===0&&corner[0]===next[0]&&corner[2]===next[2]){
      const end=a(0,1);
      d.quad('skim',lime,corner,a(1,1),end,end,colours);
    }else d.quad('skim',lime,corner,next,a(1,1),a(0,1),colours);
  }
}

// The two painted birds share a narrow field in the fan. This is a
// provisional feather and tail silhouette. No lettering or arms inferred.
function birds(d,fan){
  for(const side of [-1,1]){
    const point=(x,y)=>{
      const p=fan(.5+side*(.245+x*.565),.359+y*.136);
      return [p[0],p[1]-.026,p[2]];
    };
    const strip=(path,r)=>{
      for(let i=1;i<path.length;i++){
        const [a,b]=path[i-1],[x,y]=path[i],k=r/Math.hypot(x-a,y-b);
        const e=(u,v,s)=>point(u+s*(b-y)*k,v+s*(x-a)*k);
        d.quad('skim',0x37251e,e(a,b,1),e(a,b,-1),e(x,y,-1),e(x,y,1));
      }
    };
    strip([[0,.71],[0,.46],[.03,.22],[-.07,.12],[-.156,.15],[-.186,.23]],.041);
    for(const s of [-1,1]){
      strip([[0,.37],[s*.165,.315],[s*.24,.11],[s*.315,.079]],.061);
      for(let i=0;i<6;i++){
        const x=(.05+i*.037)*s,y=.36-i*.04;
        d.quad('skim',0x382419,point(x,y),point(x+s*.064,y-.07),
          point(x*1.65,.84-i*.092),point(x*1.57,.78-i*.085));
      }
      strip([[0,.61],[s*.09,.77],[s*.16,.77],[s*.181,.72]],.021);
      strip([[0,.59],[s*.041,.91],[s*.095,.89]],.026);
    }
  }
}

export function choirVault(batch,points){
  const d=elevation(batch),id=path=>identify(batch,'interior.choir.vault.'+path);
  // Four equal axial divisions. The pointed formerets return to high
  // clear glass on the lit flank and blind plaster panels on the other.
  const pt=(u,v)=>{
    const t=Math.abs(v)/span;
    const arch=Math.abs(Math.sin(Math.PI*u/2))**.61;
    const drop=(crown-spring)*(t**2*.61+t**5*.39);
    return [choirCentre(u),crown-drop+5.24*arch*t**7,axis+v];
  };
  id('net');
  for(const s of [-1,1]){
    mesh(d,(u,v)=>pt(4*u,s*v*span),32,22);
    const link=([a,b],[c,e],r=.075)=>{
      vaultRib(d,t=>pt(a+(c-a)*t,s*(b+(e-b)*t)),r,Math.max(3,Math.ceil(5*Math.abs(e-b))),stone);
    };
    // Every intersection between two tiers has four incident ribs.
    for(let i=0;i<4;i++){
      const q=[i+.5,1.04];
      for(const j of [i,i+1]){
        link([j,0],q);
        link(q,[j,1.97]);
      }
    }
    for(let i=0;i<=4;i++)link([i,1.97],[i<2?0:i>2?4:2,span]);
    link([0,0],[0,1.97]);
    vaultRib(d,t=>pt(t*4,s*(span-.055)),.113,36);
    // A pair of short arcs rises from a single respond on each side.
    for(const edge of [0,4]){
      link([edge===0?1:3,1.97],[2,span],.07);
    }
  }
  id('arch');
  // The transverse order projects down in front of the finer lattice.
  for(const off of [-.32,-.17,0,.17,.32]){
    const r=off===0?.182:Math.abs(off)<.2?.087:.074;
    vaultRib(d,t=>{
      const p=pt(4,(2*t-1)*span);p[0]+=off;
      // Keep the mouldings beneath the adjoining nave web at all heights.
      const nave=15.22+8.49*Math.cos((t-.5)*Math.PI);
      p[1]=Math.min(nave,p[1])-.25+Math.abs(off)*.45;
      return p;
    },r,44,off===0?0xbfb7aa:stone);
  }
  id('fan');
  for(let i=2;i<=6;i++){
    const [a,b]=points[i-1],[x,z]=points[i];
    const fan=(u,t)=>[66.8+(a+(x-a)*u-66.8)*t,
      crown-(crown-spring)*(.61*t*t+.39*t**5)+5.24*Math.sin(Math.PI*u)**.61*t**5,
      axis+(b+(z-b)*u-axis)*t];
    mesh(d,fan,14,21);
    if(i>2)vaultRib(d,t=>fan(0,t),.085,21,stone);
    vaultRib(d,t=>fan(t,.993),.081,18,stone);
    if(i===4){
      vaultRib(d,t=>fan(.5,t*.535),.067,9,stone);
      for(const side of [-1,1])vaultRib(d,t=>fan(.5+side*.5*t,.535+.465*t),.068,11,stone);
      id('birds');
      birds(d,fan);
      id('fan');
    }
  }
  id('bosses');
  for(let i=0;i<=3;i++)leafBoss(d,pt(i,0),i===0?.235:.201);
}
