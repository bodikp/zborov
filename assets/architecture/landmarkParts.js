import {toolsFor} from './batch.js';

// Right-handed wall frame, +Z out. Keep the sloping grain on posts and
// braces parallel to the member, even if the post leans on both axes.
export const identity=(...p)=>p;
export function offset(x,y,z,angle=0,base=identity){
  const c=Math.cos(angle),s=Math.sin(angle);
  return (u,t,v)=>base(x+c*u+s*v,y+t,z-s*u+c*v);
}
export function parts(batch,point=identity,sills=[]){
  const {box,quad,pane}=toolsFor(batch,point);
  const sub=(x,y,z,a)=>parts(batch,offset(x,y,z,a,point),sills);
  const sill=(y,w)=>sills.push([point(-w/2,y,0),point(w/2,y,0)]);
  function beam(m,col,A,B,w,d=w){
    const [x,y,z]=B.map((a,i)=>a-A[i]),l=Math.hypot(x,y,z),r=Math.hypot(x,z);
    const u=r?[z/r,0,-x/r]:[1,0,0];
    const v=[y*u[2]/l,(z*u[0]-x*u[2])/l,-y*u[0]/l];
    const ring=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
      point(...p.map((t,i)=>t+(w*a*u[i]+d*b*v[i])/2)));
    const lo=ring(A),hi=ring(B),axis=hi[0].map((t,i)=>t-lo[0][i]);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      batch.quad(m,col,lo[i],lo[j],hi[j],hi[i],.82,axis);
    }
    batch.quad(m,col,...hi);batch.quad(m,col,...lo.reverse());
  }
  // Each row is [height, half width, half depth]. Rectangular hips or
  // polygonal sections share the same collar, flare and cornice profile.
  function profile(m,col,levels,sides=4){
    let last;
    for(const [y,x,z=x] of levels){
      const row=sides===4?[[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]]:
        Array.from({length:sides},(_,i)=>[x*Math.sin(2*Math.PI*i/sides),y,z*Math.cos(2*Math.PI*i/sides)]);
      if(last)for(let i=0;i<sides;i++){
        const j=(i+1)%sides;
        quad(m,col,last[i],last[j],row[j],row[i],.86);
      }
      last=row;
    }
  }
  // A segmented reveal also works as the lining of an open archway.
  function arch(m,col,x,y,z,r,rise,width,depth,n=16){
    const p=(i,d,t=0)=>[x+(r+t)*Math.sin(i*Math.PI/n-Math.PI/2),y+(rise+Math.sign(rise)*t)*Math.sin(i*Math.PI/n),d];
    for(let i=0;i<n;i++){
      quad(m,col,p(i,z),p(i+1,z),p(i+1,z,width),p(i,z,width));
      if(depth)quad(m,col,p(i,z-depth),p(i+1,z-depth),p(i+1,z),p(i,z),.55);
    }
  }
  return {box,pane,quad,sub,profile,beam,arch,sill,sills};
}
