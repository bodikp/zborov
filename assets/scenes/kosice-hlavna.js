// 2026 extension. The comparison scene keeps its original extent and camera set.
import {shopWindows} from './hlavna.js';
import {weathered} from '../architecture/wall-weathering.js';
import {urbanLayers} from './kosice.js';
import * as T from 'three';
import plan from '../../worlds/sk/kosice/2026/placements.json' with {type:'json'};
import {frontage,plantTrees} from './urban.js';
import {streetLamp} from '../architecture/street-lamp.js';
import {tramTrack} from '../architecture/tram-track.js';
import {wall,elevation,turn,hip} from '../architecture/stonework.js';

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
  101:{levels:2,bays:6,paint:0xe4ce94,balcony:true},
  105:{levels:2,bays:3,shops:2,arcade:true,paint:0xd6ded9,trim:0xe9e9e5},
  106:{levels:2,bays:3,paint:0xe9dcbd,roof:0x858275},
  108:{levels:3,bays:10,paint:0xe9b286,trim:0xf5e2bf,returnWall:-1,hoods:'pediment'},
  115:{levels:2,bays:11,paint:0xeee4ce,balcony:true}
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
function surface(b,line,mat,tint,lift){
  const p=line.map(([x,z])=>[x,streetLevel(z)+lift,z]);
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
  for(const [i,path] of plan.water.entries()){
    b.part('sk.kosice.hlavna.fountain.'+i);
    surface(b,path,'glass',0x578987,.32);
    path.forEach(([x,z],j)=>{
      const [X,Z]=path[(j+1)%path.length],w=Math.hypot(X-x,Z-z);
      const f=elevation(b,wall(x,z,Math.atan2(Z-z,X-x)));
      f.box('bandStone',0xc9bca7,w/2,streetLevel((z+Z)/2)+.23,0,w+.1,.46,.36);
    });
  }
  // Narrow dressed borders on the two continuous walks.
  for(const {line:[[x,z],[X,Z]]} of plan.fronts){
    const f=wall(x,z,Math.atan2(Z-z,X-x)),width=Math.hypot(X-x,Z-z);
    for(const [offset,w,y,material,color] of [[0,2.65,.025,'paving',0xcac0ad],[2.65,.18,.029,'bandStone',0x857968]]){
      const point=(u,d)=>{const p=f(u,0,d);p[1]=streetLevel(p[2])+y;return p};
      for(let u=0;u<width;u+=1.25){
        const v=Math.min(width,u+1.25);
        b.quad(material,color,point(u,offset),point(u,offset+w),point(v,offset+w),point(v,offset));
      }
    }
  }
}

// Temporary shell on the mapped theatre plan. The south front looks towards the fountain.
function theatre(b){
  b.part('sk.kosice.hlavna.theatre');
  const colour=0xe4dbc6,stone=0xc5b89d,bronze=0x52605c;
  const origin=wall(-12,-149,-Math.PI*.115);
  const pt=(u,h,d)=>origin(u,h+streetLevel(-170),d);
  const f=elevation(b,pt);
  f.box('render',colour,0,9,-24,30,19,48);
  hip(f,'standing',bronze,0,-24,31,49,18.5,5,11);
  for(const side of [-1,1]){
    const g=elevation(b,(u,y,v)=>pt(side*(15+v),y,-24-side*u));
    for(let j=-5;j<=5;j++){
      const x=j*4.18;
      g.arch('glass',0x374146,x,1,.1,2.45,4.4,1.15,.21,stone,false);
      g.arch('glass',0x3b4240,x,8,.11,2.1,5.1,1,.23,stone,false);
      g.box('skim',colour,x+1.8,10,.21,.59,15,.64);
    }
    for(const y of [6,7,14,17.8])g.box('bandStone',stone,0,y,.18,48,.45,.79);
  }
  for(let j=-2;j<=2;j++){
    const x=j*4.4;
    f.arch('boards',0x45362f,x,.08,.14,3.23,5.6,1.59,.28,stone,false);
    f.arch('glass',0x364345,x,7.55,.18,3,7,1.48,.22,stone,false);
  }
  for(let j=-3;j<=3;j++){
    const x=j*4.4;
    f.box('bandStone',stone,x,3,1.9,1.21,6,1.5);
    f.box('skim',colour,x,11.7,1.9,.94,9.7,1.02);
    for(const y of [6.5,7,16,16.6])f.box('skim',colour,x,y,1.9,1.68,.36,1.8);
  }
  for(const y of [6.1,16.7,18])f.box('bandStone',stone,0,y,1.2,31,.55,4.25);
  for(const side of [-1,1]){
    f.box('render',colour,side*12.1,18,-3,6,6,7);
    hip(f,'standing',bronze,side*12.1,-3,6.5,7.5,21,3,1);
  }
  const [x,y,z]=pt(0,0,-10);
  turn(b,x,z,[[18,8],[22,8,bronze],[23,8.4,bronze],[26,7,bronze],[29,4,bronze],[30,1,bronze],[34,.1,bronze]]
    .map(([h,r,c])=>[y+h,r,c,'standing']),24);
}
export function extendHlavna({layer,park,placed}){
  layer('Hlavná · park',streets);
  layer('Divadlo',theatre);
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
        if(front.shop&&!front.arcade&&!front.portal)shopWindows(b,front);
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
