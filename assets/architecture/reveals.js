// A continuous outer skin around openings, backed by the main wall core.
// Side, soffit and sill shading meet at the same depth as the glazing.
export function reveals(f,paint,width,bottom,top,depth,openings){
  const panel=(l,r,b,t)=>{
    if(r-l>.001&&t-b>.001)f.pane('render',paint,(l+r)/2,(b+t)/2,0,r-l,t-b);
  };
  let edge=0;
  for(const {x,y,w,h} of openings){
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2;
    if(l<edge-.001||r>width+.001||b<bottom-.001||t>top+.001)
      throw Error('Opening outside masonry '+[l,r,b,t,edge,width,bottom,top]);
    panel(edge,l,bottom,top);
    panel(l,r,bottom,b);
    panel(l,r,t,top);
    const corners=[[l,b],[r,b],[r,t],[l,t]];
    corners.forEach((a,i)=>{
      const c=corners[(i+1)%4];
      f.quad('render',paint,[...a,0],[...c,0],[...c,-depth],[...a,-depth],[.89,.89,.38,.38]);
    });
    edge=r;
  }
  panel(edge,width,bottom,top);
  for(const x of [0,width])f.quad('render',paint,[x,bottom,0],[x,top,0],[x,top,-depth],[x,bottom,-depth]);
}

// Small differences between occupied rooms. Keep reflection above the
// transom clear, and vary the fall of a blind independently of the frame.
export function curtains(f,x,y,w,h,seed){
  const choice=seed%9;
  const c=[0xd6c9ad,0xc0bdb1,0x968674,0x89908c][seed%4];
  if(choice<3){
    const drop=h*(.17+.26*choice);
    for(let j=0;j<drop/.088;j++)
      f.pane('boards',c,x,y+h*.48-.045-j*.088,.051,w*.92,.081,[.52,.52,.93,.93]);
  }else if(choice<7){
    for(const s of [-1,1])for(let j=0;j<6;j++){
      const pt=(k,t)=>[x+s*w*(.45-k*(.028+.012*t)),y+h*t,.051];
      f.quad('boards',c,pt(j,-.46),pt(j+1,-.46),pt(j+1,.15),pt(j,.15),[.44,.23,.51,.84]);
    }
  }
}
