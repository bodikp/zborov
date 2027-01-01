// North transept, seen from the crossing. Dimensions transferred from
// the exterior and the fitted 2015 photograph, see 2026/registration.md.
// The painted fields are drawn in the wall's local metres. Pigment and
// ornament are provisional, especially beyond the edge of a photograph.
import {identify} from './ke-elisabeth-parts.js';
import {turn} from './stonework.js';
import {fourLightHead,moulding} from './gothic.js';

const key='interior.transept.north',stone='bandStone',chalk=0xe2d9c7,
  ash=0xaba090,oak=0x4e291d,iron=0x2b2321,brass=0xb38345,pi=Math.PI;

export function northInterior(batch,f,figure){
  identify(batch,key);
  // The plaster turns at the same jambs as the exterior masonry.
  f.box('skim',0xdacfb8,0,14.3415,-.067,10.17,18.843,.179);
  for(const side of [-1,1])
    f.box('skim',0xdacfb8,side*3.4555,2.4745,-.067,3.259,4.891,.179);
  for(const side of [-1,1]){
    // Dressed returns between the arch springers and the painted field.
    const [x,,z]=f.point(side*4.148,0,.092);
    for(let j=-1;j<=1;j++){
      turn(batch,x+.137*j,z,[[.043,.159],[.439,.144,ash],[.521,.127,chalk],
        [11.297,.116,chalk],[11.409,.157,ash],[21.081,.104,chalk]],10);
    }
    for(let i=0;i<10;i++)for(const s of [-1,1]){
      f.box('skim',(i+s)%4?0xe3d9c6:0xded2bb,side*(2.972+s*.53),.285+i*.502,.033,1.054,.496,.02);
    }
    f.box(stone,ash,side*2.94,.231,.092,2.307,.371,.144);
    f.box(stone,chalk,side*2.94,.425,.117,2.294,.067,.189);
  }
  identify(batch,key+'.window');
  fourLightHead(f,0,14.49,.1,2.92,5.46,'leadedLight',0xfffdea,2.39,[0,1,2,3]);
  for(const side of [-1,1]){
    const path=t=>[side*1.678*(2*Math.cos(pi*t/3)-1),17.56+2.592*Math.sin(pi*t/3)/.8660254];
    moulding(f,'carvedStone',ash,path,.081,.105,18);
    f.box(stone,ash,side*1.673,16.042,.098,.165,3.108,.184);
  }
  for(let i=-2;i<=2;i++)f.box(stone,chalk,i*.788,13.765,.118,.087,1.225,.135);
  f.box(stone,ash,0,14.366,.114,3.458,.152,.211);
  f.box(stone,chalk,0,14.438,.15,3.591,.099,.278);
  for(const y of [5.06,10.71,13.171]){
    f.box(stone,ash,0,y,.075,7.997,.218,.102);
    f.box(stone,chalk,0,y+.067,.127,8.036,.112,.138);
    f.box(stone,0xc6b9a4,0,y-.024,.131,8.046,.052,.179);
  }
  northEntrance(batch,f,figure);
  paintings(batch,f);
  identify(batch,key);
}

function northEntrance(batch,f,figure){
  const portal=key+'.portal';
  identify(batch,portal);
  for(const side of [-1,1])f.box(stone,ash,side*1.878,2.541,.047,.105,5.081,.063);
  f.box(stone,ash,0,5,.047,3.651,.163,.063);
  f.box(stone,chalk,0,.114,.209,3.816,.137,.423);
  identify(batch,portal+'.doors');
  for(const s of [-1,1]){
    f.box('joinery',iron,s*.918,2.592,.097,1.832,4.916,.061);
    for(let i=0;i<13;i++){
      const c=[0x402b23,0x37221c,0x4a322c,0x3a2822][(i+1+s)%4];
      f.box('joinery',c,s*(.102+i*.139),2.591,.133,.134,4.876,.052);
    }
    for(const y of [1.366,2.718,3.476,4.151,4.67]){
      f.box('metal',iron,s*.925,y,.178,1.803,.098,.056);
      f.box('metal',0x594b42,s*.925,y+.044,.205,1.804,.015,.031);
      for(let k=0;k<7;k++)f.ring('metal',0x806d55,s*(.134+.251*k),y,.213,.018,.019,8);
    }
    f.box('metal',0x887567,s*.053,2.601,.194,.031,4.913,.043);
    f.ring('metal',brass,s*.918,3.305,.209,.069,.031);
  }
  identify(batch,portal+'.cross');
  f.box('joinery',oak,2.836,3.083,.159,.151,2.991,.144);
  f.box('joinery',oak,2.836,3.348,.16,1.548,.148,.151);
  f.box('joinery',oak,2.836,3.341,.254,.024,.276,.039);
  f.box('metal',0x8d8471,3.426,2.738,.113,.394,.23,.087);
  f.box('metal',0xe0d5b9,3.426,2.738,.173,.356,.152,.035);
  identify(batch,portal+'.statues');
  for(const [u,d,y,h,c] of [[4.167,.798,1.672,1.786,0xa57034],[4.232,.528,7.046,1.989,0x93816d]]){
    const [x,,z]=f.point(u,0,d);
    turn(batch,x,z,[[y-1.569,.375],[y-1.496,.38,oak,'joinery'],
      [y-1.407,.304,iron,'joinery'],[y-.163,.266,oak,'joinery'],[y-.117,.361,iron,'joinery'],
      [y,.313,oak,'joinery']],8);
    figure(batch,f,u,y,d,h,c);
  }
  // Timber draught lobby on the west, narrow red grille on the east.
  // Visibility through both structures varies in the dated photographs.
  identify(batch,portal+'.vestibule');
  const left=-2.643,right=-.455;
  for(const s of [left,right]){
    f.box('joinery',oak,s,1.785,1.069,.116,3.524,1.758);
    f.box('joinery',iron,s,2.948,1.739,.158,1.337,.163);
  }
  for(const y of [.192,2.473,3.224,3.568]){
    f.box('joinery',oak,-1.554,y,1.881,2.308,.135,.222);
    f.box('joinery',0x805034,-1.554,y+.064,1.993,2.34,.026,.069);
  }
  f.box('boards',0x36221b,-1.554,3.509,1.036,2.316,.148,1.897);
  for(let i=0;i<5;i++){
    const u=-2.397+i*.424;
    f.box('glass',0x273039,u,2.852,1.815,.391,.657,.036);
    f.box('joinery',oak,u+.201,2.913,1.873,.054,.791,.084);
    f.ring('joinery',0x864b28,u,3.361,1.925,.089,.036,8);
    f.box('joinery',0x613423,u,3.365,1.854,.415,.206,.092);
    if(i>1)continue;
    f.box('boards',0x48261a,u,1.361,1.826,.41,2.104,.063);
    for(const y of [.781,1.811])f.box('joinery',0x36221b,u,y,1.88,.337,.929,.054);
  }
  // The grille stands on the nave pavement past the raised inner sill.
  f.box('joinery',oak,1.971,.086,.621,1.296,.075,.271);
  for(const s of [-1,1])f.box('joinery',oak,1.971+s*.565,1.252,.666,.145,2.406,.461);
  f.box('joinery',oak,1.971,.737,.621,1.126,1.32,.211);
  f.box('joinery',iron,1.971,2.509,.648,1.461,.138,.555);
  f.box('glass',0x862827,1.971,1.841,.701,.901,.786,.047);
  for(let i=-3;i<=3;i++){
    f.box('metal',iron,1.971+i*.14,1.843,.767,.037,.843,.036);
    f.ring('metal',iron,1.971+i*.139,1.967,.786,.11,.02,9);
  }
  identify(batch,portal+'.seats');
  for(let i=0;i<4;i++){
    const u=-3.812+i*.438;
    f.box('joinery',oak,u,.301,2.34,.293,.486,.292);
    f.box('skim',0x89232c,u,.524,2.346,.418,.121,.446);
    f.box('skim',0x7e2931,u,.729,2.166,.39,.529,.088);
  }
}

// Two painted registers and a lunette. The pigment silhouettes follow
// the groupings in KE-WM-11119364 and KE-WM-41185455. They convey the
// composition at nave distance, leaving portraits and lettering open.
function paintings(batch,f){
  const id=key+'.paintings',umber=0x4b281d,red=0xa84729,gilt=0xd8aa63,ochre=0x9f6b37;
  identify(batch,id);
  const rect=(x,y,z,w,h,c)=>f.pane('skim',c,x,y,z,w,h);
  const line=(c,p,q,d,w)=>f.strip('skim',c,p,q,d,w);
  function oval(c,x,y,d,w,h,n=10){
    const p=i=>[x+w*Math.cos(i*pi*2/n),y+h*Math.sin(i*pi*2/n),d];
    for(let i=0;i<n;i++){
      const mid=[x-w*.22,y+h*.32,d];
      f.quad('skim',c,p(i),p(i+1),mid,mid,.73);
    }
  }
  // Mantle folds, a turned head, two arm directions and highlights.
  // The local sign controls the pattern of the folds as well as the pose.
  function person(x,y,h,c,i,z=.079){
    const side=i%2?1:-1,bend=.093*Math.sin(i*1.43),w=.179+.029*Math.cos(i);
    const p=(u,v,d)=>[x+(u*side+v*bend)*h,y+v*h,z+d*.001];
    const hem=(j,l)=>{
      const t=j/4,v=[.018,.376,.688,.819][l];
      return p(t*[w,.12,.139,.072][l]-.035*Math.sin(4*v+i),
        v+.033*Math.sin(i+l*2+t*3),1);
    };
    for(let k=0;k<3;k++)for(let j=-4;j<4;j++){
      const shade=[.38,.81,1,.52,.66,.95,.74,.42][j+4];
      f.quad('skim',c,hem(j,k),hem(j+1,k),hem(j+1,k+1),hem(j,k+1),[shade,shade*.74,shade,shade*.82]);
    }
    const [a,b]=p(0,.869,0);
    oval(umber,a,b,z+.002,.085*h,.113*h);
    oval(0xe4ac7a,a+.027*h*side,b,z+.003,.051*h,.072*h,8);
    line(umber,[a-h*.067,b+.058*h],[a+h*.082,b+.069*h],z+.004,h*.043);
    line(0xe9cc96,p(-.132,.089,0),p(.071,.739,0),z+.003,h*.016);
    for(const s of [-1,1]){
      const elbow=p(.149*s,.532+(s>0?.154*Math.sin(i):0),0);
      const hand=p(s>0?.201:-.039,.584+(s>0?.213:.075)*Math.cos(i),0);
      line(umber,p(s*.113,.741,0),elbow,z+.002,h*.074);
      line(c,elbow,hand,z+.003,h*.061);
      line(gilt,elbow,hand,z+.004,h*.014);
      oval(0xd9ad86,hand[0],hand[1],z+.005,h*.032,h*.031,7);
    }
  }
  rect(0,7.842,.055,7.895,5.501,0x56332a);
  // Warm central sky, cypresses at both ends and the stepped plinth.
  f.quad('skim',0xffdf8d,[-3.896,5.454,.058],[3.896,5.454,.058],
    [3.896,10.229,.058],[-3.896,10.229,.058],[.136,.136,.856,.931]);
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const u=s*(3.27+.137*i);
      oval(i%2?0x393229:0x47402b,u,8.29+.56*Math.sin(i*1.912),.059+.001*i,.284,1.423,14);
    }
    for(let j=0;j<3;j++){
      const u=s*(1.276+.739*j);
      rect(u,7.232-j*.374,.063,.739,1.096,0xb79371);
      rect(u,7.762-j*.374,.064,.739,.1,0xf1d69d);
    }
  }
  rect(0,7.203,.065,2.503,1.13,0xb58964);
  rect(0,7.736,.066,2.568,.124,0xf0cf99);
  for(let j=0;j<55;j++){
    const u=(j-27)*.141;
    rect(u,10.386,.068,.11,.102,j%2?0x865032:0xbc8753);
    rect(u,5.242,.066,.087,.111,ochre);
  }
  identify(batch,id+'.procession');
  const robes=[0x924a32,0x5a4241,0x38515a,0xc9945c,0xb34f32,0x633a31,0xc5a678];
  for(const s of [-1,1]){
    for(let j=0;j<7;j++){
      const u=s*(1.321+j*.373);
      person(u,7.738-.329*j,1.841+.231*Math.cos(j*3+s),robes[(j+(s<0?2:0))%7],j+s+3,.069+.005*(j%2));
    }
    for(let j=0;j<3;j++)person(s*(2.287+j*.563),5.523,1.571+.072*j,
      j===1&&s<0?0x365887:robes[(j+4)%7],j+5,.082+.006*j);
  }
  // Horse and rider facing east, a red standard streaming west above.
  for(const s of [-1,1])for(let j=0;j<2;j++){
    const u=.537*s+j*.228;
    line(umber,[u,8.783],[u+.116*s,8.238],.076,.119);
    line(umber,[u+.116*s,8.238],[u+.034-.146*j,7.816],.076,.082);
  }
  oval(0x693124,0,8.908,.077,1.016,.391,17);
  line(0x633627,[.671,8.862],[.954,9.365],.078,.437);
  oval(0x5a3125,1.023,9.363,.079,.294,.205);
  line(0x51251e,[1.126,9.384],[1.393,9.129],.08,.199);
  line(gilt,[1.221,9.394],[1.343,9.174],.081,.028);
  line(0x39251f,[-.89,9.086],[-1.427,8.45],.078,.152);
  person(-.027,8.527,1.677,0xebbd8d,3,.084);
  line(umber,[.231,8.892],[.466,8.197],.091,.12);
  line(0xdab07b,[.184,8.895],[.426,8.213],.093,.073);
  line(umber,[.048,9.507],[1.193,9.167],.092,.026);
  line(0xd3995d,[.259,9.023],[.768,10.612],.092,.046);
  line(0xc4825c,[.138,9.584],[.334,9.239],.093,.111);
  oval(0xe7ab71,.334,9.239,.094,.078,.061);
  for(let j=0;j<9;j++){
    const edge=(i,s)=>[.701-.158*i,10.582-.041*i+.055*Math.sin(i)-s*(.197+.051*Math.sin(i*.627)),.093];
    f.quad('skim',j%3?red:0xb5533b,edge(j,0),edge(j+1,0),edge(j+1,1),edge(j,1),.73);
  }
  person(-.628,7.728,1.147,0xf3d79b,0,.096);

  identify(batch,id+'.lunette');
  const arc=(r,t)=>[r*Math.cos(pi*t),5.144+r*Math.sin(pi*t)];
  for(let j=0;j<36;j++){
    const p=r=>[...arc(r,j/36),.11],q=r=>[...arc(r,(j+1)/36),.11];
    for(const [lo,hi,c] of [[0,1.797,0x583933],[1.797,1.927,0x35241f],[1.927,2.123,ochre],
      [2.123,2.182,umber],[2.182,2.302,0x916943]]){
      f.quad('skim',c,p(hi),q(hi),q(lo),p(lo),.78);
    }
    oval(j%2?0xc59657:0xad743b,...arc(2.033,(j+.5)/36),.113,.045,.052,6);
  }
  rect(0,5.731,.114,1.371,.889,0x995937);
  rect(0,5.413,.117,1.498,.117,0xd7b574);
  for(const s of [-1,1])for(let i=0;i<7;i++){
    line(i%2?0x455065:0x5b5557,[s*(.321+.081*i),6.279],[s*(.731+.106*i),5.317],.118+i*.001,.146);
  }
  for(let j=-3;j<=3;j++)rect(j*.144,5.876,.115,.091,.191,gilt);
  for(const h of [5.373,5.536,6.204])rect(0,h,.126,1.432,.034,0xc6a575);

  identify(batch,id+'.frieze');
  for(const j of [-1,0,1]){
    const x=2.813*j,w=j?2.098:3.396;
    // Return a 31 mm lip at each edge. Adjoining panels have a
    // 66 mm joint and must not share a front face.
    f.box(stone,chalk,x,12.021,.036,w+.062,2.088,.071);
    for(const side of [-1,1])f.box(stone,chalk,x+side*(w/2+.009),12.021,.086,.042,2.003,.027);
    rect(x,12.021,.079,w,1.929,0x533128);
    rect(x,12.134,.081,w-.132,1.467,0xae7641);
    const count=j?5:7;
    for(let i=0;i<count;i++){
      const index=i+4*j+6;
      person(x+(i-(count-1)/2)*(w-.526)/(count-1),11.151,1.384+.174*Math.sin(index*3.5),
        robes[index%7],index,.083+.007*(i%2));
    }
  }
}
