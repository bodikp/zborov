// Quads have separate vertices so UV seams and pigments can change abruptly.
// Average only normals meeting at the same point within a shallow dihedral.
// A compact linked list avoids making a JS object per corner on large carvings.
export function carvedNormals(position,normal){
  const n=position.count,heads=new Int32Array(n),next=new Int32Array(n);
  const result=normal.clone();
  for(let i=0;i<n;i++){
    const x=Math.round(position.getX(i)*20000),y=Math.round(position.getY(i)*20000),
      z=Math.round(position.getZ(i)*20000);
    const bucket=((Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))>>>0)%n;
    next[i]=heads[bucket];
    heads[bucket]=i+1;
  }
  for(let k=0;k<n;k++){
    for(let a=heads[k]-1;a>=0;a=next[a]-1){
      const x=position.getX(a),y=position.getY(a),z=position.getZ(a);
      const u=normal.getX(a),v=normal.getY(a),w=normal.getZ(a);
      let dx=u,dy=v,dz=w;
      for(let b=heads[k]-1;b>=0;b=next[b]-1){
        if(b===a||Math.abs(x-position.getX(b))>.00005||
          Math.abs(y-position.getY(b))>.00005||Math.abs(z-position.getZ(b))>.00005)continue;
        const cosine=u*normal.getX(b)+v*normal.getY(b)+w*normal.getZ(b);
        if(cosine<.53)continue;
        dx+=normal.getX(b);dy+=normal.getY(b);dz+=normal.getZ(b);
      }
      const length=Math.hypot(dx,dy,dz);
      if(length>0)result.setXYZ(a,dx/length,dy/length,dz/length);
    }
  }
  return result;
}
