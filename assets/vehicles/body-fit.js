// Symmetric 5 × 4 × 2 lattice, displacements in mm. Mirrored surfaces,
// moving panels and trim sample the same rest-space vector field.
// See tools/fit-coachwork.py. No inference, image or network at runtime.
const clip=x=>Math.max(0,Math.min(x,1));
const blend=x=>x*x*(3-2*x);
export function bodyFit({L,W,H,r,B,O},grid){
  const l=L/2,w=W/2,f=l-O,b=f-B;
  function offset(x,y,z,out){
    const ax=Math.abs(x),az=Math.abs(z);
    const radius=Math.hypot(Math.min(Math.abs(x-b),Math.abs(x-f)),Math.max(y-r,0));
    const pin=.001*clip((radius-r-.07)/.22)*clip((y-.16)/.27);
    const u=4*clip(.5+x/L),v=3*clip(y/H);
    const i=Math.min(3,Math.floor(u)),j=Math.min(2,Math.floor(v));
    const a=blend(u-i),c=blend(v-j),d=blend(clip(az/w));
    out.fill(0);
    for(let s=0;s<=1;s++)for(let t=0;t<=1;t++){
      const k=8*(i+s)+2*(j+t),weight=pin*(s?a:1-a)*(t?c:1-c);
      for(let m=0;m<3;m++)out[m]+=weight*((1-d)*grid[k][m]+d*grid[k+1][m]);
    }
    out[0]*=clip((l-ax)/.24);
    out[1]*=clip((H-y)/.081);
    out[2]*=Math.sign(z)*clip(az/.32)*clip((w-az)/.093);
  }
  return deformSurface(offset);
}

// Apply displacement and normal transport together for either lattice.
export function deformSurface(offset){
  const delta=[0,0,0],step=[0,0,0];
  return geometry=>{
    const {position:p,normal:n}=geometry.attributes;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      offset(x,y,z,delta);
      p.setXYZ(i,x+delta[0],y+delta[1],z+delta[2]);
      // Transport normals by the cofactor of the local deformation Jacobian.
      const e=.0002;
      offset(x+e,y,z,step);
      const a=e+step[0]-delta[0],b=step[1]-delta[1],c=step[2]-delta[2];
      offset(x,y+e,z,step);
      const d=step[0]-delta[0],f=e+step[1]-delta[1],g=step[2]-delta[2];
      offset(x,y,z+e,step);
      const h=step[0]-delta[0],j=step[1]-delta[1],k=e+step[2]-delta[2];
      const u=n.getX(i),v=n.getY(i),t=n.getZ(i);
      const X=(f*k-g*j)*u+(j*c-k*b)*v+(b*g-c*f)*t;
      const Y=(g*h-d*k)*u+(k*a-h*c)*v+(c*d-a*g)*t;
      const Z=(d*j-f*h)*u+(h*b-j*a)*v+(a*f-b*d)*t;
      const length=Math.hypot(X,Y,Z)||1;
      n.setXYZ(i,X/length,Y/length,Z/length);
    }
  };
}
