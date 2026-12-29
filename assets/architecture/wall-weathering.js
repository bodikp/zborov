export function weathered(batch,{base=0,spacing=.245}={}){
  function quad(m,c,a,b,d,e,s,along,metric,coat,interfaces){
    const width=Math.hypot(b[0]-a[0],b[2]-a[2]),h=e[1]-a[1];
    if(metric||!['render','dressedCourse','bandStone'].includes(m)||h<.85||width<.65||
      b[1]!==a[1]||e[0]!==a[0]||e[2]!==a[2]||d[0]!==b[0]||d[2]!==b[2])
      return batch.quad(m,c,a,b,d,e,s,along,metric,coat,interfaces);
    const n=Math.ceil(width/spacing);
    function sample(i,y){
      const u=i/n,x=a[0]+(b[0]-a[0])*u,z=a[2]+(b[2]-a[2])*u,v=a[1]+y;
      const wet=.5+.25*Math.sin(x*3+z*9)+.25*Math.cos(x*11-z*13);
      const tone=.949+.024*Math.sin(1.9*x+2.5*z+.87*v)+.031*Math.cos(z-x+v*.26)
        -(.23+.16*wet)*Math.exp(-(v-base)*2.56)-.078*wet*wet;
      return {p:[x,v,z],tone};
    }
    const heights=[0,.13,.38];
    for(let y=.75;y<h-.45;y+=.85)heights.push(y);
    heights.push(h-.28,h-.08,h);
    let row=heights.map(y=>sample(0,y));
    for(let i=1;i<=n;i++){
      const next=heights.map(y=>sample(i,y));
      for(let j=1;j<heights.length;j++){
        const corners=[row[j-1],next[j-1],next[j],row[j]];
        batch.quad(m,c,...corners.map(q=>q.p),corners.map(q=>q.tone));
      }
      row=next;
    }
  }
  return {quad,part:batch.part,placed:batch.placed};
}
