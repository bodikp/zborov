// Shared tracery in the local elevation frame. Paths use metres and can
// continue around a lobe without leaving open mitres at each chord.
export function moulding(f,m,c,path,z,r,steps=12,sides=6){
  const points=Array.from({length:steps+1},(_,j)=>path(j/steps));
  const rings=points.map(([x,y],j)=>{
    const [a,b]=points[Math.max(0,j-1)],[u,v]=points[Math.min(steps,j+1)];
    const d=Math.hypot(v-b,u-a)||1;
    return Array.from({length:sides},(_,i)=>{
      const t=i*2*Math.PI/sides,w=r*Math.cos(t)/d;
      return [x-w*(v-b),y+w*(u-a),z+r*Math.sin(t)];
    });
  });
  for(let j=1;j<rings.length;j++)for(let i=0;i<sides;i++){
    const k=(i+1)%sides,a=rings[j-1],b=rings[j];
    f.quad(m,c,a[i],a[k],b[k],b[i],.96);
  }
}

// Pair of cusp arms joining at the head. Keep the background open.
export function ogee(f,m,c,x,y,z,w,h,r){
  for(const side of [-1,1]){
    const path=t=>[x+side*w*.5*(1-t*t*(3-2*t)),y+h*t];
    moulding(f,m,c,path,z,r,10);
  }
}
