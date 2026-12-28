// MP-180, ways 972295226 and 972295227. © OpenStreetMap contributors,
// ODbL 1.0, https://www.openstreetmap.org/copyright
// Preserve the surveyed corner breaks, including the short faces where
// the southern turret joins the buttress. Both plans run clockwise on
// the map. Coordinates are east and south in the square's metre frame.
import {elevation,wall} from './stonework.js';
import {moulding,floralBoss} from './gothic.js';
import {crocketedSpire,smallArch} from './ke-elisabeth-bays.js';

const south=[[60.99,-2.68],[60.93,-3.57],[61.52,-4.19],[62.41,-4.17],
  [62.91,-3.58],[62.44,-2.79],[62.03,-2.59],[61.62,-2.38]];
const north=[[62.71,-15.18],[62.16,-14.29],[61.04,-14.29],
  [60.45,-15.17],[61.04,-16.09],[62.07,-16.09]];
const pale=0xd8cbb6,trim=0xeee4ce,base=0x9d8e7a,shadow=0x302923;
const stone='dressedCourse',band='bandStone',detail='carvedStone';

function slot(f,y,w,h){
  f.pane('glass',0x232328,0,y,-.142,w,h);
  for(const s of [-1,1]){
    const a=s*w*.5,b=a+s*.056;
    f.quad(band,base,[a,y-h/2,-.148],[b,y-h/2,0],[b,y+h/2,0],[a,y+h/2,-.148]);
    f.box(band,pale,0,y+s*(h/2+.041),-.044,w+.169,.086,.251);
  }
  for(const k of [-1,0,1])f.box('metal',shadow,0,y+k*h*.248,-.113,w,.025,.026);
}

// The lights have vertical inner reveals and pointed heads beneath the
// cap. Retain the open sightline through the freestanding sides.
function lancet(f,width){
  const r=Math.min(.225,width*.277),spring=24.728,foot=23.337;
  for(const s of [-1,1]){
    f.box(stone,pale,s*(width/2+r)/2,24.376,-.087,width/2-r,2.124,.174);
    f.box(detail,trim,s*(r+.033),24.021,.013,.058,1.419,.063);
    const arch=t=>[s*r*(2*Math.cos(t*Math.PI/3)-1),spring+.49*Math.sin(t*Math.PI/3)];
    for(let j=0;j<12;j++){
      const a=arch(j/12),b=arch((j+1)/12);
      for(const d of [0,-.174])
        f.quad(stone,pale,[...a,d],[...b,d],[b[0],25.438,d],[a[0],25.438,d]);
      f.quad(band,base,[...a,0],[...b,0],[...b,-.174],[...a,-.174]);
    }
    moulding(f,detail,trim,arch,.026,.029,12);
  }
  f.box(band,base,0,foot-.043,-.073,width,.094,.251);
}

function staircase(batch,pts){
  const isSouth=pts===south,n=pts.length;
  const [cx,cz]=isSouth?[61.91,-3.34]:[61.58,-15.19];
  const vertex=(i,y,scale=1)=>{
    const [x,z]=pts[i%n];
    return [cx+(x-cx)*scale,y,cz+(z-cz)*scale];
  };
  function profile(rows){
    for(let j=1;j<rows.length;j++){
      const [y,r]=rows[j-1],[Y,R,tint,finish=band]=rows[j];
      if(!r&&!R)continue;
      for(let i=0;i<n;i++){
        const a=vertex(i,y,r),b=vertex(i,Y,R),c=vertex(i+1,Y,R),d=vertex(i+1,y,r);
        if(!r)batch.quad(finish,tint,b,c,d,a);
        else batch.quad(finish,tint,a,b,c,d);
      }
    }
  }
  profile([[.026,1.088],[1.237,1.088,base],[1.36,1,trim]]);
  profile([[12.24,1],[12.312,1.071,base],[12.419,1.071,trim],[12.469,1,pale]]);
  // KE-WM-54777435 and 80649081. The stair cuts through alternating
  // faces below two complete string courses, not a band of blind arches.
  const openings=isSouth?new Map([[4,[9.55,16.94,22.419]]]):
    new Map([[3,[16.53,22.301]],[5,[18.45]]]);
  for(let i=0;i<n;i++){
    const [x,z]=pts[i],[X,Z]=pts[(i+1)%n],width=Math.hypot(X-x,Z-z);
    const f=elevation(batch,wall((x+X)/2,(z+Z)/2,Math.atan2(z-Z,x-X)));
    let lo=1.36;
    for(const y of openings.get(i)??[]){
      const w=Math.min(width*.394,.342),h=y<20?.895:.619;
      f.pane(stone,pale,0,(lo+y-h/2)/2,0,width,y-h/2-lo);
      for(const s of [-1,1])f.pane(stone,pale,s*(width+w+.112)/4,y,0,(width-w-.112)/2,h);
      slot(f,y,w,h);
      lo=y+h/2;
    }
    f.pane(stone,pale,0,(23.231+lo)/2,0,width,23.231-lo);
    // The two short survey edges turn by only one degree. Together
    // they carry one open lancet in 53530624 and 54777435.
    if(isSouth&&i===5){
      const [a,b]=pts[7];
      lancet(elevation(batch,wall((x+a)/2,(z+b)/2,Math.atan2(z-b,x-a))),Math.hypot(x-a,z-b));
    }else if(!isSouth||i!==6)lancet(f,width);
    for(let j=0;j<3;j++)f.box(detail,pale,(j-1)*width*.312,25.592,.027,width*.152,.16,.118);
    if((isSouth&&i===7)||(!isSouth&&i===4)){
      // Narrow blind panel and pinnacle on the side of the stair.
      f.box(band,base,0,19.14,.083,width*.849,13.396,.235);
      for(const s of [-1,1]){
        f.box(detail,trim,s*.369*width,19.289,.203,.072,13.126,.119);
        f.box(detail,pale,s*.293*width,24.614,.225,.056,2.718,.108);
      }
      for(const y of [14.33,19.98,23.246,25.916]){
        f.box(band,pale,0,y,.154,width*.943,.145,.364);
        smallArch(f,0,y-.489,.257,width*.647,.359,.032);
      }
      crocketedSpire(batch,f,0,25.981,.197,2.698,.258);
    }
  }
  // Two lower offsets interrupt the long exposed face on the south.
  if(isSouth)for(const y of [6.73,14.51]){
    profile([[y-.09,1],[y,1.105,base],[y+.106,1.105,trim],[y+.219,1,pale]]);
  }
  for(const y of [19.988,23.128])profile([[y-.058,1],[y,1.068,base],
    [y+.103,1.068,trim],[y+.145,1.008,pale]]);
  // Stepped polygonal cap with the small knop silhouetted against
  // the tiled slope. The other, taller tip belongs to the side shaft.
  profile([[23.224,1],[23.224,0,base],[25.397,0,base],[25.397,1.116,base],
    [25.508,1.116,trim],[25.549,1.024,pale],[25.793,.909,base],
    [25.844,.964,pale],[26.081,.821,base],[26.133,.87,trim],[26.366,.656,base],
    [26.416,.701,pale],[26.609,.457,base],[26.655,.492,trim],[26.841,.154,pale],
    [26.899,.204,base],[27.007,.116,pale],[27.228,.082,base],[27.369,.153,trim],[27.5,0,pale]]);
  for(let i=0;i<n;i++){
    const [x,,z]=vertex(i,25.62,1.003);
    const f=elevation(batch,wall(x,z,Math.atan2(cx-x,z-cz)));
    floralBoss(f,detail,pale,0,25.62,0,.102,6);
  }
}

export function choirStairs(batch){
  staircase(batch,south);
  staircase(batch,north);
}
