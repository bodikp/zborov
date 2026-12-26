// Construction helpers in the local frame of a façade. +z faces the street.
import {toolsFor} from './batch.js';
export const identity=(x,y,z)=>[x,y,z];
export function wall(x,z,angle=0){
  const c=Math.cos(angle),s=Math.sin(angle);
  return (u,y,d)=>[x+c*u-s*d,y,z+s*u+c*d];
}
export function elevation(batch,point=identity){
  const {quad,pane,box}=toolsFor(batch,point);
  // A flat moulding following the straight or curved edge of an opening.
  function strip(m,c,a,b,z,width){
    const dx=b[0]-a[0],dy=b[1]-a[1],k=width/(2*Math.hypot(dx,dy));
    const end=(p,s)=>[p[0]-s*dy*k,p[1]+s*dx*k,z];
    quad(m,c,end(a,-1),end(b,-1),end(b,1),end(a,1));
  }
  function ring(m,c,x,y,z,r,w,n=12){
    const p=i=>[x+r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n)];
    for(let i=0;i<n;i++)strip(m,c,p(i),p(i+1),z,w);
  }
  function arch(m,c,x,y,z,w,h,rise,edge,trim,pointed=true){
    const top=y+h,spring=top-rise;
    pane(m,c,x,(spring+y)/2,z,w,spring-y);
    for(const s of [-1,1]){
      const pt=t=>[x+s*w*.5*(pointed?Math.cos(t*Math.PI/3)*2-1:Math.cos(t*Math.PI/2)),
        spring+rise*(pointed?Math.sin(t*Math.PI/3)/Math.sin(Math.PI/3):Math.sin(t*Math.PI/2))];
      if(edge)box('bandStone',trim,x+s*(w+edge)/2,(y+spring)/2,z,edge,spring-y,edge*1.4);
      for(let i=0;i<7;i++){
        const a=pt(i/7),b=pt((i+1)/7),p=[x,spring,z];
        const q=[...b,z];quad(m,c,p,[...a,z],q,q);
        if(edge)strip('bandStone',trim,a,b,z+.025,edge*1.55);
      }
    }
  }
  return {point,quad,box,pane,strip,ring,arch};
}

// Polygonal drums, copings, shafts and onion caps. Each course has its own finish.
export function turn(batch,x,z,profile,n=8,offset=Math.PI/n){
  const p=(i,[y,r])=>[x+r*Math.cos(offset+2*Math.PI*i/n),y,z+r*Math.sin(offset+2*Math.PI*i/n)];
  for(let j=1;j<profile.length;j++){
    const a=profile[j-1],b=profile[j];
    for(let i=0;i<n;i++)batch.quad(b[3]||'bandStone',b[2],p(i,a),p(i,b),p(i+1,b),p(i+1,a),.88);
  }
}
export function hip(d,m,c,x,z,w,depth,y,rise,ridge=w-depth*.62,closeEnds=true){
  const a=[x-w/2,y,z+depth/2],b=[x+w/2,y,z+depth/2],e=[x-w/2,y,z-depth/2],f=[x+w/2,y,z-depth/2];
  const l=[x-ridge/2,y+rise,z],r=[x+ridge/2,y+rise,z];
  d.quad(m,c,a,b,r,l);d.quad(m,c,f,e,l,r);
  if(closeEnds){d.quad(m,c,e,a,l,l);d.quad(m,c,b,f,r,r);}
}
