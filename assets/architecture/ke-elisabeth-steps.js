// MP-180, ways 917207771, 917207772 and 918269123.
// © OpenStreetMap contributors, ODbL, https://www.openstreetmap.org/copyright
// The five nosings follow the sections in kosice/south-approach.mjs.
// +Y is up. The street grade beyond the lower landing is approximate.
import {elevation,turn,wall} from './stonework.js';

const upper=[[24.01,17.55],[44.65,16.77],[52.73,16.47],[65.02,3.21],[68.44,1.86],[74.81,-.66]];
const lower=[[24.83,19.15],[45.17,18.28],[53.74,17.91],[65.88,4.44],[68.7,3.36],[75.19,.87]];
const outer=[[26.87,23.16],[45.83,22.34],[55.72,21.94],[66.81,13.12],[70.85,15.84],[77.62,10.39]];
const grade=[[21,27],[45.83,26.6],[56.81,26],[67.92,20],[72.5,17],[81,10.39]];
const base=0xa0927f,pale=0xd4c8b4,trim=0xe7dcc7,stone='bandStone';
const at=([x,z],h)=>[x,h,z];
const edge=(j,i,y)=>{
  const [x,z]=upper[j],[X,Z]=lower[j];
  return [x+(X-x)*i/4,y,z+(Z-z)*i/4];
};

// Return the top landing to the plinth. The break in the line
// follows the two turns of the south chapels.
const plinth=[[24.01,10.66],[44.65,11.35],[49.83,11.12],[60.79,-4.19],[66.96,-4.19],[73.35,-7.85]];
export function southSteps(b){
  for(let j=0;j<upper.length-1;j++){
    b.quad('limestoneFlags',pale,at(plinth[j],0),at(upper[j],0),
      at(upper[j+1],0),at(plinth[j+1],0));
    for(let i=0;i<=4;i++){
      const y=-.18*i;
      b.quad(stone,base,edge(j,i,y),edge(j,i,y-.18),edge(j+1,i,y-.18),edge(j+1,i,y));
      if(i<4)b.quad('limestoneFlags',pale,edge(j,i,y-.18),edge(j,i+1,y-.18),
        edge(j+1,i+1,y-.18),edge(j+1,i,y-.18));
    }
    b.quad('graniteSetts',0xb5a999,at(lower[j],-.9),at(outer[j],-.9),
      at(outer[j+1],-.9),at(lower[j+1],-.9));
  }
  // KE-WM-3915086 shows three runs of pierced stonework, with a tall
  // gabled post at the foot. The openings narrow between the two lobes.
  const [x,z]=lower.at(-1),[X,Z]=outer.at(-1),length=Math.hypot(X-x,Z-z);
  const f=elevation(b,wall(x,z,Math.atan2(Z-z,X-x)));
  for(const y of [-.77,-.086])f.box(stone,pale,length/2,y,0,length,.212,.394);
  const pitch=length/21;
  const path=[[-.685,0],[-.607,.076],[-.519,.126],[-.444,.099],[-.406,.054],
    [-.345,.069],[-.291,.119],[-.196,.093],[-.164,0]];
  for(let i=0;i<21;i++){
    const u=(i+.5)*pitch;
    for(const s of [-1,1]){
      for(let k=1;k<path.length;k++){
        const [y,r]=path[k-1],[h,R]=path[k],a=u+s*r,c=u+s*R,d=u+s*pitch/2;
        for(const z of [-.142,.142])f.quad(stone,pale,[d,y,z],[a,y,z],[c,h,z],[d,h,z]);
        f.quad(stone,base,[a,y,-.142],[a,y,.142],[c,h,.142],[c,h,-.142]);
      }
    }
  }
  for(let j=0;j<=3;j++){
    const u=j*length/3,h=j===3?.451:.172,w=j===3?.616:.444;
    f.box(stone,pale,u,(h-.9)/2,0,w,h+.9,w);
    const [a,,c]=f.point(u,0,0);
    turn(b,a,c,[[h-.045,w*.75],[h,w*.79,trim],[h+w*.56,0,pale]],4);
    if(j===3){
      turn(b,a,c,[[h+.183,.117],[h+.406,.135,base],[h+.514,.192,pale],[h+.649,.106,trim],[h+.697,0,pale]]);
      for(const s of [-1,1])f.arch(stone,base,u,-.726,s*.314,.373,1.072,.221,.037,trim);
    }
  }
}

// Close the cut in the surrounding square. The paving returns to the
// scene datum before reaching St Michael and the park.
export const pavingCut=[...plinth,upper.at(-1),...grade.slice().reverse(),upper[0]];
export function landingEdges(b){
  const p=(a,c,d,e=d)=>b.quad('graniteSetts',0xb5a999,a,c,d,e);
  for(let j=1;j<grade.length;j++)
    p(at(outer[j-1],-.9),at(grade[j-1],0),at(grade[j],0),at(outer[j],-.9));
  for(const j of [0,grade.length-1]){
    const end=at(grade[j],0);
    for(let i=0;i<=4;i++){
      const y=-i*.18;
      p(end,edge(j,i,y),edge(j,i,y-.18));
      if(i<4)p(end,edge(j,i,y-.18),edge(j,i+1,y-.18));
    }
    p(end,at(lower[j],-.9),at(outer[j],-.9));
  }
}
