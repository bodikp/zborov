// Deterministic traffic study in metres. X east, Z south. Each junction is a
// shared resource. A reservation lasts until the rear clears the exit.
import {roster,types} from '../vehicles/types.js';
import {fleet} from '../vehicles/fleet.js';
export const streets=[-150,-50,50,150];
const pi=Math.PI,clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
export function envelope(key){
  const m=types[key];
  if(m)return [m.L,m.W,m.B,m.O];
  if(fleet[key]){const [L,W,,B,O]=fleet[key];return [L,W,B,O]}
  return {wagon:[3.2,1.8,2,.6],handcart:[1.4,1.1,0,.598],roadster:[2,.55,1.076,.384]}[key];
}
export function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function circuit(x,z,n,clockwise,left){
  const nodes=[];
  for(let i=0;i<n;i++)nodes.push([x+100*i,z]);
  for(let i=0;i<n;i++)nodes.push([x+100*n,z+100*i]);
  for(let i=0;i<n;i++)nodes.push([x+100*(n-i),z+100*n]);
  for(let i=0;i<n;i++)nodes.push([x,z+100*(n-i)]);
  if(!clockwise)nodes.reverse();
  const points=[],gates=[],stops=[],side=left?-1:1;
  let length=0;
  function add(x,z){
    const prev=points.at(-1);
    if(prev)length+=Math.hypot(x-prev.x,z-prev.z);
    points.push({x,z,d:length});
  }
  const N=nodes.length;
  for(let i=0;i<N;i++){
    const [ax,az]=nodes[(i+N-1)%N],[bx,bz]=nodes[i],[cx,cz]=nodes[(i+1)%N];
    const u=(bx-ax)/100,v=(bz-az)/100,p=(cx-bx)/100,q=(cz-bz)/100;
    const d=side*2.34;
    const entry=length;
    // Intersection of the offset lane centrelines. Tangent circular corners.
    const turn=u*q-v*p;
    const X=bx-(v+(turn?q:0))*d,Z=bz+(u+(turn?p:0))*d;
    const radius=turn?15-turn*d:0;
    const inbound=15;
    add(bx-u*inbound-v*d,bz-v*inbound+u*d);
    if(turn){
      for(let j=1;j<=60;j++){
        const a=j*pi/120;
        add(X+radius*(p*(1-Math.cos(a))+u*(Math.sin(a)-1)),
            Z+radius*(q*(1-Math.cos(a))+v*(Math.sin(a)-1)));
      }
    }else add(bx+p*15-q*d,bz+q*15+p*d);
    gates.push({id:bx+','+bz,entry:points[points.length-(turn?61:2)].d,exit:length,turn,main:!!u});
    stops.push({d:length+35,x:bx+50*p-q*d,z:bz+50*q+p*d,a:Math.atan2(q,p)});
    add(bx+85*p-q*d,bz+85*q+p*d);
  }
  // Drop duplicate samples at the boundary of each straight.
  const line=points.filter((p,i)=>!i||p.d>points[i-1].d+1e-7);
  function at(s){
    const d=((s%length)+length)%length;
    let l=0,h=line.length-1;
    while(l+1<h){const mid=(l+h)>>1;if(line[mid].d<=d)l=mid;else h=mid}
    const a=line[l],b=line[h],f=(d-a.d)/(b.d-a.d);
    return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f};
  }
  function sample(s){
    const pt=at(s),a=at(s-.6),b=at(s+.6);
    pt.a=Math.atan2(b.z-a.z,b.x-a.x);
    return pt;
  }
  return {length,gates,stops,line,sample};
}
const caps={1910:7,1955:14,2026:24};
export function town(year=2026,seed=11,count=caps[year]){
  const rand=random(seed),left=year===1910;
  const routes=[circuit(-150,-150,3,false,left),circuit(-50,-50,1,false,left),
    ...[-150,50].flatMap(x=>[-150,50].map(z=>circuit(x,z,1,true,left)))];
  const fleetKeys=roster(year),available=fleetKeys.filter(k=>!['trailer','handcart','roadster','jawa'].includes(k));
  const lots=[],cars=[],locks=new Map();
  let time=0;
  // Assign separate initial blocks. Circuits share nodes, never directed edges.
  const slots=[];
  for(let j=0;j<12;j++)for(const [i,route] of routes.entries()){
    if(j<route.stops.length)slots.push([route,i,j]);
  }
  for(let i=0;i<Math.min(count,slots.length);i++){
    const [route,index,j]=slots[i],key=available[i%available.length];
    const [L,W,B,O]=envelope(key),bus=key==='ro'||key==='crossway',horse=year===1910&&key!=='tourer';
    const extra=horse?4.6:0;
    const link=key==='z25';
    const car={id:i,key,L,W,B,O,route,index,extra,link,bus,horse,style:Math.floor(rand()*6),
      s:route.stops[j].d-7+rand()*8,speed:0,km:0,wait:0,hold:0,maxWait:0,visits:0,
      limit:horse?2.6+rand()*.8:year===1910?5:key==='z25'?4.2:year===1955?6+rand()*2:8+rand()*2.7};
    car.stop=route.stops[(j+1)%route.stops.length].d;
    if(car.stop<car.s)car.stop+=route.length;
    car.nextStop=()=>{car.stop+=route.length};
    car.pose=()=>route.sample(car.s);
    if(link)car.tail=hitch(car);
    cars.push(car);
  }
  const num={1910:10,1955:20,2026:48}[year];
  for(const x of streets)for(const z of [-100,0,100])for(const side of [-1,1])for(const off of [-16,16]){
    lots.push({x:x+side*10.7,z:z+off,a:side>0?pi/2:-pi/2});
  }
  for(let j=lots.length-1;j>0;j--){
    const i=Math.floor(rand()*(j+1));[lots[i],lots[j]]=[lots[j],lots[i]];
  }
  lots.length=num;
  lots.forEach((p,i)=>{
    p.key=fleetKeys[i%fleetKeys.length];p.style=Math.floor(rand()*6);
  });
  const yard=year===1910?null:{key:year===1955?'tudor':'t5',style:3,id:100,service:true,
    pose:()=>depot(time),route:{sample:()=>depot(time+.25)}};
  function step(dt=.05){
    time+=dt;
    if(yard){
      const p=depot(time);
      Object.assign(yard,{s:p.s,speed:p.speed,turn:p.turn,brake:Math.abs(p.speed)<.05,state:p.state});
    }
    const pending=[];
    for(const c of cars){
      const {length,gates}=c.route;
      if(c.lock&&c.s>c.until){locks.delete(c.lock);c.lock=null}
      c.gap=Infinity;c.turn=0;
      if(!c.lock){
        for(const g of gates){
          const diff=((g.entry-c.s)%length+length)%length;
          if(diff>33)continue;
          const gap=diff-5-c.L/2-c.extra;
          c.gap=gap;c.turn=g.turn;
          if(gap<=11)pending.push({c,g,priority:c.wait+(g.main?1.5:0)-gap*.07,exit:c.s+diff+g.exit-g.entry});
        }
      }else c.turn=c.direction;
    }
    pending.sort((a,b)=>b.priority-a.priority||a.c.id-b.c.id);
    for(const {c,g,exit} of pending){
      if(locks.has(g.id))continue;
      locks.set(g.id,c.id);c.lock=g.id;c.direction=g.turn;
      c.until=exit+c.L/2+(c.link?6:0);c.gap=Infinity;
    }
    for(const c of cars){
      const len=c.route.length;
      for(const other of cars)if(c!==other&&other.route===c.route){
        const d=((other.s-c.s)%len+len)%len;
        const space=d-(c.L+other.L)/2-c.extra-(other.link?6:0)-3;
        c.gap=Math.min(c.gap,space);
      }
      if(c.stop-c.s<.045&&c.speed<.3&&c.hold<=0){
        c.hold=c.bus?7:2+c.id%3;c.visits++;c.nextStop();
      }
      const remaining=Math.max(0,Math.min(c.gap,c.stop-c.s));
      const target=c.hold>0?0:Math.min(c.turn?5.1:c.limit,c.limit,Math.sqrt(4*remaining));
      const speed=clamp(target,c.speed-2.6*dt,c.speed+1.52*dt);
      c.vNext=Math.min(speed,remaining/dt);
    }
    for(const c of cars){
      c.brake=c.vNext<c.speed-.001||c.vNext<.05;
      c.speed=c.vNext;c.s+=c.speed*dt;c.km+=c.speed*dt/1000;
      if(c.link)c.tail=hitch(c);
      c.hold=Math.max(0,c.hold-dt);
      c.wait=c.speed<.08?c.wait+dt:0;c.maxWait=Math.max(c.maxWait,c.wait);
    }
  }
  if(yard)Object.assign(yard,{s:0,speed:0,turn:0,brake:true,state:'Hold'});
  return {cars,lots,routes,yard,step,get time(){return time}};
}

// Project a towed axle back onto the drawbar circle. The yaw follows the
// tractor through a corner and returns gradually to its heading.
export function hitch(c){
  const p=c.pose(),arm=c.L/2+.11,draw=3.45;
  const x=p.x-arm*Math.cos(p.a),z=p.z-arm*Math.sin(p.a);
  const a=c.tail?Math.atan2(z-c.tail.z,x-c.tail.x):p.a;
  return {x:x-draw*Math.cos(a),z:z-draw*Math.sin(a),a};
}
export function bodies(sim){
  const result=[];
  for(const c of sim.cars){
    const p=c.pose();
    result.push({...p,L:c.L+c.extra,W:c.W,x:p.x+c.extra*.5*Math.cos(p.a),z:p.z+c.extra*.5*Math.sin(p.a),id:c.id});
    if(c.link)result.push({...c.tail,L:3.9,W:1.86,id:c.id});
  }
  if(sim.yard){
    const [L,W]=envelope(sim.yard.key);
    result.push({...sim.yard.pose(),L,W,id:sim.yard.id});
  }
  for(const [i,p] of sim.lots.entries()){
    const [L,W]=envelope(p.key);
    result.push({...p,L,W,id:-i-1});
  }
  return result;
}
export function intersects(a,b){
  const x=a.x-b.x,z=a.z-b.z;
  if(x*x+z*z>((a.L+b.L+a.W+b.W)/2)**2)return false;
  for(const q of [a.a,b.a]){
    const u=Math.cos(q),v=Math.sin(q),A=Math.abs(Math.cos(a.a-q)),B=Math.abs(Math.cos(b.a-q));
    const C=Math.abs(Math.sin(a.a-q)),D=Math.abs(Math.sin(b.a-q));
    if(2*Math.abs(x*u+z*v)>=a.L*A+b.L*B+a.W*C+b.W*D)return false;
    if(2*Math.abs(z*u-x*v)>=a.L*C+b.L*D+a.W*A+b.W*B)return false;
  }
  return true;
}

// Separate service yard north of the main road. The rear axle follows
// three tangent 60-degree arcs with a gear change between each pair.
// The van then backs into a loading bay and pulls back onto the approach.
export function depot(t){
  const radius=5.8,angle=Math.PI/3;
  let x=0,z=0,a=0,s=0,speed=0,turn=0,state='Hold';
  const leg=(start,seconds,d,change,label)=>{
    const f=clamp((t%84-start)/seconds,0,1);
    if(!f)return;
    const u=f*f*(3-2*f),step=change*u;
    if(f<1){speed=d*6*f*(1-f)/seconds;turn=Math.sign(change*d);state=label}
    if(change){
      x+=d/change*(Math.sin(a+step)-Math.sin(a));
      z+=d/change*(Math.cos(a)-Math.cos(a+step));
    }else{x+=Math.cos(a)*u*d;z+=Math.sin(a)*u*d}
    a+=step;s+=d*u;
  };
  for(let i=0;i<3;i++)leg(5*i,4,radius*angle*(i===1?-1:1),-angle,'Three-point turn');
  leg(15,7,16,0,'Approach');
  leg(23,6,-radius*Math.PI/2,Math.PI/2,'Back into bay');
  leg(35,6,radius*Math.PI/2,-Math.PI/2,'Leave bay');
  for(let i=0;i<3;i++)leg(42+5*i,4,radius*angle*(i===1?-1:1),angle,'Three-point turn');
  leg(57,7,16,0,'Return');
  // Two opposite reverse arcs shift the van into a parallel space.
  for(const [start,sign,side] of [[65,-1,1],[69,-1,-1],[76,1,1],[80,1,-1]])
    leg(start,3.75,sign*radius*.74,side*.74,'Parallel parking');
  return {x:x+104,z:z-176,a,s,speed,state,turn};
}
