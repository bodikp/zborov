// 2026 extension. The comparison scene keeps its original extent and camera set.
import {shopWindows} from './hlavna.js';
import {weathered} from '../architecture/wall-weathering.js';
import {urbanLayers} from './kosice.js';
import * as T from 'three';
import plan from '../../worlds/sk/kosice/2026/placements.json' with {type:'json'};
import {buildTheatre,theatreId} from '../architecture/ke-theatre.js';
import {bed,frontage,plantTrees} from './urban.js';
import {streetUrn} from '../architecture/street-urn.js';
import {streetLamp} from '../architecture/street-lamp.js';
import {tramTrack} from '../architecture/tram-track.js';
import {wall,elevation,turn} from '../architecture/stonework.js';

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
const profile=plan.profile.map(([z],i,all)=>{
  const samples=all.slice(Math.max(0,i-2),i+3).map(p=>p[1]).sort((a,b)=>a-b);
  return samples[Math.floor(samples.length/2)];
});
// Ease the smoothed longitudinal profile onto the two edges of the level study.
export function streetLevel(z){
  const f=clamp((z-plan.profile[0][0])/10,0,profile.length-1),i=Math.floor(f);
  const v=T.MathUtils.lerp(profile[i],profile[Math.min(i+1,profile.length-1)],f-i);
  return (v-207.75)*clamp(Math.max(-109-z,z-91)/35,0,1);
}

// Photo-specific exceptions. The survey gives a roof envelope, not a storey count.
const observed={
  7:{levels:2,bays:7,paint:0xeee9e1,portal:true,balcony:true,shop:false,hoods:'flat'},
  85:{levels:2,bays:5,paint:0xe2a47a,hoods:'pediment',joinery:0x79462e},
  87:{levels:3,bays:2,paint:0xe5c679,trim:0x9e5141,hoods:null},
  101:{levels:2,balcony:true,
    bays:5,paint:0xcbbe83,accent:0xe0cf94,balconyDepth:.67,roofLights:3,hoods:null,roundBays:[2],sashColour:0xeee9da},
  105:{levels:2,bays:3,shops:2,paint:0xd6ded9,trim:0xe9e9e5,
    arcade:false,archBays:[1],centres:[.18,.39,.76],frieze:true,hoods:"flat",sheet:false,roof:0x924834,joinery:0x583f31},
  106:{levels:2,paint:0xe9dcbd,
    bays:4,shops:2,centres:[.15,.34,.66,.85],sashWidth:1.01,sashColour:0x815536,returnWall:1,hoods:null,arcade:false,roof:0x939a9e},
  108:{levels:3,bays:10,paint:0xe9b286,trim:0xf5e2bf,returnWall:-1,
    turret:true,accent:0xc07650,portal:false,hoods:"flat",arcade:false,roof:0x514c50,joinery:0x784838},
  115:{levels:2,bays:11,balcony:true,
    roundBays:[4,5,6],roofLights:9,portal:false,arcade:false,shops:7,hoods:"flat",paint:0xebe3d6,trim:0xd4c5ad}
};
const washes=[0xe8d7ae,0xd9b599,0xd9c8aa,0xebd8c5,0xe9e1ca,0xb9bba6,0xdebb85,0xd3bfac];
export function streetSpec(row){
  const {way,address,line,type,bays,tile,refs}=row;
  const local=observed[address],levels=local?.levels??row.levels;
  const ground=levels===2?4.23:4.49;
  const storey=clamp((row.eave-ground-.62)/(levels-1),3.1,5.3);
  const rise=clamp(row.ridge-ground-storey*(levels-1)-.62,1.25,6.7);
  const base=streetLevel((line[0][1]+line[1][1])/2);
  return {id:'ke-hlavna-'+way,line,type,bays,levels,ground,storey,base,plinth:.65,
    pitch:Math.atan(rise/7)*180/Math.PI,depth:14,seed:way%997,refs,
    paint:washes[way%washes.length],sheet:!tile,roof:tile?0x995037:0x66615c,
    hoods:way%4?'flat':'pediment',arcade:way%7===0,shop:true,balcony:type==='tenement'&&way%3===0,
    awning:way%5?null:0x875544,joinery:way%2?0x4e3931:0x374945,...local};
}
function surface(b,line,mat,tint,lift,level=false){
  const p=line.map(([x,z])=>[x,(level?0:streetLevel(z))+lift,z]);
  const loop=line.map(([x,z])=>new T.Vector2(x,z));
  for(const [i,j,k] of T.ShapeUtils.triangulateShape(loop,[]))b.quad(mat,tint,p[i],p[k],p[j],p[j]);
  for(let i=0;i<p.length;i++){
    const a=p[i],c=p[(i+1)%p.length];
    b.quad('bandStone',0x988973,a,c,[c[0],c[1]-.48,c[2]],[a[0],a[1]-.48,a[2]]);
  }
}
function streets(b){
  b.part('sk.kosice.hlavna.paving');
  for(const [start,end] of [[-860,-109],[91,370]]){
    for(let z=start;z<end;z+=2){
      const pt=(side,v)=>[44+v*.35+side,streetLevel(v),v],next=Math.min(end,z+2);
      b.quad('graniteSetts',0xb6aba0,pt(-115,z),pt(-115,next),pt(115,next),pt(115,z));
    }
  }
  const lifted=height=>({
    quad:(mat,tint,a,c,d,e,...opts)=>{
      const p=([x,y,z])=>[x,y+height(z),z];
      b.quad(mat,tint,p(a),p(c),p(d),p(e),...opts);
    }
  });
  b.part('sk.kosice.hlavna.lamps');
  for(const [x,z] of plan.lamps)streetLamp(lifted(()=>streetLevel(z)),x,z,4.84);
  b.part('sk.kosice.hlavna.tracks');
  for(const line of plan.rails){
    const dense=[line[0]];
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[X,Z]=line[i],n=Math.ceil(Math.hypot(X-x,Z-z)/1.6);
      for(let j=1;j<=n;j++)dense.push([x+(X-x)*j/n,z+(Z-z)*j/n]);
    }
    tramTrack(lifted(z=>streetLevel(z)+.012),dense,1.435);
    for(let i=1;i<dense.length;i++){
      const [x,z]=dense[i-1],[X,Z]=dense[i],w=Math.hypot(X-x,Z-z);
      const point=(u,v,k)=>[u+(-Z+z)*k/w,streetLevel(v)+.006,v+(X-x)*k/w];
      for(const side of [-1,1]){
        const a=side*1.1,c=side*1.26;
        b.quad('bandStone',0xc1b29e,point(x,z,a),point(X,Z,a),point(X,Z,c),point(x,z,c));
      }
    }
  }
  for(const {way,flowers,outline} of plan.beds){
    b.part('sk.kosice.hlavna.bed.'+way);
    surface(b,outline,'turf',flowers?0x797e39:0x819346,flowers?.21:.115);
  }
  // Potted evergreens flank the stage door, away from the open centre.
  b.part('sk.kosice.hlavna.garden.urns');
  for(const x of [-6.7,-4.8,4.8,6.7]){
    const [u,,v]=wall(-12.3,-149,-.322)(x,0,-51.55);
    streetUrn(lifted(()=>streetLevel(v)),u,v,.94,true);
  }
  for(const [i,path] of plan.water.entries()){
    b.part('sk.kosice.hlavna.fountain.'+i);
    surface(b,path,'glass',0x578987,i?.32:.394,!i);
    path.forEach(([x,z],j)=>{
      const [X,Z]=path[(j+1)%path.length],w=Math.hypot(X-x,Z-z);
      const f=elevation(b,wall(x,z,Math.atan2(Z-z,X-x)));
      f.box('bandStone',0xc9bca7,w/2,i?streetLevel((z+Z)/2)+.23:.245,0,w+.1,i?.46:.565,.36);
    });
  }
  singingFountain(b);
  gardens(b);
  // Narrow dressed borders on the two continuous walks.
  for(const {line:[[x,z],[X,Z]]} of plan.fronts){
    const f=wall(x,z,Math.atan2(Z-z,X-x)),width=Math.hypot(X-x,Z-z);
    for(const [offset,w,y,material,color] of [[0,2.65,.025,'paving',0xcac0ad],[2.65,.18,.029,'bandStone',0x857968],
      [2.83,.22,.013,'graniteSetts',0x655e5a],[3.05,.09,.018,'bandStone',0xc0b199]]){
      const point=(u,d)=>{const p=f(u,0,d);p[1]=streetLevel(p[2])+y;return p};
      for(let u=0;u<width;u+=1.25){
        const v=Math.min(width,u+1.25);
        b.quad(material,color,point(u,offset),point(u,offset+w),point(v,offset+w),point(v,offset));
      }
    }
  }
}

// A still summer display (KE-WM-198028129…141). The nozzle plate is level
// even though the paving rises at the north end of the pool.
function singingFountain(b){
  const point=wall(1.15,-108.66,-.32);
  const f=elevation(b,point);
  const water=.394;
  b.part('sk.kosice.hlavna.fountain.0.grilles');
  for(let i=-10;i<=10;i++){
    f.box('metal',0x555e5e,0,water+.007,i,9.79,.045,.112);
    for(const s of [-1,1])f.box('metal',0x99acac,4.82*s,water+.024,i,.3,.06,.25);
  }
  for(let i=-4;i<=4;i++)f.box('metal',0x87918d,i,water+.034,0,.057,.045,20.24);
  function jet(x,z,h,dx,dz,r){
    const [X,,Z]=point(x,0,z);
    turn(b,X,Z,[[water,.123],[water+.152,.09,0x465354,'metal'],[water+.18,.065,0x97ccd4,'glass']],8);
    // A thin, tapering parabolic stream, faceted so it catches side light.
    const p=(t,k)=>{
      const a=k*Math.PI/2,w=r*(1-.48*t);
      return [x+t*dx+w*Math.cos(a),water+.18+4*t*(1-t)*h,z+t*dz+w*Math.sin(a)];
    };
    for(let i=0;i<16;i++)for(let k=0;k<4;k++){
      const a=i/16,c=(i+1)/16;
      f.quad('glass',k%2?0xc2dbda:0x87b8c4,p(a,k),p(a,k+1),p(c,k+1),p(c,k));
    }
    f.box('glass',0xd2ebe8,x+dx,water+.06,z+dz,.19,.07,.19);
  }
  b.part('sk.kosice.hlavna.fountain.0.spray');
  for(const s of [-1,1])for(let j=-9;j<=9;j++){
    jet(s*4.53,j,1.4+.88*Math.cos(j*.71),-s*2.2,.14,.036);
    if(j%2===0)jet(s*2.9,j,2.8+.87*Math.cos(j*.59),-s*.79,.45,.043);
  }
  for(let i=-4;i<=4;i++){
    jet(.05,i*2,6.65-Math.abs(i)*1.14,.25,.34,.079);
    for(const s of [-1,1])jet(s*.91,i*2,4.3-Math.abs(i)*.7,s*.38,-.35,.047);
  }
}

// Use the shared flowering bank and clipped hedge along the inside of the
// garden edges. Leave the paved centre and both approaches to the pool open.
function gardens(b){
  const axis=wall(-12,-149,-.322);
  for(const s of [-1,1]){
    for(const [x,z,count,form] of [[16,27,5,'hedge'],[10,22,3,'bank'],[4,-52,2,'bank'],
      [5,-72,9,'hedge'],[4,-90,2,'bank'],[4,-109,3,'bank']]){
      for(let i=0;i<count;i++){
        const [X,,Z]=axis(s*x,0,z+i*2.1*Math.sign(z));
        const p=wall(X,Z,1.249),id='ke-garden-'+s+'-'+z+'-'+i;
        b.part('sk.kosice.hlavna.garden.'+id);
        bed(b,(u,h,v)=>p(u,streetLevel(Z)+.135+h,v),id,form);
      }
    }
    for(const z of [20,24,29,34,39,-72,-78,-84]){
      const [x,,v]=axis(s*(z>0?9.5:3.35),0,z);
      const p=wall(x,v,-.322-s*Math.PI/2);
      b.part('sk.kosice.hlavna.garden.benches');
      const f=elevation(b,(u,y,d)=>p(u,streetLevel(v)+y,d));
      for(let k=0;k<4;k++){
        f.box('boards',0xe2e0d4,0,.47,.12*k-.18,2.12,.065,.105);
        f.box('boards',0xe2e0d4,0,.61+.117*k,.24+.024*k,2.12,.094,.057);
      }
      for(const u of [-.79,.79]){
        for(const d of [-.2,.2])f.box('metal',0x383d3b,u,.215,d,.064,.55,.07);
        f.box('metal',0x383d3b,u,.44,0,.077,.08,.53);
        f.box('metal',0x383d3b,u,.69,.273,.05,.57,.064);
        f.box('metal',0x383d3b,u,.71,.03,.056,.055,.52);
      }
    }
  }
}

export function extendHlavna({layer,park,placed}){
  layer('Hlavná · park',streets);
  layer('Divadlo',buildTheatre).userData.assetId=theatreId;
  layer('Námestia',b=>{
    for(const {way,line,levels} of plan.context){
      const w=Math.hypot(line[0][0]-line[1][0],line[0][1]-line[1][1]);
      b.part('sk.kosice.context.'+way);
      frontage(b,{id:'ke-context-'+way,line,levels,type:way===51706853?'palace':'plain',
        bays:Math.round(w/3.4),base:streetLevel(line[0][1]),plinth:.75,depth:21,
        paint:0xe2d6b9,roof:0x656568,sheet:true,pitch:19,returnWall:-1});
    }
  });
  for(const [start,end,label] of [[-800,-560,'Maratón'],[-560,-350,'Sever'],[-350,-105,'Divadlo'],[80,280,'Dolná brána']]){
    const rows=plan.fronts.filter(({line})=>{
      const z=(line[0][1]+line[1][1])/2;
      return z>=start&&z<end;
    });
    layer('Hlavná · '+label,b=>{
      for(const row of rows){
        const spec=streetSpec(row);
        b.part('sk.kosice.hlavna.'+row.way);
        // Weathering and shop fittings use a local ground datum, including
        // on the uphill northern block. Share both with the Prešov street.
        const front=frontage(weathered(b,{base:spec.base,spacing:.8}),spec);
        if(front.shop&&!front.arcade)shopWindows(b,front);
        if(row.address==='101'){
          const axis=wall(front.x,front.z,front.angle);
          const p=(u,h,v)=>axis(front.width/2+u,spec.base+front.ground+1.09+h,.85+v);
          elevation(b,p).box('boards',0x693e2f,0,0,0,2.45,.25,.27);
          bed(b,(u,h,v)=>p(u,.12+.63*h,v*.52),'ke-101-balcony','bank');
        }
      }
    });
  }
  const offset=park.children.length;
  plantTrees(park,plan.trees,0,i=>5.2+(i*7%13)*.29,placed);
  for(const tree of park.children.slice(offset))tree.position.y=streetLevel(tree.position.z);
}

// Catalogue collector for just the extra placements. The live view shares the
// cathedral scene's material library, shadow camera and tree layer.
export function extensionScene(options={}){
  const scene=urbanLayers(options);
  const park=new T.Group();
  scene.group.add(park);
  scene.parts.Trees=park;
  extendHlavna({layer:scene.layer,park,placed:options.placed});
  return scene;
}
