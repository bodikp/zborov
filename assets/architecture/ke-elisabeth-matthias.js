// Matejova veža. MP-180 ways 972295264, 972295209, 972295265,
// 972295266 and 972572154. © OpenStreetMap contributors, ODbL 1.0.
// See the Košice south elevation study for sources and uncertain levels.
import {identify} from './ke-elisabeth-parts.js';
import {crocketedSpire,recessedBay,smallArch} from './ke-elisabeth-bays.js';
import {cuspedArch,ogee,piercedDiamond,drapedFigure} from './gothic.js';
import {elevation,wall,turn} from './stonework.js';

const x=20.04,z=3.14,r=4.1,half=1.96,pi=Math.PI;
const stone='dressedCourse',carved='carvedStone',pale=0xd4c8b4,trim=0xe6dac4,base=0xa3917b;
const root='exterior.tower.matthias';
function face(batch,a,d){
  const point=wall(x,z,a);
  return elevation(batch,(u,y,v)=>point(u,y,d+v));
}

// The cardinal faces are wider than a regular octagon's. Cut back just
// the corners of the square shaft and carry the breaks up into the roof.
function section(i,radius){
  const angle=Math.floor(i/2)*pi/2;
  const [X,,Z]=wall(0,0,angle)((i%2?-1:1)*half*radius/r,0,radius);
  return [X,Z];
}
function courses(batch,rows){
  for(let i=0;i<8;i++){
    const point=(k,[y,d])=>{
      const [u,v]=section(k,d);
      return [x+u,y,z+v];
    };
    for(let j=1;j<rows.length;j++){
      const a=rows[j-1],b=rows[j];
      batch.quad(b[3]||'bandStone',b[2],point(i,a),point(i,b),point(i+1,b),point(i+1,a));
    }
  }
}

function shaft(batch,f,south){
  const width=2*half;
  // South and west have two different window sections. In the close
  // west view the stone mullion runs straight through the transom level.
  f.pane(stone,pale,0,3,0,width,6);
  if(south){
    f.pane('metal',0x322e2b,0,4,.012,.48,2.01);
    for(const s of [-1,1]){
      f.box('bandStone',base,s*.334,4,.068,.17,2.31,.179);
      f.box('bandStone',base,0,4+s*1.083,.08,.846,.166,.201);
    }
  }
  recessedBay(f,{width,lo:6,hi:11.96,sill:7.06,head:10.41,span:1.15,rise:.98,depth:.57});
  recessedBay(f,{width,lo:11.96,hi:22.4,sill:12.39,head:19.28,span:1.16,rise:.98,
    depth:.58,transom:south?15.46:undefined});
  for(const y of [.36,6,11.96])f.box('bandStone',base,0,y,.059,width,.171,.257);
  for(let j=-5;j<=5;j++){
    const u=j*.346;
    smallArch(f,u,11.58,.098,.346,.273,.032);
    f.box(carved,trim,u-.17,11.596,.086,.066,.291,.136);
  }
  for(let j=-3;j<=3;j++){
    const u=j*.546;
    smallArch(f,u,21.892,.08,.546,.38,.039);
    if(j)f.box('bandStone',trim,u-Math.sign(j)*.273,20.99,.042,.058,1.826,.101);
  }
  for(const s of [-1,1]){
    f.box('bandStone',base,s*1.461,18.781,.042,1,.136,.205);
    for(let j=0;j<4;j++){
      const t=.12+j*.215;
      f.box(carved,base,s*.68*(1-t),19.38+t,.113,.122,.134,.163);
    }
  }
  ogee(f,carved,trim,0,19.34,.111,1.25,.971,.062);
  f.box(carved,base,0,20.37,.164,.563,.149,.469);
  drapedFigure(batch,f,0,20.451,.268,1.12,1,false,true);
}

// The corner piers have a straight stem and a diamond toe. Keep the
// offsets of the four returns separate from the shaft and the gallery.
function pier(batch,f,u){
  for(const [lo,hi,d,w] of [[0,6,2.62,1.52],[6,11.96,2.32,1.36],
    [11.96,15.88,1.72,1.18],[15.88,18.81,1.19,1.01],[18.81,22.58,.75,.84]]){
    const mid=(lo+hi)/2,h=hi-lo,front=d-w*.63;
    f.box(stone,pale,u,mid,(front-.117)/2,w,h,front+.117);
    const [X,,Z]=f.point(u,mid,front);
    turn(batch,X,Z,[[lo,d-front],[hi,d-front,pale,stone],[hi+.06,d-front+.09,base],
      [hi+.157,d-front+.082,trim],[hi+.24,d-front-.04,base],[hi+.24,0,pale]],4,0);
    f.box('bandStone',base,u,hi+.056,front*.5,w+.118,.162,front+.059);
    if(!lo){
      f.box('bandStone',base,u,.346,front*.5,w+.15,.692,front+.22);
      continue;
    }
    // The paired gablets face along the two chamfers. Their edges
    // step past the stem, so the narrow faces show from either street.
    const y=hi-(lo===6?2.816:1.745);
    for(const s of [-1,1]){
      const g=elevation(batch,(a,b,c)=>f.point(u+s*w*.295+(a+s*c)/Math.SQRT2,b,
        d-w*.295+(c-s*a)/Math.SQRT2));
      const span=w*.457;
      for(const sign of [-1,1])g.box(carved,trim,sign*span*.493,(lo+y)/2,.048,.089,y-lo,.136);
      smallArch(g,0,y,.103,span,.236,.046);
      ogee(g,carved,pale,0,y,.142,span+.112,.428,.051);
      crocketedSpire(batch,g,0,y+.286,.054,hi-y+.433,w*.224);
    }
    if(lo>=11.96){
      f.box(carved,pale,u,mid,d+.015,.254,h,.228);
      f.box(carved,trim,u,y-.042,d+.064,.345,.141,.338);
      crocketedSpire(batch,f,u,y+.016,d+.087,hi-y+.932,.237);
    }
    if(lo===11.96){
      // Short blind arcade under the ledge at the square corner.
      const s=Math.sign(u);
      for(let j=0;j<3;j++){
        const offset=u+s*(.48+j*.369);
        smallArch(f,offset,hi-.361,.092,.368,.287,.041);
        f.box(carved,trim,offset-s*.181,hi-.263,.088,.072,.473,.143);
      }
      f.box('bandStone',base,u+s*.893,hi,.071,.923,.179,.317);
    }
  }
}

function gallery(batch){
  // There is air between the parapet and the inset octagonal drum.
  courses(batch,[[21.96,r],[22.22,4.33,base],[22.36,4.34,trim],[22.47,4.51,base],
    [22.62,4.51,pale],[22.63,3.46,pale],[24.92,3.46,0x766753,stone],
    [24.92,3.78,base],[26.09,3.78,pale,stone],[26.09,0,base]]);
  for(let i=0;i<8;i++){
    const a=i*pi/4,diagonal=i%2===1,scale=diagonal?(r+half)/Math.SQRT2/r:1;
    const width=4.41*(diagonal?Math.SQRT2*(r-half):2*half)/r;
    const f=face(batch,a,4.41*scale),n=diagonal?2:3,pitch=width/n;
    for(const y of [22.686,23.865,24.862])f.box(carved,pale,0,y,0,width+.15,.159,.295);
    for(let j=0;j<n;j++){
      const u=(j+.5)*pitch-width*.5;
      f.box(carved,pale,u-pitch/2,23.759,0,.182,2.22,.263);
      if(i===0&&j===1){
        // The escutcheon occupies the centre of the SOUTH rail only.
        f.box(carved,trim,u,23.761,.023,pitch,2.154,.227);
        for(const s of [-1,1]){
          f.quad(carved,base,[0,23.03,.267],[s*.464,23.459,.268],[s*.464,24.205,.265],[0,24.3,.281]);
          f.ring(carved,pale,s*.209,23.844,.294,.147,.075);
        }
        f.box(carved,pale,0,23.555,.281,.914,.089,.082);
      }else{
        piercedDiamond(f,u,23.269,-.069,pitch-.05,1.173,.186);
        cuspedArch(f,u,24.104,.047,pitch-.126,.661,.063,5);
      }
    }
    for(let j=0;j<2*n;j++)f.box(carved,trim,(j+.5)*pitch/2-width*.5,25.032,.025,.224,.213,.292);
    if(!diagonal)for(let j=-1;j<=1;j++)f.pane('metal',0x2f2b29,j*.569,25.325,-.62,.113,.381);
    if(diagonal){
      const g=face(batch,a,(r+half)/Math.SQRT2);
      g.box(carved,base,0,19.118,.211,.783,.148,.653);
      drapedFigure(batch,g,0,19.19,.314,1.431,2,false,true);
      crocketedSpire(batch,g,0,20.67,.471,2.224,.382);
    }else{
      for(const s of [-1,1]){
        const u=s*width/2;
        f.box(carved,pale,u,23.794,.051,.248,2.395,.337);
        crocketedSpire(batch,f,u,24.253,.148,1.476,.235);
      }
    }
  }
}

function cap(batch){
  // The four small hoods sit on the flaring lower pitch. The survey
  // constrains the peak but does not resolve the break in slope.
  const roof=[[26,3.78],[26.08,4.214,0x493f38,'metal'],[26.2,4.21,0x615856,'metal'],
    [27.95,2.648,0x99583f,'clay'],[32.975,.087,0x934831,'clay']];
  courses(batch,roof);
  for(let i=0;i<8;i++){
    const [X,Z]=section(i,1);
    for(let j=3;j<=4;j++){
      const end=([y,d],s)=>[x+X*d+s*Z*.022,y+.021,z+Z*d-s*X*.022];
      batch.quad('metal',0x998a7f,end(roof[j-1],-1),end(roof[j-1],1),end(roof[j],1),end(roof[j],-1));
    }
  }
  for(let i=0;i<4;i++){
    const f=face(batch,i*pi/2,0);
    f.pane('metal',0x281f1d,0,27.183,3.649,.729,.591);
    f.quad('metal',0x605957,[-.421,27.496,3.722],[.421,27.496,3.722],[.421,27.979,2.643],[-.421,27.979,2.643]);
    for(const s of [-1,1]){
      const u=s*.374;
      f.quad('metal',0x453f3a,[u,26.871,3.645],[u,27.47,3.645],[u,27.971,2.624],[u,27.971,2.624]);
    }
  }
  turn(batch,x,z,[[32.91,.123],[33.08,.079,base,'metal'],[33.274,.185,0xaa8944,'metal'],
    [33.464,.079,0xba9549,'metal'],[34.5,.018,0x473c35,'metal']],12);
  const cross=face(batch,pi/2,0);
  cross.box('metal',0x463a32,0,34.103,0,.782,.055,.056);
  for(const s of [-1,1])cross.strip('metal',0x463a32,[s*.21,33.896],[-s*.21,34.31],.025,.033);
}

export function matthiasTower(batch){
  identify(batch,root);
  const d=elevation(batch);
  // The square corners end at the ledges beneath the diagonal niches.
  for(let i=0;i<4;i++){
    const f=face(batch,i*pi/2,r);
    if(i<2)shaft(batch,f,i===0);
    else f.pane(stone,pale,0,11.2,0,2*half,22.4);
    for(const s of [-1,1]){
      f.pane(stone,pale,s*(r+half)/2,9.4,0,r-half,18.8);
      f.box('bandStone',base,s*(r+half)/2,11.96,.036,r-half,.187,.138);
      f.box('bandStone',base,s*(r+half)/2,6,.036,r-half,.187,.138);
    }
    const g=face(batch,(i+.5)*pi/2,(r+half)/Math.SQRT2);
    g.pane(stone,pale,0,20.61,0,(r-half)*Math.SQRT2,3.62);
    const edge=(r-half)/Math.SQRT2;
    g.quad('bandStone',base,[0,18.8,edge],[edge,18.8,0],[-edge,18.8,0],[-edge,18.8,0]);
    if(i<2){
      identify(batch,root+'.buttresses');
      for(const s of [-1,1])pier(batch,f,s*2.756);
      identify(batch,root);
    }
  }
  d.box(stone,base,x,.073,z,2*r+.041,.146,2*r+.041);
  identify(batch,root+'.gallery');
  gallery(batch);
  identify(batch,root+'.roof');
  cap(batch);
}
