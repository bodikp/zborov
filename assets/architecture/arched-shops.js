import {wall,elevation} from './stonework.js';

// Shallow round-headed shop windows and doors. The site supplies bay
// centres and widths as fractions of the façade, ordered from the left.
function archedShop(f,a,i){
  const {width,ground,archedShops:shops,paint,trim}=a;
  const [centre,span]=shops[i],x=centre*width,w=span*width,wood=0x5b2d22;
  const sill=.106,rise=.431*w,spring=.54*ground,door=i===(a.archedDoor??0);
  const p=(t,r=1)=>[x+w*.5*r*Math.cos(t),spring+rise*r*Math.sin(t)];
  f.arch('glass',door?0x372e29:0x354240,x,sill,.148,w,spring+rise-sill,rise,.095,wood,false);
  f.box('joinery',wood,x,spring,.202,w+.193,.106,.12);
  f.box('bandStone',trim,x,.087,.164,w+.206,.157,.413);
  for(const s of [-1,1]){
    const u=x+s*w*.244;
    f.box('joinery',wood,u,.216,.194,w*.474,.203,.101);
    f.pane('glass',door?0x453a32:i%2?0x5b6462:0x48534d,u,spring*.604,.172,w*.452,spring*.673);
    f.box('joinery',wood,u,.519,.209,w*.478,.049,.071);
    if(door)f.box('metal',0xaa8252,x+s*.088,1.118,.228,.036,.419,.064);
    else f.box('joinery',wood,x+s*w*.28,spring*.55,.189,.033,spring*.881,.058);
  }
  f.box('joinery',wood,x,spring*.5,.201,.067,spring,.086);
  for(let j=0;j<16;j++){
    const l=j*Math.PI/16,r=(j+1)*Math.PI/16;
    f.strip('joinery',wood,p(l),p(r),.237,.071);
    f.strip('skim',paint,p(l,1.184),p(r,1.184),.142,.075);
    if(j%4===2)f.strip('joinery',0x895940,p(l,.126),p(l),.205,.044);
  }
  f.ring('joinery',wood,x,spring,.221,w*.088,.064,14);
}

// Decorative infill on the shared frontage with shops disabled. Preserve
// its standard upper sash pitch, roof, returns, material keys and wall.
export function archedShops(batch,a){
  const {x,z,angle,width:w,ground:g,storey,levels,bays,paint,trim,eave:h}=a;
  const f=elevation(batch,wall(x,z,angle)),step=w/bays,c=a.accent??trim;
  let end=0;
  for(const [centre,span] of a.archedShops){
    if(!(span>0&&centre-span/2>end&&centre+span/2<1))throw Error('Overlapping fanlights '+a.id);
    end=centre+span/2;
  }
  f.box('render',paint,w/2,g*.482,.047,w-.579,g*.946,.067);
  a.archedShops.forEach((_,i)=>archedShop(f,a,i));
  for(let i=0;i<=bays;i++){
    const u=i===0?.296:i===bays?w-.296:i*step;
    const size=i===1?.421:.208;
    f.box('skim',c,u,(g+h)/2,.076,size,h-g-.47,.197);
    for(const top of [g+.233,h-.72])f.box('skim',c,u,top,.099,size+.119,.204,.24);
    if(i===bays)continue;
    for(let j=0;j<levels-1;j++){
      const y=g+storey*(j+.48),x=(i+.5)*step;
      f.box('skim',c,x,y-storey*.25-.492,.083,step*.458,.362,.134);
      f.box('skim',paint,x,y-storey*.25-.488,.147,step*.377,.244,.067);
      if(j)f.ring('skim',c,x,y+storey*.25+.576,.105,.171,.072,24);
    }
  }
}
