// G7-01, G7-01-2, G7-01-3. Building-relative coordinates only. Scale
// is constrained by door and eye height priors and remains an estimate.
import {facade,roof,turn,dormer,downpipe} from '../architecture/components.js';
import {fence,utility,turf,planting} from './exterior.js';
import {porch} from '../architecture/porch.js';

export const dimensions=Object.freeze({
  length:13.55,depth:7.83,ridge:3.30,peak:7.34,front:3.54,rear:2.26,over:.39,
  line:6.245,porch:4.64,garage:4.765,height:2.89,fenceX:-2.57,fenceZ:-1.08,fenceH:1.41
});
const {length:L,depth:D,ridge:R,peak:T,front:E,rear:B,over:o,line:A,porch:P,garage:G,height:H,
  fenceX,fenceZ,fenceH}=dimensions;
const style={color:0xfff8e9,trim:0xceaf82,base:.43,foot:0xb09970,skirt:'ashlar'};
const cover={cover:'pressed',tone:0x5b5456,fascia:0x3d3331,gutter:0x8e8984};
function fit(eye,theta,pitch,fov,range,photo,name){
  const [x,y,z]=eye;
  return {site:'snp',eye,target:[x+range*Math.cos(theta),y+range*Math.tan(pitch),z+range*Math.sin(theta)],fov,photo,name};
}
export const snpViews={
  street:fit([-3.947,1.666,-5.286],.76528,.03338,86.476,11,'G7-01','Street corner'),
  yard:fit([-2.740,1.699,15.957],-.59521,.02041,91.447,10,'G7-01-2','Courtyard'),
  porch:fit([4.712,1.326,9.211],.58145,.028845,89.20,2.7,'G7-01-3','Porch')
};

function end(t,open){
  // Continuous end under two different eaves. Cut the tall centre strip
  // separately so that all window recesses have real depth.
  const high=z=>z<R?E+(T-E)*(z+o)/(R+o):B+(T-B)*(D+o-z)/(D+o-R);
  const left=2.57,right=4.37,mid=(left+right)/2;
  for(const [x,z,holes] of [[0,left,[]],[left,right,[{x:0,y:2.29,w:1.03,h:1.19},{x:0,y:5.29,w:1.09,h:1.29}]],
    [right,D,[5.57,6.53].map(r=>({x:r-(right+D)/2,y:1.34,w:.47,h:.98}))]]){
    const y=Math.min(high(x),high(z))-.03;
    facade(t.at((x+z)/2,0,0),z-x,-.12,y,open?holes:[],style);
    const pts=[[x,y,0],[z,y,0],[z,high(z),0]];
    if(x<mid&&z>mid)pts.push([R,T,0]);
    pts.push([x,high(x),0]);
    t.polygon('render',style.color,pts);
  }
}
function house(t){
  const street=t.at(L/2,0,0,Math.PI),yard=t.at(L/2,0,D);
  facade(street,L,-.1,E+.33,[[2.22,1.42],[5.75,.77],[9.63,1.4]].map(([x,w])=>
    ({x:L/2-x,y:2.39,w,h:1.28,divisions:w>1?[.63]:[]})),style);
  facade(yard,L,-.1,B+.33,[1.12,3.03,5.17].map(x=>({x:x-L/2,y:1.52,w:.65,h:.87})),style);
  end(t.at(0,0,0,-turn),true);end(t.at(L,0,0,-turn),false);
  roof(t.at(L/2,0,D/2),{length:L,depth:D,front:B,rear:E,peak:T,ridge:R-D/2,over:o,
    light:{side:-1,x:L/2-2.22,width:1.02,start:o+.45,run:1.15},...cover});
  const m=(T-E)/(R+o);
  dormer(t.at(7.25,E+m*.99,.60,Math.PI),{w:3.15,h:1.21,run:2.37,slope:m,style,...cover});
  dormer(t.at(9.6,B+2.26,D+o-2.19),{w:3.54,h:1.21,run:1.27,slope:1.03,flat:true,style,...cover});
  for(const [side,x,e] of [[street,L/2-.15,E],[street,.16-L/2,E],[yard,.21-L/2,B]])downpipe(side,x,e,o);
  t.box('courses',0xd3cab9,8.37,7,3.3,.47,2,.52);
  t.box('masonryBase',0x807778,8.37,8,3.3,.53,.076,.59);
  const dish=t.at(.64,2.56,-.3,Math.PI-.28);
  dish.pipe('enamel',0x9c998d,[0,0,-.39],[0,0,0],.035);
  dish.pipe('enamel',0xd9d7d3,[0,0,0],[0,.033,.08],.37,22,.423);
  dish.pipe('enamel',0x696254,[0,-.3,.05],[0,-.26,.53],.023);
}

function garage(t){
  const wall=t.at(P+G/2,0,0),c=0x4c3229;
  const house={color:0xcdc4b4,base:-.2,trim:0xeee0cd,detail:true,seed:'snp-court'};
  facade(wall,G,-.1,H+.12,[{x:-G*.353,y:1.4,w:.49,h:1.19,frame:c},
    {x:G*.06,y:1.13,w:.54*G,h:2.22,kind:'garage',frame:c,boards:true,folded:true}],house);
  wall.box('render',house.color,G/2-.065,1.51,-2.71,.13,3.02,5.42);
  wall.box('render',house.color,-G/2+.065,1.51,-3.78,.13,3.02,3.28);
  wall.box('enamel',0x302c24,.14,2.54,.08,.24,.13,.13);
  wall.box('plain',0xf6ecce,.14,2.54,.16,.17,.08,.045);
  roof(t.at((P+G)/2,0,-2.82),{length:P+G,depth:5.64,front:H,peak:4.24,over:.42,...cover});
  downpipe(wall,G/2-.12,H,.482);
  // Bridge the soffit to the lower porch header, leaving the passage clear.
  t.box('boards',0x69442d,P/2,H-.07,0,P,.158,.164);
  wall.box('joinery',c,G*.06,1.13,-.085,.054,2.16,.073);
  for(const sign of [-1,1])wall.box('enamel',0x878278,G*.06+sign*.084,1.04,-.044,.032,.165,.042);
  porch(t,P,H-.13);
  const shed=t.at(P+G,0,0);
  shed.box('standing',0x635246,1.7,H-.16,-2.59,3.77,.15,5.42);
  shed.box('boards',c,1.76,H-.37,0,3.53,.29,.17);
  for(const z of [0,-3,-5.2])shed.box('joinery',c,3.39,1.36,z,.16,2.72,.16);
  for(const x of [.49,2.73]){
    shed.pipe('masonryBase',0xc2c1bf,[x,0,.02],[x,.46,.02],.156,12,.06);
    shed.pipe('masonryBase',0x979594,[x,.46,.02],[x,.64,.02],.09,16,.32);
  }
}
function court(t){
  // The same surface runs through to the garage, with a separate return
  // around the porch. Its extent beyond the cameras is illustrative.
  t.box('court',0xce9c8a,1.81,-.036,D+7.24,9.09,.105,14.48);
  t.box('court',0xb79079,A+2.7,-.042,D+P+G+1.84,5.4,.113,3.68);
  const front=t.at(A,0,D,-turn);
  for(const [a,b] of [[P,P+G],[0,P]]){
    front.box('court',0x5f5e5e,(a+b)/2,.019,a===0?.277:.093,b-a,.013,.127);
  }
  front.box('court',0x5f5e5e,P-.04,.019,.175,.125,.012,.18);
  t.box('gravel',0xc9b895,A/2,.027,D+.43,A,.027,.86);
  t.box('gravel',0xdccbb6,-1.09,.016,D-1.77,2.18,.045,5.24);
  for(let i=1;i<61;i++)t.box('masonryBase',0x88786a,i*.101,.061,D+.84,.098,.119,.12);
  for(const [x,z,form,scale] of [[1.8,D+.39,'screen',.48],[4.5,D+.41,'bank',.54],
    [-1.33,D-.24,'bank',1.3],[-1.4,D-1.17,'hedge',1.1],[-1.35,2.36,'bank',1.2]])
    planting(t.at(x,0,z),'court'+x,form,{scale});
}

function corner(t){
  const options={pattern:'picket',height:fenceH,base:.27,color:0xf1ede1};
  fence(t.at((L+fenceX)/2,0,fenceZ),L-fenceX,options);
  fence(t.at(fenceX,0,fenceZ+5.25,turn),10.5,{...options,skipLast:true});
  fence(t.at(fenceX,0,fenceZ+13.1,turn),4.4,{...options,pattern:'solid'});
  t.box('asphalt',0x838180,7,-.049,-4.45,148,.09,6.98);
  t.box('asphalt',0xa59f8f,-5.13,-.054,27,3.52,.094,72);
  const outline=[[-3.45,11],[-3.45,-1.6],[-3.32,-2.21],[-2.98,-2.72],[-2.41,-3.16],
    [1.92,-4.65],[2.56,-4.71],[8,-4.29],[11,-3.98],[17,-3.24],[24,-2.12],[28,-1.2]];
  const ground=[3,.001,-.78];
  for(let i=1;i<outline.length;i++){
    const [x,z]=outline[i-1],[u,v]=outline[i];
    t.quad('verge',0x617228,ground,[x,.001,z],[u,.001,v],[u,.001,v]);
    const edge=t.at((x+u)/2,0,(z+v)/2,-Math.atan2(v-z,u-x));
    const len=Math.hypot(x-u,z-v),n=Math.ceil(len/.24);
    for(let j=0;j<n;j++)edge.box('masonryBase',0xb0a595,len*((j+.5)/n-.5),.004,0,len/n-.006,.026,.116);
  }
  // Clip the shoots to the curb. A single underlying verge avoids a visible seam.
  turf(t.at(4,.001,0),15,12,{height:.077,blades:42800,surface:false,inside:(u,z)=>{
    const x=4+u;
    if(x>fenceX&&z>fenceZ||x<-3.39)return false;
    const i=outline.findIndex(([a])=>a>x);
    if(i<1)return false;
    const [a,b]=outline[i-1],[c,d]=outline[i];
    return z>b+(d-b)*(x-a)/(c-a)+.062;
  }});
  utility(t.at(27,0,-1.93),21,7.12);
  utility(t.at(-7,0,15,turn),24,7.2);
}

export function snp(t,tree,nearby){
  house(t);
  garage(t.at(A,0,D,-turn));
  court(t);corner(t);
  nearby(t.at(19,0,3.7),10.4,8,3.52,0xeee6d7);
  nearby(t.at(18,0,16.8),10,8,4.47,0xf3e9d0);
  nearby(t.at(-12,0,1.2),8.32,7,3.4,0xe9cb91);
  planting(t.at(15.11,0,-1.45),'lane','screen',{scale:1.8});
  for(let i=0;i<4;i++)nearby(t.at(31+12*i,0,3.7),10.32,7.83,3.7+i*.34,0xe9d5ac);
  tree('lime',0,26,2,8);
  tree('hornbeam',0,1.8,26,9.42);
  tree('apple',0,-9.8,22,6.21);
  tree('hornbeam',1,32,-10,9.75);
  tree('apple',2,23,-10,5.55);
  tree('lime',1,-2.7,29,12);
  tree('lime',2,-10,16.3,10.8);
  tree('hornbeam',1,-6.61,23.74,9);
  return {dimensions};
}
