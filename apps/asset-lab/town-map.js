import {streets,random,envelope} from './assets/scenes/traffic.js';
import {types} from './assets/vehicles/types.js';
export function neighbourhood(year){
  const buildings=[],trees=[],modern=year===2026,old=year===1910,rand=random(490);
  const surface=document.createElement('canvas');surface.width=surface.height=2400;
  const g=surface.getContext('2d');g.scale(6,6);g.translate(200,200);
  const rect=(x,z,w,h,c)=>{g.fillStyle=c;g.fillRect(x-w/2,z-h/2,w,h)};
  rect(0,0,400,400,old?'#a0a66c':'#95a56e');
  for(let j=0;j<48000;j++)rect(rand()*400-200,rand()*400-200,rand()*2,rand()*.7,rand()>.5?'#293f1422':'#f8f7b325');
  for(let i=-3;i<=3;i++)rect(i*54,185,53,18,i%2?'#b7a064':'#a69658');
  for(let x=-200;x<=200;x++)rect(x,186+3*Math.sin(x/21),1.2,9,'#598986');
  rect(50,186,13,21,'#b2ab96');
  for(const x of [44,56])rect(x,186,.37,22,'#484b44');
  const road=old?'#c3a478':modern?'#676e6e':'#898477';
  for(let pass=0;pass<2;pass++)for(const a of streets){
    const width=pass?11:modern?15:13;
    for(const flip of [false,true]){
      g.save();if(flip)g.transform(0,1,1,0,0,0);
      rect(a,0,width,400,pass?road:modern?'#c1beb1':'#b49e7c');
      if(pass)for(const b of streets){
        g.beginPath();g.fillStyle=road;g.arc(a,b,11,0,Math.PI*2);g.fill();
      }
      g.restore();
    }
  }
  for(const x of streets)for(const z of [-100,0,100]){
    for(const q of [-1,1]){
      rect(x+q*9,z,8,55,modern?'#aaa79a':'#b39e77');
      if(modern)for(let i=-26;i<=26;i+=8)rect(x+q*10.6,z+i,.09,6.5,'#efead5');
    }
    if(modern){
      for(let j=-35;j<36;j+=8){
        rect(x,z+j,.15,4,'#edead9');rect(z+j,x,4,.15,'#edead9');
      }
      for(let j=-4;j<=4;j++)rect(x+j,z-37,.52,3,'#edead9');
    }
    if(old)for(const u of [-3.2,-1.5,1.5,3.2]){
      rect(x+u,z,.24,80,'#966e4255');rect(z,x+u,80,.24,'#966e4255');
    }
  }
  for(const x of [-100,0,100])for(const z of [-100,0,100]){
    if(x===0&&z===0){
      rect(0,0,69,78,modern?'#c6c0ad':'#c7b28c');
      rect(0,-14,27,35,'#83905a');
      buildings.push({x:0,z:-14,w:12,d:25,h:8,wall:'#efe6ce',roof:'#606f6a',church:true});
      for(let i=-2;i<=2;i++)for(const s of [-1,1])trees.push({x:23*s,z:i*12,r:3.24});
      for(let i=-2;i<=2;i++)rect(i*9,19,6,4,i%2?'#ab5745':'#faf1ce');
      continue;
    }
    for(const side of [-1,1])for(const k of [-1,1]){
      const X=x+side*25,Z=z+k*21,w=modern?13:10,d=12+rand()*5;
      const wall=['#e4d6b8','#dac6a6','#ede7d8','#ccb394','#dfd2b6'][Math.floor(rand()*5)];
      const roof=(old?['#705443','#6d6053','#856147']:['#995342','#785749','#595956'])[Math.floor(rand()*3)];
      rect(X,Z,22,33,rand()>.45?'#91a064':'#819061');
      rect(X,Z+k*14,3.5,21,modern?'#bdb8ad':'#b69870');
      buildings.push({x:X,z:Z,w,d,h:modern&&rand()>.51?6.3:3.6,wall,roof});
      for(let j=0;j<3;j++)trees.push({x:x+side*(6+rand()*7),z:Z+rand()*16-8,r:2+rand()*2.2});
    }
    buildings.push({x,z,w:10,d:12,h:3.3,wall:'#a68767',roof:'#735647'});
  }
  for(let i=0;i<92;i++){
    const z=rand()*350-175;if(streets.every(a=>Math.abs(z-a)>10))trees.push({x:(i%2?1:-1)*(170+rand()*25),z,r:2+rand()*3});
  }
  if(!old){
    rect(100,-176,41,24,road);rect(104,-161,7,15,road);
    for(const x of [92,95.6,99.2])rect(x,-170,.12,7,'#ebe5c7');
    rect(95.6,-166.5,7.4,.12,'#ebe5c7');
    rect(96,-181,9,.13,'#ebe5c7');
  }
  const base=document.createElement('canvas');base.width=base.height=2400;
  const map=base.getContext('2d');map.drawImage(surface,0,0);map.scale(6,6);map.translate(200,200);
  for(const {x,z,w,d,h,roof,church} of buildings){
    map.fillStyle='#34413065';map.fillRect(x-w/2+h*.43,z-d/2+h*.53,w,d);
    map.fillStyle=roof;map.fillRect(x-w/2,z-d/2,w,d);
    map.fillStyle='#2a150d40';map.fillRect(x,z-d/2,w/2,d);
    map.fillStyle='#f4dfc777';map.fillRect(x-.18,z-d/2,.36,d);
    if(church){map.fillStyle='#354744';map.fillRect(x-3,z+8,6,6);map.fillStyle='#dfc071';map.fillRect(x-.45,z+10,.9,2)}
  }
  for(const {x,z,r} of trees){
    for(const [dx,dz,col] of [[2,2,'#35432965'],[0,0,'#41613a'],[-.65,-.65,'#607c42'],[-1,-1,'#829755']]){
      map.beginPath();map.fillStyle=col;map.arc(x+dx,z+dz,r*(dx<0?dx===-1?.53:.76:1),0,7);map.fill();
    }
  }
  return {buildings,trees,base,surface};
}
export function spriteWidth(key){
  const m=types[key];
  return Math.max(1.15*(m?m.L+(m.year===1910&&m.type!=="tourer"?4.2:m.type==="trailer"?3:0):({wagon:8,handcart:4.8,roadster:2.4}[key]??envelope(key)[0])),m?m.W*2+.76:0);
}
