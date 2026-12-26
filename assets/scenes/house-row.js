// Exercises of one family. These are deliberately chosen combinations.
// No frequency, surveyed address or world assignment follows from the order.
import {buildHouse} from '../architecture/house.js';
import {resolveHouse} from '../architecture/resolve.js';
import {fence,frontage,planting,turf,utility} from './exterior.js';

export const plots=[
  {name:'Boarded loft',width:6.5,depth:15,setback:2.8,pattern:'wire',
    values:{bays:1,clip:0,loft:'blank',loftFinish:'boards',frame:'oak',roof:{material:'ribbed'}}},
  {name:'Raised pair',width:6,depth:13,setback:3.4,pattern:'arch',
    values:{base:.75,loft:'vents',clip:.16,transom:true,spacing:'close',wall:'roughcast',frame:'oak'}},
  {name:'Clipped end',width:8,depth:13,setback:3,pattern:'wire',values:{}},
  {name:'Twin lights',width:7.5,depth:11,setback:4.1,pattern:'picket',
    values:{clip:0,loft:'twin',frame:'graphite',loftFinish:'contrast',roof:{material:'clay'}}},
  {name:'Upper storey',width:7,depth:12,setback:3.35,pattern:'arch',
    values:{levels:2,loft:'rail',clip:.2,frame:'oak',base:.55,wall:'skim'}}
];

export const familyViews={
  end:{site:'end',eye:[6,2.3,21],target:[0,3,5.6],fov:39,label:'Oblique'},
  front:{site:'end',eye:[0,1.73,20.8],target:[0,3.23,6.5],fov:38,label:'Street front'},
  return:{site:'end',eye:[12,2.3,-11],target:[1.5,2.88,-1.25],fov:48,label:'Side and rear'},
  eave:{site:'end',eye:[6.1,2.92,9.32],target:[3.15,2.72,6.47],fov:39,label:'Sill and eaves'},
  ridge:{site:'end',eye:[8,13.6,9.6],target:[0,5.31,2.5],fov:43,label:'Roof'},
  row:{site:'row',eye:[-50,2.34,19.15],target:[-18,3.1,7],fov:25,label:'Along the row'},
  reverse:{site:'row',eye:[51,2.45,20],target:[18,4.35,7],fov:28,label:'Looking back'},
  pair:{site:'row',eye:[-20.6,2.56,15.6],target:[-15.6,2.85,6.6],fov:45,label:'Raised base'},
  lights:{site:'row',eye:[21.2,3.6,16],target:[15.6,3.3,6],fov:44,label:'Twin lights'}
};

export function houseRow(t,tree){
  const pitch=15.6,gateZ=10,roadZ=12.45;
  t.box('asphalt',0x888583,0,-.059,roadZ+3.27,160,.124,6.54);
  for(const s of [-1,1]){
    utility(t.at(s*pitch,0,gateZ+.62),pitch);
    tree('hornbeam',s+1,s*42,5,9);
    tree('apple',s+1,s*37,-5,7.4);
    tree('lime',s+1,27*s,-11,13);
    tree('apple',s+1,8*s,-6,6);
  }
  for(let i=-2;i<=2;i++){
    const verge=t.at(i*pitch,0,gateZ+1.16);
    turf(verge,pitch,2.15,{seed:125+i,blades:1850,surface:false,
      inside:(x,z)=>Math.abs(x)<3.3&&Math.abs(z)>.65});
    fence(t.at((i-.5)*pitch,0,-1.1,Math.PI/2),22,{pattern:'wire',color:0x354e38,base:.08});
  }
  // Continue the shared utility span over the middle plot.
  utility(t.at(0,0,gateZ+.62),pitch,7.1,false);
  const houses=plots.map(({width,depth,name,setback,pattern,values},i)=>{
    const x=(i-2)*pitch,z=gateZ-setback-depth/2,ground=t.at(x,0,0);
    const id='row/'+name,house=resolveHouse({template:'g24-end',width,depth},{id,
      changes:[{from:2026,source:'illustrative combination',values}]});
    const local=ground.at(0,0,z);
    const built=buildHouse(t.batch,house,{point:local.point});
    const [ax,,az]=built.entrance.apron;
    const gate=ax-x+.55,drive=-width/2-1.72;
    ground.box('paving',0xb5ab9a,gate,.003,az,1.14,.019,1.28);
    const access=[
      {start:[gate,0,az+.64],gate,end:gate+.04,width:1.07,open:i===2,finish:'crossing'},
      {start:[drive,0,z],gate:drive,end:drive-.09,width:2.74,open:i%2===1,finish:i%2?'court':'gravel'}
    ];
    const layout=frontage(ground.at(0,0,gateZ),{width:pitch,gateZ,roadZ,access,pattern,
      skipLast:i<plots.length-1,color:[0x415447,0x633e30,0x314737,0xb7ada0,0x453c35][i]});
    turf(ground.at(0,-.007,gateZ+1.16),pitch,2.28,{seed:384+i,blades:3800,
      inside:u=>Math.abs(u-gate)>.65&&Math.abs(u-drive)>1.56});
    planting(ground.at(i%2?2.27:-1.53,0,gateZ-.84),id,i%2?'bank':'hedge',{scale:1+i*.1});
    if(i%2===0)planting(ground.at(2.52,0,gateZ-.89),id+'/screen','screen',{scale:.87});
    planting(ground.at(-width/2+.25,0,gateZ-1.42),id+'/corner','screen',{scale:.67+.1*i});
    if(i===0||i===4)planting(ground.at(.5,0,gateZ+1),id+'/border','bank',{scale:.75});
    return {house,layout,x,z,...built};
  });
  return {houses};
}
