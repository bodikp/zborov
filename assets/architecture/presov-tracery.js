import {profiledRib} from './gothic.js';
const pi=Math.PI,tau=2*pi;

// The same cutwork faces the street and the church interior.
export function pointedHead(f,x,spring,w,rise,z,trim,count){
  if(count===5){
    flowingHead(f,x,spring,w,rise,trim);
    return;
  }
  // Lobed heads rise above each mullion. The central light reaches into
  // the tracery of the five-light portal window.
  const step=w/count;
  for(let k=0;k<count;k++){
    const cx=x+(k+.5-count/2)*step,lift=.04;
    const at=u=>[cx+step*.485*Math.cos(u),spring+step*.5*Math.sin(u)+lift];
    for(let j=0;j<12;j++)f.strip('carvedStone',trim,at(j*pi/12),at((j+1)*pi/12),z+.132,.076);
    for(let j=0;j<3;j++)f.ring('carvedStone',trim,cx+.17*step*Math.sin(j*tau/3),
      spring+lift+.066+.17*step*Math.cos(j*tau/3),z+.127,step*.214,.043,10);
  }
  for(const i of [-1,0,1]){
    const cx=x+i*w*.186,cy=spring+rise*(i?.347:.66),r=w*(i?.136:.109);
    f.ring('carvedStone',trim,cx,cy,z+.14,r,.068,18);
    for(let k=0;k<4;k++)f.ring('carvedStone',trim,cx+.55*r*Math.cos(k*pi/2),cy+.55*r*Math.sin(k*pi/2),z+.144,r*.39,.047,9);
  }
}

// South porch window, PO-WM-153985169. Profile each rib in section so
// the reveals and the bead cast different shadows on the glazing.
const profile=[[-.65,.074],[-.5,.152],[-.19,.196],[.19,.196],[.5,.152],[.65,.074]];
export function flowingHead(f,x,y,w,h,trim){
  const unit=w/5;
  const path=(fn,width,n=24)=>profiledRib(f,trim,Array.from({length:n+1},(_,i)=>{
    const [u,v]=fn(i/n);
    return [x+u*unit,y+v*h];
  }),width,profile);
  for(let k=-2;k<=2;k++){
    // Each lancet terminates in two curved shoulders meeting at a cusp.
    for(const side of [-1,1]){
      path(t=>[k+side*(.5-.5*t*t),.183*t],.074,12);
      path(t=>[k+side*(.43-.22*t),.036+.034*Math.sin(pi*t)-.038*t],.034,9);
    }
  }
  for(const side of [-1,1]){
    // Mirrored ogees rise from the intermediate shafts and turn towards
    // the apex. Three lobes nest inside each outer loop.
    path(t=>[side*(1.5-1.51*t+.45*Math.sin(2*pi*t)),.935*t],.077,36);
    path(t=>[side*(.5+1.04*t+.22*Math.sin(pi*t)),.47*t],.071);
    path(t=>[side*(1.15+.562*Math.cos(2*pi*t)),.314+.147*Math.sin(2*pi*t)],.056,32);
    for(let j=0;j<3;j++){
      const a=(j/3+.25)*pi*2;
      path(t=>[side*(1.15+.236*Math.cos(a)+.205*Math.cos(t*2*pi)),
        .314+.062*Math.sin(a)+.057*Math.sin(t*2*pi)],.039,15);
    }
    path(t=>[side*(.84-.84*t+.18*Math.sin(pi*2*t)),.513+.22*t-.055*Math.sin(pi*2*t)],.052);
  }
  path(t=>[.35*Math.cos(t*2*pi),.329+.133*Math.sin(t*2*pi)],.06);
}

// Varied leaded quarries between the horizontal saddle bars. The panel
// colours and leading suggest the exterior pattern, not an iconographic copy.
export function quarries(f,x,y,w,h,z,seed){
  const half=w/2-.084,rows=6;
  for(let j=0;j<rows;j++)for(let i=0;i<4;i++){
    const x0=x+half*(i/2-1),y0=y+h*j/rows;
    const v=Math.sin(i*13.17+j*4.6+seed*67);
    const g=z+.071;
    const pt=(a,b)=>[x0+half*a/2,y0+h*b/rows,g+v*(a-b)*.003];
    const c=[0x46515a,0x535256,0x574946,0x434854,0x5e5751][Math.floor((v+1)*2.49)];
    f.quad('glass',c,pt(0,0),pt(1,0),pt(1,1),pt(0,1),[.72,.82,.99,.88]);
    if((i+j)%2===0)f.strip('metal',0x867e72,pt(0,0),pt(1,1),g+.005,.011);
    else f.strip('metal',0x867e72,pt(0,1),pt(1,0),g+.005,.011);
  }
}
