import {turn} from './stonework.js';

// Shared tracery in the local elevation frame. Paths use metres and can
// continue around a lobe without leaving open mitres at each chord.
export function moulding(f,m,c,path,z,r,steps=12,sides=6){
  const points=Array.from({length:steps+1},(_,j)=>path(j/steps));
  const rings=points.map(([x,y],j)=>{
    const [a,b]=points[Math.max(0,j-1)],[u,v]=points[Math.min(steps,j+1)];
    const d=Math.hypot(v-b,u-a)||1;
    return Array.from({length:sides},(_,i)=>{
      const t=i*2*Math.PI/sides,w=r*Math.cos(t)/d;
      return [x-w*(v-b),y+w*(u-a),z+r*Math.sin(t)];
    });
  });
  for(let j=1;j<rings.length;j++)for(let i=0;i<sides;i++){
    const k=(i+1)%sides,a=rings[j-1],b=rings[j];
    f.quad(m,c,a[i],a[k],b[k],b[i],.96);
  }
}

// Sweep a cut stone section along a polyline. Each profile pair gives
// lateral offset in rib widths and absolute depth in the elevation.
export function profiledRib(f,c,path,width,profile){
  const sections=path.map(([x,y],i)=>{
    const a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)];
    const dx=b[0]-a[0],dy=b[1]-a[1],k=width/(Math.hypot(dx,dy)||1);
    return (t,z)=>[x+t*dy*k,y-t*dx*k,z];
  });
  for(let j=1;j<sections.length;j++){
    const a=sections[j-1],b=sections[j];
    for(let i=1;i<profile.length;i++){
      const lo=profile[i-1],hi=profile[i];
      f.quad('carvedStone',c,a(...lo),b(...lo),b(...hi),a(...hi));
    }
  }
}

// Shallow carved flower in any local relief plane. The petal shoulders
// fall away from a central fold and return into the surrounding moulding.
export function floralBoss(f,m,c,x,y,z,r,petals=7){
  const step=2*Math.PI/petals;
  const p=(j,w,h)=>[x+r*w*Math.cos(j*step),y+r*w*Math.sin(j*step),z+r*h];
  for(let j=0;j<petals;j++){
    const tip=p(j,1,.19),fold=p(j,.63,.54),root=p(j,.291,.36);
    for(const s of [-1,1]){
      const a=j+s*.5,b=p(a,.424,.105),d=p(j+s*.312,.861,.145);
      f.quad(m,c,b,root,fold,d,.74);
      f.quad(m,c,d,fold,tip,tip,.91);
      const e=p(j,.928,0),g=p(j+s*.31,.814,0);
      f.quad(m,c,d,tip,e,g,.77);
      f.quad(m,c,b,d,g,p(a,.401,0),.65);
    }
    const crown=p(0,0,.748),a=p(j,.307,.522),b=p(j+1,.307,.522);
    f.quad(m,c,root,a,b,p(j+1,.291,.36),.74);
    f.quad(m,c,a,b,crown,crown);
  }
}

// Pair of cusp arms joining at the head. Keep the background open.
export function ogee(f,m,c,x,y,z,w,h,r){
  for(const side of [-1,1]){
    const path=t=>[x+side*w*.5*(1-t*t*(3-2*t)),y+h*t];
    moulding(f,m,c,path,z,r,10);
  }
}

// Follow a vault in plan. The profile coordinates give lateral offset and
// drop in half-widths. Common rings keep coves and fillets joined on a bend.
export function vaultRib(d,path,r=.079,steps=10,colour=0xe2d8c6,depth=1){
  const half=[[1.29,-.33],[1.29,.38],[.82,.58],[.61,1.23],[.72,1.49],
    [.72,1.7],[.38,1.82],[.34,2.09],[0,2.25]];
  const section=[...half,...half.slice(0,-1).reverse().map(([u,h])=>[-u,h])];
  const shade=[.63,.75,.98,.72,.87,1,.84,.97];
  const samples=Array.from({length:steps+1},(_,i)=>path(i/steps));
  let prev;
  for(const [i,[x,y,z]] of samples.entries()){
    const [a,,b]=samples[Math.max(i-1,0)],[e,,f]=samples[Math.min(i+1,steps)];
    const size=r/(Math.hypot(f-b,e-a)||1);
    const ring=section.map(([u,h])=>[x+(b-f)*size*u,y-h*r*depth,z+(e-a)*size*u]);
    if(prev)for(let j=1;j<ring.length;j++)
      d.quad('carvedStone',colour,prev[j-1],prev[j],ring[j],ring[j-1],shade[Math.min(j-1,ring.length-j-1)]);
    prev=ring;
  }
}

// Eight folded leaves below a stepped circular rim. Build each leaf from
// the ridge out so both flanks catch oblique light from the lancets.
export function leafBoss(d,[x,y,z],r=.214,colour=0xe5dbcb){
  const p=(a,w,h)=>[x+r*w*Math.cos(a),y-h*r,z+r*w*Math.sin(a)];
  const rim=[[0,1.43],[.21,1.42],[.32,1.31],[.4,1.15],[.94,1.15],
    [1.03,1.06],[1,.94],[.86,.88],[.91,.61],[.83,-.1]];
  for(let j=0;j<24;j++){
    const a=j*Math.PI/12,b=a+Math.PI/12;
    for(let k=1;k<rim.length;k++){
      const s=rim[k-1],t=rim[k];
      if(k===1){
        const tip=p(a,...s);
        d.quad('carvedStone',colour,tip,p(b,...t),p(a,...t),p(a,...t));
      }else d.quad('carvedStone',colour,p(a,...s),p(b,...s),p(b,...t),p(a,...t),k===4?.53:.93);
    }
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    for(const s of [-1,1]){
      const root=p(a,.22,1.26),mid=p(a,.72,1.46),tip=p(a,.93,1.36),heel=p(a+s*.32,.48,1.19);
      const edge=p(a+s*.29,.77,1.21);
      d.quad('carvedStone',colour,root,mid,edge,heel,s===1?.96:.77);
      d.quad('carvedStone',colour,edge,mid,tip,tip,.87);
    }
  }
}

// Cut a cusped opening through both sides of a stone slab. Each ring
// follows the same radial stations from a point below the cusps. A
// rectangular surround lets adjoining panels meet along a common edge.
export function cuspedLight(f,x,y,w,h,depth,colour=0xe3d9c2){
  const path=[[0,1],[.18,.959],[.3,.914],[.332,.868],[.314,.825],[.215,.79],
    [.492,.79],[.674,.762],[.79,.716],[.81,.663],[.81,0],[0,0]];
  const outer=[[0,1.138],[.216,1.138],[.43,1.138],[.65,1.138],[.86,1.138],[1,1.138],
    [1,.978],[1,.857],[1,.765],[1,.66],[1,-.062],[0,-.062]];
  for(const s of [-1,1]){
    const at=(i,a,z)=>{
      const [u,v]=path[i],[p,q]=outer[i];
      return [x+s*w*.5*(u+a*(p-u)),y+h*(v+a*(q-v)),z];
    };
    const levels=[[-depth*.5,1],[-depth*.5,.19],[-depth*.26,0],
      [depth*.21,0],[depth*.39,.15],[depth*.36,.27],[depth*.53,.42],[depth*.53,.54],[depth*.46,.71],[depth*.46,1]];
    for(let i=1;i<path.length;i++)for(let j=1;j<levels.length;j++){
      const [a,b]=levels[j-1],[c,d]=levels[j];
      const shade=[.71,.54,.4,.74,.5,.91,1,.8,.97][j-1];
      f.quad('carvedStone',colour,at(i-1,b,a),at(i,b,a),at(i,d,c),at(i-1,d,c),
        [shade,shade,shade,shade]);
    }
  }
}

// Centre a panel at the two jambs in elevation space. Leave a small
// gutter against filtering bleed from adjacent patterns in the same tile.
// Quarter-turns in plan and reversed walls do not flip the leading.
export function paintedPanel(f,index,x,y,z,w,h){
  const a=(index%4)*.6+.007,b=Math.floor(index/4)*1.2+.007;
  f.quad('paintedLight',0xffffff,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],1,
    [[a,b],[a+.586,b],[a+.586,b+1.186],[a,b+1.186]]);
}

export function paintedLancets(f,x,y,z,w,h,order){
  const height=h-w*.8,pitch=w/order.length,course=height/order[0].length;
  // Openings are divided by actual mullions and armatures. Only the
  // backs of the irregular triangular spaces retain lozenge glazing.
  f.arch('leadedLight',0xd0c1a1,x,y,z-.038,w,h,w*.8,.113,0xbdb1a8);
  for(const [i,fields] of order.entries()){
    const u=x+(i-(order.length-1)/2)*pitch;
    for(const [j,index] of fields.entries()){
      paintedPanel(f,index,u,y+j*course,z,pitch,course);
      for(const t of [0,.5])f.box('metal',0x302722,u,y+(j+t)*course,z+.016,pitch,t?.011:.022,.027);
    }
    if(i){
      const middle=u-pitch/2;
      f.box('carvedStone',0xddcdb9,middle,y+height/2,z+.041,.089,height,.215);
      f.box('carvedStone',0xf1e8d7,middle,y+height/2,z+.159,.044,height,.056);
    }
    for(const s of [-1,1]){
      moulding(f,'carvedStone',0xe2d2bc,t=>[u+s*pitch*(Math.cos(t*Math.PI/3)-.5),
        y+height+.72*pitch*Math.sin(t*Math.PI/3)],z+.087,.052,8);
    }
  }
  // The head has three quatrefoils, a pair side by side and one above.
  for(const [u,v] of [[-.206,.265],[.206,.265],[0,.526]]){
    const mid=x+u*w,level=y+height+v*w;
    paintedPanel(f,7,mid,level-.161*w,z+.033,.32*w,.322*w);
    for(const [r,b] of [[.116,.036],[.154,.051]])moulding(f,'carvedStone',0xd7c7b6,t=>{
      const a=t*2*Math.PI,k=w*(r+.024*Math.cos(a*4));
      return [mid+k*Math.sin(a),level+k*Math.cos(a)];
    },z+.102,b,32);
  }
}

// Open stages of a timber pinnacle, with crockets at each arris. The
// height includes the terminal knop. The local frame has +z facing out.
export function openPinnacle(f,x,y,z,r,h,stages=2,wood=0x492921,gilt=0xc39043,finish='joinery'){
  const course=h*.585/stages;
  const at=(angle,w,v)=>[x+w*Math.cos(angle),y+v,z+w*Math.sin(angle)];
  const crown=(v,w)=>{
    for(const [a,s] of [[0,1],[.42,1.111],[.81,.85]]){
      f.box(finish,a===.42?gilt:wood,x,y+v+a*r*.276,z,2*w*s,r*.121,2*w*s);
    }
  };
  for(let i=0;i<=stages;i++){
    const v=course*i,w=r*(1-.55*i/stages);
    crown(v,w);
    if(i===stages)break;
    for(const s of [-1,1])for(const t of [-1,1]){
      const p=(u,a,b)=>[x+s*w*(1-.55*u/(stages-i*.55))+a*w*.103,y+v+course*u,z+t*w*.73+b*w*.097];
      for(const side of [-1,1]){
        f.quad(finish,side===1?gilt:wood,p(0,-1,side),p(1,-1,side),p(1,1,side),p(0,1,side));
        f.quad(finish,wood,p(0,side,-1),p(1,side,-1),p(1,side,1),p(0,side,1));
      }
    }
    ogee(f,finish,gilt,x,y+v+course*.44,z+.71*w,1.64*w,course*.52,w*.053);
  }
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,b=a+Math.PI/3;
    const p=(u,t)=>at(u,r*.59*(1-t),h*(.585+t*.415));
    const top=p(a,1);
    f.quad(finish,i%2?wood:gilt,p(a,0),p(b,0),top,top);
  }
  for(let i=1;i<6;i++){
    const w=r*(.53-.058*i);
    const v=h*(.6+i*.058);
    for(const sign of [-1,1])
      f.strip(finish==='joinery'?'metal':finish,gilt,[x+sign*w*.78,y+v],[x+sign*w*1.494,y+v+.46*w],z,w*.448);
  }
  f.box(finish==='joinery'?'metal':finish,gilt,x,y+h*.97,z,r*.304,r*.316,r*.304);
}

// Paired, opposed mouchettes around a central upright. The stone returns
// through the screen at each cusp, preserving the open spaces between.
export function flamboyantRoundel(f,u,y,z,r,depth,colour=0xe4dbca){
  const tau=2*Math.PI;
  function bar(path,width,n){
    let prev;
    for(let i=0;i<=n;i++){
      const t=i/n,[x0,y0]=path(Math.max(0,t-.001)),[x1,y1]=path(Math.min(1,t+.001));
      const [x,h]=path(t),k=r*width/Math.hypot(x1-x0,y1-y0);
      const ring=[[-1,0],[1,0],[1,.8],[.56,1],[-.56,1],[-1,.8]].map(([b,d])=>
        [u+x*r+b*k*(y1-y0),y+h*r-b*k*(x1-x0),z+d*depth]);
      if(prev)for(let j=0;j<6;j++){
        const next=(j+1)%6;
        f.quad('carvedStone',colour,prev[j],ring[j],ring[next],prev[next],j%4===1?.76:.97);
      }
      prev=ring;
    }
  }
  bar(t=>[Math.cos(t*tau),Math.sin(t*tau)],.088,32);
  bar(t=>[0,2*t-1],.065,2);
  for(const s of [-1,1]){
    const curve=(a,b,c,d)=>t=>{
      const q=1-t;
      return a.map((v,i)=>s*(v*q**3+3*b[i]*q*q*t+3*c[i]*t*t*q+d[i]*t**3));
    };
    bar(curve([0,1],[.1,.208],[.847,.411],[.853,-.154]),.079,12);
    bar(curve([.853,-.154],[.821,-.568],[.136,-.727],[0,-.958]),.074,11);
    bar(curve([0,-.218],[.095,-.492],[.323,-.528],[.341,-.267]),.054,8);
    bar(curve([.341,-.267],[.675,-.592],[.885,-.15],[.656,-.063]),.055,9);
    bar(curve([.656,-.063],[.724,.27],[.402,.263],[.307,.103]),.05,8);
    bar(curve([.307,.103],[.212,.321],[.027,.262],[0,.088]),.05,6);
    bar(curve([.163,.598],[.396,.487],[.572,.673],[.438,.855]),.042,7);
  }
}

// Four lobes carved through a diamond. The observer sees a small
// bevel in front, a recessed cove and the inner cut of the opening. Radial
// samples hit all four cusps and all four corners without closing the holes.
export function piercedDiamond(f,x,y,z,w,h,depth,colour=0xe1d5c2){
  const ring=t=>{
    const a=t*Math.PI/16,u=Math.cos(a),v=Math.sin(a);
    const outer=1/(Math.abs(u)+Math.abs(v)),inner=.482+.164*Math.cos(4*a);
    return [[outer,0],[inner+.035,0],[inner,.12],[inner,.71],[inner+.093,.91],
      [inner+.114,.88],[inner+.151,.97],[outer,1]].map(([r,b])=>
        [x+u*w*r/2,y+v*h*r/2,z+depth*b]);
  };
  let a=ring(0);
  for(let i=1;i<=32;i++){
    const b=ring(i);
    for(let j=1;j<b.length;j++){
      const tone=[.71,.6,.57,.88,.68,.96,1][j-1];
      f.quad('carvedStone',colour,a[j-1],a[j],b[j],b[j-1],tone);
    }
    a=b;
  }
}

// Clockwise Roman hours in an elevation frame. Some stone dials use
// four strokes for the fourth hour. The scale multiplies all strokes.
export function romanHours(f,y,z,scale,ink,fourStrokes=false){
  const roman=['XII','I','II','III',fourStrokes?'IIII':'IV','V','VI','VII','VIII','IX','X','XI'];
  for(let n=0;n<12;n++){
    const r=n*Math.PI/6;
    const p=(t,u)=>[scale*(t*Math.sin(r)+u*Math.cos(r)),y+scale*(t*Math.cos(r)-u*Math.sin(r))];
    for(let j=0;j<roman[n].length;j++){
      const letter=roman[n][j],u=(j-(roman[n].length-1)/2)*.156;
      if(letter==='I')f.strip('metal',ink,p(1.15,u),p(1.53,u),z,.054*scale);
      else for(const s of [-1,1])f.strip('metal',ink,p(1.15,u+(letter==='V'?0:-s*.071)),
        p(1.53,u+s*.071),z,.042*scale);
      for(const t of [1.15,1.53])f.strip('metal',ink,p(t,u-.069),p(t,u+.069),z+.001,.032*scale);
    }
  }
}

// A single portrait above a shield. Map the strip by its jambs so
// horizontal phase and orientation are independent of the building.
export function medallionPanel(f,index,x,y,z,w,h){
  const a=index*.6+.006,b=.006;
  f.quad('heraldicLight',0xffffff,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],1,
    [[a,b],[a+.588,b],[a+.588,2.394],[a,2.394]]);
}

// Four lancets below a net of lozenges. The two faces follow the same
// profile and pitch. The backing material changes with the viewing side.
export function fourLightHead(f,x,y,z,w,h,pane,colour,rise=h*.542,order){
  const edge='carvedStone',pale=0xe6dcc9,shade=0xa79c8c,pi=Math.PI;
  const spring=y+h-rise,pitch=w/4;
  f.arch(pane,colour,x,y,z,w,h,rise);
  for(let i=0;i<4;i++){
    const u=x+(i-1.5)*pitch,b=spring+(i===0||i===3?.064:-.107);
    if(i){
      f.box(edge,shade,u-pitch/2,(spring+y)/2,z+.036,.107,spring-y,.156);
      f.box(edge,pale,u-pitch/2,(spring+y)/2,z+.141,.064,spring-y,.067);
    }
    if(order){
      medallionPanel(f,order[i],u,y,z+.008,pitch,spring-y);
      // Above the straight lights, keep clear glass inside each
      // small pointed arch. Use the blank upper margin of its panel.
      for(const sign of [-1,1]){
        const pt=t=>[u+sign*pitch*(Math.cos(t*pi/3)-.5),b+.573*Math.sin(t*pi/3),z+.01];
        const base=t=>[pt(t)[0],spring-.002,z+.01];
        const uv=(p,v)=>[order[i]*.6+.3+(p[0]-u)*.56/pitch,v];
        for(let j=0;j<10;j++){
          const t=j/10,r=(j+1)/10;
          const a=pt(t),c=pt(r);
          if(c[1]<spring)continue;
          a[1]=Math.max(a[1],spring);
          f.quad('heraldicLight',0xffffff,base(t),base(r),c,a,1,
            [uv(a,1.89),uv(c,1.89),uv(c,2.33),uv(a,2.33)]);
        }
      }
      for(const t of [.329,.683])f.pane('metal',0x363335,u,y+t*(spring-y),z+.023,pitch,.031);
    }else for(let j=1;j*.305<spring-y;j++)f.pane('metal',0x514a42,u,y+j*.305,z+.019,pitch-.065,.017);
    for(const sign of [-1,1]){
      const arc=t=>[u+sign*pitch*(Math.cos(t*pi/3)-.5),b+.573*Math.sin(t*pi/3)];
      moulding(f,edge,pale,arc,z+.092,.058,12);
      const lobe=q=>[u+sign*(.176+.139*Math.cos(q*pi*1.056)),b+.172*Math.sin(q*pi*1.056)];
      moulding(f,edge,pale,lobe,z+.066,.037,9);
      if(!order)f.pane('metal',0x77716a,u+sign*.111,(y+spring)/2,z+.018,.012,spring-y-.008);
    }
  }
  for(const [u,v,a,b] of [[0,.854,.791,.837],[0,.61,.72,.76],
    [-.287,.568,.751,.801],[.287,.568,.751,.801],[-.157,.746,.872,.773],[.157,.746,.872,.773],
    [-.16,.52,.648,.597],[.16,.52,.648,.597]]){
    piercedDiamond(f,x+w*u,y+h*(1-rise/h+v*rise/h)-.097,z+.017,a,b,.116);
  }
  for(const s of [-1,1]){
    moulding(f,edge,pale,q=>[x+s*w*.5*(2*Math.cos(q*pi/3)-1),spring+rise*Math.sin(q*pi/3)/.8660254],z+.09,.061,21);
    moulding(f,edge,pale,q=>[x+s*w*(.47-.47*q),spring+.398+1.279*q*q],z+.119,.056,14);
    moulding(f,edge,pale,q=>[x+s*w*(.269-.269*q*q),spring+.18+.901*q],z+.116,.05,10);
  }
}

// Clothed figures on a carved panel or against a niche. Keep the local
// elevation frame for the sleeve and hem as well as the turned core.
export function drapedFigure(batch,f,x,y,d,h,i,raised=false,statue=false,base=0x97887a){
  const stone='carvedStone';
  const sign=i%2?1:-1,lean=(statue?.018:.047)*Math.sin(i*2.37),tint=statue?0xfff5de:[0xbaa998,0xb9aa99,0xac9e8f,0xc3b4a3][Math.abs(i)%4];
  const point=(u,v,depth)=>[x+h*(u+lean*v),y+h*v,d+depth*h];
  const at=(u,v)=>point(u,v,0).slice(0,2);
  const [a,,b]=f.point(...point(lean*.25,.86,.035));
  const size=statue?.79:.92;
  turn(batch,a,b,[[.663,.067],[.781,.061],[.821,.047],[.841,.085],[.915,.099],[.961,.095],[1,.062],[1.012,0]]
    .map(([v,r])=>[y+v*h,r*h*size,tint,stone]),12);
  const relief=statue?.115:.094;
  // The cloak returns into the recess. Faces, hair and fingers are
  // approximate silhouettes, without an assigned individual likeness.
  turn(batch,a,b,[[.014,.133],[.147,.114],[.52,.069],[.661,.098],[.751,.093],[.809,.036]]
    .map(([v,r])=>[y+v*h,r*h,tint,stone]),9);
  for(let j=-3;j<=3;j++){
    const q=j*.022,tt=at(q,.927),bottom=at(q+.009*Math.sin(i+j),.928-.089*Math.abs(j/3));
    f.strip(stone,base,tt,bottom,d+relief*h,.017*h);
  }
  for(const s of [-1,1]){
    const eye=at(s*.029,.893);
    f.strip(stone,base,[eye[0]-.014*h,eye[1]], [eye[0]+.014*h,eye[1]],d+(relief+.009)*h,.008*h);
    f.quad(stone,tint,point(0,.906,relief),point(.018*s,.861,relief),point(0,.867,relief+.039),point(0,.867,relief+.039));
  }
  // The hem flares independently of the shoulders. Alternate raised folds
  // cross the waist, then fall to the foot of the figure.
  const pleat=(j,v,w,r)=>point(j*w*size+.031*Math.sin(3*v+i),v,
    r*(1-j*j*.036)+(j%2?.018:-.016));
  const levels=[[0,.041,.144],[.16,.043,.13],[.37,.032,.115],[.5,.031,.13],[.636,.041,.135],[.71,.043,.131],[.784,.021,.072]];
  for(let k=1;k<levels.length;k++)for(let j=-4;j<4;j++){
    const prev=levels[k-1],next=levels[k];
    f.quad(stone,tint,pleat(j,...prev),pleat(j+1,...prev),pleat(j+1,...next),pleat(j,...next));
  }
  for(const s of [-1,1]){
    for(let k=1;k<levels.length;k++){
      const A=pleat(s*4,...levels[k-1]),B=pleat(s*4,...levels[k]);
      f.quad(stone,tint,A,B,[B[0],B[1],d-.053],[A[0],A[1],d-.053]);
    }
    const elbow=at(s*(statue?.119:.186),statue?.527:.48+.21*(raised||s===sign));
    const hand=statue?at(s*.041,s===sign?.563+.083*Math.sin(i):.404):
      at(s*(raised?.31:.05),raised?.871:s===sign?.703+.112*Math.cos(i):.422);
    const sleeve=(t,p,q)=>[p[0]*(1-t)+q[0]*t,p[1]*(1-t)+q[1]*t];
    moulding(f,stone,tint,t=>sleeve(t,at(s*.103,.695),elbow),d+.114*h,.053*h,3);
    moulding(f,stone,tint,t=>sleeve(t,elbow,hand),d+.135*h,.046*h,3);
    f.ring(stone,tint,...hand,d+.169*h,.025*h,.053*h,7);
  }
}

// A round or pointed blind arch with cusps below its outer rib. Form
// the cusps as short returns with a nose at each join. The outer half
// ellipse and the inner profile have the same springing line.
export function cuspedArch(f,x,y,z,width,rise,r,foils=3,colour=0xded4c1){
  const material='carvedStone',pi=Math.PI;
  const at=(t,offset=0)=>{
    const a=pi*t;
    return [x+(.5*width-offset)*Math.cos(a),y+(rise-offset)*Math.sin(a)];
  };
  moulding(f,material,colour,t=>at(t),z,r,20);
  const depth=Math.min(width*.115,rise*.196);
  for(let j=0;j<foils;j++){
    const lobe=t=>at((j+t)/foils,r*.69+depth*(1-Math.sin(pi*t)));
    moulding(f,material,colour,lobe,z+r*.26,r*.63,8);
    if(j){
      const [u,v]=lobe(0);
      f.box(material,colour,u,v,z+r*.26,r*1.476,r*1.477,r*1.382);
    }
  }
}

// A group of three or four lobes cut into a window head. Centre each
// glass piece on one particular jewel in the shared 4 by 3 leaded tile.
// The inner border is a lead came. The outer bevel returns into the wall.
export function foilLight(f,x,y,z,r,lobes,rotation,jewel,stone=0xd6c9b5){
  const segments=lobes*12,step=2*Math.PI/segments;
  const span=i=>r*(.808+.192*Math.cos(i*step*lobes));
  const point=(i,w,d)=>[x+w*Math.sin(i*step+rotation),y+w*Math.cos(i*step+rotation),z+d];
  const centre=point(0,0,0);
  for(let i=0;i<segments;i++){
    const a=point(i,span(i),0),b=point(i+1,span(i+1),0);
    const uv=([u,v])=>[(jewel%4+.5+.322*(u-x)/r)*.6,
      (Math.floor(jewel/4)+.5+.322*(v-y)/r)*.8];
    f.quad('leadedLight',0xffffff,centre,a,b,b,1,[uv(centre),uv(a),uv(b),uv(b)]);
    for(const [width,depth,next,back,colour] of [[1,0,1.056,.035,0x5c514b],
      [1.056,.035,1.136,.126,0xb2a395],[1.136,.126,1.264,.163,stone]]){
      const p=(j,w,h)=>point(j,span(j)+(w-1)*r,h);
      f.quad('carvedStone',colour,p(i,width,depth),p(i+1,width,depth),p(i+1,next,back),p(i,next,back));
    }
  }
}

// Four cusps inside intersecting arcs of a parapet. Form both sides and
// the reveal from the same stations so oblique views see actual openings.
export function piercedLozenge(f,x,y,z,w,h,depth,stone=0xd9d0c3){
  const profile=[[0,.862],[.18,.748],[.259,.59],[.245,.426],[.165,.278],
    [.278,.165],[.426,.245],[.59,.259],[.748,.18],[.862,0]];
  const frame=[[0,1],[.144,.926],[.288,.833],[.421,.73],[.547,.619],
    [.619,.547],[.73,.421],[.833,.288],[.926,.144],[1,0]];
  for(const s of [-1,1])for(const t of [-1,1]){
    const at=(i,b,d)=>{
      const [u,v]=profile[i],[a,c]=frame[i];
      return [x+s*w*(u+b*(a-u)),y+t*h*(v+b*(c-v)),z+depth*d];
    };
    const courses=[[1,-.5],[.23,-.49],[0,-.35],[0,.21],[.24,.37],[.41,.39],[.68,.52],[1,.52]];
    for(let i=1;i<frame.length;i++)for(let j=1;j<courses.length;j++){
      const a=courses[j-1],b=courses[j];
      const c=[0,.84,.71,.56,.74,.88,.94,1][j];
      f.quad('carvedStone',stone,at(i-1,...a),at(i,...a),at(i,...b),at(i-1,...b),[c,c,c,c]);
    }
  }
}

// A pair of crossing bows and a cusped inner edge. In the south gallery
// the space between the foils and the bows is open at the four corners.
// Carry a hollow and a fine fillet along the full depth of each cusp.
export function openQuatrefoil(f,x,y,z,width,height,depth,colour){
  const {sin,cos,PI}=Math;
  const stone='carvedStone',unit=Math.min(width,height);
  const path=(k,t)=>{
    // Two pointed half-lobes meet on each cardinal axis. Pull the
    // diagonal tips back into the opening, leaving a short stone spur.
    const a=k*PI/2,u=t<.5?2*t:2-2*t,sign=t<.5?-1:1;
    const p=.194+.258*u*(2-u),q=sign*(.194+.108*u-.302*u*u);
    return [x+width*(p*cos(a)-q*sin(a)),y+height*(p*sin(a)+q*cos(a))];
  };
  const profile=[[.043,0],[-.022,0],[-.022,.72],[-.014,.86],[.004,.91],
    [.009,1],[.027,1],[.03,.89],[.043,.78],[.043,0]];
  const ring=(k,i)=>{
    const t=i/12,[u,v]=path(k,t),[a,b]=path(k,Math.max(0,t-.001)),[c,d]=path(k,Math.min(1,t+.001));
    const r=unit/Math.hypot(c-a,d-b);
    return profile.map(([w,h])=>[u+r*w*(d-b),v-r*w*(c-a),z+depth*h]);
  };
  for(let k=0;k<4;k++){
    let prev=ring(k,0);
    for(let i=1;i<=12;i++){
      const next=ring(k,i);
      for(let j=1;j<profile.length;j++)
        f.quad(stone,colour,prev[j-1],prev[j],next[j],next[j-1],j===2?.64:.94);
      prev=next;
    }
    const [u,v]=path(k,0);
    f.box(stone,colour,u,v,z+.48*depth,.061*unit,.061*unit,depth);
  }
  for(const s of [-1,1]){
    const sweep=t=>[x+width*(t-.5),y+s*.486*height*sin(PI*t)];
    moulding(f,stone,colour,sweep,z+.63*depth,.042*unit,18);
    moulding(f,stone,colour,sweep,z+.89*depth,.019*unit,18);
  }
}
