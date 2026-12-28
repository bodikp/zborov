// South aisle, west front and Matthias Tower. Dimensions describe the inner edges
// of the masonry. The glass sits behind the mouldings on the same arch.
import {moulding,openQuatrefoil,floralBoss} from './gothic.js';
import {elevation,turn} from './stonework.js';

const ashlar='dressedCourse',stone='carvedStone',pale=0xd4c8b4,base=0xa99982,trim=0xe7dcc7;
const {cos,sin,PI}=Math;
// Share the opening with the inward-facing organ loft.
export const upperWestLight={
  sill:15.6,head:22.24,span:4.44,lights:4,rise:3.21,
  // Centre, radius, lobe count, rotation and glass panel.
  foils:[
    [0,20.758,.539,4,PI/4,3],
    ...[0,PI/2,PI,3*PI/2].map(a=>[1.024*sin(a),20.758+1.024*cos(a),.404,3,a,0]),
    [-1.005,19.732,.407,4,PI/4,2],[1.005,19.732,.407,4,PI/4,2]
  ]
};

// Small trefoils recur on every shaft. Two continuous profiles share
// their spring points and use four sides on the slender ribs.
export function smallArch(f,x,y,z,w,h,r){
  const arc=(t,d)=>[x+(.5*w-d)*cos(PI*t),y+(h-d)*sin(PI*t)];
  moulding(f,stone,pale,t=>arc(t,0),z,r,12,4);
  const cut=t=>arc(t,.6*r+Math.min(.122*w,.239*h)*(1-Math.abs(sin(3*PI*t))));
  moulding(f,stone,trim,cut,z+r*.29,.68*r,18,4);
}

function tracery(f,span,spring,rise,z,lights){
  const pitch=span/lights;
  for(let i=0;i<lights;i++){
    const x=(i-(lights-1)/2)*pitch;
    smallArch(f,x,spring,z,pitch,.4*pitch,.036);
    for(const s of [-1,1]){
      const head=t=>[x+s*pitch*(cos(t*PI/3)-.5),spring+.58*pitch*sin(t*PI/3)];
      moulding(f,stone,pale,head,z,.048,8,4);
    }
  }
  // Branch the mullions around the lobes of the head. Two-light and
  // three-light openings meet the crown at different angles.
  for(const s of [-1,1]){
    const branch=t=>[s*span*(lights===2?.39*t*t:.166*(1-t)**2),
      spring+rise*(lights===2?.56*t:.55*t)];
    moulding(f,stone,pale,branch,z,.053,10,4);
    if(lights===3){
      const leaf=t=>[s*span*(.467-.467*t),spring+rise*(.11+.26*sin(PI*t)+.34*t)];
      moulding(f,stone,pale,leaf,z,.05,12,4);
    }
    const arc=t=>[s*span*.223*sin(t*PI),spring+rise*(.434+.529*t)];
    moulding(f,stone,trim,arc,z,.044,12,4);
    const lobe=t=>[s*span*(.208+.15*cos(t*PI*1.22)),spring+rise*(.417+.137*sin(t*PI*1.22))];
    moulding(f,stone,pale,lobe,z,.038,10,4);
  }
  smallArch(f,0,spring+.625*rise,z,.32*span,.228*rise,.035);
}

export function recessedBay(f,{width,lo,hi,sill,head,span,rise,lights=2,transom,depth=.43,glaze,sillDrop=.17},pattern=tracery){
  const half=span/2,spring=head-rise,margin=.32;
  const opening=half+margin,foot=sill-sillDrop;
  f.pane(ashlar,pale,0,(lo+foot)/2,0,width,foot-lo);
  f.box('bandStone',trim,0,foot-.04,.02,2*opening+.06,.095,.14);
  // Each profile step runs from the foot up the jamb, then turns along
  // the pointed arch. Leave the masonry behind the opening empty.
  const profile=[[0,-depth],[.072,-depth+.08],[.104,-depth+.195],[.196,-.161],[.238,-.112],[margin,0]];
  for(const s of [-1,1]){
    f.pane(ashlar,pale,s*(width/2+opening)/2,(hi+foot)/2,0,width/2-opening,hi-foot);
    const arc=(t,d)=>[s*(half+d)*(2*cos(t*PI/3)-1),spring+(rise+d*1.19)*sin(t*PI/3)/sin(PI/3)];
    for(let i=1;i<profile.length;i++){
      const [a,za]=profile[i-1],[b,zb]=profile[i];
      const bottom=d=>sill-(sill-foot)*d/margin;
      if(s===1)f.quad('bandStone',base,[-half-b,bottom(b),zb],[half+b,bottom(b),zb],
        [half+a,bottom(a),za],[-half-a,bottom(a),za]);
      const colour=i%2?pale:base;
      f.quad(stone,colour,[s*(half+a),bottom(a),za],[s*(half+b),bottom(b),zb],
        [s*(half+b),spring,zb],[s*(half+a),spring,za]);
      for(let j=0;j<16;j++){
        const t=j/16,u=(j+1)/16,b0=arc(t,b),b1=arc(u,b);
        f.quad(stone,colour,[...arc(t,a),za],[...b0,zb],[...b1,zb],[...arc(u,a),za]);
        if(b===margin)f.quad(ashlar,pale,[...b0,0],[...b1,0],[b1[0],hi,0],[b0[0],hi,0]);
      }
    }
    for(const [d,z] of [[.107,-depth+.194],[.239,-.103]]){
      moulding(f,stone,trim,t=>arc(t,d),z,.044,16);
      f.box(stone,trim,s*(half+d),(spring+sill)/2,z,.081,spring-sill,.083);
    }
  }
  if(glaze)glaze(f,{span,sill,spring,rise,depth});
  else f.arch('glass',0x536173,0,sill,-depth,span,head-sill,rise);
  const z=.076-depth;
  for(let i=1;i<lights;i++)f.box(stone,pale,span*(i/lights-.5),(sill+spring)/2,z,.109,spring-sill,.189);
  if(transom){
    f.box(stone,base,0,transom,z+.117,span+.37,.25,.486);
    f.box(stone,trim,0,transom+.113,z+.178,span+.43,.091,.506);
  }
  if(!glaze)for(let y=sill+.714;y<spring-.15;y+=.714){
    if(!transom||Math.abs(y-transom)>.24)f.box('metal',0x544a40,0,y,.024-depth,span,.038,.039);
  }
  pattern(f,span,spring,rise,z,lights);
}

// Crockets climb the slopes above the clustered shafts. Face the outer
// mouldings along the local wall even where the buttress turns a corner.
export function crocketedSpire(batch,f,u,y,d,h,r){
  const [x,,z]=f.point(u,y,d);
  const profile=[[0,1],[.092,1.14],[.126,.884],[.743,.216],[.797,.45],[.859,.27],[.928,.382],[1,0]];
  const [X,,Z]=f.point(u+1,y,d);
  turn(batch,x,z,profile.map(([a,b])=>[y+a*h,b*r,pale,stone]),4,Math.atan2(Z-z,X-x));
  // A folded leaf on each hip also reads in profile from the next bay.
  for(let i=0;i<7;i++)for(let j=0;j<4;j++){
    const t=.143+i*.086,w=.884-(t-.126)*1.083;
    const a=cos(j*PI/2),b=sin(j*PI/2);
    const p=(k,s,v)=>[u+r*(a*(w+k)-b*s),y+h*(t+v),d+r*(b*(w+k)+a*s)];
    const foot=p(-.115,0,-.012),fold=p(.284,0,.029),tip=p(.298,0,.074);
    for(const s of [-1,1]){
      const edge=p(.144,.199*s,.038);
      f.quad(stone,pale,foot,p(-.224,.159*s,.024),edge,fold);
      f.quad(stone,trim,fold,edge,p(.313,.145*s,.061),tip);
    }
  }
}

// Stepped, diamond-ended piers below the pierced parapet. The tall
// shaft continues above both adjacent handrails to a single pinnacle.
export function southAislePier(batch,f,depth){
  const [a,,b]=f.point(0,0,0),[c,,e]=f.point(1,0,0),angle=Math.atan2(e-b,c-a);
  if(!depth){
    crocketedSpire(batch,f,0,13.225,0,3.334,.341);
    return;
  }
  for(const [lo,hi,w,fraction] of [[.04,4.04,1.137,1],[4.04,6.74,.934,.82],
    [6.74,10.32,.807,.723],[10.32,13.47,.523,.542]]){
    const d=depth*fraction;
    const v=d-w*.66,h=hi-lo;
    f.box(ashlar,pale,0,lo+h/2,v/2-.081,w,h,v+.162);
    const [x,,z]=f.point(0,0,v);
    turn(batch,x,z,[[lo,d-v],[hi,d-v,pale,ashlar],[hi+.035,d-v+.084,base],
      [hi+.166,d-v+.068,trim],[hi+.201,d-v-.045,pale],[hi+.201,0,pale]],4,angle);
    f.box('bandStone',trim,0,hi+.058,v/2,w+.111,.141,v+.122);
    if(lo<6)continue;
    for(const s of [-1,1]){
      const g=elevation(batch,(u,y,z)=>f.point(s*w*.32+(u+s*z)/Math.SQRT2,y,d-w*.32+(z-s*u)/Math.SQRT2));
      for(const j of [-1,1])g.box(stone,trim,j*w*.374,(lo+hi)/2,.031,.082,h,.112);
      smallArch(g,0,hi-.597,.058,w*.721,.398,.042);
      crocketedSpire(batch,g,0,hi-.289,.052,1.646,.191);
    }
  }
  crocketedSpire(batch,f,0,13.466,depth*.293,3.176,.337);
}

export function southAisleBay(f,back,width,lights){
  // The inner wall and outer face use a common head and sill. The
  // short, angled masonry return to Matthias has no full-height light.
  const sill=4.34,head=10.24,span=lights===2?1.51:2.096,rise=1.647;
  if(lights){
    recessedBay(f,{width,lo:.04,hi:12.08,sill,head,span,rise,lights});
    back.arch('leadedLight',0xe0ceaa,0,sill,.564,span,head-sill,rise,.091,trim);
    for(let i=1;i<lights;i++)back.box(stone,pale,span*(i/lights-.5),(sill+head-rise)/2,
      .607,.11,head-rise-sill,.136);
    tracery(back,span,head-rise,rise,.618,lights);
  }else f.pane(ashlar,pale,0,6.06,0,width,12.04);
  // Keep the internal lit face separate, as in the rest of the nave.
  back.pane(ashlar,pale,0,6.06,.536,width,12.04);
  for(const s of [-1,1])f.box(ashlar,pale,s*(width/2-.021),6.06,-.274,.064,12.04,.549);
  for(const [y,h,d] of [[.348,.616,.198],[4.029,.141,.194],[11.86,.426,.303],[12.153,.173,.395],[13.276,.151,.347]])
    f.box('bandStone',y<12?base:trim,0,y,.031,width+.01,h,d);
  // KE-WM-192132, 8189793. West of the porch the wider bay ends
  // with a single light between the last post and a carved corbel.
  const single=lights===3&&width>5;
  const count=single?5:2*Math.max(1,Math.round(width/2.37)),pitch=width/count;
  for(let j=0;j<count;j++){
    const u=pitch*(j+.5-count/2);
    openQuatrefoil(f,u,12.71,-.017,pitch,.983,.175,pale);
    if(j%2===0)f.box(stone,pale,u-pitch/2,12.71,.082,.114,1.159,.179);
  }
  if(single){
    const x=width/2-.104;
    f.box(stone,pale,x,12.717,.097,.197,1.15,.222);
    f.box(stone,trim,x,12.213,.162,.29,.147,.286);
    floralBoss(f,stone,trim,x,12.132,.297,.187,7);
    for(const side of [-1,1]){
      const branch=t=>[x+side*(.084+.163*t),12.123+.081*t-.067*sin(PI*t)];
      moulding(f,stone,base,branch,.244,.031,9);
    }
  }
}

// Pairs of interlocking arcs enclose an open quatrefoil. End the
// partial repeats at the posts before turning a corner.
export function quatrefoilRail(f,width,count,y,z){
  const pitch=width/count;
  for(let j=0;j<count;j++){
    const u=pitch*(j+.5-count/2);
    for(const s of [-1,1]){
      const sweep=t=>[u+pitch*(t-.5),y+s*.512*sin(PI*t)];
      moulding(f,stone,pale,sweep,z,.048,12,4);
    }
    for(let k=0;k<4;k++){
      const leaf=t=>{
        const a=(k+t-.5)*PI/2,r=.263+.129*sin(t*PI)+.061*sin(t*PI)**2;
        return [u+pitch*r*cos(a),y+r*sin(a)];
      };
      moulding(f,stone,trim,leaf,z,.045,6,4);
    }
    if(j%2===0)f.box(stone,pale,u-pitch/2,y,z,.114,1.159,.179);
  }
}
