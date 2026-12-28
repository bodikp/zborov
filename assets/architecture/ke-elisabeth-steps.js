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
  const angle=Math.atan2(Z-z,X-x),local=wall(x,z,angle);
  const f=elevation(b,(u,y,d)=>local(u,y+.9,d));
  // The tram street meets the foot of the open stonework. The lower
  // forecourt on the other side exposes the full retaining course.
  f.box('dressedCourse',pale,length/2,-1.35,0,length,.92,.365);
  for(const [y,w] of [[-.88,.427],[-.69,.398],[-.143,.371],[.02,.444]])
    f.box(stone,trim,length/2,y,0,length,.054,w);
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
    // Gabled saddles over each post, with taller carved terminals.
    const end=j===0||j===3;
    for(const s of [-1,1]){
      const e=(i,y,d)=>[u+i*w*.58,y,d*w*.57];
      const l=e(s,h,1),r=e(s,h,-1),top=e(0,h+.336,1),back=e(0,h+.336,-1);
      f.quad(stone,pale,l,r,back,top);
      f.quad(stone,trim,l,top,e(0,h,1),e(0,h,1));
      f.quad(stone,base,r,back,e(0,h,-1),e(0,h,-1));
      f.arch(stone,base,u,-.726,s*w*.506,w*.635,h+.68,.221,.037,trim);
    }
    if(end){
      const cap=[[.111,.273],[.57,.094],[.604,.144],[.669,.123],[.697,.073],[.889,.103],[.982,0]];
      turn(b,a,c,cap.map(([dy,r])=>[.9+h+dy,r,pale,stone]),4,angle+Math.PI/4);
      for(const s of [-1,1]){
        f.strip(stone,trim,[u,h+.694],[u+s*.16,h+.815],0,.067);
        f.ring(stone,trim,u+s*.148,h+.814,0,.059,.042,8);
      }
    }
  }
  // Short raked return descending into the lower court (KE-WM-3915086).
  const g=elevation(b,wall(X,Z,angle+.29));
  for(const s of [-1,1]){
    g.quad(stone,pale,[0,-.906,s*.137],[1.76,-.906,s*.137],
      [1.76,-.383,s*.137],[0,.472,s*.137]);
    g.strip(stone,trim,[0,.461],[1.76,-.389],s*.154,.121);
  }
  g.quad(stone,trim,[0,.517,-.181],[0,.517,.181],[1.76,-.329,.181],[1.76,-.329,-.181]);
  g.box(stone,pale,1.76,-.537,0,.368,.736,.361);
  for(const s of [-1,1]){
    const u=1.76+s*.212;
    g.quad(stone,trim,[u,-.172,-.202],[u,-.172,.202],[1.76,.032,.202],[1.76,.032,-.202]);
    g.quad(stone,pale,[1.548,-.172,s*.202],[1.972,-.172,s*.202],[1.76,.032,s*.202],[1.76,.032,s*.202]);
  }
}

// Close the cut in the surrounding square. The paving returns to the
// scene datum before reaching St Michael and the park.
export const pavingCut=[...plinth,upper.at(-1),...grade.slice().reverse(),upper[0]];
export function landingEdges(b){
  const p=(a,c,d,e=d)=>b.quad('graniteSetts',0xb5a999,a,c,d,e);
  for(let j=1;j<grade.length;j++)
    p(at(outer[j-1],-.9),at(grade[j-1],0),at(grade[j],0),at(outer[j],-.9));
  const east=grade.length-1;
  // Keep the east pavement level up to the wall, with a vertical
  // closure along the last five nosings instead of a ramp over the rail.
  const street=at(grade[east],0);
  p(street,at(outer[east],-.9),at(outer[east],0));
  p(street,at(lower[east],0),at(outer[east],0));
  p(street,at(upper[east],0),at(lower[east],0));
  for(let i=0;i<4;i++){
    const y=-(i+1)*.18;
    p(edge(east,i,y),edge(east,i,0),edge(east,i+1,0),edge(east,i+1,y));
  }
  const west=at(grade[0],0);
  for(let i=0;i<=4;i++){
    const y=-i*.18;
    p(west,edge(0,i,y),edge(0,i,y-.18));
    if(i<4)p(west,edge(0,i,y-.18),edge(0,i+1,y-.18));
  }
  p(west,at(lower[0],-.9),at(outer[0],-.9));
}
