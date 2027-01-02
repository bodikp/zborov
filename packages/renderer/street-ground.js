import {eyeHeight} from './navigation.js';

// Rasterise one walkable surface at 10 cm spacing. base removes any grade
// already present in emitted vertices. grade restores it under a moving foot.
export function buildStreetGround(model,{width,length,u,v,trees,grade,base=()=>0}){
  // Centimetres above the assumed level plaza. -128 represents missing
  // support. Test the swept body against both sides of thin triangle edges.
  const floor=new Int8Array(width*length).fill(-128),wall=new Uint8Array(floor.length);
  function line(x,y,a,b){
    const n=Math.ceil(Math.max(Math.abs(x-a),Math.abs(y-b)))||1;
    for(let i=0;i<=n;i++){
      const j=Math.floor(x+(a-x)*i/n),k=Math.floor(y+(b-y)*i/n);
      if(j>=0&&k>=0&&j<width&&k<length)wall[k*width+j]=1;
    }
  }
  function face(x,y,a,b,d,e,h,solid){
    if(solid){line(x,y,a,b);line(a,b,d,e);line(d,e,x,y)}
    const det=(a-x)*(e-y)-(b-y)*(d-x);
    if(Math.abs(det)<.01)return;
    const left=Math.max(0,Math.floor(Math.min(x,a,d))),right=Math.min(width-1,Math.floor(Math.max(x,a,d)));
    const top=Math.max(0,Math.floor(Math.min(y,b,e))),bottom=Math.min(length-1,Math.floor(Math.max(y,b,e)));
    for(let k=top;k<=bottom;k++)for(let j=left;j<=right;j++){
      const p=((j+.5-x)*(e-y)-(k+.5-y)*(d-x))/det;
      const q=((k+.5-y)*(a-x)-(j+.5-x)*(b-y))/det;
      if(p<0||q<0||p+q>1)continue;
      const i=k*width+j;
      if(solid)wall[i]=1;
      else floor[i]=Math.max(floor[i],h);
    }
  }
  for(const [part,layer] of Object.entries(model.parts)){
    if(part==='Trees')continue; // canopy LODs change, trunk sites are fixed
    const threshold=layer.userData?.walkableHeight??.24;
    for(const mesh of layer.children){
      if(!mesh.isMesh)continue;
      const {index,attributes:{position}}=mesh.geometry;
      const xyz=position.array,idx=index?.array;
      for(let j=0;j<(idx?.length??position.count);j+=3){
        const i=3*(idx?idx[j]:j),k=3*(idx?idx[j+1]:j+1),l=3*(idx?idx[j+2]:j+2);
        const a=xyz[i+1]-base(xyz[i],xyz[i+2]);
        const b=xyz[k+1]-base(xyz[k],xyz[k+2]);
        const c=xyz[l+1]-base(xyz[l],xyz[l+2]);
        const low=Math.min(a,b,c),high=Math.max(a,b,c);
        if(low>1.9||high<-.04)continue;
        const solid=high>threshold&&!layer.userData?.stairFlight;
        if(!solid&&high-low>.015)continue;
        face(u(xyz[i],xyz[i+2]),v(xyz[i],xyz[i+2]),u(xyz[k],xyz[k+2]),v(xyz[k],xyz[k+2]),
          u(xyz[l],xyz[l+2]),v(xyz[l],xyz[l+2]),Math.round(high*100),solid);
      }
    }
  }
  for(const [x,z] of trees){
    const a=u(x,z),b=v(x,z);
    for(let i=-2;i<=2;i++)line(a-2,b+i,a+2,b+i);
  }
  function support(x,z){
    const a=u(x,z),b=v(x,z),j=Math.floor(a),k=Math.floor(b);
    if(j<3||j>=width-3||k<3||k>=length-3)return null;
    const h=floor[k*width+j];
    if(h===-128)return null;
    for(let i=k-3;i<=k+3;i++)for(let l=j-3;l<=j+3;l++){
      if(wall[i*width+l]&&(i+.5-b)**2+(l+.5-a)**2<3.45**2)return null;
    }
    return h/100+grade(x,z);
  }
  return support;
}

export function pedestrian(support,start){
  let x,z,y;
  function place(a,b){
    const h=support(a,b);
    if(h===null)return false;
    x=a;z=b;y=h;
    return true;
  }
  if(!place(...start))throw Error('Blocked street start '+start);
  function step(a,b){
    const h=support(a,b);
    return h!==null&&Math.abs(h-y)<=.18&&place(a,b);
  }
  return {place,support,get eye(){return [x,y+eyeHeight,z]},move(dx,dz){
    const n=Math.ceil(Math.hypot(dx,dz)/.045);
    for(let i=0;i<n;i++){
      const a=x+dx/n,b=z+dz/n;
      if(!step(a,b)){
        if(dx)step(a,z);
        if(dz)step(x,b);
      }
    }
  }};
}

// A coarse roof and terrain envelope for flight, independent of the fine
// walking grid. Build on first takeoff only. Keep the grid local even when
// a world includes a distant landscape. Landing always uses the walker.
export function flightSurface(group,stops){
  const xs=stops.map(s=>s.at[0]),zs=stops.map(s=>s.at[1]);
  const left=Math.floor(Math.min(...xs))-120,top=Math.floor(Math.min(...zs))-120;
  const width=Math.ceil(Math.max(...xs))-left+120,length=Math.ceil(Math.max(...zs))-top+120;
  const step=Math.max(.75,Math.max(width,length)/1800);
  const w=Math.ceil(width/step),h=Math.ceil(length/step);
  const roof=new Float32Array(w*h).fill(-Infinity);
  group.updateMatrixWorld(true);
  group.traverseVisible(mesh=>{
    // Sector children only partition the original parent index for rendering.
    if(!mesh.isMesh||mesh.isInstancedMesh||mesh.userData.drawSector)return;
    const {attributes:{position:p},index}=mesh.geometry;
    if(!p)return;
    const m=mesh.matrixWorld.elements;
    const vertices=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      vertices[i*3]=(m[0]*x+m[4]*y+m[8]*z+m[12]-left)/step;
      vertices[i*3+1]=m[1]*x+m[5]*y+m[9]*z+m[13];
      vertices[i*3+2]=(m[2]*x+m[6]*y+m[10]*z+m[14]-top)/step;
    }
    for(let i=0;i<(index?.count??p.count);i+=3){
      const a=3*(index?index.getX(i):i),b=3*(index?index.getX(i+1):i+1),c=3*(index?index.getX(i+2):i+2);
      const x=vertices[a],z=vertices[a+2],y=vertices[a+1];
      const u=vertices[b]-x,v=vertices[b+2]-z,r=vertices[c]-x,s=vertices[c+2]-z;
      const det=u*s-r*v;
      if(Math.abs(det)<1e-6)continue;
      const x0=Math.max(0,Math.floor(x+Math.min(0,u,r))),x1=Math.min(w-1,Math.floor(x+Math.max(0,u,r)));
      const z0=Math.max(0,Math.floor(z+Math.min(0,v,s))),z1=Math.min(h-1,Math.floor(z+Math.max(0,v,s)));
      for(let j=z0;j<=z1;j++)for(let k=x0;k<=x1;k++){
        const t=((k+.5-x)*s-(j+.5-z)*r)/det,q=((j+.5-z)*u-(k+.5-x)*v)/det;
        if(t<0||q<0||t+q>1)continue;
        const level=y+t*(vertices[b+1]-y)+q*(vertices[c+1]-y);
        roof[j*w+k]=Math.max(roof[j*w+k],level);
      }
    }
  });
  return (x,z)=>{
    const i=Math.floor((x-left)/step),j=Math.floor((z-top)/step);
    if(i<0||j<0||i>=w||j>=h)return Infinity;
    return roof[j*w+i];
  };
}
