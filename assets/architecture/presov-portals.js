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
      f.quad(stone,i%8<4?0xafa79d:0xc3beb5,p(a,y),p(b,y),[w*(b/16-1),y,0],[w*(a/16-1),y,0]);
      f.quad(stone,0x958e85,p(a,y-.13,-.02),p(b,y-.13,-.02),p(b,y-.031,-.02),p(a,y-.031,-.02),.5);
      f.quad(stone,0xd2cec3,p(a,y-.031,-.02),p(b,y-.031,-.02),p(b,y),p(a,y));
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

export function southPortal(f){
  stoop(f);
  f.arch(wood,0x301c20,0,.26,.211,2.47,3.96,1.21,0,null,false);
  for(const s of [-1,1]){
    const x=s*.587;
    f.box(wood,dark,x,1.648,.244,1.163,2.72,.054);
    for(let i=-2;i<=2;i++){
      const a=x+i*.204-.101,b=a+.202;
      f.quad(wood,[0x47282a,0x48282b,0x422428][Math.abs(i)],
        [a,.32,.274],[b,.32,.274],[b,2.947,.274],[a,2.947,.274],.78,[[0,a],[0,b],[2.627,b],[2.627,a]]);
    }
    for(const t of [-1,1]){
      for(const [offset,h,y] of [[.475,2.35,1.73],[.228,1.17,1.644]]){
        f.box(wood,0x512e2d,x+t*offset,y,.293,.063,h,.061);
        for(let i=-1;i<2;i++)f.ring('metal',0x756055,x+t*offset,y+i*h*.46,.327,.012,.021,8);
      }
    }
    for(const y of [.576,1.052,1.55,2.23,2.77,2.94])
      f.box(wood,0x502d2e,x,y,.297,y>2.75||y<1?.94:.51,.062,.056);
    bead(f,wood,0x593234,t=>[x+.25*Math.cos(Math.PI*t),2.732-.182*Math.sin(Math.PI*t)],14,.33,.064);
    f.ring('metal',0x271e1b,x,1.55,.346,.096,.067,20);
    f.ring('castBronze',0x78604a,x,1.55,.366,.065,.028,20);
    f.box('metal',0x2e2421,x,1.606,.37,.068,.075,.064);
    // Scalloped archivolt, returned into the straight jamb.
    for(const [i,r] of [1.218,1.33,1.47].entries()){
      const c=[0xcfab87,0xb58d69,0xd8b790][i];
      const depth=[.31,.351,.392][i];
      f.box(stone,c,s*r,1.638,depth-.092,.137,2.764,.184);
      const at=(t,u,z)=>[s*u*Math.cos(t),3.02+(u-.74*(u-1.176)*Math.sin(t)**4)*Math.sin(t),z];
      for(let k=0;k<32;k++){
        const a=k*Math.PI/64,b=a+Math.PI/64;
        f.quad(stone,c,at(a,r-.07,depth-.047),at(a,r+.07,depth),at(b,r+.07,depth),at(b,r-.07,depth));
      }
    }
    for(let j=0;j<22;j++)
      bead(f,stone,0xe0c19d,t=>[s*1.344+.092*Math.cos(Math.PI*t),2.85-j*.11-.082*Math.sin(Math.PI*t)],8,.365,.026);
    for(const [y,w] of [[2.886,.385],[2.943,.421],[3.009,.469]])f.box(stone,0xcca47c,s*1.362,y,.331,w,.048,w*.58);
  }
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
