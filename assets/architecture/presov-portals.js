import {garland} from '../vegetation/garland.js';

// Local elevation coordinates. The two openings have different heads and reveals.
const stone='carvedStone', wood='varnishedWood', dark=0x382124;
function bead(f,m,c,point,n,z,width){
  for(let i=0;i<n;i++)f.strip(m,c,point(i/n),point((i+1)/n),z,width);
}

// PO-WM-153985168. Continuous nosing across the centre, curved ends,
// separate joints in the riser and tread. Two removable anti-slip tracks.
function stoop(f){
  for(const [j,z] of [1.62,1.09].entries()){
    const y=.13*(j+1),w=3.26-j*.5;
    for(let i=0;i<32;i++){
      const p=(k,h,d=0)=>{
        const t=k/16-1;
        return [w*t,h,z-.26*t*t-.24*t**10+d];
      };
      const a=i+(i%4===0?.019:0),b=i+1;
      // Thin mortar joints and a rolled edge with a dark underside.
      if(i%4===0)f.quad(stone,0x786b5a,p(i,y-.13),p(a,y-.13),p(a,y),p(i,y));
      f.quad(stone,0x625746,p(a,y-.031,-.02),p(b,y-.031,-.02),p(b,y-.031),p(a,y-.031));
      f.quad(stone,i%8<4?0xbdbab2:0xc3beb5,p(a,y,-.005),p(b,y,-.005),[w*(b/16-1),y,0],[w*(a/16-1),y,0]);
      f.quad(stone,0xaea99e,p(a,y-.13,-.02),p(b,y-.13,-.02),p(b,y-.031,-.02),p(a,y-.031,-.02),[.57,.57,.66,.66]);
      f.quad(stone,0xd2cec3,p(a,y-.031),p(b,y-.031),p(b,y-.006),p(a,y-.006));
      f.quad(stone,0xd5cfc1,p(a,y-.006),p(b,y-.006),p(b,y,-.005),p(a,y,-.005));
    }
  }
  f.box(stone,0xd9d3be,0,.284,.277,2.48,.052,.361);
  f.box('metal',0x302c31,.04,.265,.72,1.59,.01,.45);
  for(const x of [-2.11,-1.69]){
    const rail=(u,w,h,c)=>f.quad('metal',c,[u-w,.26+h,.91],[u+w,.26+h,.91],[u+w,h,2.49],[u-w,h,2.49]);
    rail(x,.18,.014,0x27252b);
    for(const s of [-1,1])rail(x+s*.177,.016,.024,0x827d77);
  }
}

// The lower rails are worn back to pale timber. Keep the chips embedded
// in the surface and concentrate them along the exposed edge of the rail.
function leaf(f,x,s){
  let seed=s+9;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  f.box(wood,0x816968,x,.424,.298,1.116,.224,.041);
  for(let j=0;j<210;j++){
    const u=x+(random()-.5)*1.09,y=.322+.206*random()**.61;
    const w=.002+.022*random()**3,h=.002+.007*random();
    f.quad(wood,j%3?0xaf9b87:0x3e2b2a,[u-w,y,.32],[u,y-h,.32],[u+w,y+h,.32],[u-w*.21,y+h,.32]);
  }
  for(let i=-2;i<=2;i++){
    const a=x+i*.194;
    for(const [r,c,z] of [[.082,0x351c1c,.281],[.067,0x553233,.29]]){
      bead(f,wood,c,t=>[a+r*Math.cos(Math.PI*t),.787+.107*Math.sin(Math.PI*t)],12,z,.019);
      for(const q of [-1,1])f.strip(wood,c,[a+q*r,.787],[a+q*r,.645],z,.019);
    }
    f.ring('metal',0x665142,a,.751,.306,.014,.023,10);
  }
  for(const y of [1.325,1.913]){
    f.box(wood,0x321f21,x,y,.28,.401,.482,.013);
    for(let i=-3;i<=3;i++)f.box(wood,i%2?0x503030:0x492728,x+i*.055,y,.29,.05,.443,.018);
  }
  f.box(wood,0x4c2928,x,1.55,.307,.403,.31,.034);
  f.box(wood,0x623b38,x,2.687,.326,.26,.062,.058);
  for(const t of [-1,1])for(const q of [-1,1])
    f.ring('metal',0x93816a,x+t*.172,1.55+q*.128,.333,.008,.014,8);
  // Projecting dark boss and chased collar on each leaf.
  const p=(a,r,z)=>[x+r*Math.cos(a*Math.PI/10),1.55+r*Math.sin(a*Math.PI/10),z];
  const rings=[[.108,.33],[.089,.348],[.072,.354],[.081,.405],[.065,.441],[.036,.458],[0,.466]];
  for(let j=1;j<rings.length;j++)for(let i=0;i<20;i++){
    const a=rings[j-1],b=rings[j];
    f.quad('castBronze',j===2?0x877060:0x352b27,p(i,...a),p(i+1,...a),p(i+1,...b),p(i,...b));
  }
}

// Portable planting as seen in 153985168. The two stone drums support
// flared iron pots. Let individual sprays follow the bent frame, leaving
// daylight between the leaves. Dressing for this visit, not church fabric.
function entrancePlanting(f){
  for(const sign of [-1,1]){
    const center=sign*1.586;
    const profile=[[.26,.234],[.293,.25],[.318,.213],[.576,.189],[.599,.244],
      [.645,.24],[.65,.154],[.693,.17],[.978,.218],[.982,.241],[1.037,.244],[1.039,.206],[.991,.198],[.99,0]];
    for(let i=0;i<28;i++){
      const pt=(j,[y,r])=>[center+r*Math.cos(j*Math.PI/14),y,.573+r*Math.sin(j*Math.PI/14)];
      for(let j=1;j<profile.length;j++){
        const a=profile[j-1],b=profile[j];
        f.quad(j<6?stone:'metal',j<6?0xab8e6c:j===13?0x221b11:0x29272a,
          pt(i,a),pt(i,b),pt(i+1,b),pt(i+1,a),j===4?.41:.85);
      }
    }
  }
  const spine=t=>{
    const a=Math.max(0,Math.min(Math.PI,(t-2)/1.586));
    return [-1.586*Math.cos(a),3+1.17*Math.sin(a)+Math.min(0,t-2,2+1.586*Math.PI-t),.573];
  };
  garland(f,spine,4+1.586*Math.PI,153985168);
}

export function southPortal(f,swing){
  entrancePlanting(f);
  stoop(f);
  // Continuous limestone reveals around the pointed outer arch. A curved
  // section follows the jamb through the spring instead of a flat trim strip.
  const mould=[[2.612,.081],[2.571,.154],[2.537,.18],[2.496,.18],[2.467,.146],
    [2.422,.145],[2.394,.168],[2.351,.181],[2.318,.17],[2.291,.16]];
  for(const s of [-1,1])f.pane(stone,0xcfb294,s*1.765,1.597,.159,1.06,2.826);
  f.pane(stone,0xcfb294,0,3.245,.159,4.59,.47);
  for(const s of [-1,1]){
    const pt=(k,[r,z])=>{
      const a=k*Math.PI/96;
      return [s*r*(2*Math.cos(a)-1),3.48+.92*r*Math.sin(a),z];
    };
    for(let i=1;i<mould.length;i++){
      const a=mould[i-1],b=mould[i],c=i===4?0xac886c:i===1?0xbe9b79:0xddbd96;
      const foot=([r,z])=>[s*r,.184,z];
      f.quad(stone,c,foot(a),foot(b),pt(0,b),pt(0,a),.76);
      for(let j=0;j<32;j++)
        f.quad(stone,c,pt(j,a),pt(j,b),pt(j+1,b),pt(j+1,a));
    }
    for(let j=0;j<32;j++){
      const a=pt(j,mould.at(-1)),b=pt(j+1,mould.at(-1)),p=[0,3.48,.159];
      f.quad(stone,0xcfb294,p,s>0?a:b,s>0?b:a,s>0?b:a);
    }
  }

  if(swing){
    for(const s of [-1,1])(s<0?swing:f).pane(wood,0x301c20,s*.6175,1.635,.211,1.235,2.75);
  }else f.pane(wood,0x301c20,0,1.635,.211,2.47,2.75);
  // A single front-facing fan avoids a change in grain and normal at the crown.
  const arch=(i,r,z)=>[r*Math.cos(i*Math.PI/48),3.01+r*.98*Math.sin(i*Math.PI/48),z];
  for(let k=0;k<48;k++){
    const a=arch(k,1.235,.211),b=arch(k+1,1.235,.211);
    f.quad(wood,0x43272a,[0,3.01,.211],a,b,b,[1,.52,.52,.52]);
    f.quad(wood,dark,arch(k,1.159,.219),arch(k,1.159,.324),
      arch(k+1,1.159,.324),arch(k+1,1.159,.219));
  }
  f.ring(wood,0x613638,0,3.48,.228,.138,.047,32);
  for(const s of [-1,1]){
    const x=s*.587,panel=s<0&&swing?swing:f;
    panel.box(wood,dark,x,1.648,.244,1.163,2.72,.054);
    for(let i=-2;i<=2;i++){
      const a=x+i*.204-.101,b=a+.202;
      panel.quad(wood,[0x47282a,0x48282b,0x422428][Math.abs(i)],
        [a,.32,.274],[b,.32,.274],[b,2.947,.274],[a,2.947,.274],.78,[[0,a],[0,b],[2.627,b],[2.627,a]]);
    }
    for(const t of [-1,1]){
      for(const [offset,h,y] of [[.475,2.35,1.73],[.228,1.17,1.644]]){
        panel.box(wood,0x512e2d,x+t*offset,y,.293,.063,h,.061);
        for(let i=-1;i<2;i++)panel.ring('metal',0x756055,x+t*offset,y+i*h*.46,.327,.012,.021,8);
      }
    }
    for(const y of [.576,1.052,1.55,2.23,2.77,2.94])
      panel.box(wood,0x502d2e,x,y,.297,y>2.75||y<1?.94:.51,.062,.056);
    bead(panel,wood,0x593234,t=>[x+.25*Math.cos(Math.PI*t),2.732-.182*Math.sin(Math.PI*t)],14,.33,.064);
    leaf(panel,x,s);
    // Scalloped archivolt, returned into the straight jamb.
    for(const [i,r] of [1.218,1.33,1.47].entries()){
      const c=[0xcfab87,0xb58d69,0xd8b790][i];
      const depth=[.31,.351,.392][i];
      f.box(stone,c,s*r,1.638,depth-.092,.137,2.764,.184);
      const at=(t,u,z)=>[s*u*Math.cos(t),3.02+(u-.74*(u-1.176)*Math.sin(t)**4)*Math.sin(t),z];
      for(let k=0;k<32;k++){
        const a=k*Math.PI/64,b=a+Math.PI/64;
        f.quad(stone,c,at(a,r-.07,depth-.047),at(a,r+.07,depth),at(b,r+.07,depth),at(b,r-.07,depth-.047));
      }
    }
    for(let j=0;j<22;j++)
      bead(f,stone,0xe0c19d,t=>[s*1.344+.092*Math.cos(Math.PI*t),2.85-j*.11-.082*Math.sin(Math.PI*t)],8,.365,.026);
    for(const [y,w] of [[2.886,.385],[2.943,.421],[3.009,.469]])f.box(stone,0xcca47c,s*1.362,y,.331,w,.048,w*.58);
  }
  f.box(wood,0x482928,0,1.64,.332,.079,2.67,.076);
  for(const y of [.52,.993,2.85,3.03])f.box(wood,0x603e38,0,y,.376,.154,.051,.087);
  for(const h of [.43,.67,.89])f.box(wood,0x5b3d38,0,h,.368,.163-.1*(h-.43),.218,.079);
  f.box(wood,0x532e2b,0,3.069,.313,2.295,.091,.143);
  f.box(wood,dark,0,2.947,.299,2.427,.135,.142);
  f.box('metal',0x2c2421,.136,1.465,.345,.084,.234,.037);
  f.box('castBronze',0x705a43,.194,1.49,.402,.214,.026,.053);
  f.box('metal',0x564c42,2.04,2.77,.218,.414,.302,.062);
  // The roundel is seen steeply from below. Carry the dark reveal
  // through the stone and taper its opening out towards the street.
  const y=4.72,n=48;
  const at=(i,r,z)=>[r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n),z];
  const profile=[[.336,.219],[.382,.361,0x513e34],[.398,.37,0x805f4a],
    [.408,.392,0xb0886a],[.434,.392,0xcaa783],[.469,.212,0xcfb191]];
  for(let i=0;i<n;i++){
    const pane=k=>at(k,.339,.221);
    f.quad('glass',[0x342735,0x41514a,0x453c50][Math.floor(i/4)%3],
      [0,y,.221],pane(i),pane(i+1),pane(i+1));
    if(i%4===0)f.strip('metal',0x87796f,[0,y],pane(i),.227,.012);
    for(let j=1;j<profile.length;j++){
      const a=profile[j-1],b=profile[j];
      f.quad(stone,b[2],at(i,...a),at(i+1,...a),at(i+1,...b),at(i,...b));
    }
  }
  for(const r of [.104,.218,.303])f.ring('metal',0x847765,0,y,.229,r,.014,40);
}

// School side, PO-WM-186273092. Paired volutes over a broken pediment.
export function schoolPortal(f,x){
  const trim=0xc89c70;
  f.box(stone,0x9a8c78,x,.095,.576,3.08,.19,1.32);
  f.box('boards',0x271b18,x,1.826,.052,1.93,3.29,.073);
  for(const s of [-1,1]){
    const u=x+s*.45,p=x+s*1.071;
    for(let i=-2;i<=2;i++)f.box('boards',i%2?0x54352a:0x492a21,u+i*.176,1.817,.118,.173,3.21,.062);
    // Carved panel construction is inferred. The 2009 photograph does
    // not establish the inscription or exact leaves at this entrance.
    for(let j=0;j<6;j++){
      const y=.552+j*.456;
      f.box('boards',0x39231f,u,y,.164,.721,.424,.061);
      f.box('boards',0x593328,u,y,.197,.569,.301,.039);
      for(const t of [-1,1]){
        f.box('boards',0x653d2c,u,y+t*.162,.208,.596,.029,.037);
        f.box('boards',0x673b2d,u+t*.294,y,.206,.03,.317,.033);
      }
      const scroll=t=>[u+.156*Math.cos(2*Math.PI*t),y+.08*Math.sin(2*Math.PI*t)];
      bead(f,'boards',0x351d18,scroll,20,.222,.024);
      f.ring('castBronze',0x7f6146,u,y,.228,.033,.044,12);
    }
    for(const y of [.281,3.209,3.318])f.box('boards',0x684235,u,y,.16,.874,.089,.075);
    for(const t of [-1,1]){
      f.box('boards',0x603b28,u+t*.378,1.815,.172,.092,3.17,.083);
      for(let k=0;k<9;k++)f.ring('metal',0x997650,u+t*.378,.341+.367*k,.221,.014,.022,8);
    }
    f.box('castBronze',0x704e37,x+s*.121,1.409,.241,.054,.091,.082);
    f.ring('castBronze',0x9a784d,x+s*.121,1.336,.282,.078,.027,16);
    f.box(stone,0xb58e6c,x+s*.904,1.804,.165,.102,3.268,.246);
    f.box(stone,0xe2c7a1,x+s*.889,1.804,.316,.059,3.268,.043);
    f.box(stone,trim,p,1.98,.181,.298,3.22,.361);
    for(const t of [-1,1])f.box(stone,0xe5c298,p+t*.094,2.01,.361,.029,2.517,.049);
    for(const [y,h,w] of [[.403,.437,.429],[.669,.092,.473],[3.343,.079,.388],[3.472,.17,.445],[3.613,.101,.551]])
      f.box(stone,trim,p,y,.217,w,h,w);
    const spiral=t=>[p+s*(.24-.192*t)*Math.cos(10*t),4.227+(.24-.192*t)*Math.sin(10*t)];
    bead(f,stone,0xe3bd88,spiral,36,.453,.073);
    for(const [dy,w,c] of [[0,.184,trim],[.102,.068,0xe3c49a],[-.12,.043,0x936640]])
      f.strip(stone,c,[x+s*1.49,3.914+dy],[x+s*.211,4.537+dy],.46,w);
  }
  for(const [y,w,h,d] of [[3.699,2.91,.125,.436],[3.81,3.162,.109,.584],[3.92,3.252,.071,.647]])
    f.box(stone,trim,x,y,d/2,w,h,d);
  for(let k=-9;k<=9;k++)f.box(stone,0xe9c79e,x+k*.157,3.727,.246,.08,.088,.072);
  f.box(stone,trim,x,4.253,.239,.59,.614,.419);
  f.ring(stone,0xe0bc82,x,4.281,.473,.218,.061,24);
  f.box(stone,0xe7c49b,x,4.34,.488,.05,.312,.047);
  f.box(stone,0xe7c49b,x,4.39,.492,.208,.046,.048);
}
