// South porch window, PO-WM-153985169. Profile each rib in section so
// the reveals and the bead cast different shadows on the glazing.
const pi=Math.PI;
function rib(f,c,path,width){
  const sections=path.map(([x,y],i)=>{
    const a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)];
    const dx=b[0]-a[0],dy=b[1]-a[1],k=width/Math.hypot(dx,dy);
    return (t,z)=>[x+t*dy*k,y-t*dx*k,z];
  });
  const profile=[[-.65,.074],[-.5,.152],[-.19,.196],[.19,.196],[.5,.152],[.65,.074]];
  for(let j=1;j<sections.length;j++){
    const a=sections[j-1],b=sections[j];
    for(let i=1;i<profile.length;i++){
      const lo=profile[i-1],hi=profile[i];
      f.quad('carvedStone',c,a(...lo),b(...lo),b(...hi),a(...hi));
    }
  }
}
export function flowingHead(f,x,y,w,h,trim){
  const unit=w/5;
  const path=(fn,width,n=24)=>rib(f,trim,Array.from({length:n+1},(_,i)=>{
    const [u,v]=fn(i/n);
    return [x+u*unit,y+v*h];
  }),width);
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
