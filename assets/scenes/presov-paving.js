// Distance to low edges in the assembled square. Use this for the darkening
// at sheltered joints in the paving, independent of the direction of sunlight.
export function pavingField(trees){
  const width=960,height=1080;
  const distance=new Float32Array(width*height).fill(20);
  function cell(x,z){
    const i=Math.round((x+105)*4),j=Math.round((z+120)*4);
    return i>0&&i<width-1&&j>0&&j<height-1?i+width*j:-1;
  }
  function mark(x,z){
    const i=cell(x,z);
    if(i>=0)distance[i]=0;
  }
  for(const [x,z] of trees)mark(x,z);
  function edge(a,b){
    if(a[1]<.105||a[1]>.88||b[1]!==a[1])return;
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])*5);
    for(let k=0;k<n;k++)mark(a[0]+(b[0]-a[0])*k/n,a[2]+(b[2]-a[2])*k/n);
  }
  function collect(batch){
    return {...batch,quad(m,c,a,b,d,e,...rest){
      edge(a,b);edge(d,e);
      batch.quad(m,c,a,b,d,e,...rest);
    }};
  }
  function finish(){
    // Two chamfer sweeps. Distances are in quarter metres.
    for(const step of [1,-1]){
      const end=distance.length-width-1;
      for(let k=width+1;k<end;k++){
        const i=step===1?k:distance.length-1-k,j=i-step*width;
        distance[i]=Math.min(distance[i],distance[i-step]+1,distance[j]+1,
          distance[j-1]+1.414,distance[j+1]+1.414);
      }
    }
  }
  function value([x,,z]){
    const d=distance[cell(x,z)]??20;
    const tone=.86+.061*Math.sin(x*.71+z*.37)+.038*Math.cos(2.32*z-.4*x)+.043*Math.sin(3*x+4*z);
    return tone*(1-.53*Math.exp(-.56*d));
  }
  function cover(f,m,c,left,right,near,far,y){
    function tile(x,z,w,h){
      const centre=f.point(x+w/2,y,z+h/2);
      const d=distance[cell(centre[0],centre[2])]??20;
      if(Math.max(w,h)>.29&&d<4+2*Math.hypot(w,h)){
        for(const u of [0,w/2])for(const v of [0,h/2])tile(x+u,z+v,w/2,h/2);
        return;
      }
      const points=[[x,y,z+h],[x+w,y,z+h],[x+w,y,z],[x,y,z]];
      f.quad(m,c,...points,points.map(p=>value(f.point(...p))));
    }
    const nx=Math.ceil((right-left)/2),nz=Math.ceil((far-near)/2);
    const w=(right-left)/nx,h=(far-near)/nz;
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)tile(left+i*w,near+j*h,w,h);
  }
  return {collect,finish,cover};
}
