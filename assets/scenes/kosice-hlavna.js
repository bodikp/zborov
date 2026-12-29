import {squareEdges,crossingStreets} from './kosice-ends.js';
import {fountainGarden,slattedBench} from './kosice-park.js';
// 2026 extension. The comparison scene keeps its original extent and camera set.
import {formalBed} from '../vegetation/formal-bed.js';
import {observed,mappedLevels,terraces as tables} from '../../places/sk/localities/kosice/hlavna-fronts.js';
import {streetBays,churchFront} from './kosice-bays.js';
import {gatePaving,lowerGate} from './kosice-gate.js';
import {zodiacFountain} from './kosice-zodiac.js';
import {immaculata} from './kosice-immaculata.js';
import {fountainSpray,poolRipples} from '../architecture/fountain-spray.js';
import {seats,canopy} from '../architecture/cafe.js';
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

const plots=plan.beds.map(b=>formalBed(b,streetLevel));
export function streetLawn(x,z){
  for(const plot of plots){
    if(plot.flowers)continue;
    const height=plot.height(x,z,.17);
    if(height!==undefined)return {height,cover:'lawn',cut:.83};
  }
  return {height:streetLevel(z)};
}

// Only turn the wall at an exposed mapped end. A short gap may be
// an alley or a setback. Do not close it with another invented house.
function exposedEnd(row){
  const gaps=row.line.map(([x,z],i)=>Math.min(...plan.fronts.filter(p=>p.way!==row.way)
    .map(({line})=>Math.hypot(line[1-i][0]-x,line[1-i][1]-z))));
  if(['48','49','21','24'].includes(row.address)||Math.max(...gaps)<2.2)return 0;
  return gaps[0]>gaps[1]?-1:1;
}
// Visible wing lengths at the square and the side street beside 108.
// Distances to the first turn in the mapped outline, in metres.
const returns=new Map([[48287009,26.95],[48941720,41.58],[48358548,20.4],[47702248,33.9]]);
const washes=[0xe8d7ae,0xd9b599,0xd9c8aa,0xebd8c5,0xe9e1ca,0xb9bba6,0xdebb85,0xd3bfac];
export function streetSpec(row){
  const {way,address,line,type,bays,tile,refs}=row;
  const twin=way===48379555;
  const church=twin||way===48358523;
  const local=church?{levels:twin?4:3,shops:0,shop:false,hoods:null,depth:twin?43:39,
    storey:twin?4.11:4.07,paint:twin?0xc8b59d:0xe2cba9,trim:twin?0xded0b9:0xf0e5ce,
    roof:twin?0x766055:0x726962,sheet:true,church:true,twin}:observed[address];
  const levels=local?.levels??mappedLevels[address]??row.levels;
  const ground=levels===2?4.23:4.49;
  const storey=clamp((row.eave-ground-.62)/(levels-1),3.1,5.3);
  const rise=clamp(row.ridge-ground-storey*(levels-1)-.62,1.25,6.7);
  const base=streetLevel((line[0][1]+line[1][1])/2);
  return {id:'ke-hlavna-'+way,line,type,address,returnWall:exposedEnd(row),recessed:true,bays,levels,ground,storey,base,plinth:.65,
    pitch:Math.atan(rise/7)*180/Math.PI,depth:returns.get(way)??14,seed:way%997,refs,
    paint:washes[way%washes.length],sheet:!tile,roof:tile?0x995037:0x66615c,
    hoods:way%4?'flat':'pediment',arcade:way%7===0,shop:true,balcony:type==='tenement'&&way%3===0,
    awning:way%5?null:0x875544,joinery:way%2?0x4e3931:0x374945,...(local?{arcade:false,balcony:false,portal:false,awning:null,...local}:{})};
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
function streets(b,spray,zodiac){
  b.part('sk.kosice.hlavna.paving');
  for(const [start,end] of [[-860,-109],[91,464]]){
    for(let z=start;z<end;z+=2){
      if((z>=133&&z<143)||(z>=159&&z<169))continue;
      const pt=(side,v)=>[44+v*.35+side,streetLevel(v),v],next=Math.min(end,z+2);
      b.quad('graniteSetts',0xb6aba0,pt(-115,z),pt(-115,next),pt(115,next),pt(115,z));
    }
  }
  crossingStreets(b,streetLevel);
  gatePaving(b,streetLevel);
  lowerGate(b,streetLevel);
  immaculata(b,streetLevel);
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
    const trackBase=line[0][1] < -740 ? .059 : .012;
    tramTrack(lifted(z=>streetLevel(z)+trackBase),dense,1.435);
    for(let i=1;i<dense.length;i++){
      const [x,z]=dense[i-1],[X,Z]=dense[i],w=Math.hypot(X-x,Z-z);
      const point=(u,v,k)=>[u+(-Z+z)*k/w,streetLevel(v)+trackBase-.006,v+(X-x)*k/w];
      for(const side of [-1,1]){
        const a=side*1.1,c=side*1.26;
        b.quad('bandStone',0xc1b29e,point(x,z,a),point(X,Z,a),point(X,Z,c),point(x,z,c));
      }
    }
  }
  plots.forEach((plot,i)=>{
    b.part('sk.kosice.hlavna.bed.'+plan.beds[i].way);
    plot.draw(b);
  });
  // Thin dressing at the stone and lawn boundary; break up the
  // unmodulated grass at kerb height with small irregular clumps.
  for(const {way,outline,flowers} of plan.beds){
    b.part('sk.kosice.hlavna.bed.'+way);
    outline.forEach(([x,z],i)=>{
      const [X,Z]=outline[(i+1)%outline.length],width=Math.hypot(X-x,Z-z);
      if(width<.075)return;
      const point=wall(x,z,Math.atan2(Z-z,X-x));
      const f=elevation(b,(u,h,v)=>{
        const [a,,c]=point(u,0,v);
        return [a,streetLevel(c)+h+(flowers?.21:.115),c];
      });
      const n=Math.ceil(width/.94);
      for(let j=0;j<n;j++){
        f.box('bandStone',j%4?0xb6aa96:0xa79e8d,width*(j+.5)/n,-.059,0,width/n-.009,.153,.114);
        for(let k=0;k<6;k++){
          const a=way+j*17+k*37+i*103,u=width*(j+(k+.5)/6)/n;
          const r=.036+.023*Math.cos(a*7);
          f.quad('leaf',k%2?0x626632:0x828443,[u-r,-.01,-.08],[u+r,-.01,-.08],
            [u+.04,.048+r,-.07],[u-.015,.037,-.08],.42);
        }
      }
    });
  }
  // Potted evergreens flank the stage door, away from the open centre.
  b.part('sk.kosice.hlavna.garden.urns');
  for(const x of [-6.7,-4.8,4.8,6.7]){
    const [u,,v]=wall(-12.3,-149,-.322)(x,0,-51.55);
    streetUrn(lifted(()=>streetLevel(v)),u,v,.94,true);
  }
  const [pool,round]=plan.water;
  b.part('sk.kosice.hlavna.fountain.0');
  surface(b,pool,'glass',0x578987,.394,true);
  pool.forEach(([x,z],j)=>{
    const [X,Z]=pool[(j+1)%pool.length],w=Math.hypot(X-x,Z-z);
    const f=elevation(b,wall(x,z,Math.atan2(Z-z,X-x)));
    f.box('bandStone',0xc9bca7,w/2,.245,0,w+.1,.565,.36);
  });
  const water=zodiacFountain(b,round,streetLevel,zodiac);
  singingFountain(b,spray);
  gardens(b);
  terraces(b);
  b.part('sk.kosice.hlavna.paving');
  // Narrow dressed borders on the two continuous walks.
  for(const {line:[[x,z],[X,Z]]} of plan.fronts){
    const f=wall(x,z,Math.atan2(Z-z,X-x)),width=Math.hypot(X-x,Z-z);
    for(const [offset,w,y,material,color] of [[0,2.65,.025,'paving',0xcac0ad],[2.65,.18,.029,'bandStone',0x857968],
      [2.83,.22,.013,'graniteSetts',0x655e5a],[3.05,.09,.018,'bandStone',0xc0b199]]){
      const point=(u,d,lift=0)=>{const p=f(u,0,d);p[1]=streetLevel(p[2])+y+lift;return p};
      for(let u=0;u<width;u+=1.25){
        const v=Math.min(width,u+1.25);
        // Darker margin next to the plinth and fine recessed joints
        // between individual lengths of curb.
        const end=offset+w,wear=.89+.094*Math.sin(x*2+z+u*4.31);
        const tone=offset?[wear,wear,wear+.024,wear+.024]:[.63,.96,.98,.68];
        b.quad(material,color,point(u,offset),point(u,end),point(v,end),point(v,offset),tone);
        if(offset&&v-u>.02)b.quad('bandStone',0x5e574f,point(u,offset,.003),point(u,end,.003),
          point(u+.011,end,.003),point(u+.011,offset,.003));
      }
      if(offset===2.83){
        for(let u=1.31;u<width-.65;u+=8.65){
          const panel=(a,c,m,color,h)=>b.quad(m,color,point(a,offset,h),point(a,offset+w,h),
            point(c,offset+w,h),point(c,offset,h));
          panel(u,u+.57,'metal',0x272821,.011);
          for(let j=0;j<10;j++)panel(u+j*.057,u+j*.057+.025,'metal',0x746f65,.017);
        }
      }
    }
  }
  return [.394,water];
}

// Dated terrace photographs constrain the presence of seating only.
// Keep the centreline of the pedestrian route and mapped rails open.
function terraces(b){
  for(const {address,line:[[x,z],[X,Z]]} of plan.fronts){
    if(!tables[address])continue;
    const axis=wall(x,z,Math.atan2(Z-z,X-x));
    b.part('sk.kosice.hlavna.terrace.'+address);
    // KE-WM-20756879 shows three touching parasols at 22. Keep the
    // seating on one platform with a clear longitudinal path outside.
    if(address==='22'){
      const frame=(u,h,v)=>{
        const [X,,Z]=axis(u,0,v);
        return [X,streetLevel(Z)+h,Z];
      };
      const deck=elevation(b,frame);
      deck.box('boards',0x503b2b,6.82,.016,2.56,11.69,.138,3.292);
      for(let j=-40;j<=40;j++)deck.box('boards',j%2?0x836348:0x90694c,
        6.82+j*.144,.094,2.56,.138,.026,3.292);
      for(const [i,u] of [1.98,5.107,8.532,11.66].entries()){
        deck.box('boards',0x48392d,u,.369,4.021,1.814,.578,.352);
        for(let k=0;k<5;k++)
          deck.box('boards',0x77543c,u,.159+.113*k,4.208,1.844,.102,.047);
        for(const s of [-1,1])deck.box('metal',0x42372c,u+s*.748,.383,4.241,.053,.568,.027);
        bed(b,(x,y,z)=>frame(u+x,.649+y*.733,4.025+z*.65),'ke-22-box-'+i,'bank',{shoots:154});
      }
    }
    for(const [u,d] of tables[address]){
      const level=streetLevel(axis(u,0,d)[2]);
      const frame=(a,h,c)=>axis(a+u,h+level,c+d);
      const f=elevation(b,frame);
      if(address!=='22'){
        f.box('boards',0x544337,0,.019,0,2.78,.14,2.54);
        for(let j=-9;j<=9;j++)f.box('boards',j%2?0x84644a:0x795941,j*.145,.092,0,.14,.022,2.54);
      }
      seats(b,frame,0);
      if(!['24','85','97'].includes(address))
        canopy(f,0,address==='22'?0xd8b48b:address==='101'?0xe5bd6b:0xf8eed7);
      for(const s of [-1,1]){
        f.box('ceramic',0xeee4d4,.39*s,.946,.19,.085,.131,.084);
        f.box('metal',0xbcc2bb,.39*s,.883,.19,.145,.012,.135);
        f.pane('boards',0x482f21,.39*s,.984,.235,.069,.014);
      }
    }
  }
}

// A still summer display (KE-WM-198028129…141). The nozzle plate is level
// even though the paving rises at the north end of the pool.
function singingFountain(b,spray){
  const point=wall(1.15,-108.66,-.32);
  const f=elevation(b,point);
  const water=.394;
  b.part('sk.kosice.hlavna.fountain.0.grilles');
  for(let i=-10;i<=10;i++){
    f.box('metal',0x555e5e,0,water+.007,i,9.79,.045,.112);
    for(const s of [-1,1])f.box('metal',0x99acac,4.82*s,water+.024,i,.3,.06,.25);
  }
  for(let i=-4;i<=4;i++)f.box('metal',0x87918d,i,water+.034,0,.057,.045,20.24);
  function jet(x,z,h,dx,dz,r,centre=false){
    const [X,,Z]=point(x,0,z);
    turn(b,X,Z,[[water,.123],[water+.152,.09,0x465354,'metal'],[water+.18,.065,0x97ccd4,'glass']],8);
    // A thin, tapering parabolic stream, faceted so it catches side light.
    const p=(t,k)=>{
      const a=k*Math.PI/2,w=r*(1-.48*t);
      return [x+t*dx+w*Math.cos(a),water+.18*(1-t)+4*t*(1-t)*h,z+t*dz+w*Math.sin(a)];
    };
    for(let i=0;i<16;i++)for(let k=0;k<4;k++){
      const a=i/16,c=(i+1)/16;
      f.quad('glass',k%2?0xc2dbda:0x87b8c4,p(a,k),p(a,k+1),p(c,k+1),p(c,k));
    }
    // Use the same ballistic paths in the still and moving views.
    const seed=34*x+53*z+h;
    const count=Math.ceil(54+28*h+(centre?74*h:0));
    for(let j=0;j<count;j++){
      const t=(j+.5)/count,a=seed+2.4*j;
      const spread=(.08+(centre?.51:.34)*Math.abs(Math.sin(7*a)))*Math.sqrt(h);
      const start=point(x+r*Math.sin(a),water+.18,z+r*Math.cos(a));
      const end=point(x+dx+spread*Math.cos(a),water,z+dz+spread*Math.sin(a));
      spray.drop(start,end,h*(1+.115*Math.cos(23*a)),t,(centre?.017:.009)+.008*Math.sin(7*a)**2,a,
        j%4?0xd1e4e7:0x9bbac2);
    }
    // Secondary splashes travel out from impact. The foam breaks up the
    // reflection at impact while leaving the grilles visible.
    for(let j=0;j<32;j++){
      const a=seed+2.4*j,k=.16+.103*Math.sin(4*a);
      const cx=x+dx,cz=z+dz;
      const edge=(t,r)=>[cx+r*Math.cos(t),water+.017,cz+r*Math.sin(t)];
      f.quad('glass',j%3?0xb5ced0:0x89aead,[cx,water+.018,cz],edge(a,k),
        edge(a+.18,k*.97),edge(a+.34,k*.79));
      const v=point(cx,water+.18,cz);
      spray.drop(v,point(cx+2*k*Math.cos(a),water,cz+2*k*Math.sin(a)),.06+k*.36,
        (j+.5)/32,.014,a,0xd9edec);
    }
  }
  b.part('sk.kosice.hlavna.fountain.0.spray');
  for(const s of [-1,1])for(let j=-9;j<=9;j++){
    jet(s*4.53,j,1.4+.88*Math.cos(j*.71),-s*2.2,.14,.036);
    if(j%2===0)jet(s*2.9,j,2.8+.87*Math.cos(j*.59),-s*.79,.45,.043);
  }
  for(let i=-4;i<=4;i++){
    jet(.05,i*2,6.65-Math.abs(i)*1.14,.25,.34,.079,true);
    for(const s of [-1,1])jet(s*.91,i*2,4.3-Math.abs(i)*.7,s*.38,-.35,.047);
  }
}

// Use the shared flowering bank and clipped hedge along the inside of the
// garden edges. Leave the paved centre and both approaches to the pool open.
function gardens(b){
  const axis=wall(-12,-149,-.322);
  for(const s of [-1,1]){
    for(const [x,z,count,form] of [[16,27,5,'hedge'],[10,22,3,'bank'],[4,-52,2,'bank'],
      [5,-72,6,'hedge']]){
      for(let i=0;i<count;i++){
        const [X,,Z]=axis(s*x,0,z+i*2.1*Math.sign(z));
        const p=wall(X,Z,1.249),id='ke-garden-'+s+'-'+z+'-'+i;
        b.part('sk.kosice.hlavna.garden.'+id);
        bed(b,(u,h,v)=>p(u,streetLevel(Z)+.135+h,v),id,form,{shoots:154});
      }
    }
    b.part('sk.kosice.hlavna.garden.benches');
    for(const z of [20,24,29,34,39]){
      const [x,,v]=axis(s*9.5,0,z);
      slattedBench(b,x,streetLevel(v),v,-.322-s*Math.PI/2);
    }
  }
  fountainGarden(b,streetLevel);
}

export function extendHlavna({layer,park,placed}){
  let spray,zodiac,levels;
  const garden=layer('Hlavná · park',b=>{
    spray=fountainSpray(b);
    zodiac=fountainSpray(b,'zodiacSpray');
    levels=streets(b,spray,zodiac);
  });
  spray.attach(garden);
  zodiac.attach(garden);
  poolRipples(garden,levels);
  layer('Divadlo',buildTheatre).userData.assetId=theatreId;
  layer('Námestia',b=>squareEdges(b,plan.context,streetLevel));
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
        if(front.church)churchFront(b,front,front.twin);
        else streetBays(b,front);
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
  plantTrees(park,plan.trees,0,i=>{
    const z=plan.trees[i][1];
    if(z< -760||z>270)return 7.2+(i*7%13)*.45;
    return (z<-110&&z>-303?8.4:5.2)+(i*7%13)*.29;
  },placed);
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
