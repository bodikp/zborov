// Flush grooved tram rail. Gauge is measured between the inner faces
// of the running heads. The flangeways face each other. All dimensions
// are in metres above the finished paving.
export function tramTrack(batch,line,gauge){
  const direction=line.slice(1).map(([x,z],j)=>{
    const dx=x-line[j][0],dz=z-line[j][1],d=Math.hypot(dx,dz);
    return [dz/d,-dx/d];
  });
  // Mitre each offset independently so the rail heads stay parallel
  // through close-spaced survey points on a curve.
  const sections=line.map(([x,z],i)=>{
    const a=direction[i-1]??direction[0],b=direction[i]??a;
    const k=1+a[0]*b[0]+a[1]*b[1];
    return (u,y)=>[x+u*(a[0]+b[0])/k,y,z+u*(a[1]+b[1])/k];
  });
  const patina=0x593c32,steel=0xaaa399,groove=0x211c1b;
  const profile=[[-.091,.001],[-.065,.003,patina],[-.057,.009,patina],
    [-.041,.009,0x766258],[-.037,.002,groove],[0,.002,groove],
    [0,.012,patina],[.009,.016,0x977867],[.053,.016,steel],
    [.064,.011,0x745045],[.078,.003,patina],[.104,.001,groove]];
  for(let i=1;i<sections.length;i++)for(const s of [-1,1]){
    const p=(j,[u,y])=>sections[j](s*(gauge/2+u),y);
    for(let n=1;n<profile.length;n++){
      const a=profile[n-1],b=profile[n];
      const l=s>0?i:i-1,r=s>0?i-1:i;
      batch.quad('metal',b[2],p(l,a),p(l,b),p(r,b),p(r,a));
    }
  }
}
