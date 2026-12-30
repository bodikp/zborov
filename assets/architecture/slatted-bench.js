import {wall,elevation} from './stonework.js';

const iron=0x343632;

// The slats face local -Z. Match the shallow bend in the seat and the
// white backrest in KE-WM-198205014 and KE-WM-198255029.
export function slattedBench(b,x,y,z,angle,{backless=false,length=2.08}={}){
  const axis=wall(x,z,angle),f=elevation(b,(u,h,v)=>axis(u,y+h,v));
  if(backless){
    for(const u of [-length/2+.345,length/2-.345]){
      for(const v of [-.24,.24])f.box('metal',iron,u,.215,v,.055,.43,.04);
      f.box('metal',iron,u,.41,0,.065,.05,.54);
    }
    for(let i=-4;i<=4;i++)f.box('boards',i%2?0x795645:0x604635,0,.47,i*.068,length,.092,.056);
    return;
  }
  for(let k=0;k<5;k++){
    const v=k*.105-.21,shade=k%2?0xeae9df:0xf6f4eb;
    f.box('boards',shade,0,.456+.36*v*v,v,length,.052,.096);
    f.box('boards',shade,0,.566+.104*k,.249+.021*k,length,.096,.057);
  }
  for(const u of [-.735,.735]){
    const side=elevation(b,(v,h,d)=>axis(u+d,y+h,v));
    for(const k of [-1,1]){
      side.strip('metal',iron,[.219*k,.031],[.071*k,.411],0,.063);
      side.strip('metal',iron,[.071*k,.194],[-.161*k,.414],0,.041);
      f.box('metal',iron,u,.035,.218*k,.13,.062,.114);
    }
    f.box('metal',iron,u,.408,0,.076,.068,.548);
    side.strip('metal',iron,[.24,.414],[.358,1.018],0,.064);
    side.ring('metal',iron,0,.244,0,.112,.032,12);
    for(let j=0;j<5;j++){
      f.pane('metal',0x868888,u,.566+.104*j,.216+.021*j,.016,.016);
      f.box('metal',iron,u,.566+.104*j,.286+.021*j,.053,.079,.032);
    }
  }
}
