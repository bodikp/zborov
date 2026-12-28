// The opening sits under the inscription on way 82143364, node 10558800476.
// Follow the 2009 photograph PO-WM-8532751 for carving and lettering.
// Dimensions are relative to a 3.3 m door. Relief depths are inferred.
import {letters} from './metal-letters.js';

const stone='carvedStone',oak='varnishedWood',bronze='castBronze';
const cream=0xe3ccab,warm=0xc8a07b,light=0xf2dfc1;
const capitals={...letters,W:[[0,1,.24,0,.5,.63,.76,0,1,1]],
  Y:[[0,1,.5,.53,1,1],[.5,.53,.5,0]],J:[[.24,1,1,1],[.78,1,.78,.14,.58,0,.18,0,0,.17]]};
function inscription(f,x,y,z,text,width,h){
  const step=width/text.length;
  for(const [i,c] of [...text].entries()){
    if(c===' ')continue;
    const glyph=capitals[c];
    const u=x-width/2+step*(i+.115);
    for(const path of glyph){
      const at=j=>[u+path[j]*.77*step,y+h*(path[j+1]-.5)];
      for(let j=2;j<path.length;j+=2)
        f.strip('burnishedSheet',0xffcc63,at(j-2),at(j),z,Math.min(h*.127,.011));
    }
  }
}

function leaves(f,x){
  f.box('boards',0x211418,x,1.721,.043,1.86,3.371,.082);
  for(const s of [-1,1]){
    const u=x+s*.435;
    for(let k=-2;k<=2;k++)
      f.box(oak,k%2?0x422225:0x462424,u+.17*k,1.712,.087,.167,3.298,.034);
    for(const t of [-1,1]){
      f.box(oak,0x412020,u+t*.356,1.713,.117,.129,3.307,.08);
      for(let j=0;j<21;j++)f.ring('metal',0x655346,u+t*.357,.152+.153*j,.161,.012,.023,10);
    }
    for(let j=0;j<7;j++){
      const y=.392+j*.448;
      f.box(oak,0x29171a,u,y,.122,.556,.309,.042);
      f.box(oak,0x542b28,u,y,.147,.479,.241,.023);
      for(const t of [-1,1]){
        for(const [r,d,c] of [[0,.157,0x6a3932],[.021,.172,0x482624],[.032,.159,0x572625]]){
          f.box(oak,c,u+t*(.234+r),y,d,.017,.222+2*r,.024);
          f.box(oak,c,u,y+t*(.115+r),d,.464+2*r,.016,.024);
        }
      }
      // Stepped oval boss, radial petals and a row of domed iron studs.
      const p=(i,r,z)=>[u+.131*r*Math.cos(i*Math.PI/12),y+.078*r*Math.sin(i*Math.PI/12),z];
      const profile=[[1,.157],[.94,.181],[.81,.196],[.7,.184],[.57,.193],[0,.224]];
      for(let i=0;i<24;i++)for(let k=1;k<profile.length;k++){
        const a=profile[k-1],b=profile[k];
        f.quad(oak,k===3?0x301819:i%2?0x492120:0x62352d,p(i,...a),p(i+1,...a),p(i+1,...b),p(i,...b));
      }
      const rail=y-.224;
      f.box(oak,0x482627,u,rail,.127,.598,.108,.07);
      for(let k=-2;k<=2;k++)f.ring('metal',0x735b49,u+k*.109,rail,.171,.016,.029,10);
      for(const t of [-1,1]){
        const v=u+t*.344;
        f.ring('metal',0x30272a,v,rail,.173,.039,.038,16);
        f.ring('metal',0x8a694c,v,rail,.184,.021,.016,16);
      }
    }
  }
  f.box(oak,0x29191b,x,1.723,.158,.079,3.31,.094);
  for(const y of [.118,.152,.204,3.313])f.box(oak,0x5b3832,x,y,.195,.121,.034,.092);
}

export function northPortal(f,x){
  f.box(stone,0xc9ae90,x,.036,.386,1.94,.089,.832);
  f.box(stone,0x75604e,x,.014,.863,2.016,.053,.176);
  // Jointed courses of warm pavers between the two grey border strips.
  for(let j=0;j<10;j++){
    const z=.694+j*.169;
    for(let k=-5;k<5;k++){
      const u=x+(k+.5)*.209;
      f.box('paving',[0x886052,0x70493b,0x8c6653,0x754d44][(j*7+k+10)%4],u,.014,z,.204,.027,.163);
    }
    for(const side of [-1,1])
      f.box(stone,0x95877a,x+1.141*side,.017,z,.183,.033,.162);
  }
  f.box('metal',0x322725,x,.092,.57,1.529,.017,.448);
  leaves(f,x);
  for(const s of [-1,1]){
    const u=x+s*1.456;
    // Inner pale jamb and its splayed return to the door.
    const reveal=[[.851,.092],[.906,.227],[.973,.227],[.991,.257],[1.026,.251],[1.067,.201],[1.153,.207]];
    for(let j=1;j<reveal.length;j++){
      const at=([r,d],y)=>[x+s*r,y,d];
      const a=reveal[j-1],b=reveal[j];
      f.quad(stone,j===4?light:cream,at(a,.079),at(b,.079),at(b,3.434),at(a,3.434),.76);
    }
    for(const [y,w,h,d,c] of [[.263,.54,.53,.554,0xb3987b],[.558,.595,.068,.608,light],
      [.624,.489,.069,.512,warm],[2.058,.44,2.837,.409,cream],
      [3.51,.509,.077,.466,warm],[3.583,.561,.066,.519,cream],
      [3.642,.632,.063,.589,light],[3.789,.474,.236,.448,warm],[3.889,.506,.039,.487,light],
      [4.056,.411,.299,.407,cream],[4.197,.542,.065,.586,warm]])
      f.box(stone,c,u,y,d/2,w,h,d);
    for(const t of [-1,1])f.box(stone,light,u+t*.184,2.051,.217,.038,2.786,.061);
    for(const y of [.985,1.593,2.188,2.826,3.241])f.box(stone,0xab8a68,u,y,.206,.392,.007,.004);

    // Broken segmental pediment with a deep underside and a rolled drip.
    const profile=[[0,.117],[0,.398],[.057,.446],[.088,.408],[.128,.493],
      [.222,.518],[.241,.578],[.298,.614],[.329,.613],[.335,.047]];
    const point=(k,[r,d])=>{
      const a=.619+.591*k/24;
      return [x+s*(1.889+r)*Math.cos(a),3.279+(1.889+r)*Math.sin(a),d];
    };
    for(let k=0;k<24;k++)for(let j=1;j<profile.length;j++){
      const a=profile[j-1],b=profile[j];
      f.quad(stone,[2,5,8].includes(j)?light:j%2?warm:cream,
        point(k,a),point(k,b),point(k+1,b),point(k+1,a));
    }
    for(let j=1;j<profile.length;j++){
      const a=point(24,profile[j-1]),b=point(24,profile[j]),o=[x+s*.723,5.192,.243];
      f.quad(stone,warm,o,a,b,b);
    }
    for(const [y,w,h,d,c] of [[4.777,.112,.681,.36,cream],[5.106,.183,.147,.398,warm],
      [5.282,.102,.244,.341,cream]])f.box(stone,c,x+s*.46,y,d/2,w,h,d);
    for(let j=0;j<16;j++){
      const point=t=>[x+s*(.483+.474*t*t),5.112-.657*t,.336];
      f.strip(stone,cream,point(j/16),point((j+1)/16),.339,.103);
    }
    f.ring(stone,warm,x+s*.856,4.554,.392,.09,.059,24);
    f.ring(stone,cream,x+s*.856,4.554,.397,.055,.038,24);
  }
  for(const [y,w,h,d,c] of [[3.456,2.38,.184,.302,cream],[3.57,2.166,.057,.374,light],
    [3.63,1.823,.063,.413,warm],[4.109,2.89,.071,.438,warm],[4.17,3.631,.086,.542,cream],
    [4.265,3.874,.121,.641,warm],[4.351,4.017,.061,.703,cream],[4.406,4.128,.053,.778,light],
    [5.356,1.069,.078,.423,cream],[5.428,1.173,.066,.493,light]])
    f.box(stone,c,x,y,d/2,w,h,d);
  f.box(stone,cream,x,4.893,.115,.906,.923,.226);
  f.box(stone,0x4b3832,x,4.773,.244,.811,.659,.042);
  f.box(stone,0x4b3832,x,5.128,.244,.542,.112,.042);
  f.box(stone,0x362726,x,3.871,.158,2.486,.417,.123);
  // Visible lines only. Letter spacing follows the tablet, not a modern font.
  const dedication=['ANNO MDCXLII','DIE PRIMA MAY','TEMPLVM HOC IN HONOREM',
    'SS TRINITATIS SVPTIB','REGIAE AC LIBERAE CIVITATIS','EPERIES JVDICE NOBILE',
    'DANIELE LENGFELNER','VERO NOBILE ADAMO CZMERMAN','DANIELE SCHNEIDER','EST FVNDATVM'];
  dedication.forEach((t,i)=>inscription(f,x,5.123-i*.067,.268,t,i<2?.448:.763,.039));
  const restoration=['PORTA HAEC','ANNO IVBILAEI SEMISECVLARIS PASTORIS SCHWARZII',
    'PIO SENSV ECCLESIAE EVANGELICAE EPERIESIENSIS','INSTAVRATA'];
  restoration.forEach((t,i)=>inscription(f,x,4.021-i*.097,.222,t,i===0||i===3?.585:2.372,.068));
  for(const s of [-1,1]){
    for(const [y,d] of [[5.464,.393],[5.244,.429],[4.498,.421]]){
      const u=x+s*(y>5.4?.322:y<5?.858:.48),r=y>5?.061:.087;
      const at=t=>[u+s*r*(1-t*.84)*Math.cos(t*10),y+r*(1-t*.84)*Math.sin(t*10)];
      for(let i=0;i<28;i++)f.strip(stone,light,at(i/28),at((i+1)/28),d,.024);
    }
    for(const [u,y,w,h] of [[.427,4.772,.046,.694],[.36,5.122,.166,.054],[.308,5.191,.053,.143]])
      f.box(stone,light,x+s*u,y,.286,w,h,.101);
    f.box(stone,warm,x+s*.484,5.053,.296,.167,.05,.143);
    f.box(stone,cream,x+s*.482,5.172,.303,.121,.192,.172);
    f.box(stone,light,x+s*.496,5.269,.298,.181,.057,.204);
  }
  f.box(stone,cream,x,5.69,.126,.374,.473,.248);
  for(const [y,w,h] of [[5.69,.043,.356],[5.763,.272,.049],[5.607,.13,.046]])
    f.box(stone,0x856948,x,y,.262,w,h,.041);
  for(const [u,y] of [[0,5.867],[-.132,5.763],[.132,5.763],[0,5.512]]){
    f.box(stone,light,x+u,y,.274,.062,.062,.067);
    f.ring(stone,warm,x+u,y,.309,.018,.011,12);
  }
  for(const y of [1.911,2.214]){
    f.box(bronze,0x956945,x+2.57,y,.052,.317,.263,.102);
    for(let j=-2;j<=2;j++)f.box(bronze,0xd1aa74,x+2.57,y+.036*j,.105,.234,.008,.009);
  }
}
