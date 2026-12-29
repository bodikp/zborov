import {inscription} from '../architecture/shop-stock.js';
// Sightlines from the two ends of Hlavná. No extension to the walking bounds.
import {ribbonBlock} from '../architecture/ribbon-block.js';
import {wall,elevation,turn} from '../architecture/stonework.js';
import {frontage} from './urban.js';

const blocks={
  27037739:{top:11.1,depth:58,panel:0x393a3b,frame:0x222128,canopy:2.2,glazing:.85,pier:.1},
  1254668136:{top:32.1,depth:14,panel:0xc39d88,frame:0x4c4544,step:3.2,pier:.87},
  48286789:{top:21.8,depth:42,panel:0xb5977a,frame:0x4a4442,glazing:.42,canopy:2.45,step:4.8},
  695651580:{top:23.3,depth:18,panel:0xccc9c1,glazing:.52,pier:.48},
  51706846:{top:16,depth:22,panel:0xdecfb6,pier:.76},
  50178796:{top:15,depth:19,panel:0xc0b6a5,pier:1.2}
};
const fronts={
  51706853:{type:'palace',bays:15,ground:4.1,storey:4.04,paint:0xd6b88a,trim:0xf2dbb2,depth:42,frieze:true},
  27035660:{type:'palace',bays:13,ground:5.5,storey:5.12,paint:0xe2d4b6,depth:17,frieze:true},
  47702254:{bays:14,ground:4.1,storey:3.8,paint:0xd3b19a,depth:10,accent:0xf0d7ae},
  50178677:{bays:4,paint:0xd6b987,depth:11},
  50178673:{bays:4,paint:0xd4c8ab,depth:13},
  50178678:{bays:8,paint:0xceb9a9,depth:12},
  50178674:{bays:8,paint:0xdbc69b,depth:16},
  47702226:{bays:6,ground:3.7,storey:3.38,paint:0xc3ad8a,depth:12},
  47702262:{bays:10,ground:4.23,storey:5.3,paint:0xe8d6b8,depth:20,groundSashes:false,arcade:true},
  48286788:{bays:7,paint:0xe4c89c,depth:16,groundSashes:false,arcade:true}
};

export function squareEdges(b,context,level){
  for(const {way,line,levels} of context){
    const [[x,z],[X,Z]]=line,angle=Math.atan2(Z-z,X-x),base=level(z);
    const width=Math.hypot(X-x,Z-z),local=wall(x,z,angle);
    const point=(u,y,v)=>local(u,y+base,v);
    b.part('sk.kosice.context.'+way);
    if(blocks[way]){
      ribbonBlock(b,point,{...blocks[way],width,levels});
      if(way===27037739){
        // 2021 DMP: roof break 28–48 m back from the hotel frontage.
        ribbonBlock(b,(u,y,v)=>point(u+20,y,v-28),{base:11,top:45.6,levels:11,
          width:52,depth:20,step:3.22,glazing:.65,pier:.27,panel:0x413f40});
        const f=elevation(b,point);
        f.box('standing',0x666568,36,47,-38,12,3.1,10);
        f.box('metal',0x302d2a,45,45.6,-28,51.9,1.78,.33);
        inscription(f,'DOUBLETREE',43,45.72,-27.79,23,1.29,0xf1eee6);
        // Break the long curtain wall at its entrances and advertising bays.
        for(const u of [10,24,38,52,66]){
          f.box('metal',0x222020,u,6.66,.27,3.76,6.3,.21);
          f.pane('ceramic',u===38?0x81312b:0x39516a,u,6.66,.39,3.55,5.98);
          f.ring('ceramic',0xe7d6bc,u,7.25,.41,1.1,.17,16);
          for(let j=0;j<3;j++)f.pane('ceramic',0xcdc3ae,u,5.41-j*.22,.41,2.36-.45*j,.086);
        }
        for(const u of [6,32,56]){
          const label=u===6?'HOTEL':u===32?'KAVIAREŇ':'BISTRO';
          f.box('metal',0x323030,u,3.32,2.64,5.07,.67,.24);
          inscription(f,label,u,3.31,2.78,4.59,.42,0xe5d8b3);
          f.box('metal',0x302c2c,u,2.85,1.35,6.1,.34,3.65);
          f.box('glass',0x414d53,u,1.39,1.15,4.1,2.78,2.03);
          for(const x of [-2,0,2])f.box('metal',0x908882,u+x,1.36,2.2,.104,2.72,.11);
        }
      }
      if(way===1254668136){
        const f=elevation(b,point);
        f.box('render',0x998f85,9,33.7,-7,5,3.3,9);
        for(let i=1;i<levels;i++){
          const y=i*32.1/levels;
          f.box('bandStone',0xc9c1aa,8.2,y,.68,5.8,.21,1.48);
          f.box('metal',0x514841,8.2,y+1.14,1.36,5.8,.073,.08);
          for(let j=-16;j<=16;j++)f.pane('metal',0x474342,8.2+j*.17,y+.61,1.36,.034,1.08);
        }
      }
      if(way===48286789){
        const f=elevation(b,point);
        f.box('render',0xae8055,.84,11.2,-1.8,4.64,22.5,6.2);
        for(const d of [-6,-24,-38]){
          f.box('bandStone',0xb1977a,.07,10.79,d,2.19,22.48,3.5);
          for(let j=0;j<16;j++)f.box('skim',0xd3b492,-1,11,d-1.53+.2*j,.15,22,.081);
        }
        f.box('metal',0x514c49,0,4.51,-19,.6,1.57,11);
        inscription(elevation(b,(u,y,v)=>point(-v,y,u-19)),'DARGOV',0,4.55,.34,9,1.03,0xf4ecce);
      }
      continue;
    }
    const front=frontage(b,{id:'ke-context-'+way,line,levels,type:'plain',base,plinth:.75,
      roof:0x68574d,sheet:true,pitch:27,returnWall:[27035660,51706853,48286788].includes(way)?-1:1,
      groundSashes:true,recessed:true,hoods:'flat',...fronts[way]});
    if(way===51706853)headquarters(b,point,front);
  }
}

// KE-WM-167883746. A taller corner cap, raised roof pavilions and
// pilasters above the heavily banded ground floor.
function headquarters(b,point,{width:w,eave:h,trim}){
  const f=elevation(b,point),cap=0x56413b;
  for(const x of [w*.1,w*.5,w*.9]){
    for(const side of [-1,1]){
      const u=x+side*(w*.1-.36);
      f.box('skim',trim,u,h/2,.32,.59,h,.56);
      for(const y of [4.25,h-.73,h-.31])f.box('bandStone',trim,u,y,.44,.94,.34,.75);
    }
    f.box('bandStone',trim,x,h+.42,.16,w*.2,.97,.68);
    f.box('standing',cap,x,h+1.6,-3.43,w*.18,2.55,6.6);
    f.box('metal',cap,x,h+3,-3.43,w*.17,.33,6.1);
    f.arch('skim',trim,x,h,.59,3.25,1.96,1.3,.19,trim,false);
    f.ring('bandStone',0xa58865,x,h+.85,.7,.54,.19,18);
  }
  const [x,y,z]=point(1.2,h,-1.25);
  turn(b,x,z,[[-h,2.36],[-h+4,2.36,0xd9c29f],[-h+4.3,2.62,trim],
    [-h+4.55,2.41,trim],[-.73,2.41,0xdabe94],[-.35,3.18],[.22,3.23,trim],[.54,2.9,trim],[2.2,2.79,0xd4be99],
    [2.41,3.08,trim],[2.61,2.94,cap,'standing'],[4.04,2.77,cap,'standing'],
    [4.89,2.37,cap,'standing'],[5.69,1.58,cap,'standing'],[6.34,.39,cap,'standing'],
    [6.57,.43,cap,'metal'],[6.83,.12,cap,'metal'],[9.15,.053,cap,'metal']]
    .map(([v,...row])=>[y+v,...row]),24);
  for(const angle of [2.86,3.65,4.43]){
    const axis=wall(x,z,angle-Math.PI);
    const face=elevation(b,(u,v,d)=>axis(u,v+y-h,d));
    for(const v of [6.3,10.4,14.3]){
      face.box('skim',trim,0,v,2.45,1.65,2.6,.31);
      face.pane('glass',0x364046,0,v,2.62,1.29,2.26);
      face.pane('joinery',0xdbc7a6,0,v,2.64,.062,2.26);
      face.box('bandStone',trim,0,v-1.29,2.65,1.87,.15,.37);
    }
  }
  for(const side of [-1,1])f.box('bandStone',trim,1.28+side*1.32,2.25,.41,.36,4.5,.69);
  f.box('standing',cap,1.28,4.66,.88,4.04,.22,2.06);
}

// A crossing road is a sightline boundary. Keep the walkable limits in
// kosice-ground and follow the same longitudinal ground datum here.
export function crossingStreets(b,level){
  const road=([x,z],[X,Z],width,lift,mark=false)=>{
    const length=Math.hypot(X-x,Z-z),axis=wall(x,z,Math.atan2(Z-z,X-x));
    const point=(u,y,v)=>{
      const [a,,c]=axis(u,0,v);
      return [a,level(c)+lift+y,c];
    };
    for(let u=0;u<length;u+=2){
      const end=Math.min(u+2,length);
      const band=(mat,tint,left,right,h)=>b.quad(mat,tint,
        point(u,h,left),point(u,h,right),point(end,h,right),point(end,h,left));
      band('asphalt',0x69696a,-width/2,width/2,0);
      for(const side of [-1,1]){
        const edge=side*width/2;
        band('bandStone',0xb5afa5,edge-.12,edge+.12,.019);
      }
      if(mark&&u%6===0)band('render',0xdfdacf,-.055,.055,.014);
    }
  };
  // Hviezdoslavova, the curve towards Komenského and tram reservation.
  road([-333,-735],[-228.11,-770.07],11,.032,true);
  road([-228.11,-770.07],[-108,-813],11,.037,true);
  road([-228.11,-770.07],[-301,-842],7.3,.028,true);
  road([-277,-755],[-308,-835],6.4,.025);
  // Pribinova and Rooseveltova. The turn at the hotel has a central island.
  road([38,301.3],[135.47,264.17],6.4,.031);
  road([135.47,264.17],[230,217.6],6.4,.033);
  const loop=[[135.47,264.17],[160.6,331.1],[165.2,334.9],[170.2,334.5],[173.1,331.9],[174.1,326.9],[148.43,258.07]];
  for(let i=1;i<loop.length;i++)road(loop[i-1],loop[i],5.3,.021+.001*i);
  for(const [x,z,angle,count] of [[123.86,269.11,-.364,7],[159.16,253.03,-.459,7],[-213.18,-775.07,-.344,12],[-284.17,-752.67,-.334,11]]){
    const pt=wall(x,z,angle);
    const stripe=(u,v)=>{
      const [a,,c]=pt(u,0,v);
      return [a,level(c)+.054,c];
    };
    for(let i=0;i<count;i++){
      const y=(i-(count-1)/2)*.86;
      b.quad('render',0xe1decf,stripe(-2,y),stripe(-2,y+.42),stripe(2,y+.42),stripe(2,y));
    }
  }
  // Tall double-arm luminaires at the hotel and the tram approaches.
  for(const [x,z] of [[133,281],[142,305],[153,332],[169,272],[187,310],[200,341],[138,371],[188,365]]){
    const f=elevation(b,wall(x,z,-.38)),base=level(z);
    f.box('metal',0x646661,0,base+5,0,.174,10,.174);
    for(const side of [-1,1]){
      f.strip('metal',0x636766,[0,base+9.36],[side*2.13,base+10],0,.113);
      f.box('metal',0x515458,side*2.34,base+10,0,1.09,.21,.46);
    }
  }
  // Signal housings and overhead line supports inferred from the junction.
  for(const [x,z,a] of [[-211,-769,0],[-215,-782,Math.PI],[-251,-783,-1.18],[-283,-759,2.8],[-164,-785,.88]]){
    const pt=wall(x,z,a),f=elevation(b,(u,y,v)=>pt(u,y+level(z),v));
    f.box('metal',0x4f5554,0,2.4,0,.128,4.8,.128);
    f.box('metal',0x252829,0,3.73,.174,.42,1.12,.31);
    for(let j=-1;j<=1;j++){
      f.ring('metal',0x101719,0,3.73+j*.333,.35,.125,.052,12);
      f.pane('glass',j===1?0x903020:0x191d1c,0,3.73+j*.333,.344,.192,.192);
    }
  }
  const poles=[[-322,-731],[-283,-745],[-250,-760],[-237,-782],[-187,-793],[-165,-799],[-181,-840]];
  for(const [x,z] of poles)turn(b,x,z,[[level(z),.15],[level(z)+8.6,.081,0x4c5350,'metal']],8);
  for(let i=1;i<poles.length;i++){
    const [x,z]=poles[i-1],[X,Z]=poles[i],d=Math.hypot(X-x,Z-z);
    const f=elevation(b,wall(x,z,Math.atan2(Z-z,X-x)));
    const at=t=>[t*d,8.38+level(z+(Z-z)*t)-2*t*(1-t)];
    for(let j=0;j<8;j++)f.strip('metal',0x36363a,at(j/8),at((j+1)/8),0,.039);
  }
}
