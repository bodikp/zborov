// Coordinates are on the finished plaster face. Model the returns of the
// projecting members, with a narrow gradient where they cut off sky light.
export function cornice(f,x,y,width,colour,paint){
  f.pane('render',paint,x,y-.87,.012,width,.4,[.93,.93,.36,.36]);
  for(const [dy,depth,height] of [[-.698,.146,.063],[-.536,.27,.042],[-.224,.395,.056],[-.056,.496,.074]])
    f.box('skim',colour,x,y+dy,depth/2,width,height,depth);
  f.pane('skim',colour,x,y-.343,.299,width,.128,[.81,.81,.28,.28]);
  f.box('standing',0x756f65,x,y+.004,.443,width,.038,.173);
}

// Cased sill panel, with a raised border and inset plaster field.
export function apron(f,x,top,w,h,trim,field){
  const y=top-h/2;
  f.pane('skim',field,x,y,.048,w,h,[.81,.83,.49,.48]);
  for(const s of [-1,1]){
    f.box('skim',trim,x+s*(w/2-.045),y,.068,.09,h,.095);
    f.box('skim',trim,x,y+s*(h/2-.036),.073,w-.18,.072,.104);
  }
}

// Tapered stucco console. Separate end faces give the underside real depth
// when approaching a hood obliquely.
export function consoleBlock(f,x,top,width,height,depth,colour){
  const point=(s,t)=>[x+s*width*(.3+.2*t),top-height*(1-t),.08+depth*(.18+.82*t*t)];
  for(let i=0;i<4;i++){
    const t=i/4,v=(i+1)/4;
    f.quad('skim',colour,point(-1,t),point(1,t),point(1,v),point(-1,v),[.43,.43,.79,.79]);
    for(const s of [-1,1]){
      const a=point(s,t),b=point(s,v);
      f.quad('skim',colour,a,b,[b[0],b[1],0],[a[0],a[1],0],[.83,.9,.39,.38]);
    }
  }
  f.box('skim',colour,x,top,.08+depth/2,width+.054,.07,depth+.037);
}

export function radialHead(f,x,spring,r,trim,wood){
  const p=(t,d)=>[x+d*Math.cos(t),spring+d*Math.sin(t)];
  for(let i=0;i<18;i++){
    const a=i*Math.PI/18,b=(i+1)*Math.PI/18;
    for(const [d,z,w] of [[r+.205,.138,.075],[r+.036,.162,.045],[r-.03,.113,.046]])
      f.strip('skim',trim,p(a,d),p(b,d),z,w);
    if(i%3===0&&i)f.strip('joinery',wood,[x,spring],p(a,r),.15,.036);
  }
  f.box('skim',trim,x,spring+r+.16,.163,.159,.32,.185);
  for(const s of [-1,1])f.box('skim',trim,x+s*(r+.102),spring,.159,.347,.108,.209);
}
