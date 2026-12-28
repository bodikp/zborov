// Bent leafy sprays in an elevation frame. The centreline is sampled in
// metres, starting at the first pot. Keep the open spaces between sprays
// in both the silhouette and the cast shadow.
export function garland(f,spine,length,seed){
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const sprays=Math.ceil(length*87);
  for(let j=0;j<sprays;j++){
    const t=(j+rand())*length/sprays;
    const [x,y,z]=spine(t),[a,b]=spine(t+.15);
    const theta=rand()*2*Math.PI,r=.094+.116*rand(),h=r*Math.cos(theta);
    const dx=(b-y)*h/.15,dy=(x-a)*h/.15,dz=r*Math.sin(theta);
    const p=u=>[x+u*dx,y+u*dy,z+u*dz];
    for(const u of [0,.43]){
      const o=p(u),q=p(u+.56);
      f.quad('varnishedWood',0x483926,o,q,[q[0]+.006,q[1]+.005,q[2]-.005],[o[0]+.006,o[1]+.005,o[2]-.005]);
    }
    for(let i=0;i<12;i++){
      const u=rand(),[l,m,n]=p(u);
      const ang=rand()*2*Math.PI,w=.009+rand()*.013;
      const tip=[l+.29*dx+.044*Math.cos(ang),m+.29*dy+.044*Math.sin(ang),n+.28*dz+.048*(rand()-.5)];
      const edge=s=>[(l+tip[0])/2-s*w*Math.sin(ang),(m+tip[1])/2+s*w*Math.cos(ang),(n+tip[2])/2+s*w*.55];
      const tint=[0x414a21,0x364222,0x677438,0x384020,0x2b371c,0x718441][Math.floor(rand()*6)];
      f.quad('leaf',tint,[l,m,n],edge(-1),tip,edge(1),[.32+u*.4,.53+u*.35,1,.68+u*.32]);
    }
  }
}
