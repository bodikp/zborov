// MP-180, ways 917207771, 917207772 and 918269123.
// © OpenStreetMap contributors, ODbL, https://www.openstreetmap.org/copyright
// The five nosings follow the sections in kosice/south-approach.mjs.
// +Y is up. The street grade beyond the lower landing is approximate.
import {Vector2,ShapeUtils} from 'three';
import {elevation,turn,wall} from './stonework.js';

const upper=[[24.01,17.55],[44.65,16.77],[52.73,16.47],[65.02,3.21],[68.44,1.86],[74.81,-.66]];
const lower=[[24.83,19.15],[45.17,18.28],[53.74,17.91],[65.88,4.44],[68.7,3.36],[75.19,.87]];
const outer=[[26.87,23.16],[45.83,22.34],[55.72,21.94],[66.81,13.12],[71.68,19.03],[77.62,10.39]];
const grade=[[21,27],[45.83,26.6],[56.81,26],[67.92,20],[73.89,20.5]];
// MP-180 area 917207768 and path 47059227. Six rises along
// the short axis, with the slight turn at the centre of the flight.
const bottom=[[75.75,10.91],[76.73,14.35],[77.65,17.74]];
const top=[outer[5],[78.35,13.9],[79.01,17.34]];
const corner=[74.5,18.58],streetEdge=[81,10.39];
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
  function floor(a,c,d){
    b.quad('graniteSetts',0xb5a999,at(a,-.9),at(c,-.9),at(d,-.9),at(d,-.9));
  }
  for(let j=0;j<upper.length-1;j++){
    b.quad('limestoneFlags',pale,at(plinth[j],0),at(upper[j],0),
      at(upper[j+1],0),at(plinth[j+1],0));
    for(let i=0;i<=4;i++){
      const y=-.18*i;
      b.quad(stone,base,edge(j,i,y),edge(j,i,y-.18),edge(j+1,i,y-.18),edge(j+1,i,y));
      if(i<4)b.quad('limestoneFlags',pale,edge(j,i,y-.18),edge(j,i+1,y-.18),
        edge(j+1,i+1,y-.18),edge(j+1,i,y-.18));
    }
    if(j===4){
      // Fan around the inside corner so no paving crosses a tread.
      const fan=[lower[5],lower[4],outer[4],corner,bottom[2],bottom[1]];
      for(let i=1;i<fan.length;i++)floor(bottom[0],fan[i-1],fan[i]);
      floor(bottom[0],outer[5],lower[5]);
    }else b.quad('graniteSetts',0xb5a999,at(lower[j],-.9),at(outer[j],-.9),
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
  const [dx,dz]=bottom[0].map((v,j)=>v-top[0][j]);
  const g=elevation(b,wall(X,Z,Math.atan2(dz,dx))),run=Math.hypot(dx,dz);
  for(const s of [-1,1]){
    g.quad(stone,pale,[0,-.906,s*.137],[run,-.906,s*.137],
      [run,-.383,s*.137],[0,.472,s*.137]);
    g.strip(stone,trim,[0,.461],[run,-.389],s*.154,.121);
  }
  g.quad(stone,trim,[0,.517,-.181],[0,.517,.181],[run,-.329,.181],[run,-.329,-.181]);
  g.box(stone,pale,run,-.537,0,.368,.736,.361);
  for(const s of [-1,1]){
    const u=run+s*.212;
    g.quad(stone,trim,[u,-.172,-.202],[u,-.172,.202],[run,.032,.202],[run,.032,-.202]);
    g.quad(stone,pale,[run-.212,-.172,s*.202],[run+.212,-.172,s*.202],[run,.032,s*.202],[run,.032,s*.202]);
  }
}

// Close the cut in the surrounding square. The paving returns to the
// scene datum before reaching St Michael and the park.
export const pavingCut=[...plinth,upper.at(-1),streetEdge,top[0],top[1],top[2],bottom[2],corner,...grade.slice().reverse(),upper[0]];
export function landingEdges(b){
  const p=(a,c,d,e=d)=>b.quad('graniteSetts',0xb5a999,a,c,d,e);
  for(let j=1;j<grade.length;j++)
    p(at(grade[j-1],0),at(grade[j],0),at(outer[j],-.9),at(outer[j-1],-.9));
  const east=upper.length-1;
  p(at(outer[4],-.9),at(grade[4],0),at(corner,0),at(corner,-.9));
  p(at(corner,-.9),at(corner,0),at(bottom[2],0),at(bottom[2],-.9));
  const step=(j,i,h)=>[top[j][0]+i*(bottom[j][0]-top[j][0])/5,h,
    top[j][1]+i*(bottom[j][1]-top[j][1])/5];
  for(let i=0;i<6;i++){
    const y=-i*.15,Y=y-.15;
    for(let j=0;j<2;j++){
      b.quad(stone,base,step(j,i,y),step(j,i,Y),step(j+1,i,Y),step(j+1,i,y));
      if(i<5)b.quad('limestoneFlags',pale,step(j,i,Y),step(j,i+1,Y),
        step(j+1,i+1,Y),step(j+1,i,Y));
    }
    if(i<5){
      p(step(2,i,Y),step(2,i,0),step(2,i+1,0),step(2,i+1,Y));
      p(step(0,i,Y),step(0,i,-.9),step(0,i+1,-.9),step(0,i+1,Y));
    }
  }
  // Keep the east pavement level up to the wall, with a vertical
  // closure along the last five nosings instead of a ramp over the rail.
  const street=at(streetEdge,0);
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

// The same ground surface in Hlavná and the isolated church walk.
export function squarePaving(b){
  // Keep the paving slab above the crypt crown. Its top stays at y = 0.
  const square=[[-56,-109],[144,-109],[144,91],[-56,91]];
  const loop=pts=>pts.map(([x,z])=>new Vector2(x,z));
  const points=[...square,...pavingCut].map(([x,z])=>[x,0,z]);
  for(const [i,j,k] of ShapeUtils.triangulateShape(loop(square),[loop(pavingCut)]))
    b.quad('graniteSetts',0xb5a999,points[i],points[k],points[j],points[j]);
  landingEdges(b);
}
