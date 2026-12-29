// Fontána znamení, August 2026. The twelve bronze plates follow the
// measured pool. The surface relief is a study of mass and shadow only.
import {turn,wall,elevation} from '../architecture/stonework.js';

export function zodiacFountain(b,outline,level,spray){
  const n=outline.length;
  const [x,z]=outline.reduce(([u,v],[X,Z])=>[u+X/n,v+Z/n],[0,0]);
  const r=outline.reduce((s,[X,Z])=>s+Math.hypot(X-x,Z-z)/n,0);
  const base=level(z),water=base+.36;
  const pale=0xbab7ad,stone=0x928e84,patina=0x434642;
  const tau=2*Math.PI;
  b.part('sk.kosice.hlavna.fountain.1');
  const rim=[[-.09,r-.07],[.082,r-.07],[.1,r-.11],[.23,r-.11],
    [.255,r-.036],[.3,r],[.47,r],[.537,r-.062],[.566,r-.13],
    [.566,r-.379],[.52,r-.452],[.46,r-.48],[.28,r-.48]];
  turn(b,x,z,rim.map(([y,d],i)=>[base+y,d,i<4?stone:pale,'carvedStone']),80);
  // The water surface is level even where the street slopes.
  turn(b,x,z,[[water,r-.47],[water,0,0x638577,'glass']],80);
  // Low ripples around the landing arcs, with breaks in the highlights.
  for(let j=0;j<12;j++){
    const phi=j*tau/12-.32;
    for(let k=0;k<3;k++){
      const edge=(i,d)=>{
        const a=i*tau/21+phi,r=.24+.155*k+.019*Math.sin(5*a)+d;
        return [x-1.42*Math.sin(phi)+r*Math.cos(a),water+.005*k+.012,z+1.42*Math.cos(phi)+r*Math.sin(a)];
      };
      for(let i=0;i<21;i++)if((i+j+k)%5)
        b.quad('glass',i%3?0x799a95:0xb0c0b3,edge(i,0),edge(i+1,0),edge(i+1,.024),edge(i,.024));
    }
  }
  function arc(pt,from,to,h,seed){
    const p=(t,j)=>{
      const a=tau*j/5,k=.016*(1-.37*t);
      return [k*Math.cos(a),.54+4*h*t*(1-t)-.18*t,from+t*(to-from)+k*Math.sin(a)];
    };
    const f=elevation(b,pt);
    for(let j=0;j<5;j++)for(let k=0;k<24;k++){
      const u=k/24,v=(k+1)/24;
      f.quad('glass',j%2?0xc4e1e0:0x8ca7aa,p(u,j),p(v,j),p(v,j+1),p(u,j+1));
    }
    for(let k=0;k<116;k++){
      const a=k*2.4+seed,spread=.024+.137*(k%11)/11;
      spray.drop(pt(0,.54,from),pt(spread*Math.sin(a),.36,to+spread*Math.cos(a)),
        h*(1+.041*Math.sin(3*a)),(k+.5)/116,.009,a,0xd9e5df);
    }
  }
  for(let i=0;i<12;i++){
    const a=tau*i/12-.32,axis=wall(x,z,a),pt=(u,h,v)=>axis(u,base+h,v);
    const f=elevation(b,pt);
    // Cast bands wrap over the bullnose. A boss and paired scrolls
    // catch light above the incised field on each band.
    for(let j=5;j<rim.length;j++){
      const point=(k,s)=>[s*.259,rim[k][0]+.012,rim[k][1]+(k<9?.015:-.014)];
      f.quad('metal',patina,point(j-1,-1),point(j-1,1),point(j,1),point(j,-1));
    }
    f.box('metal',patina,0,.584,r-.25,.52,.052,.349);
    f.ring('metal',0x847862,0,.393,r+.023,.067,.02,12);
    for(const s of [-1,1]){
      for(let j=0;j<15;j++){
        const p=k=>[s*(.106+.088*Math.cos(k*.39)),.622+.044*Math.sin(k*.39+a),r-.25+.122*Math.sin(k*.39)];
        const u=p(j),v=p(j+1);
        f.quad('metal',0x717063,u,v,[v[0]+.024,v[1]-.038,v[2]],[u[0]+.024,u[1]-.038,u[2]]);
      }
    }
    if(i%2===0)arc(pt,r-.493,1.17,1.05+.18*Math.sin(i),i);
  }
  // The irregular stone group rises through a broken collar of water.
  for(let i=0;i<14;i++){
    const a=tau*i/14,radius=.55+.29*Math.sin(3*a);
    const y=.61+.46*Math.cos(4*a)+.49*(1-radius);
    const X=x+Math.cos(a)*radius,Z=z+Math.sin(a)*radius;
    const pt=(k,j)=>{
      const d=j*tau/11+a,h=k/10;
      const scale=(.39-.23*h)*Math.sqrt(1-h**5)*(.95+.25*Math.sin(3*d+5*h)+.19*Math.cos(6*d-9*h));
      return [X+scale*Math.cos(d)+.14*Math.sin(a+h*3),water+y*h+.068*Math.sin(4*d+k)*scale,
        Z+scale*Math.sin(d)-.18*h*Math.cos(a)];
    };
    for(let j=0;j<11;j++)for(let k=0;k<10;k++)
      b.quad('carvedStone',k===9?pale:stone,pt(k,j),pt(k+1,j),pt(k+1,j+1),pt(k,j+1),
        [.52+.041*k,.64+.035*k,.63+.034*k,.54+.04*k]);
  }
  // Broken, low shelves under the spray catch the outflow.
  for(let i=0;i<49;i++){
    const a=i*2.39996,d=.68+.94*(i%11)/11;
    const X=x+d*Math.cos(a),Z=z+d*Math.sin(a),h=.12+(.27+.21*Math.sin(7*a))*(1.68-d);
    const p=(k,y)=>{
      const u=tau*k/6,r=(.239+.081*Math.sin(5*u+i))*(1-.64*y);
      return [X+r*Math.cos(u)+.093*y,water-.03+y*(h+.057*Math.sin(3*u+a)),Z+r*Math.sin(u)];
    };
    for(let k=0;k<6;k++){
      b.quad('carvedStone',stone,p(k,0),p(k,1),p(k+1,1),p(k+1,0),[.39,.93,.83,.44]);
      b.quad('carvedStone',pale,p(k,1),[X+.093,water+h,Z],p(k+1,1),p(k+1,1),.78);
    }
  }
  for(let i=0;i<7;i++){
    const axis=wall(x,z,tau*i/7);
    arc((u,h,v)=>axis(u,h+base,v),.27,1.94,1.5+.27*Math.cos(i*4),31+i);
  }
  // The central jet holds a narrow core, then breaks into a white fan.
  for(let j=0;j<9;j++){
    const a=tau*j/9;
    const p=(k,s)=>{
      const h=k/40,r=.038+.017*Math.sin(3*k+j)+.139*h**5;
      return [x+r*Math.cos(a)-s*Math.sin(a),water+.15+h*(3.12+.21*Math.cos(j*4)),
        z+r*Math.sin(a)+s*Math.cos(a)];
    };
    for(let k=0;k<40;k++)if(k<29||(j+k)%3)
      b.quad('glass',k%3?0xb9d2d3:0xe1ece8,p(k,0),p(k,.045),p(k+1,.035),p(k+1,0));
  }
  for(let k=0;k<1250;k++){
    const a=2.4*k,t=(k+.5)/1250;
    spray.drop([x,water+.18,z],[x+.498*Math.sin(a),water,z+.498*Math.cos(a)],
      3.45+.32*Math.cos(k*7),t,.032,a,0xe4eeec);
  }
  return water;
}
