import {stoneFigure} from './church-carving.js';
import {construction} from './batch.js';
import {stElisabethSurfaces} from '../materials/st-elisabeth.js';
import {churchFinishes} from '../materials/church.js';
import {cathedralStone} from '../materials/kosice.js';
// Košice Old Town frame. See places/sk/localities/kosice/landmarks/ke-elisabeth/2026/brief.md.
// First-cycle height grids and roof parts constrain the silhouette. Profiles,
// openings and the nave section are a provisional photo-based interpretation.
import {cathedralId,identify} from './ke-elisabeth-parts.js';
import {southGable,southWindow,southGallery,southPiers,southPortal} from './ke-elisabeth-south.js';
import {openPinnacle,moulding,floralBoss,cuspedLight,ogee,piercedDiamond,romanHours,fourLightHead,drapedFigure} from './gothic.js';
import {sacristy,sacristyReturn,northProjection} from './ke-elisabeth-sacristy.js';
import {choirStairs} from './ke-elisabeth-stairs.js';
import {upperBay,southReturn,choirFacet,blindClerestory} from './ke-elisabeth-choir.js';
import {westWindow,westGable,northGable,westPortal} from './ke-elisabeth-west.js';
import {doorStraps,doorHead} from './ke-elisabeth-jambs.js';
import {judgment,panel,canopy} from './ke-elisabeth-relief.js';
import {southSteps} from './ke-elisabeth-steps.js';
import {belfry,arcade} from './ke-elisabeth-belfry.js';
import {matthiasTower} from './ke-elisabeth-matthias.js';
import {southAisleBay,southAislePier} from './ke-elisabeth-bays.js';
import {interior,pavementTint} from './ke-elisabeth-interior.js';
import {elevation,turn,wall,hip} from './stonework.js';

export const elisabeth={id:'ke-elisabeth',assetId:cathedralId,en:'St Elisabeth Cathedral',sk:'Dóm svätej Alžbety',
  year:2026,way:22895889,anchors:{west:[16,0,-9.5],crossing:[38.7,0,-9.5],
    tower:[20,59,-21.8],altar:[64,0,-9.5]},inventory:'places/sk/localities/kosice/landmarks/ke-elisabeth/evidence.md'};
const stone='dressedCourse',pale=0xd4c8b4,trim=0xe8dec6,base=0x97887a,dark=0x665749,
  glass=0x293b42,bronze=0x413933,gold=0xdca843,pi=Math.PI;
const face=(b,x,z,a)=>elevation(b,wall(x,z,a));

function lancet(f,x,y,z,w,h,count=3,light=glass){
  const rise=w*.71,edge=Math.min(.22,w*.095),pitch=w/count;
  f.arch(stone,dark,x,y-.13,z,w+.36,h+.29,rise+.09,.16,base);
  const pane=light===glass?'glass':'leadedLight';
  f.arch(pane,light===glass?light:0xe0ceaa,x,y,z+.1,w,h,rise,edge,trim);
  if(w>2.9)for(const s of [-1,1]){
    for(const [d,b] of [[.24,.16],[.32,.073]]){
      f.box(stone,pale,x+s*(w*.5+d),y+(h-rise)/2,z+d*.43,b,h-rise,b*1.6);
      for(let j=0;j<14;j++){
        const p=t=>[x+s*(w+2*d)*(Math.cos(t*pi/3)-.5),y+h-rise+(rise+d)*Math.sin(t*pi/3)/.866];
        f.strip(stone,b>.1?base:trim,p(j/14),p((j+1)/14),z+d*.47,b);
      }
    }
    for(let i=0;i<3;i++)f.ring(stone,pale,x+s*w*(.085+.088*i),y+h-rise*.89,z+.2,w*.049,.055,10);
  }
  f.box(stone,pale,x,y-.16,z+.07,w+.72,.21,.4);
  const top=y+h-rise;
  for(let i=1;i<count;i++)f.box(stone,pale,x-w/2+i*pitch,(top+y)/2,z+.15,.09,top-y,.12);
  for(let i=0;i<count;i++){
    const cx=x-w/2+(i+.5)*pitch;
    f.arch(pane,light,cx,top-.42*pitch,z+.15,pitch*.91,pitch*.84,pitch*.52,.046,pale);
    for(const s of [-1,1])f.strip('metal',0x69614f,[cx+s*pitch*.16,y],[cx+s*pitch*.16,top-.33],z+.17,.026);
  }
  for(let j=1;j<(h-rise)/.86;j++)f.pane('metal',0x756957,x,y+j*.86,z+.18,w,.036);
  if(w>1.6){
    f.ring(stone,pale,x,top+w*.324,z+.18,w*.163,.083,14);
    for(let i=0;i<4;i++)f.ring(stone,pale,x+w*.084*Math.cos(i*pi/2),top+w*(.324+.084*Math.sin(i*pi/2)),z+.19,w*.069,.038,8);
  }
}
// Low relief is built in layers. These small stone masses indicate niches,
// heads, mantles and canopies without claiming to reconstruct the iconography.
function niche(batch,f,x,y,z,size){
  const [u,,v]=f.point(x,0,z);
  // Set the drapery on a projecting polygonal corbel. The opposing
  // figures turn their forearms in different directions.
  turn(batch,u,v,[[-.21,.087],[-.105,.203],[-.041,.228],[0,.204]]
    .map(([h,r])=>[y+h*size,r*size,pale,'carvedStone']),8);
  drapedFigure(batch,f,x,y,z,size*.93,Math.round(y)+(x<0?1:0),false,true);
  for(const side of [-1,1]){
    const arch=t=>[x+side*.206*size*(2*Math.cos(t*pi/3)-1),y+size*(.892+.263*Math.sin(t*pi/3))];
    moulding(f,'carvedStone',trim,arch,z+.167*size,.034*size);
    floralBoss(f,'carvedStone',pale,x+side*.178*size,y+.921*size,z+.186*size,size*.057,5);
  }
  turn(batch,u,v,[[1,.249],[1.088,.284],[1.127,.243],[1.487,.039],[1.546,.081],[1.642,0]]
    .map(([h,r])=>[y+h*size,r*size,trim,'carvedStone']),6);
}

// Carve the north portal as two narrative registers inside a stepped surround.
// Poses indicate masses and gestures only. The scenes need a measured relief.
function relief(batch,f){
  const stone='carvedStone';
  identify(batch,'exterior.transept.north.portal.tympanum');
  const drape=(...args)=>drapedFigure(batch,f,...args);
  // Close the recess behind the groups right down to the lintel.
  f.box(stone,base,0,6.25,.354,3.04,2.31,.37);
  f.arch(stone,0xb4a38e,0,5.16,.57,2.77,2.28,1.26,.11,trim);
  const reliefFrame={...f,stoneFigure};
  judgment(reliefFrame);
  for(const y of [5.12,6.121])f.box(stone,pale,0,y,.595,2.87,.09,.264);
  for(const s of [-1,1])for(let k=0;k<14;k++){
    const p=j=>[s*1.426*Math.cos(j*pi/28),6.18+1.29*Math.sin(j*pi/28)];
    const a=p(k),b=p(k+1);
    f.strip(stone,pale,a,b,.879,.173);
    f.quad(stone,base,[...a,.568],[...a,.863],[...b,.863],[...b,.568]);
    if(k%2)f.ring(stone,trim,a[0],a[1],.921,.068,.061,8);
  }
  for(const sign of [-1,1]){
    const arch=t=>[sign*1.446*(2*Math.cos(t*pi/3)-1),5.991+1.486*Math.sin(t*pi/3)/.866];
    moulding(f,stone,trim,arch,.911,.099,18);
    for(let j=0;j<6;j++){
      const leaf=t=>{
        const [x,y]=arch((j+t)/6),l=Math.sin(t*pi)*.209;
        return [x-sign*l*(1-j/6),y-l*j/6];
      };
      moulding(f,stone,pale,leaf,.937,.047,11);
    }
  }
  identify(batch,'exterior.transept.north.portal.panels');
  f.box(stone,base,0,7.9,.409,1.14,.898,.33);
  for(const j of [-1,0,1])ogee(f,stone,pale,j*.346,8.04,.62,.351,.244,.023);
  const [cx,,cz]=f.point(0,0,.733);
  turn(batch,cx,cz,[[7.49,.064],[7.743,.106],[7.787,.162],[7.85,.08],[8.017,.094],
    [8.041,.148],[8.095,.147],[8.118,.092],[8.366,0]].map(([h,r])=>[h,r,pale,stone]),8);
  // Outer panels have deep sill returns and a narrow canopy of cusps.
  for(let i=-2;i<=2;i++){
    const x=i*1.175,y=8.449-Math.abs(i)*1.484;
    f.box(stone,base,x,y+.938,.266,1.178,2.31,.57);
    f.box(stone,0xc0af99,x,y+.906,.551,1.052,1.804,.094);
    panel(reliefFrame,x,y,i);
    canopy(f,x,y,i);
    if(!i){
      f.box(stone,trim,0,y+1.124,.709,.083,1.726,.11);
      f.box(stone,pale,0,y+1.342,.703,1.041,.104,.093);
    }
  }
  identify(batch,'exterior.transept.north.portal.jambs');
  // Two receding splays and the central trumeau carry five figures.
  // Keep the inner pair close to the leaves. The heavily foreshortened
  // east view shows both western saints, but hides the two near ones.
  for(let i=-2;i<=2;i++){
    const n=Math.abs(i),u=Math.sign(i)*[0,2.077,2.481][n],d=[.621,.392,.594][n];
    const y=i?2.324:2.252,h=[1.253,1.094,1.166][n]+.016*i,w=n?.223:.25;
    const [px,,pz]=f.point(u,0,d);
    turn(batch,px,pz,[[n?.118:0,1.12],[.488,1.12,base],[.563,1.17,pale],[.625,.958,base],
      [1.901,.894,0xa09588],[2.002,.928,pale],[y-.117,.917,pale],[y-.097,1.042,trim],
      [y-.041,1.061,pale],[y,1.008,trim]].map(([a,r,c])=>[a,w*r,c,stone]),8);
    for(let j=-2;j<=2;j++){
      const a=u+j*w*.32;
      for(let k=0;k<4;k++){
        const shade=[0x958d88,0xaba49b,0xb3ab9c,0x9f9384][(n+k)%4];
        f.box(stone,shade,a,.738+k*.309,d+w*.814,.071,.305,.076);
      }
      f.box(stone,trim,a,.649,d+w*.939,.049,.139,.089);
      f.box(stone,base,a,y+h+.411,d+w*.773,.032,.726,.099);
    }
    stoneFigure(f,u,y,d+.026,h,i>0?-1:1,'fold',i);
    // Narrow shafts run through the full height of each support.
    for(const side of [-1,1]){
      const a=u+side*w*.81;
      moulding(f,stone,base,t=>[a,.601+t*(y-.648)],d+w*.74,.033,2,8);
      for(const b of [.617,.726,y-.36,y-.101])f.box(stone,trim,a,b,d+w*.754,.077,.039,.077);
      for(let j=0;j<5;j++)
        floralBoss(f,stone,pale,a,y+h+.116+j*.082,d+.228,.038,5);
    }
    for(let j=-1;j<=1;j++){
      const a=u+j*.124,b=y+h+.072;
      f.arch(stone,base,a,b,d+.171,.12,.421,.141,.031,trim);
      ogee(f,stone,trim,a,b+.29,d+.25,.134,.113,.022);
      f.ring(stone,trim,a,b+.431,d+.239,.026,.041,8);
      if(n)ogee(f,stone,pale,a,y-.257,d+.224,.119,.133,.02);
    }
    f.box(stone,pale,u,y+h+.024,d,.453,.096,.416);
    f.box(stone,base,u,y+h+.466,d,.467,.071,.437);
    f.box(stone,trim,u,y+h+.523,d,.441,.053,.409);
    if(!n){
      for(const sign of [-1,1]){
        moulding(f,stone,pale,q=>[u+sign*(.076+.184*q),3.61+.188*q*q],d+.244,.048,8);
        f.ring(stone,trim,sign*.174,3.709,d+.276,.052,.046,9);
      }
      drape(0,3.586,d+.207,.377,4,true);
    }
  }
  // A deep chamfer beneath each pair. Project with the outer buttress
  // for the return. Fit markers refer to the foot of this stonework.
  for(const s of [-1,1]){
    const edge=(a,y,t)=>[s*(1.822+1.241*a),y,.237+.493*a+t];
    for(let j=0;j<5;j++){
      const a=j/5,b=a+.197;
      for(const [lo,hi,off,c] of [[.122,.52,0,base],[.524,.64,.093,pale],[.645,2.29,-.019,0xa39586],
        [2.294,4.164,-.184,base],[4.169,5.597,-.061,pale]]){
        f.quad(stone,c,edge(a,lo,off),edge(b,lo,off),edge(b,hi,off),edge(a,hi,off));
      }
    }
    // KE-WM-11083245 and KE-WM-41185511. The flared plinths run
    // continuously below each pair and stop at the two shallow sills.
    const foot=(u,y,d)=>[s*u,y,d];
    for(const [lo,hi,inset,top,tint] of [[0,.451,0,0,base],[.451,.554,0,.093,pale],
      [.554,.673,.093,.128,trim]]){
      const band=(y,i)=>[[1.784,.169],[1.784,.576-i],[3.031,1.115-i],
        [3.318,1.115-i],[3.318,.048],[1.784,.048]].map(([u,d])=>foot(u,y,d));
      const a=band(lo,inset),b=band(hi,top);
      for(let j=0;j<a.length;j++){
        const k=(j+1)%a.length;
        f.quad(stone,tint,a[j],a[k],b[k],b[j]);
        if(hi===.673&&j>0&&k)f.quad(stone,tint,b[0],b[j],b[k],b[k]);
      }
    }
    // Clustered outer shaft with a narrow gabled tabernacle.
    for(const [a,d,r] of [[1,.73,.126],[.871,.746,.086],[1.112,.824,.082]]){
      const [x,,z]=f.point(s*(1.822+a*1.241),0,d);
      turn(batch,x,z,[[.119,1.33],[.551,1.34,base],[.676,1.12,pale],[2.524,1.05,0x877e77],
        [2.55,1.1,base],[4.52,.99,pale],[4.66,1.31,trim],[4.872,1.18,base],
        [5.523,.57,pale],[5.64,.07,trim]].map(([v,b,c])=>[v,b*r,c,stone]),8);
    }
    // Two short crocketed points flank each tall taper. Keep the
    // rear shafts physically separated above the springing.
    for(const t of [-1,1]){
      const a=s*(2.992+t*.151);
      const [x,,z]=f.point(a,0,.894);
      turn(batch,x,z,[[.592,.089],[1.72,.086,pale],[1.778,.124,trim],
        [1.843,.092,base],[2.712,.092,pale],[2.794,.107,trim]],8);
      openPinnacle(f,a,2.776,.952,.091,.881,1,pale,trim,'carvedStone');
      openPinnacle(f,s*(2.987+t*.092),5.473,.822,.058,1.391,1,pale,trim,'carvedStone');
    }
    const u=s*2.997;
    f.box(stone,pale,u,3.67,.865,.262,.244,.196);
    openPinnacle(f,u,3.764,.929,.147,1.846,1,pale,trim,'carvedStone');
    for(const t of [-1,1]){
      const [x,,z]=f.point(u+t*.115,0,.721);
      turn(batch,x,z,[[5.361,.049],[6.663,.05,pale],[6.724,.071,trim],
        [7.417,.039,pale],[7.873,.01,trim]],6);
    }
  }
  identify(batch,'exterior.transept.north.portal.doors');
  // One lintel spans both doors. The scrolls curl back from the
  // haunches to a little trefoil beneath each apex.
  f.box(stone,trim,0,5.015,.508,4.048,.102,.487);
  f.box(stone,pale,0,5.108,.699,4.059,.08,.312);
  f.box(stone,base,0,4.927,.526,3.861,.063,.34);
  // The vertical vine follows the trumeau into the lintel.
  for(const s of [-1,1]){
    f.box(stone,pale,s*.123,4.456,.648,.051,1.059,.137);
    for(let j=0;j<8;j++){
      const y=3.995+j*.129;
      moulding(f,stone,trim,t=>[s*.084*Math.sin(pi*t),y+.131*t],.701,.017,8);
      floralBoss(f,stone,pale,s*.057,y+.061,.714,.055,5);
    }
  }
  for(let i=-12;i<=12;i++)floralBoss(f,stone,pale,.114*i,5.104,.858,.062,6);
  for(const side of [-1,1]){
    doorHead(f,side*1.03);
    doorStraps(f,side);
  }
}

function portal(batch,f,kind){
  if(kind==='south'){
    southPortal(batch,f);
    return;
  }
  if(kind==='west'){
    westPortal(batch,f);
    for(const s of [-1,1])lancet(f,s*6.41,7.9,.1,1.79,4.62,2);
  }else{
    identify(batch,'exterior.transept.north.portal.doors');
    for(const s of [-1,1]){
      const x=s*1.03;
      f.box('joinery',0x52433a,x,2.537,.192,1.598,4.834,.087);
      for(let i=-4;i<=4;i++){
        const u=x+i*.175;
        f.pane('joinery',[0x605048,0x55463e,0x65534a][(i+4)%3],u,2.531,.246,.163,4.816);
        for(const v of [.44,1.47,2.77,4.217])
          f.ring('metal',0x3a3230,u,v,.259,.014,.029,8);
      }
    }
    identify(batch,'exterior.transept.north.portal');
    f.box(stone,pale,0,2.46,-.223,.429,4.92,.802);
    f.box(stone,pale,0,1.28,.39,.45,2.52,.46);
    relief(batch,f);
    identify(batch,'exterior.transept.north.portal.surround');
    f.box('carvedStone',base,0,1.112,.431,.421,2.13,.464);
    for(const sign of [-1,1]){
      // The pale face breaks into alternating dark stones close to
      // the corner. Uneven lengths carry those courses into the wall.
      for(let j=0;j<27;j++){
        const y=.266+j*.443,w=j>20?0:[1.29,.881,1.082,.63,.953][j%5];
        if(w)f.box('bandStone',[0x716b69,0x605e60,0x786f6b,0x847974][j%4],sign*(4.45-w/2),y,.046,w,.436,.111);
        const a=y<4.95?1.826:y<8.081?1.18:.031,span=4.444-w-a;
        for(let i=0;i<3;i++)
          f.box('bandStone',[0xe8dcc8,0xd9d1c7,0xefe3ce,0xe5d9c6][(2*j+i)%4],
            sign*(a+span*(i+.5)/3),y,.038,span/3-.007,.436,.091);
      }
      f.box('bandStone',pale,sign*2.815,10.04,.157,.157,3.626,.162);
      f.box('carvedStone',trim,sign*2.815,10.544,.241,.051,2.61,.067);
      for(let k=0;k<2;k++){
        const u=sign*(3.363-k*1.096);
        f.arch('bandStone',pale,u,8.316,.105,.995,3.384,.897,.088,pale);
        f.arch('bandStone',trim,u,8.419,.139,.84,3.014,.711,.066,trim);
        for(const s of [-1,1]){
          const arc=t=>[u+s*(.256+.231*Math.cos(t*pi*1.11)),10.699+.257*Math.sin(t*pi*1.11)];
          moulding(f,'carvedStone',trim,arc,.234,.054,11);
          moulding(f,'carvedStone',pale,t=>[u+s*.277*Math.sin(t*pi),10.61+.712*t],.221,.051,9);
        }
      }
    }
  }
  if(kind==='north'){
    for(const s of [-1,1]){
      // Continue the outer sill through the reveal to the inner step
      // at z = -24.66. The two door faces stay in their closed positions.
      f.box(stone,base,1.027*s,.062,-.04,1.63,.124,1.4);
      f.box(stone,pale,1.027*s,.139,-.05725,1.63,.03,1.3655);
    }
  }else for(let i=0;i<3;i++)f.box(stone,base,0,.045+i*.038,.59,6.8-i*.45,.088,2.2-i*.48);
}

function finial(batch,x,z,y,size=1){
  const h=size;
  turn(batch,x,z,[[y,.32*h],[y+.36*h,.37*h,pale],[y+.5*h,.27*h,trim],
    [y+2.62*h,.043*h,base],[y+2.69*h,.12*h,trim],[y+3.08*h,0,pale]],4,pi/4);
}
function buttress(batch,f,x,h,depth,sill=0){
  for(const [lo,hi,z] of [[0,1.3,depth+.28],[1.3,h*.42,depth],[h*.42,h*.8,depth*.76],[h*.8,h,.49]]){
    // The clerestory buttress starts above the aisle. A full-height
    // ground course here would hang through the aisle vault.
    if(hi<=sill)continue;
    const bottom=Math.max(sill,lo);
    f.box(stone,lo<1?base:pale,x,(bottom+hi)/2,z/2,.72,hi-bottom,z);
    f.box(stone,trim,x,hi,.5*z,.89,.19,z+.15);
    f.quad(stone,base,[x-.42,hi+.09,z],[x+.42,hi+.09,z],[x+.42,hi+.5,0],[x-.42,hi+.5,0]);
  }
  const [u,,v]=f.point(x,h,.28);
  finial(batch,u,v,h,h>17?1.37:1.04);
}
// KE-DSA-37 and KE-WM-41185517 show roof tiles or sky between the
// towers. The longer views down Alžbetina look into the sides of the
// organ loft. Face the plaster there without closing the bridge bays.
function westBridges(batch,f){
  for(const s of [-1,1]){
    const u=s*6.532,key='exterior.west.gallery.'+(s<0?'north':'south');
    identify(batch,key+'.return');
    f.box(stone,0x756958,s*5.484,17.76,-4.42,.248,11.52,7.42);
    f.box('bandStone',base,s*5.518,23.469,-4.42,.339,.19,7.56);
    for(const y of [13.129,18.22,22.994])
      f.box('bandStone',0x9a8971,s*5.508,y,-4.479,.307,.168,7.34);
    for(const d of [-.969,-4.367,-7.837]){
      f.box(stone,0x72665b,s*5.569,17.694,d,.283,11.444,.475);
      for(const y of [14.219,18.118,22.942])f.box('bandStone',base,s*5.579,y,d,.394,.169,.627);
    }
    for(const y of [13.18,18.28]){
      const upper=y>18;
      identify(batch,key+(upper?'.upper':'.lower'));
      f.box(stone,base,u,y,-.18,2.59,.377,1.23);
      f.box('bandStone',pale,u,y+.23,-.174,2.68,.149,1.4);
      if(upper){
        for(let j=0;j<6;j++){
          const v=u+(j-2.5)*.38;
          cuspedLight(f,v,y+.34,.381,.706,.223,pale);
          f.pane('bandStone',base,v,y+.533,-.138,.367,.446);
          for(const t of [-1,1]){
            f.strip('carvedStone',pale,[v+t*.118,y+.687],[v+t*.118,y+.493],.122,.037);
            f.strip('carvedStone',pale,[v+t*.118,y+.493],[v,y+.383],.122,.037);
          }
        }
      }else{
        for(const t of [-1,1])piercedDiamond(f,u+t*.534,y+.709,.026,1.134,.931,.251);
      }
      f.box('bandStone',pale,u,y+1.138,.092,2.55,.168,.609);
      f.box('bandStone',base,u,y+1.247,.117,2.58,.059,.649);
      for(const t of [-1,1]){
        f.box(stone,base,u+t*1.159,y+2.278,-.184,.198,4.59,1.06);
        f.box('bandStone',pale,u+t*1.104,y+2.225,.327,.127,1.961,.207);
        const curve=q=>{
          const angle=q*(upper?pi/3:pi/2);
          return [u+t*1.078*(upper?2*Math.cos(angle)-1:Math.cos(angle)),
            y+3.19+(upper?1.509:1.016)*Math.sin(angle)];
        };
        for(let j=0;j<12;j++){
          const a=curve(j/12),b=curve((j+1)/12);
          f.quad(stone,dark,[...a,-.674],[...b,-.674],[...b,.277],[...a,.277]);
          f.quad(stone,base,[...a,.277],[...b,.277],[b[0],y+5.015,.277],[a[0],y+5.015,.277]);
        }
        moulding(f,'bandStone',pale,curve,.321,.082);
        moulding(f,'carvedStone',base,q=>{
          const [x,v]=curve(q);
          return [x+t*.151*(1-q),v+.202*q];
        },.353,.056);
      }
    }
    identify(batch,key+'.crest');
    for(const t of [-1,1]){
      piercedDiamond(f,u+t*.599,23.971,.112,1.279,1.116,.199);
      f.box('bandStone',pale,u+t*1.158,23.956,.167,.193,1.074,.422);
      const path=q=>[u+t*1.245*(1-q),22.076+1.484*q+.279*Math.sin(q*2*pi)];
      moulding(f,'carvedStone',pale,path,.429,.079);
      for(let j=1;j<=6;j++){
        const [x,y]=path(j/7);
        f.strip('carvedStone',base,[x,y],[x+t*.079,y+.146],.456,.091);
      }
    }
    f.box('bandStone',pale,u,24.527,.14,2.594,.138,.495);
    f.box('carvedStone',base,u,23.984,.265,.133,1.666,.219);
  }
  identify(batch,'exterior.west');
}

// Low dial and stair entrance facing Hlavná. In KE-DSA-02 the dial
// sits on a cusped arcade and two slots pierce the pale wall below.
// KE-WM-192136 shows the offset door and the foot of the corner shafts.
function northClockBay(batch,x,z){
  const f=face(batch,x,z-4.13,pi),key='exterior.tower.sigismund.north';
  identify(batch,key);
  f.box(stone,0xab9a83,0,5.409,.736,5.76,10.814,1.52);
  f.box('bandStone',0xddd6ca,0,5.696,1.502,4.763,10.107,.047);
  for(const y of [.54,5.86,10.72]){
    f.box('bandStone',base,0,y,.844,5.95,.146,1.576);
    f.box('bandStone',pale,0,y+.088,.89,5.943,.066,1.604);
  }
  identify(batch,key+'.entrance');
  const door=-.976;
  f.box('bandStone',base,door,1.488,1.573,1.213,2.488,.207);
  f.box('joinery',0x372b23,door,1.392,1.686,.941,2.143,.037);
  for(let j=-2;j<=2;j++)f.pane('joinery',0x4a372f,door+j*.181,1.387,1.713,.166,2.078);
  f.box(stone,base,door,2.624,1.621,1.24,.211,.297);
  for(const y of [.69,1.399,2.098])f.box('metal',bronze,door-.164,y,1.724,.61,.04,.036);
  f.ring('metal',gold,door+.325,1.212,1.753,.053,.018,12);
  for(let i=0;i<3;i++)f.box(stone,base,door,.071+i*.121,2.269-i*.225,1.421,.138,.697);
  identify(batch,key+'.slits');
  for(const s of [-1,1]){
    const u=s*.444;
    f.arch('bandStone',base,u,6.394,1.541,.744,3.367,.498,.058,pale);
    f.arch('glass',0x263136,u,6.536,1.551,.404,3.093,.413,.042,base);
    for(const t of [-1,1]){
      f.quad(stone,pale,[u+t*.237,6.441,1.582],[u+t*.362,6.331,1.73],
        [u+t*.362,9.18,1.73],[u+t*.237,9.18,1.582]);
      moulding(f,'bandStone',pale,q=>[u+t*.342*(2*Math.cos(q*pi/3)-1),9.163+.622*Math.sin(q*pi/3)],1.682,.051,12);
    }
    f.box(stone,pale,u,6.352,1.628,.761,.101,.284);
  }
  identify(batch,key+'.buttresses');
  for(const s of [-1,1]){
    const u=s*2.54;
    for(let j=0;j<22;j++){
      const d=j<12?2.27:2.104,w=j<12?1.182:1.086;
      f.box('bandStone',[0x877b6f,0x625e5c,0x847871,0xac9a87,0x675f5c][(2*j+s+1)%5],
        u,.327+j*.47,d/2,w,.463,d);
    }
    for(const [y,d] of [[.59,2.371],[5.866,2.366],[10.699,2.192]]){
      f.box('bandStone',base,u,y,d/2,1.278,.136,d);
      f.box('bandStone',pale,u,y+.073,d/2,1.286,.061,d+.111);
    }
    f.arch('glass',glass,u,9.035,2.119,.38,.759,.239,.077,trim,false);
    f.box('bandStone',base,u,11.76,1.133,1.058,1.974,1.742);
    for(const t of [-1,1])f.arch('bandStone',pale,u+t*.216,10.884,2.016,.337,1.739,.326,.058,trim);
    hood(batch,f,u,12.708,2.048,1.675);
  }
  identify(batch,key+'.dial');
  const y=13.786,r=1.661;
  f.box('bandStone',base,0,11.963,.763,4.322,2.446,1.498);
  for(let j=-2;j<=2;j++){
    const u=j*.781,h=1.381+.238*Math.abs(j)**2;
    f.arch('bandStone',0xaaa294,u,10.886,1.537,.676,h,.469,.057,trim);
    for(const s of [-1,1]){
      const path=q=>[u+s*(.213+.139*Math.cos(q*pi)),10.434+h+.191*Math.sin(q*pi)];
      moulding(f,'carvedStone',pale,path,1.629,.051,10);
      f.box('bandStone',pale,u+s*.369,10.681+h*.5,1.597,.083,h-.364,.186);
    }
  }
  for(let j=-9;j<=9;j++){
    const u=.292*j;
    ogee(f,'carvedStone',pale,u,10.384,1.702,.282,.207,.033);
    f.ring('bandStone',trim,u,10.541,1.672,.121,.03,10);
  }
  for(const s of [-1,1]){
    const path=t=>[s*2.054*(1-t*t*(3-2*t)),12.638+4.277*t];
    for(let i=0;i<24;i++){
      const a=path(i/24),b=path((i+1)/24);
      f.quad(stone,pale,[...a,1.498],[...b,1.498],[0,b[1],1.498],[0,a[1],1.498]);
      f.quad(stone,pale,[...a,1.498],[...b,1.498],[...b,-.138],[...a,-.138]);
      if(i%2===1)f.ring('carvedStone',base,a[0]+s*.146,a[1]+.192,1.532,.104,.082,9);
    }
    moulding(f,'carvedStone',pale,path,1.54,.136,23,8);
    moulding(f,'carvedStone',trim,path,1.694,.047,23);
  }
  const [u,,v]=f.point(0,16.87,1.46);
  finial(batch,u,v,16.716,.889);
  for(let i=0;i<60;i++){
    const pt=k=>[r*Math.cos(k*pi/30),y+r*Math.sin(k*pi/30),1.752];
    f.quad('bandStone',0xeee9d9,[0,y,1.752],pt(i),pt(i+1),pt(i+1));
  }
  f.ring('bandStone',base,0,y,1.711,r+.052,.182,60);
  f.ring('metal',bronze,0,y,1.765,r*.607,.035,48);
  for(let i=0;i<12;i++){
    const edge=t=>{
      const a=(i+t-.5)*pi/6,d=r-.158+.226*Math.sin(t*pi);
      return [d*Math.sin(a),y+d*Math.cos(a)];
    };
    moulding(f,'carvedStone',pale,edge,1.818,.079,11);
  }
  romanHours(f,y,1.781,.973,0x32302c,true);
  // Clock readings differ across photographs. Use the same display as
  // the high clocks in the Lab, without inferring the time of capture.
  for(const [dx,dy] of [[.236,1.134],[-.823,-.345]]){
    f.strip('metal',bronze,[0,y],[dx,y+dy],1.858,.086);
    f.strip('metal',gold,[0,y],[dx,y+dy],1.875,.031);
    f.ring('metal',gold,dx*.695,y+dy*.695,1.886,.084,.028,12);
  }
  identify(batch,'exterior.tower.sigismund');
}

// The four lights above the northern entrance are much narrower than
// the door assembly. KE-WM-53024365 gives the front and KE-DSA-02 the
// return. A short central gallery drops below the outer pairs.
function northWindow(batch,f){
  const key='exterior.transept.north';
  identify(batch,key+'.window');
  const half=1.46,spring=17.56,sill=14.49,peak=19.95;
  // Courses alternate at the buttresses. The shallower facing leaves
  // the jambs proud of the coloured glass.
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const u=s*(.541+i*1.082);
      for(let j=0;j<14;j++){
        const y=14.651+.521*j;
        // Run the backing through the spandrels behind the glass.
        // A stepped cut here casts an unsupported line above the arch.
        if(i<2&&y<17.51)continue;
        f.box(stone,[0xaaa295,0xa8a299,0x9a958e,0xb2a89b][(i+3*j+(s+1))%4],u,y,.048,1.071,.512,.116);
      }
      f.arch('bandStone',0xa59483,u,21.65,.125,.966,.934,.636,.12,pale);
      const arch=(v,w,y,h)=>{
        for(const t of [-1,1]){
          const cusp=q=>[v+t*w*(.244+.207*Math.cos(q*pi*1.21)),y+h*.396*Math.sin(q*pi*1.21)];
          moulding(f,'carvedStone',trim,cusp,.258,.05,9);
          moulding(f,'carvedStone',pale,q=>[v+t*w*(Math.cos(q*pi/3)-.5),y+.97*h*Math.sin(q*pi/3)],.197,.067,10);
        }
      };
      arch(u,.976,21.818,.853);
      if(i>1){
        for(const t of [-1,1]){
          f.box('bandStone',pale,u,17.93+t*.1,.216,1.081,.095,.219);
          moulding(f,'carvedStone',trim,q=>[u+t*(.258+.25*Math.cos(q*pi*1.161)),17.484+.243*Math.sin(q*pi*1.161)],.27,.051,9);
        }
      }
      const height=i===0?1.66:7.77;
      f.box('bandStone',base,s*(i+1)*1.082,22.568-height/2,.207,.119,height,.181);
    }
    for(let i=0;i<5;i++){
      const [extend,r,d,shade]=[[.036,.082,.202,base],[.166,.114,.211,trim],[.325,.077,.254,base],
        [.398,.082,.325,pale],[.51,.069,.42,trim]][i];
      const curve=t=>[s*(half+extend)*(2*Math.cos(t*pi/3)-1),
        spring+(peak-spring+extend*1.56)*Math.sin(t*pi/3)/.8660254];
      moulding(f,'carvedStone',shade,curve,d,r,22,8);
      for(let j=0;j<6;j++){
        const height=(spring-sill)/6;
        f.box('bandStone',j%3?0x877b6f:base,s*(half+extend),sill+height*(j+.5),d,2*r,height-.008,2*r);
      }
    }
    // Alternating ashlar and little crocketed caps beside the reveals.
    f.box('bandStone',base,s*2.16,18.287,.213,.138,6.54,.211);

  }
  f.box('bandStone',pale,0,21.642,.218,.133,1.862,.19);
  f.box('bandStone',trim,0,21.642,.319,.056,1.862,.067);
  f.arch('glass',0x697f8c,0,sill,.126,2*half,peak-sill,peak-spring);
  f.box(stone,pale,0,sill,.218,3.68,.2,.476);
  identify(batch,key+'.window.tracery');
  const pitch=half/2;
  for(let i=0;i<4;i++){
    const u=(i-1.5)*pitch,top=spring+.326*(i===0||i===3);
    for(let j=0;j<7;j++){
      const y=sill+.271+.43*j;
      f.box('metal',0x534b45,u,y,.14,pitch,.018,.017);
      for(const s of [-1,1])f.box('metal',0x827660,u+s*.122,y,.14,.009,.437,.012);
      if(j%2===1){
        f.ring('glass',0x70899b,u,y+.14,.149,j===3?.219:.249,.044,24);
        f.ring('metal',0xa39a83,u,y+.14,.159,.272,.014,24);
        for(let k=0;k<8;k++){
          const a=k*pi/4;
          f.ring('glass',k%2?0x98b0ad:0x8299a9,u+.213*Math.cos(a),y+.14+.213*Math.sin(a),.154,.057,.021,8);
        }
        const p=t=>[u+.21*Math.cos(t),y+.14+.21*Math.sin(t)];
        for(let j=0;j<12;j+=2)f.strip('metal',0x776661,p(j*pi/6),p((j+5)*pi/6),.162,.01);
      }
    }
    for(const s of [-1,1]){
      const curve=t=>[u+s*pitch*(Math.cos(t*pi/3)-.5),top-.337+.641*Math.sin(t*pi/3)/.8660254];
      moulding(f,'carvedStone',trim,curve,.275,.057,10);
      moulding(f,'carvedStone',pale,t=>[u+s*(.183+.143*Math.cos(t*pi*.927)),top-.394+.206*Math.sin(t*pi*.927)],.243,.036,10);
    }
    for(const s of [-1,1])
      moulding(f,'carvedStone',pale,t=>[u+s*.163*Math.sin(t*pi*.966),top-.29+.389*t],.272,.034,10);
    if(i===0)continue;
    f.box('carvedStone',base,u-pitch/2,(spring+sill)/2,.216,.136,spring-sill,.191);
    f.box('carvedStone',trim,u-pitch/2,(spring+sill)/2,.338,.081,spring-sill,.075);
  }
  for(const [x,y,w,h] of [[0,19.53,.83,.718],[-.91,18.699,.826,1],[.91,18.699,.826,1],
    [0,18.74,.662,.726],[-.57,18.207,.708,.843],[.57,18.207,.708,.843]]){
    piercedDiamond(f,x,y,.158,w,h,.19);
  }
  for(const s of [-1,1]){
    moulding(f,'carvedStone',pale,t=>[s*1.348*t,19.023-1.137*t+.48*t*t],.311,.059,12);
    moulding(f,'carvedStone',trim,t=>[s*.769*t,19.941-.682*t*t],.273,.05,9);
    moulding(f,'carvedStone',pale,t=>[s*.74*(1-t),17.677+.405*t*t],.286,.051,9);
  }
}

// Each paired railing has a solid cornice, a pierced lower field and
// a row of trefoils with a triangular pendant. The centre steps back.
// Dimensions are estimates from the front and both oblique photographs.
function northGallery(batch,f){
  const key='exterior.transept.north.gallery',piece='carvedStone';
  identify(batch,key);
  for(const n of [-1,0,1]){
    const u=n*3,foot=n?11.966:11.694,z=n?.689:.497;
    const rail=(v,h,front,tint)=>f.box('bandStone',tint,u,foot+v,front/2,3.016,h,front);
    f.box(stone,0x574f44,u,foot+1.29,.111,3.011,2.367,.164);
    f.box(stone,0x282420,u,foot+1.937,z-.219,2.889,.822,.079);
    f.box(stone,n?0x494238:0x968675,u,foot+.965,z-.29,2.88,1.081,.083);
    rail(.022,.071,z-.097,pale);
    rail(.137,.195,z+.013,dark);
    rail(.28,.095,z+.209,pale);
    rail(.349,.048,z+.137,base);
    rail(1.352,.079,z+.214,trim);
    rail(1.423,.066,z+.122,base);
    rail(1.436,.041,z+.161,pale);
    rail(2.216,.079,z+.053,trim);
    rail(2.282,.067,z+.146,base);
    rail(2.351,.061,z+.198,pale);
    // Set the drip forward of the vine and bevel the underside to the
    // wall. The low angle from Hlavná exposes this whole surface.
    const edge=(v,d)=>[-1,1].map(s=>[u+1.508*s,foot+v,d]);
    for(const [v1,d1,v2,d2,c] of [[-.125,.052,-.013,z-.091,pale],[.193,z,.243,z+.212,base]]){
      const [a,b]=edge(v1,d1),[c1,d]=edge(v2,d2);
      f.quad(piece,c,a,b,d,c1);
    }
    for(let i=-8;i<=8;i++){
      const x=u+i*.171,y=foot+.139;
      for(const s of [-1,1]){
        const p=(a,b,d)=>[x+s*a,y+b,z+d];
        f.quad(piece,i%2?pale:base,p(.005,-.091,.018),p(.055,-.037,.117),p(.086,.057,.098),p(.024,.085,.024));
        f.quad(piece,trim,p(.026,-.057,.076),p(.055,-.037,.117),p(.029,.068,.13),p(0,.039,.104));
      }
    }
    for(const s of [-1,1]){
      const x=u+s*.746,y=foot+.839;
      piercedDiamond(f,x,y,z-.095,.824,.822,.203);
      for(const sign of [-1,1]){
        for(const t of [-1,1]){
          // The paired ribbons pass round the opening, meeting along
          // the four cusps. Crossing through the middle would fill it.
          const sweep=q=>[x+t*(.021+.657*q),y+sign*(.411-.824*q+.438*q*q+.417*q*q*q)];
          moulding(f,piece,pale,sweep,z+.026,.057,11);
          moulding(f,piece,trim,sweep,z+.103,.023,11);
          const bud=q=>[x+t*(.543+.121*Math.cos(1.261*pi*q)),y+sign*(.244+.164*Math.sin(1.261*pi*q))];
          moulding(f,piece,pale,bud,z+.062,.042,10);
        }
        const arc=t=>[x+sign*.65*Math.cos(t*pi/2),foot+1.473+.722*Math.sin(t*pi/2)];
        moulding(f,piece,trim,arc,z,.059,14);
        moulding(f,piece,pale,arc,z+.079,.028,14);
        const cusp=q=>[x+sign*(.49+.127*Math.cos(q*pi*1.222)),foot+1.589+.202*Math.sin(q*pi*1.222)];
        moulding(f,piece,pale,cusp,z+.04,.054,10);
        const pendant=q=>[x+sign*(.289-.289*Math.cos(q*pi/2)),foot+1.705+.242*Math.sin(q*pi/2)];
        moulding(f,piece,trim,pendant,z+.029,.051,10);
        f.box('bandStone',trim,x+sign*.696,foot+1.296,z,.092,1.956,.248);
        f.quad(piece,pale,[x,foot+1.938,z+.05],[x+.292*sign,foot+1.984,z+.05],
          [x+.165*sign,foot+2.133,z+.05],[x,foot+2.157,z+.05]);
      }
      for(let i=0;i<4;i++){
        const a=x+(i-1.5)*.355;
        f.box(piece,trim,a,foot+2.453,z+.021,.188,.197,.218);
        f.box(piece,pale,a,foot+2.567,z+.031,.242,.066,.281);
      }
    }
  }
  identify(batch,key+'.spouts');
  for(const s of [-1,1]){
    const u=s*1.51;
    f.box('bandStone',pale,u,13.18,.62,.347,2.21,.682);
    for(const t of [-1,1]){
      f.box(piece,trim,u+t*.113,13.228,.978,.076,2.04,.115);
      moulding(f,piece,trim,q=>[u+t*(.035+.11*q),14.52-.347*q],.982,.056,6);
    }
    // Taper a projecting neck to a muzzle, with separate folds, ears,
    // sockets and lower jaw. Species and expression remain uncertain.
    for(const t of [-1,1]){
      const p=(w,h,d)=>[u+t*(w-.079*(d-.93)*s),12.15+h,d];
      const skin=(a,b,c,d,tint=pale)=>f.quad(piece,tint,p(...a),p(...b),p(...c),p(...d));
      skin([0,-.189,.896],[.143,-.139,.893],[.224,-.071,1.474],[0,-.064,1.494],base);
      skin([.143,-.139,.893],[.25,.21,.918],[.27,.238,1.47],[.224,-.071,1.474]);
      skin([.25,.21,.918],[0,.279,.931],[0,.35,1.43],[.27,.238,1.47],trim);
      skin([.224,-.071,1.474],[.27,.238,1.47],[.149,.129,1.842],[.099,-.032,1.907]);
      skin([.27,.238,1.47],[0,.35,1.43],[0,.163,1.828],[.149,.129,1.842],trim);
      skin([0,.163,1.828],[.149,.129,1.842],[.099,-.032,1.907],[0,-.016,1.927],base);
      skin([.099,-.032,1.907],[0,-.016,1.927],[0,-.127,1.864],[.089,-.145,1.84],0x42392f);
      skin([.173,-.077,1.426],[.089,-.145,1.84],[0,-.127,1.864],[0,-.181,1.475]);
      skin([.25,.205,1.435],[.211,.445,1.351],[.166,.316,1.56],[.077,.251,1.756]);
      for(let j=0;j<4;j++){
        const d=.982+.123*j;
        skin([.179,.204,d],[.302,.149,d+.023],[.248,-.137,d+.098],[.184,.01,d+.164],j%2?base:pale);
      }
      f.box(piece,0x51473c,...p(.162,.163,1.696),.088,.075,.078);
      const [ex,ey,ez]=p(.162,.163,1.696);
      f.ring(piece,base,ex,ey,ez+.046,.047,.025,12);
      f.ring(piece,trim,ex,ey,ez+.051,.023,.038,9);
      skin([.118,.036,1.881],[.046,.046,1.945],[.05,.106,1.931],[.149,.129,1.842],base);
      for(let j=0;j<3;j++){
        const d=1.708+.055*j,w=.142-.027*j,tip=[w,-.122,d+.009];
        skin([w+.017,-.023,d],[w-.016,-.025,d+.026],tip,tip,trim);
      }
    }
  }
}

function front(batch,f,w,kind){
  const south=kind==='south',west=kind==='west';
  const ledge=west?13.1:12,sill=west?15.6:14;
  const h=south?23:23.4;
  if(west){
    // Leave the western threshold open back to the recessed leaves.
    for(const side of [-1,1])
      f.box(stone,pale,side*(w/2+1.19)/2,2.235,-.33,w/2-1.19,4.47,.66);
    f.box(stone,pale,0,(ledge+4.47)/2,-.33,w,ledge-4.47,.66);
    westWindow(batch,f);
    westBridges(batch,f);
  }else if(south)f.box(stone,pale,0,(h+10)/2,-.33,w,h-10,.66);
  else{
    // Return the wall into the door opening, not through the leaves.
    f.box(stone,pale,0,(h+4.92)/2,-.33,w,h-4.92,.66);
    for(const s of [-1,1]){
      f.box(stone,pale,s*(w/2+1.826)/2,2.46,-.33,w/2-1.826,4.92,.66);
      f.box(stone,base,s*(w/2+1.826)/2,.52,.05,w/2-1.826,1.04,.29);
    }
  }
  if(west){
    // Stop the plinth at all three thresholds.
    for(const s of [-1,1])for(const [a,b] of [[1.23,5.59],[7.23,w/2]])
      f.box(stone,base,s*(a+b)/2,.52,.05,b-a,1.04,.29);
  }
  const frontId=west?'exterior.west':'exterior.transept.'+kind;
  identify(batch,frontId+'.portal');
  portal(batch,f,kind);
  identify(batch,frontId);
  if(south){
    southGable(batch,f);
    southWindow(batch,f);
    southGallery(batch,f);
    southPiers(batch,f);
    return;
  }
  for(const y of (west?[ledge,sill-.17,h-.39,h]:[h-.39,h]))f.box(stone,trim,0,y,.13,west&&y===sill-.17?10.71:w,.22,.57);
  if(kind==='north'){
    northWindow(batch,f);
    northGallery(batch,f);
    identify(batch,frontId);
  }else westGable(batch,f);
  const open=10.7;
  if(!west)northGable(batch,f);
  for(const side of [-1,1]){
    const x=side*(open/2-.94);
    if(kind==='north'){
      identify(batch,frontId+'.buttresses');
      const x=4.27*side;
      buttress(batch,f,x,h+1.627,1.732);
      // A second narrow margin at the foot screens the near statues.
      for(const [lo,hi,d] of [[0,.723,2.24],[.723,4.722,2.031],[4.722,9.311,1.887]]){
        const u=side*3.984;
        f.box('bandStone',lo<1?base:pale,u,(lo+hi)/2,d/2,.326,hi-lo,d);
        f.box('bandStone',trim,u,hi,d/2,.387,.104,d+.126);
        if(lo<1)for(let j=0;j<Math.floor((hi-lo)/.433);j++){
          f.box('bandStone',j%3?0x736c68:0x958980,u-side*.156,lo+.214+j*.433,d*.5,.043,.427,d-.004);
          f.box('bandStone',j%3?0x756f6b:0x908072,u,lo+.214+j*.433,d,.319,.427,.05);
        }
      }
      // The outer shoulders recede above the portal, leaving a cluster
      // of separate shafts visible from the side (KE-WM-41185511).
      for(const [lo,hi,d] of [[0,1.26,1.834],[1.26,5.83,1.635],[5.83,9.37,1.39],[9.37,13.02,1.156]]){
        const u=side*4.851;
        f.box('bandStone',pale,u,(lo+hi)/2,d/2,.629,hi-lo,d);
        f.box('bandStone',base,u,hi,d/2,.717,.133,d+.124);
        f.box('bandStone',trim,u,hi+.098,d/2,.762,.085,d+.211);
        if(lo<5){
          // The shafts die into a broad masonry shoulder above the
          // darker courses, clear of the paired statues at the doors.
          for(const [v,w,c] of [[lo+.13,.777,base],[lo+.253,.737,pale],[hi-.133,.694,base]])
            f.box('bandStone',c,u,v,d/2,w,.122,d+.11);
          continue;
        }
        for(const offset of [-.243,0,.243]){
          const [a,,b]=f.point(u+offset,0,d);
          turn(batch,a,b,[[lo,.127],[lo+.19,.122,base],[lo+.268,.085,trim],
            [hi-.217,.085,pale],[hi-.161,.13,base],[hi,.13,trim]]);
        }
      }
      buttress(batch,f,4.966*side,h+.58,.934);
      for(const t of [-1,1]){
        const a=x+t*.31;
        f.box('bandStone',trim,a,6.914,1.742,.065,4.688,.082);
        moulding(f,'carvedStone',trim,q=>[x+t*.316*(2*Math.cos(q*pi/3)-1),8.386+.824*Math.sin(q*pi/3)],1.748,.054,13);
        moulding(f,'carvedStone',pale,q=>[x+t*(.147+.154*Math.cos(q*pi)),8.358+.223*Math.sin(q*pi)],1.754,.04,9);
      }
      for(let j=0;j<10;j++){
        const y=1.551+j*.443;
        f.box('bandStone',j%3?0x726a67:0x978678,x,y,1.72,.709,.436,.059);
      }
      identify(batch,frontId);
    }else for(const u of [open/2-.32,open/2-1])buttress(batch,f,side*u,h+(open/2-u)*1.83,.89);
    for(let j=0;j<3;j++){
      const u=x+side*.18*(j-1);
      f.box(stone,j===1?trim:base,u,10.9,1.02,.121,21.8,.19);
      const [a,,b]=f.point(u,0,.94);
      finial(batch,a,b,23.48+.44*j,.8);
    }
    for(const y of [ledge-.76,sill+.24,20.53])niche(batch,f,x,y,1.21,.97);
  }
}

// A crocket is a leaf-shaped stone projection on the edge of a gable.
function hood(batch,f,u,y,z,rise){
  const w=.68;
  for(const sign of [-1,1]){
    f.quad('bandStone',base,[u+w*sign,y,z],[u,y+rise,z],[u,y+rise,z-.89],[u+w*sign,y,z-.89]);
    f.quad(stone,pale,[u+w*sign,y,z],[u,y,z],[u,y+rise,z],[u,y+rise,z]);
    f.strip('bandStone',trim,[u+w*sign,y],[u,y+rise],z+.051,.14);
    for(let j=1;j<=4;j++){
      const v=u+w*sign*(1-j/5),h=y+rise*j/5;
      f.strip('bandStone',base,[v,h],[v+.142*sign,h+.181],z+.054,.104);
      f.ring('bandStone',trim,v+.128*sign,h+.191,z+.079,.059,.084,8);
    }
  }
  for(const s of [-1,1])f.arch('bandStone',base,u+s*.148,y+.084,z+.011,.214,rise*.463,.314,.044,trim);
  const [x,,v]=f.point(u,y,z-.294);
  finial(batch,x,v,y+rise-.231,.738);
}

// The small stair between the west buttresses is separate from the door
// under the north dial. Its front is offset to the left of the lancet.
// Local u runs south, depth west. The circulation inside is unresolved.
function westStair(batch,f){
  const key='exterior.tower.sigismund.west.stair',u=-1.29,edge=2.115,ashlar=0xb8ac9c;
  // Two barred openings and a pointed glazed head, set back behind
  // separate lintels. The upper group steps toward the turret.
  for(const [x,y,w,h] of [[.589,3.523,1.59,1.881],[.39,6.794,1.238,1.167]]){
    f.box('glass',0x141c22,x,y,.206,w,h,.049);
    for(const s of [-1,1]){
      f.box('bandStone',0xb2a495,x+s*(w+.179)/2,y,.249,.179,h,.481);
      f.box('bandStone',base,x,y+s*(h+.218)/2,.264,w+.368,.218,.52);
    }
    // Dark cross ties behind a more widely spaced outer grille.
    // The landing and its pointed hood have independent surrounds.
    for(let i=-1;i<=1;i++){
      f.box('metal',0x403833,x+i*w*.256,y,.361,.045,h,.058);
      f.box('metal',bronze,x,y+i*h*.259,.332,w,.038,.059);
    }
    f.box('bandStone',pale,x,y+h*.5+.178,.383,w+.443,.104,.452);
    f.box('bandStone',base,x,y-h*.5-.043,.424,w+.276,.081,.3);
  }
  f.arch('bandStone',base,.108,7.572,.411,1.473,1.206,.996,.131,pale);
  f.arch('glass',glass,.108,7.637,.435,1.206,.953,.887,.082,base);
  for(const s of [-1,1]){
    const path=t=>[.108+s*.682*(1-t*t),7.667+1.014*t];
    moulding(f,'bandStone',0xb6a691,path,.511,.073);
  }
  f.box('bandStone',base,.108,7.711,.51,1.525,.074,.129);
  for(let i=0;i<10;i++)ogee(f,'carvedStone',pale,(i-4.5)*.371,10.17,.294,.34,.541,.055);

  identify(batch,key);
  // Chamfered corners join the lighter front to the long shaded sides.
  for(const s of [-1,1]){
    f.box(stone,ashlar,u+s*.91,4.747,.851,.192,9.391,1.672);
    for(let j=0;j<21;j++){
      const Y=.073+j*.444,A=[u+s*1.006,Y,1.687],B=[u+s*.72,Y,edge];
      const up=([x,y,z])=>[x,y+.444,z];
      f.quad('bandStone',j%4===0?base:j%3?ashlar:pale,A,B,up(B),up(A));
    }
  }
  const panel=(a,b,c=ashlar)=>f.box('bandStone',c,u,(a+b)/2,edge-.123,1.441,b-a,.246);
  function recess(lo,hi,w,inner){
    for(const s of [-1,1]){
      const x=u+s*(.72+w*.5)/2;
      f.box('bandStone',ashlar,x,(lo+hi)/2,edge-.123,.72-w*.5,hi-lo,.246);
      f.box('bandStone',base,u+s*(w/2-.048),(lo+hi)/2,edge-.167,.096,hi-lo,.354);
    }
    const glazed=inner==='glass';
    f.box(inner,glazed?0x121719:0x302020,u,(lo+hi)/2,edge-(glazed?.147:.338),w,hi-lo,.058);
    for(const y of [lo,hi])f.box('bandStone',base,u,y,edge-.093,w+.154,.068,.422);
  }
  panel(.068,.512,base);
  panel(2.558,3.711);
  panel(4.907,9.394);
  for(const [h,t] of [[.269,.207],[3.564,.124],[9.248,.123],[9.426,.144]]){
    f.box('bandStone',h<.5?base:pale,u,h,edge+.043,1.576,t,.229);
    for(const s of [-1,1]){
      const p=(a,y)=>[u+s*(a?1.092:.781),h+y*t,a?1.736:edge+.157];
      f.quad('bandStone',pale,p(0,-.5),p(0,.5),p(1,.5),p(1,-.5));
      f.box('bandStone',pale,u+s,h,.858,.184,t,1.758);
    }
  }
  identify(batch,key+'.slit');
  recess(3.711,4.907,.496,'glass');
  identify(batch,key+'.entrance');
  recess(.512,2.558,.849,'joinery');
  for(let i=-2;i<=2;i++)f.pane('joinery',0x622e1b,u+i*.13,1.54,edge-.301,.119,1.933);
  for(let j=0;j<8;j++)f.box('metal',bronze,u,.714+j*.23,edge-.277,.64,.019,.041);
  f.ring('metal',gold,u+.157,1.405,edge-.241,.044,.019,14);
  for(let j=0;j<3;j++)f.box(stone,base,u,.098+j*.143,edge+.576-j*.261,1.546-.125*j,.165,.39);
  for(const s of [-1,1]){
    const path=t=>[u+s*.466*(1-t*t*(3-2*t)),2.534+.746*t];
    moulding(f,'carvedStone',pale,path,edge+.062,.086);
    moulding(f,'carvedStone',base,path,edge+.141,.028);
    for(let j=0;j<5;j++){
      const [x,y]=path((j+.5)/5);
      f.ring('carvedStone',trim,x+s*.083,y+.038,edge+.114,.051,.037,9);
    }
  }
  f.box('carvedStone',pale,u,3.313,edge+.092,.089,.324,.13);
  f.box('carvedStone',trim,u,3.333,edge+.103,.261,.072,.123);
  identify(batch,key+'.roof');
  for(let i=-2;i<=2;i++){
    ogee(f,'carvedStone',pale,u+i*.273,8.863,edge+.04,.252,.309,.044);
    f.ring('bandStone',base,u+i*.273,9.037,edge+.062,.061,.038,9);
  }
  const [X,,Z]=f.point(u,0,1.192);
  turn(batch,X,Z,[[9.461,1.213],[9.525,1.248,trim],[9.801,.87,0x69646a,'standing'],
    [9.846,.92,base],[10.119,.548,0x69646a,'standing'],[10.155,.578,base],
    [10.291,.081,0x736b60,'standing'],[10.319,.073,gold,'metal']]);
  f.box('metal',bronze,u,10.405,1.192,.058,.352,.059);
  f.box('metal',gold,u,10.477,1.192,.268,.051,.073);
}

// The two hoods on each support step back with the tower. The nearest
// support hides the stair from both northwest stations. See the sightline
// study for the projected widths and the limits of this interpretation.
function westButtresses(batch,f){
  identify(batch,'exterior.tower.sigismund.west.buttresses');
  for(const s of [-1,1]){
    const u=s<0?-3.14:3.61;
    for(const [lo,hi,w,d,c] of [[.052,.594,1.484,3.648,base],
      [.594,5.86,1.38,3.51,0x99897d],[5.86,10.822,1.32,3.32,0xbdae9a],
      [10.822,11.486,1.28,2.957,0xb9ac9c],[11.486,13.746,1.254,2.779,0xbdae9a],
      [13.746,17.131,1.215,.968,0xb6aa9c]]){
      f.box(stone,c,u,(lo+hi)/2,d/2,w,hi-lo,d);
      if(hi===13.746)continue;
      f.box('bandStone',base,u,hi-.042,d/2,w+.047,.131,d+.125);
      f.box('bandStone',pale,u,hi+.038,d/2,w+.106,.079,d+.229);
      if(hi===10.822||hi===17.131){
        for(let j=-2;j<=2;j++){
          const x=u+j*.249;
          ogee(f,'carvedStone',base,x,hi-.36,d+.06,.235,.215,.033);
          f.ring('bandStone',trim,x,hi-.196,d+.085,.047,.037,9);
        }
        for(const side of [-1,1])for(let j=0;j<Math.floor(d/.261);j++){
          const y=hi-.15,z=.137+j*.261;
          f.box('bandStone',base,u+side*w*.5,y,z,.122,.208,.136);
        }
      }
    }
    // The little gables sit on sloping weatherings. Return the lead
    // covering to the masonry behind, closing both ends of each wedge.
    for(const [y,d,back,w,rise] of [[10.916,3.368,1.112,.723,1.065],[17.198,1.015,0,.684,.567]]){
      const p=(side,k)=>[u+side*w,y+rise*k,k?back:d];
      f.quad('standing',0x82756b,p(-1,0),p(1,0),p(1,1),p(-1,1));
      for(const side of [-1,1]){
        const q=[u+side*w,y,back];
        f.quad(stone,base,p(side,0),p(side,1),q,q);
      }
    }
    hood(batch,f,u,11.55,2.807,2.656);
    hood(batch,f,u,17.203,.978,2.681);
  }
}

function sigismundTower(batch){
  identify(batch,'exterior.tower.sigismund');
  const z=-21.8,x=20,d=elevation(batch),paint=0xc5b39b;
  // Offset stair turret visible beside the octagonal belfry from the west.
  northClockBay(batch,x,z);
  d.box(stone,paint,x,9.5,z,8.15,19,8.15);
  belfry(batch,x,z);
  const cap=[[43.91,4.83],[44.05,4.83,gold],[44.28,4.31],[44.71,3.94],
    [45.24,3.67],[46.08,3.42],[46.88,3.18],[47.54,2.85],[48.1,2.45],
    [48.54,1.99],[48.8,1.77],[49.08,2.08,gold],[49.26,2.14],[50.07,2.14],[50.14,2.23,gold]];
  const radius=y=>{
    const i=cap.findIndex(([h])=>h>=y);
    const [lo,r]=cap[i-1],[hi,R]=cap[i];
    return r+(R-r)*(y-lo)/(hi-lo);
  };
  for(let k=0;k<8;k++){
    const a=pi*k/4,f=face(batch,x-4.12*Math.sin(a),z+4.12*Math.cos(a),a);
    if(k%2===0){
      if(k===2){
        identify(batch,'exterior.tower.sigismund.west');
        lancet(f,0,11.26,.031,1.532,5.77,2);
        f.box('bandStone',base,0,10.946,.147,2.353,.284,.456);
        westStair(batch,f);
        westButtresses(batch,f);
        identify(batch,'exterior.tower.sigismund');
      }else if(k===6)lancet(f,0,3.5,.03,1.28,6.9,2);
      const corner=k===2||k===4;
      if(k!==2)for(const s of [-1,1])buttress(batch,f,s*3.61,corner?16.95:14.38,corner?2.03:.74);
      if(corner){
        for(const y of [1.03,4.97,8.84,14.78]){
          if(k===2&&y>11){
            for(const t of [-1,1])f.box(stone,base,t*2.588,y,.13,3.057,.187,.441);
          }else f.box(stone,base,0,y,.13,8.23,.187,.441);
        }
        for(let i=0;i<18;i++){
          const u=(i-8.5)*.453;
          f.box(stone,pale,u,18.116,.183,.28,.41,.497);
          f.ring(stone,base,u,17.88,.452,.179,.065,9);
        }
        f.box(stone,trim,0,18.43,.241,8.39,.164,.58);
      }
    }
    identify(batch,'exterior.tower.sigismund.clock');
    // A recessed timber gallery under the sheet-metal cap. Its eight
    // faces have paired arcades above gilt floral panels.
    const drum=face(batch,x-4.205*Math.sin(a),z+4.205*Math.cos(a),a);
    for(const side of [-1,1]){
      const u=side*.839;
      arcade(drum,u,42.83,43.92,.839,.24);
      drum.box('metal',0x302c27,u,42.52,.021,1.561,.657,.139);
      for(let j=-3;j<=3;j++){
        const a=.137*j;
        for(const t of [-1,1]){
          const y=42.51+t*.151*Math.cos(a*4.2);
          drum.strip('metal',gold,[u,42.47],[u+a,y],.105,.054);
          drum.ring('metal',gold,u+a,y,.116,.053,.036,8);
        }
      }
      for(let i=0;i<6;i++)drum.ring('metal',gold,u+(i-2.5)*.24,43.824,.127,.116,.039,9);
      drum.box('metal',bronze,side*1.639,43.41,.096,.15,.937,.214);
    }
    if(k%2===0){
      // Lay each clock on a pitched dormer. Its lower edge rests on the
      // cornice and the hood follows the narrowing drum up to the lantern.
      const clock=wall(x,z,a),pitch=.261,c=Math.cos(pitch),s=Math.sin(pitch);
      const dial=elevation(batch,(u,y,d)=>clock(u*.746,45.844+.746*(c*(y-46.6)+s*d),
        3.787+.746*(-s*(y-46.6)+c*d)));
      const p=(j,r,d)=>[r*Math.cos(j*pi/24),46.6+r*Math.sin(j*pi/24),d];
      for(let i=0;i<48;i++){
        const centre=[0,46.6,.181];
        dial.quad('metal',0x393435,p(i,2.18,-1.16),p(i+1,2.18,-1.16),p(i+1,1.88,.18),p(i,1.88,.18));
        dial.quad('metal',0xede5d6,centre,p(i,1.74,.181),p(i+1,1.74,.181),p(i+1,1.74,.181));
        dial.quad('metal',0x242323,p(i,1.88,.18),p(i+1,1.88,.18),p(i+1,1.738,.18),p(i,1.738,.18));
        if(i<24){
          const tip=p(i+.5,2.064+(i%2?.042:.237)+.211*Math.sin(i*pi/24)**4,.143);
          dial.quad('metal',gold,p(i,1.86,.159),tip,tip,p(i+1,1.86,.159));
        }
      }
      dial.box('metal',0x312d2a,0,44.69,-.34,3.72,.16,1.02);
      dial.ring('metal',gold,0,46.6,.193,1.844,.056,48);
      const ink=0x252327;
      for(const r of [1.07,1.59,1.69])dial.ring('metal',ink,0,46.6,.208,r,.046,56);
      romanHours(dial,46.6,.215,1,ink);
      for(const s of [-1,1]){
        dial.ring('metal',gold,s*1.28,45.26,.217,.177,.046,14);
        dial.strip('metal',gold,[s*1.66,45.7],[s*.927,44.92],.215,.057);
      }
      dial.strip('metal',gold,[0,46.6],[.3,47.94],.23,.096);
      dial.strip('metal',gold,[0,46.6],[-.83,46.25],.23,.111);
    }
    identify(batch,'exterior.tower.sigismund.cupola');
    for(const s of [-1,1]){
      if(k%2){
        // Paired gilded scrolls between dials, wrapped onto the dome.
        const scroll=elevation(batch,(u,y,d)=>f.point(u,y,Math.sqrt(radius(y)**2-u*u)-4.21+d));
        scroll.ring('metal',gold,s*.61,47.02,.13,.58,.082,28);
        scroll.strip('metal',gold,[s*.68,46.47],[s*1.38,45.67],.14,.09);
        scroll.ring('metal',gold,s*1.14,45.54,.14,.29,.076,16);
        scroll.strip('metal',gold,[s*1,47.48],[0,48.43],.12,.087);
        for(let j=0;j<15;j++){
          const t=j/14;
          scroll.ring('metal',gold,s*(.185+.881*Math.sin(pi*t)),45.25+2.621*t,.124,.087,.063,9);
        }
      }
    }
    identify(batch,'exterior.tower.sigismund');
  }
  identify(batch,'exterior.tower.sigismund.cupola');
  // Median first-cycle returns at radii 2.5–3, 3–3.5, 3.5–4 and
  // 4–4.5 m give 47, 46, 44.3 and 42.2 m above the terrain grid.
  const skin=(profile,n=8)=>turn(batch,x,z,profile.map(([y,r,c])=>[y,r,c||0x302e2c,'metal']),n);
  skin([[42,4.42],[42.26,4.61,gold],[42.85,4.53],[42.89,4.62,gold],[42.89,0]]);
  // Flared eaves and a short concave skirt below the curved clock hoods.
  skin([[43.91,0],...cap,[50.14,0]],32);
  const hood=[[51.77,2.55],[51.93,2.55,gold],[52.08,2.23],[52.52,2.07],[53.37,1.76],
    [53.83,1.51],[54.17,1.12],[54.34,.59],[54.49,.35,gold]];
  skin([[51.77,0],...hood]);
  skin([[54.48,.35],[54.88,.2],[55.04,.39,gold],[55.17,.354],[55.54,.63,gold],
    [55.84,.68,gold],[56.21,.55,gold],[56.5,.228,gold],[56.67,.099]],16);
  for(let i=0;i<8;i++){
    const a=i*pi/4;
    const f=face(batch,x-2.116*Math.sin(a),z+2.116*Math.cos(a),a);
    arcade(f,0,50.12,51.8,.878,.31);
    for(const s of [-1,1]){
      f.ring('metal',gold,s*.179,49.66,.045,.147,.068);
      f.strip('metal',gold,[s*.52,49.52],[0,49.9],.046,.081);
    }
    const dormer=elevation(batch,(u,y,d)=>f.point(u,y,d-.28-(y-53)*.38));
    if(i%2===0){
      dormer.arch('metal',bronze,0,52.11,0,1.03,1.535,.425,.085,gold,false);
      dormer.ring('metal',gold,0,52.987,.047,.37,.076,24);
    }else for(const s of [-1,1]){
      dormer.strip('metal',gold,[s*.51,52.31],[s*.46,53.42],.012,.088);
      dormer.strip('metal',gold,[s*.46,53.42],[0,53.12],.012,.088);
      dormer.strip('metal',gold,[s*.51,52.31],[0,52.52],.012,.088);
    }
    const at=([y,r],s)=>[x+(r+.045)*Math.cos(a+pi/8+s),y,z+(r+.045)*Math.sin(a+pi/8+s)];
    for(const rows of [cap,hood])for(let j=1;j<rows.length;j++)
      batch.quad('metal',gold,at(rows[j-1],-.019),at(rows[j],-.019),at(rows[j],.019),at(rows[j-1],.019));
  }
  d.box('metal',gold,x,57.77,z,.092,2.95,.092);
  d.box('metal',gold,x,58.27,z,1.75,.084,.093);
  const cross=face(batch,x,z,-pi/2);
  for(const a of [1,3,4,5,7]){
    const t=pi*a/4,l=a===4?.86:.687;
    cross.strip('metal',gold,[0,58.27],[l*Math.sin(t),58.27+l*Math.cos(t)],.014,.096);
  }
}

// Pierced balustrade. Each square has a quatrefoil between diagonal webs.
function rail(f,w,y,z,n,h){
  const pitch=w/n,r=Math.min(pitch,h)*.214;
  for(const t of [-1,1])f.box('bandStone',trim,0,y+t*h*.5,z,w,.148,.319);
  for(let j=0;j<n;j++){
    const x=-w*.5+(j+.5)*pitch;
    f.box('bandStone',pale,x-pitch/2,y,z,.115,h,.188);
    for(const sign of [-1,1]){
      for(const dir of [-1,1])f.strip('bandStone',pale,[x+sign*pitch*.5,y+dir*h*.5],
        [x+sign*r*.912,y+dir*r*.912],z+.067,.109);
      f.ring('bandStone',pale,x+r*sign,y,z+.071,r,.088,10);
      f.ring('bandStone',pale,x,y+r*sign,z+.076,r,.088,10);
    }
  }
  f.box('bandStone',pale,w/2,y,z,.115,h,.188);
}

// A recessed stone return surrounds a single four-light window. The
// interior and exterior share a sill, a centre and the same traceries.
function eastReturn(f,u){
  const y=17.6,top=21.47,r=1.49,spring=19.372,lo=11.99,hi=23.39;
  f.box(stone,pale,u,(lo+y)/2,-.2,9.74,y-lo,.4);
  for(const s of [-1,1]){
    const outer=s>0?4.86:4.88;
    f.box(stone,pale,u+s*(outer+1.804)/2,(y+hi)/2,-.2,outer-1.804,hi-y,.4);
    const profile=(t,d)=>[u+s*(r+d)*(2*Math.cos(t*pi/3)-1),
      spring+(top-spring+d*1.177)*Math.sin(t*pi/3)/.8660254];
    for(const [a,b,z,v] of [[0,.076,-.271,-.21],[.076,.181,-.21,-.19],[.181,.233,-.19,-.059],[.233,.316,-.059,0]]){
      f.quad('bandStone',pale,[u+s*(r+a),y,z],[u+s*(r+b),y,v],
        [u+s*(r+b),spring,v],[u+s*(r+a),spring,z]);
      for(let j=0;j<18;j++){
        const A=profile(j/18,a),B=profile(j/18,b),C=profile((j+1)/18,b),D=profile((j+1)/18,a);
        f.quad('bandStone',pale,[...A,z],[...B,v],[...C,v],[...D,z]);
        if(v===0)f.quad(stone,pale,[...B,v],[...C,v],[C[0],hi,0],[B[0],hi,0]);
      }
    }
    moulding(f,'bandStone',pale,q=>profile(q,.174),-.143,.043,18);
    f.box('bandStone',pale,u+s*1.664,(spring+y)/2,-.142,.083,spring-y,.09);
  }
  fourLightHead(f,u,y,-.266,2*r,top-y,'glass',0x536479);
  f.box('bandStone',trim,u,17.532,-.054,3.681,.156,.508);
}

// Thin crockets rise between the two northern lights above the street.
function northAislePier(batch,f,x){
  identify(batch,'exterior.aisles.north.paired.pier');
  for(const [lo,hi,d,w,c] of [[.093,4.03,1.463,.946,base],[4.03,6.353,1.195,.726,pale],[6.353,10.34,1.037,.604,trim]]){
    f.box('bandStone',c,x,(lo+hi)/2,d/2,w,hi-lo,d);
    f.box('bandStone',pale,x,hi,d/2,w+.121,.118,d+.158);
    f.box('bandStone',base,x,hi+.106,d/2,w+.075,.063,d+.132);
  }
  for(const s of [-1,1]){
    f.box('carvedStone',pale,x+s*.222,8.463,1.062,.072,3.922,.135);
    moulding(f,'carvedStone',pale,q=>[x+s*.237*(2*Math.cos(q*pi/3)-1),9.417+1.012*Math.sin(q*pi/3)],1.093,.048,12);
    for(let j=0;j<9;j++){
      const a=x+s*(.356-.041*j),y=9.925+.258*j;
      f.strip('carvedStone',pale,[a,y],[a+s*.121,y+.142],1.06,.052);
      f.ring('carvedStone',base,a+s*.114,y+.16,1.094,.071,.058,9);
    }
  }
  const [u,,v]=f.point(x,0,.86);
  turn(batch,u,v,[[10.39,.31],[10.634,.269,pale],[11.654,.233,trim],
    [11.721,.311,base],[11.899,.217,pale],[13.37,.141,trim]],8);
  finial(batch,u,v,13.368,.896);
  identify(batch,'exterior.aisles.north.paired');
}

function bay(batch,f,w,upper,paired=false,decoratedPier=false){
  const y=upper?12.02:.04,h=upper?11.38:11.97;
  f.box(stone,pale,0,y+h/2,-.27,w+.02,h,.54);
  f.box(stone,base,0,y+.53,.025,w,1.06,.19);
  f.box(stone,trim,0,y+h-.14,.08,w,.3,.42);
  if(paired){
    const width=w*.371;
    lancet(f,0,2.166,.08,width,8.043,2);
    for(const t of [-1,1]){
      const x=t*width*.5;
      f.box('bandStone',pale,x*1.315,5.501,.213,.087,6.823,.177);
      moulding(f,'carvedStone',pale,q=>[x*1.296*(2*Math.cos(q*pi/3)-1),8.889+1.867*Math.sin(q*pi/3)],.226,.061,12);
      f.ring('bandStone',trim,x*.41,9.471,.282,width*.129,.047,18);
      f.ring('bandStone',pale,x*.233,9.7,.281,width*.104,.041,14);
    }
  }
  else lancet(f,0,y+(upper?1.87:2.14),.08,Math.min(3.2,w*.57),upper?7.8:8.06,3);
  const top=upper?23.6:12.53;
  if(decoratedPier)northAislePier(batch,f,w*.5);
  else buttress(batch,f,w*.5,top,upper?.65:1.26,upper?12.02:0);
  rail(f,w,upper?23.848:12.536,.108,Math.max(3,Math.round(w/1.13)),upper?.858:1.026);
  for(let i=0;i<6;i++){
    const u=w*((i+.5)/6-.5);
    f.box('bandStone',base,u,y+h-.45,.125,.22,.391,.33);
    f.box('bandStone',trim,u,y+h-.335,.199,.333,.19,.321);
  }
  if(!upper)for(const h of [1.12,2.016])f.box(stone,base,0,h,.063,w,.13,.245);
}

// The three views constrain the relative height above the hip. The cross
// turns almost edge-on from the east. See cathedral-survey.md.
function apseFinial(batch,[x,y,z]){
  const metal='metal',iron=0x382f2b,f=face(batch,x,z,pi/2);
  const part=name=>identify(batch,'exterior.apse.roof.finial.'+name);
  const profile=rows=>turn(batch,x,z,rows.map(([h,r,c])=>[y+h,r,c,metal]),12);
  part('socket');
  profile([[-.42,.39],[.02,.102,bronze],[.12,.17,bronze],[.19,.109,0x958062],[.36,.06,bronze]]);
  part('ball');
  profile(Array.from({length:11},(_,i)=>[.669-.334*Math.cos(i*pi/10),.316*Math.sin(i*pi/10),0xbb8649]));
  part('cross');
  profile([[.928,.076],[1.02,.105,bronze],[1.059,.058,bronze],[1.64,.043,iron],[1.69,.082,bronze],
    [1.75,.053,iron],[2.914,.049,iron],[3.02,.084,bronze],[3.087,0,iron]]);
  const h=y+2.283;
  f.box(metal,iron,0,h,0,1.391,.105,.079);
  for(const sign of [-1,1]){
    f.ring(metal,iron,sign*.104,y+1.201,0,.115,.032);
    f.box(metal,iron,sign*.598,h,0,.109,.201,.077);
    for(const d of [-1,1]){
      f.ring(metal,iron,sign*.163,h+d*.159,0,.106,.038);
      for(let i=1;i<6;i++){
        const a=i*pi/12,r=i%2?.373:.296;
        f.strip(metal,bronze,[0,h],[sign*r*Math.cos(a),h+d*r*Math.sin(a)],0,.018);
      }
    }
  }
  for(const t of [1.91,2.726,2.919])f.box(metal,iron,0,y+t,0,.186,.092,.08);
}

function churchEnd(batch){
  const x=61.4,z=-9.5,d=elevation(batch);
  // MP-180 part 972572156. Continue the wall lines behind the
  // projecting supports. The first long face lies 42 cm farther out
  // than the clerestory and meets it inside the south stair turret.
  const points=[[x,-3.58],[66.933,-3.58],[70.458,-4.397],[73.4,z+1.77],
    [73.4,z-1.77],[71,z-4.06],[67,z-5.5],[x,z-5.5]];
  const peak=[66.6,33.25,z],hipEnd=[x,33.25,z];
  for(let i=1;i<points.length;i++){
    const [ax,az]=points[i-1],[bx,bz]=points[i],w=Math.hypot(bx-ax,bz-az);
    const f=face(batch,(ax+bx)/2,(az+bz)/2,Math.atan2(bz-az,bx-ax));
    choirFacet(batch,f,i,w,bx,bz);
    const corners=[[ax,23.35,az],[bx,23.35,bz],i===7?hipEnd:peak,i===1?hipEnd:peak];
    const uv=corners.map(([u,y,v])=>[((u-ax)*(bx-ax)+(v-az)*(bz-az))/(2*w),4.8*(y-23.35)/9.9]);
    d.quad('glazedScale',0xffffff,...corners,1,uv);
  }
  apseFinial(batch,peak);
  identify(batch,'exterior.apse.stair-turrets');
  choirStairs(batch);
  identify(batch,'exterior.apse.terrace');
  southSteps(batch);
}
// Reduced from MP-180 parts 972295261, 267, 273, 281 and 972572160.
// Clockwise in the horizontal plane as seen from below. The outward normal
// follows each return, instead of stretching the transept across the chapels.
const aisles=[
  [[23.17,7.16],[23.17,9.63],[24.91,11.68],[28.8,11.76],[34.42,11.65]],
  [[42.73,11.58],[46.53,11.64],[50.18,11.32],[51.71,7.93],[54.18,6.02],[56.28,2.82],[59.09,1.29],[60.71,-1.56],[60.71,-4]],
  [[33.25,-25.36],[28.35,-24.41],[23.9,-25.32]],
  [[70.9,-14.8],[68.54,-19.87],[63.77,-21.12],[59.53,-21.15],[55.85,-21.77],[51.5,-26.18],[48.39,-24.95],[44.05,-25.37]]
];
// Each entry gives the number of lights and, where present, the toe of
// the pier at the far end. MP-180 ways 972295204–207 and 972295244–256.
// The inside fold at 972295249 carries a pin without a full-height toe.
const southBays=new Map([
  [aisles[0],[[0],[0,[23.89,12.83]],[2,[28.8,13.29]],[3]]],
  [aisles[1],[[3,[46.53,13.18]],[2,[50.49,12.63]],[2],[2,[55.05,7.07]],
    [2,[57.12,3.19]],[2,[60.19,2.34]],[2,[61.85,-1.09]],[0]]]
]);
function aisle(batch,points){
  const d=elevation(batch),south=southBays.get(points);
  const edge=south?-4.04:-14.96;
  const inner=([x])=>[x,14.25,edge];
  for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j],angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const mid=a.map((v,i)=>(v+b[i])/2),w=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const blind=points===aisles[3]&&(j===2||j===3);
    const paired=points===aisles[2]||points===aisles[3]&&j===points.length-1;
    identify(batch,blind?'exterior.aisles.north.blocked':paired?'exterior.aisles.north.paired':'exterior.aisles');
    const outer=face(batch,...mid,angle),back=face(batch,...mid,angle+pi);
    if(south){
      const [lights,toe]=south[j-1];
      southAisleBay(outer,back,w,lights);
      if(toe){
        const dx=toe[0]-b[0],dz=toe[1]-b[1];
        southAislePier(batch,face(batch,...b,Math.atan2(-dx,dz)),Math.hypot(dx,dz));
      }else if(points===aisles[1]&&j===3){
        southAislePier(batch,face(batch,...b,-pi/4),0);
      }
    }else if(blind){
      // Keep the back of the original wall on the vault line.
      back.pane(stone,pale,0,6.025,.54,w+.02,11.97);
      if(j===2){
        sacristy(batch);
        // Close the lean-to over the setback in the old vault line.
        const corner=[63.77,12.15,-21.12];
        d.quad('standing',0x61504a,[68.54,12.15,-19.87],[68.54,12.15,-21.14],corner,corner);
        face(batch,68.54,-20.505,-pi/2).box(stone,pale,0,6.077,-.19,1.27,12.146,.38);
      }
    }else{
      if(points===aisles[3]&&j>=4){
        if(j===4)sacristyReturn(batch,outer,w);
        if(j===5)northProjection(batch);
        back.pane(stone,pale,0,6.025,.54,w+.02,11.97);
      }else bay(batch,outer,w,false,paired,points===aisles[2]&&j===1);
      lancet(back,0,2.2,.57,w*(paired?.371:.52),8.06,2,0x93613b);
    }
    const roof=p=>[p[0],12.15,p[1]];
    // The porch is narrower than the transept behind it. End both
    // adjoining roof sheets at the step in plan instead of carrying a
    // strip of standing seam through the oratory vault.
    const atReturn=(p,z)=>[p[0],12.15+2.1*(p[1]-z)/(p[1]-edge),z];
    if((points===aisles[0]&&j===points.length-1)||(points===aisles[1]&&j===1)){
      const inside=points===aisles[0]?33.388:44.012;
      const bend=p=>atReturn(p,6.405);
      const stop=p=>[inside,bend(p)[1],6.405];
      d.quad('standing',0x61504a,roof(a),roof(b),bend(b),bend(a));
      if(points===aisles[0])d.quad('standing',0x61504a,bend(a),stop(b),inner([inside]),inner(a));
      else d.quad('standing',0x61504a,stop(a),bend(b),inner(b),inner([inside]));
    }else d.quad('standing',0x61504a,roof(a),roof(b),inner(b),inner(a));
    const floor=p=>[p[0],.06,p[1]],innerFloor=p=>[p[0],.06,edge];
    d.quad('diagonalFlags',pavementTint,floor(a),floor(b),innerFloor(b),innerFloor(a));
  }
}

// Four independent strips give rise/run of 1.93–1.96. A short outward
// flare clears the coping without extrapolating the fitted pitch to the drip.
function steepRoof(f,length){
  // Both ridges meet at the same height. Cut each roof to the diagonal
  // valleys so the opposite eaves cannot enter the star vault below.
  for(const s of [-1,1])for(const t of [-1,1]){
    const a=t*length/2;
    // Preserve upward normals and a consistent course direction on both
    // halves. A reversed half read as a dark seam under the live lighting.
    const course=(lo,hi,left,right)=>{
      const corners=[[t*lo,left,s*lo],[a,left,s*lo],[a,right,s*hi],[t*hi,right,s*hi]];
      if(s*t<0)corners.reverse();
      // Align a single band between drip and ridge. The double cross
      // sits west of the crossing and east of the three-dot shield.
      const origin=t<0?-11.22:13.63;
      const uv=corners.map(([x,y])=>[(x-origin)*.5,4.8*(y-23.34)/9.91]);
      f.quad('glazedScale',0xffffff,...corners,1,uv);
    };
    // Folded valley flashing and the roll along the ridge. Start the
    // roll outside the crossing drum and return the eaves under the tiles.
    const edge=(v,dy,offset)=>[t*(v+offset),33.25-1.94*v+dy,s*(v-offset)];
    f.quad('metal',bronze,edge(1.53,.089,0),edge(5,.089,0),
      edge(5,.24,.106),edge(1.53,.24,.106));
    for(let i=0;i<5;i++){
      const p=(u,j)=>[u,33.143+.231*Math.cos(j*pi/7),s*.224*Math.sin(j*pi/7)];
      f.quad('glazedScale',0xffffff,p(t*2.18,i),p(a,i),p(a,i+1),p(t*2.18,i+1));
    }
    course(5,0,23.55,33.25);
    course(5.71,5,23.34,23.55);
    f.box('metal',bronze,(a+t*5.64)/2,23.31,s*5.69,length/2-5.64,.14,.13);
  }
}

export function buildStElisabethCathedral(input){
  const batch=stElisabethSurfaces(input);
  const d=elevation(batch);
  identify(batch,'exterior.aisles');
  for(const chain of aisles)aisle(batch,chain);
  for(const side of [-1,1]){
    const a=side===1?0:pi;
    identify(batch,'exterior.nave.clerestory');
    for(const [l,r,count] of [[24,33.2,2],[44.2,61.4,3]]){
      const w=(r-l)/count;
      for(let j=0;j<count;j++){
        const x=l+w*(j+.5);
        const blind=side<0&&l>40;
        identify(batch,blind?'exterior.nave.clerestory.north.blind':'exterior.nave.clerestory');
        const outside=face(batch,x,-9.5+side*5.5,a);
        if(side===1)upperBay(batch,outside,w,j<count-1);
        else if(blind)blindClerestory(batch,outside,w,j<count-1);
        else bay(batch,outside,w,true);
        if(!blind)lancet(face(batch,x,-9.5+side*4.93,a+pi),0,14.03,.04,w*.54,7.8,3,0xa8996c);
      }
    }
    const south=side===1,transept=south?6.41:-25.4;
    identify(batch,south?'exterior.transept.south':'exterior.transept.north');
    if(south){
      front(batch,face(batch,38.6,11.9,0),8.28,'south');
      identify(batch,'exterior.transept.south');
      // High gable steps back 5.5 metres behind the roof of the porch.
      const f=face(batch,38.7,transept,0);
      f.box(stone,pale,0,11.69,-.31,11.06,23.38,.64);
      f.quad(stone,pale,[-5.6,23.32,0],[5.6,23.32,0],[0,33.51,0],[0,33.51,0]);
      for(const s of [-1,1]){
        f.strip(stone,trim,[s*5.61,23.3],[0,33.61],.13,.41);
        buttress(batch,f,s*5.08,24.04,.82);
      }
      identify(batch,'exterior.transept.south.portal.roof');
      hip(face(batch,38.6,9.13,pi/2),'glazedScale',0xffffff,0,0,5.57,8.51,22.97,6.86,5.57);
    }else front(batch,face(batch,38.7,transept,a),11,'north');
    for(const sign of [-1,1]){
      const length=Math.abs(transept+9.5);
      const f=face(batch,38.7+sign*5.5,transept,-sign*pi/2);
      if(side===1){
        identify(batch,'exterior.transept.south.clerestory');
        southReturn(batch,sign);
        continue;
      }
      // One opening on each side of the north arm, centred on the
      // interior star. End the wall at the back of the 66 cm front.
      // A doubled face here gave a black joint from the west.
      const key='exterior.transept.north.clerestory.',u=-sign*(length-10.38);
      identify(batch,key+(sign<0?'west':'east'));
      if(sign<0)f.box(stone,pale,-sign*(length-5.5+.66)/2,17.69,-.2,length-5.5-.66,11.4,.4);
      f.box('bandStone',pale,sign*-.371,17.69,.073,.927,11.4,.214);
      f.box('bandStone',base,u,14.656,.054,10.487,.122,.151);
      f.box('bandStone',pale,u,22.921,.068,10.487,.186,.253);
      if(sign<0){
        f.arch('bandStone',0xa89f91,u,14.701,.038,2.98,6.77,2.24,.075,base);
        for(const s of [-1,1]){
          const path=q=>[u+s*1.662*(2*Math.cos(q*pi/3)-1),19.238+2.911*Math.sin(q*pi/3)];
          moulding(f,'bandStone',base,path,.084,.112,14);
          moulding(f,'bandStone',pale,path,.193,.047,14);
          f.box('bandStone',pale,u+s*1.662,16.958,.091,.13,4.589,.156);
        }
      }else{
        eastReturn(f,u);
      }
      rail(face(batch,38.7+sign*5.5,-19.88,-sign*pi/2),10.401,23.72,.112,9,.857);

    }
  }
  identify(batch,'exterior.roof');
  steepRoof(face(batch,38.7,-9.5,0),45.6);
  steepRoof(face(batch,38.7,-9.5,pi/2),31.84);
  identify(batch,'exterior.west');
  front(batch,face(batch,16,-9.5,pi/2),15.6,'west');
  identify(batch,'exterior.apse');
  churchEnd(batch);
  sigismundTower(batch);
  matthiasTower(batch);
  crossingSpire(batch);
  interior(batch,aisles[1],aisles[3]);
}

// The lower frame is open below the eight spouts. The slatted drum is
// higher, immediately below the windowed collar. See cathedral-survey.md.
function crossingSpire(batch){
  const x=38.7,z=-9.5,copper=0x53615d,edge=0x394644,sheet='patinatedSheet';
  const part=s=>identify(batch,'exterior.roof.crossing-spire'+s);
  part('');
  turn(batch,x,z,[[29.7,2.342],[32.62,2.396,copper,sheet],[33.14,2.017,base],
    [33.34,2.079,bronze,'metal'],[33.461,1.18,copper,sheet],
    [35.396,1.126,0x354241,sheet],[36.292,1.577,copper,sheet],
    [36.818,1.661,0x36403b,sheet]]);
  part('.lantern');
  turn(batch,x,z,[[36.714,0],[36.714,2.186,bronze,'metal'],[37.11,2.096,base],
    [37.35,2.221,bronze,'metal'],[37.613,1.806,copper,sheet],
    [39.34,1.591,edge,sheet],[39.44,1.746,copper,'metal'],
    [40.22,1.71,edge,sheet],[40.31,1.828,copper,'metal']]);
  part('.lantern.louvres');
  turn(batch,x,z,[[40.28,1.528],[41.99,1.528,0x172121,sheet],
    [42.07,1.846,copper,'metal'],[42.23,1.548,edge,sheet]]);
  part('.collar');
  turn(batch,x,z,[[42.2,1.55],[42.54,1.25,copper,sheet],[43.91,1.186,0x394342,sheet],
    [44.32,1.092,copper,sheet],[44.42,1.17,bronze,'metal'],[44.8,1.081,edge,sheet]]);
  part('.needle');
  turn(batch,x,z,[[44.78,1.082],[51.4,.239,edge,sheet],
    [51.46,.322,bronze,'metal'],[51.55,.29,copper,'metal']]);
  part('.needle.finial');
  turn(batch,x,z,[[51.52,.24],[52.82,.069,base,'metal'],[52.9,.119,gold,'metal'],
    [53.07,.073,bronze,'metal'],[53.15,.143,bronze,'metal'],[53.25,.195,gold,'metal'],
    [53.37,.176,gold,'metal'],[53.47,.053,base,'metal'],[53.52,.036,copper,'metal']]);
  // Crossbar visible from Alžbetina, almost edge on from the chapel.
  part('.needle.finial.cross');
  const cross=face(batch,x,z,pi/2);
  cross.box('metal',edge,0,54.335,0,.047,1.73,.053);
  cross.box('metal',edge,0,54.72,0,.848,.049,.051);
  for(const s of [-1,1]){
    cross.ring('metal',edge,0,54.72,s*.02,.136,.032,12);
    for(const [u,y] of [[s*.291,54.72],[0,54.72+s*.28]]){
      cross.box('metal',bronze,u,y,0,.103,.102,.069);
    }
  }
  for(let i=0;i<8;i++){
    const a=i*pi/4;
    const panel=r=>face(batch,x-r*Math.sin(a),z+r*Math.cos(a),a);
    const f=panel(1.816);
    part('.lantern');
    f.box('metal',copper,0,31.335,.382,.086,2.452,.17);
    for(const t of [-1,1])f.box('metal',bronze,.483*t,31.379,.38,.049,2.343,.087);
    f.box('metal',bronze,.691,35.05,.018,.176,3.832,.336);
    for(const s of [-1,1])f.strip('metal',bronze,[s*.659,33.412],[-s*.655,36.626],.043,.076);
    ogee(f,'metal',0x453e37,0,35.481,.232,1.352,1.253,.091);
    f.ring('metal',dark,0,34.963,.13,.296,.092,13);
    part('.pinnacles');
    const [u,,v]=f.point(.778,0,.206);
    turn(batch,u,v,[[35.82,.109],[36.72,.181,bronze,'metal'],[36.929,.23,copper,sheet],
      [37.816,.218,bronze,'metal'],[38.145,.245,base,'metal'],[38.94,.104,copper,sheet],
      [39.19,.131,bronze,'metal'],[39.574,.044,copper,sheet],[39.68,.093,gold,'metal'],
      [39.93,0,bronze,'metal']],6);
    const g=panel(1.539);
    ogee(g,'metal',bronze,0,37.47,.165,1.23,1.412,.122);
    for(const side of [-1,1]){
      g.strip('metal',copper,[side*.45,39.606],[-side*.45,40.155],.097,.073);
    }
    g.ring('metal',base,0,39.88,.1,.189,.053,8);
    part('.lantern.louvres');
    g.box('metal',bronze,.647,41.18,.001,.102,1.846,.232);
    for(let j=0;j<7;j++){
      const y=40.345+j*.237;
      g.quad(sheet,copper,[-.591,y,.124],[.591,y,.124],[.591,y+.19,-.096],[-.591,y+.19,-.096]);
      g.box('metal',0x66706a,0,y,.124,1.182,.033,.052);
    }
    part('.lantern.spouts');
    const s=panel(0);
    for(const [h,r,length] of [[36.65,1.721,1.202],[41.981,1.442,.956]]){
      s.box('metal',bronze,0,h,r+length*.5,.149,.111,length);
      s.box('metal',copper,0,h-.041,r+.325,.108,.145,.71);
      s.box('metal',edge,0,h-.041,r+length,.187,.146,.108);
    }
    part('.collar');
    const q=panel(1.122);
    q.pane('metal',edge,0,43.163,.071,.547,1.174);
    ogee(q,'metal',copper,0,42.493,.107,.851,1.354,.079);
    q.ring('metal',bronze,0,44.182,.014,.174,.054,10);
    const [px,,pz]=q.point(.584,0,.266);
    turn(batch,px,pz,[[42.085,.104],[42.9,.125,edge,sheet],[43.176,.069,bronze,'metal'],
      [43.27,.135,copper,'metal'],[43.473,0,bronze,'metal']],6);
    // Follow each arris of the sheet roof to the change of
    // pitch below the gold cone. The small projecting tips are crockets.
    part('.needle.ribs');
    const angle=a+pi/8,cs=Math.cos(angle),sn=Math.sin(angle);
    const pt=(t,d=0)=>{
      const r=1.091-.843*t;
      return [x+r*cs-d*sn,44.78+6.62*t,z+r*sn+d*cs];
    };
    batch.quad('metal',bronze,pt(0,-.037),pt(0,.037),pt(1,.037),pt(1,-.037));
    for(let n=0;n<14;n++){
      const t=(n+.33)/14,[X,y,Z]=pt(t);
      // KE-WM-53530624. Bent leaves project well beyond the metal
      // seams. Return each curled tip toward the next course.
      const scale=1-.46*t;
      const leaf=(r,w,h)=>[X+scale*(r*cs-w*sn),y+scale*h,Z+scale*(r*sn+w*cs)];
      const fold=[[0,.052,.001],[.142,.095,.069],[.231,.129,.126],
        [.267,.108,.212],[.236,.071,.298],[.178,.017,.284]];
      for(let j=1;j<fold.length;j++){
        const section=([r,w,h],s)=>leaf(r,s*w,h);
        const A=fold[j-1],B=fold[j];
        for(const s of [-1,1]){
          batch.quad('metal',copper,section(A,s),section(B,s),
            leaf(B[0]+.038,0,B[2]),leaf(A[0]+.038,0,A[2]));
          batch.quad('metal',edge,section(A,s),section(B,s),
            leaf(B[0]-.038,0,B[2]),leaf(A[0]-.038,0,A[2]));
        }
      }
    }
  }
}

export function assembleLandmark(root,{materials=true,redraw}={}){
  root.name||='St Elisabeth';
  const batch=construction({exteriorFinishes:(key,id)=>key==='dressedCourse'||key==='carvedStone'||
    (key==='glass'&&id.endsWith('.exterior.apse'))});
  buildStElisabethCathedral(batch);
  batch.finish(root,null,{label:root.name});
  cathedralStone(root);
  // Preserve the transparent vestibule screen even in a clay review.
  const screen=root.children.find(mesh=>mesh.name.endsWith(' · glazing'));
  screen.material.opacity=.17;
  return {root,dispose:materials?churchFinishes('kosice',root,undefined,redraw):undefined};
}
