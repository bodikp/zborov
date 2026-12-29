// Surface archaeology only. OSM ways 575313132, 697544747–750 and
// 697544756. The steps and grille interrupt the paving at street level.
import {ShapeUtils,Vector2} from 'three';
import {wall,elevation} from '../architecture/stonework.js';
import {chainFence} from '../architecture/chain-fence.js';

const stair=wall(95.54,135.32,-Math.atan2(1.35,5.21));
const gate=wall(108.21,163.92,-.371);
const outline=(pt,r,a,b)=>[[-r,a],[r,a],[r,b],[-r,b]].map(([u,v])=>{
  const [x,,z]=pt(u,0,v);
  return new Vector2(x,z);
});
const holes=[outline(stair,2.5,0,6.48),outline(gate,2.16,-2.32,2.32)];
export function gatePaving(b,level){
  for(const [i,start,end] of [[0,133,143],[1,159,169]]){
    const outer=[start,end].flatMap((z,j)=>(j?[115,-115]:[-115,115]).map(s=>new Vector2(44+z*.35+s,z)));
    const points=[...outer,...holes[i]].map(({x,y:z})=>[x,level(z),z]);
    for(const [a,c,d] of ShapeUtils.triangulateShape(outer,[holes[i]]))
      b.quad('graniteSetts',0xb6aba0,points[a],points[d],points[c],points[c]);
  }
}

export function lowerGate(b,level){
  const iron=0x393c3a,stone=0x93857a;
  b.part('sk.kosice.hlavna.dolna-brana.steps');
  const ground=level(135.32);
  const f=elevation(b,(u,h,v)=>stair(u,ground+h,v));
  const run=Math.hypot(1.35,5.21)/23;
  for(let j=0;j<23;j++){
    const y=-(j+1)*.143;
    f.box('bandStone',j%3?0xad9d88:0x998d81,0,y-.075,(j+.5)*run,5.01,.151,run+.006);
    f.box('bandStone',0xd7c7a7,0,y-.024,j*run,5,.049,.032);
  }
  f.box('paving',stone,0,-3.35,5.94,5,.13,1.15);
  f.box('ashlar',0x534239,0,-1.64,6.52,5.01,3.31,.11);
  f.arch('boards',0x231c18,0,-3.27,6.43,2.01,2.67,.91,.21,stone,false);
  for(const s of [-1,1]){
    f.box('ashlar',stone,s*2.67,-1.41,3.25,.36,3.91,6.52);
    f.box('bandStone',0xb7a994,s*2.67,.59,3.25,.45,.105,6.62);

    for(const x of [s*2.33,s*.08]){
      for(let j=0;j<=5;j++)f.box('metal',iron,x,.39-3.289*j/5,run*23*j/5,.048,1.06,.052);
      // Four sides so the handrail reads on axis from the stair head.
      const p=(t,k)=>[x+.04*Math.cos(k*Math.PI/2),.9-3.289*t+.04*Math.sin(k*Math.PI/2),t*23*run];
      for(let k=0;k<4;k++)f.quad('metal',iron,p(0,k),p(1,k),p(1,k+1),p(0,k+1));
    }
  }
  // Low retaining wall turns around the open-air performance space.
  const curve=[[91.57,147.12],[92.38,145],[92.83,143.98],[93.62,142.76],
    [105.2,140.73],[107.92,146.77],[94.16,152.89],[91.57,147.12]];
  for(let i=1;i<curve.length;i++){
    if(i===4)continue;
    const [x,z]=curve[i-1],[X,Z]=curve[i],w=Math.hypot(X-x,Z-z);
    const point=wall(x,z,Math.atan2(Z-z,X-x));
    const face=elevation(b,(u,h,v)=>point(u,h+level(z+(Z-z)*u/w),v));
    face.box('ashlar',stone,w/2,.244,0,w+.18,.5,.54);
    face.box('bandStone',0xae9e84,w/2,.51,0,w+.15,.087,.6);
    if(w>4)for(let j=0;j<Math.floor(w/2.5);j++){
      const u=(j+.5)*w/Math.floor(w/2.5);
      for(let k=0;k<4;k++)face.box('boards',0x953e30,u,.47,.47+k*.117,2.26,.06,.1);
      for(const t of [-1,1])face.box('metal',iron,u+t*.93,.21,.63,.07,.5,.46);
    }
  }
  b.part('sk.kosice.hlavna.dolna-brana.grille');
  const g=elevation(b,(u,h,v)=>gate(u,h+level(164),v));
  for(const s of [-1,1]){
    g.box('ashlar',stone,2.53*s,.21,0,.89,.47,4.84);
    for(let i=0;i<9;i++)g.box('bandStone',i%3?0xa49887:0x8b8276,2.53*s,.46,i*.52-2.08,.88,.08,.51);
  }
  g.box('ashlar',0x433b32,0,-1.73,0,5,.19,5);
  for(const s of [-1,1]){
    g.box('ashlar',0x776759,s*2.23,-.81,0,.18,1.74,4.68);
    g.box('ashlar',0x746657,0,-.81,s*2.4,4.67,1.74,.18);
    for(const [x,z,w,d] of [[3.49,0,1.47,7.4],[2.36,3.02,1.3,1.37],[2.36,-3.02,1.3,1.37]]){
      for(let j=0;j<4;j++){
        const n=Math.ceil(d/.59);
        for(let i=0;i<n;i++){
          const q=Math.sin(i*73+j*28+x);
          g.box('ashlar',q>.25?0xb4a388:0x948879,x*s,.07+j*.124,z+d*((i+.5)/n-.5),
            w+.063*q,.118,d/n-.014);
        }
      }
    }
  }
  for(let i=-11;i<=11;i++)g.box('metal',iron,i*.19,.061,0,.045,.098,4.89);
  for(let i=-12;i<=12;i++)g.box('metal',0x4d5051,0,.103,i*.19,5.56,.036,.043);
  for(const v of [-3.02,3.02]){
    chainFence({quad:(m,c,...args)=>b.quad(m,c,...args.slice(0,4).map(([x,y,z])=>gate(x,y+level(164),z)),...args.slice(4))},
      [[-1.66,v],[1.66,v]]);
  }
}
