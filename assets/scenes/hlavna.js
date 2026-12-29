// Local streetscape details. Paving and lamp profiles are photo estimates,
// independent of the surveyed street chords and mapped tree positions.
import {elevation,wall,turn} from '../architecture/stonework.js';

const iron=0x35423f, rim=0x53615a, tau=2*Math.PI;

// Carry the two dark margins around each bend without overlapping rectangles.
export function walk(b,points,width,height=.024){
  const path=[];
  for(let i=1;i<points.length-1;i++){
    const p=points[i],near=j=>p.map((u,k)=>u*.72+points[i+j][k]*.28);
    path.push(near(-1),near(1));
  }
  path.unshift(points[0]);path.push(points.at(-1));
  const sections=path.map(([x,z],i)=>{
    const a=path[Math.max(i-1,0)],q=path[Math.min(i+1,path.length-1)];
    const dx=q[0]-a[0],dz=q[1]-a[1],len=Math.hypot(dx,dz);
    return u=>[x+u*dz/len,height,z-u*dx/len];
  });
  for(let i=1;i<sections.length;i++){
    const p=sections[i-1],q=sections[i],r=width/2;
    const band=(a,d,m,c)=>b.quad(m,c,p(a),q(a),q(d),p(d));
    band(-r,r,'limestoneFlags',0xc8b5a5);
    for(const s of [-1,1]){
      band(s*r,s*(r+.19),'graniteSetts',0x625b54);
      band(s*(r+.19),s*(r+.29),'bandStone',0xaa9680);
    }
  }
}

function lamp(b,x,z){
  const metal='metal';
  turn(b,x,z,[[0,.214],[.17,.214,iron,metal],[.24,.161,rim,metal],[.77,.147,iron,metal],
    [.87,.172,rim,metal],[.93,.114,iron,metal],[1.23,.09,rim,metal],[4.18,.062,iron,metal],
    [4.3,.128,rim,metal],[4.42,.082,iron,metal],[4.51,.201,iron,metal],[4.57,.21,rim,metal],
    [5.09,.315,0xc9bfa7,'glass'],[5.11,.376,rim,metal],[5.19,.36,iron,metal],[5.37,.126,rim,metal],
    [5.4,.106,iron,metal],[5.45,.065,rim,metal],[5.54,.088,iron,metal],[5.69,0,iron,metal]],8);
  for(let i=0;i<8;i++){
    const d=elevation(b,wall(x,z,(i+.5)*tau/8));
    d.strip(metal,iron,[.193,4.55],[.313,5.11],0,.029);
    d.box(metal,rim,.141,.52,0,.023,.49,.027);
  }
}

// Clipped crowns along the museum verge (110097374, 109479227). A
// lobed inner canopy and a porous outer layer share the same envelope.
function pollard(b,x,z,seed){
  const bark=0x554635,h=3.46+.13*Math.sin(seed*7);
  turn(b,x,z,[[0,.155],[.47,.109,bark,'boards'],[2.58,.079,bark,'boards'],[h,.05,bark,'boards']]);
  for(let j=0;j<5;j++){
    const f=elevation(b,wall(x,z,j*tau/5));
    f.strip('boards',bark,[0,2.02],[.74,3.35],0,.092);
  }
  const crown=(a,t,r)=>{
    const k=r*(1+.054*Math.sin(a*7+t*5+seed)+.036*Math.sin(13*a-4*t));
    return [x+k*1.57*Math.cos(a)*Math.cos(t),h+k*1.19*Math.sin(t),z+k*1.57*Math.sin(a)*Math.cos(t)];
  };
  for(let i=0;i<40;i++)for(let j=-10;j<10;j++){
    const p=(u,v)=>crown(tau*u/40,tau*v/40,.933+.029*Math.sin(71*u+44*v+seed));
    b.quad('leaf',j<0?0x334324:0x475825,p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j));
  }
  // Small sprays grow along a spiral, then split in different directions.
  // Work in a tangent frame so even the pole leaves retain their width.
  const palette=[0x677834,0x445927,0x879c47,0x596c28,0x778b38];
  for(let i=0;i<1840;i++){
    const a=i*2.39996+seed,t=Math.asin((i+.5)/920-1),r=.981+.061*Math.sin(i*76);
    const centre=crown(a,t,r),ct=Math.cos(t),st=Math.sin(t),ca=Math.cos(a),sa=Math.sin(a);
    const point=(u,v,d)=>[centre[0]-sa*u-ca*st*v+ca*ct*d,
      centre[1]+ct*v+st*d,centre[2]+ca*u-sa*st*v+sa*ct*d];
    for(let j=0;j<3;j++){
      const angle=i*3.72+j*2.1,c=Math.cos(angle),s=Math.sin(angle);
      const len=.089+.023*Math.sin(43*i+j*4),reach=.071+.044*Math.cos(6*i+j*11);
      const a=point(0,0,-.038),tip=point(c*len,s*len,reach);
      const side=k=>point(c*len*.46-k*s*.032,s*len*.46+k*c*.032,.017+k*.019);
      const light=.72+.19*st;
      b.quad('leaf',palette[(j*3+i)%5],a,side(1),tip,side(-1),
        [.42*light,light,1.18*light,.76*light]);
    }
  }
}

function grate(b,x,z){
  const f=elevation(b,wall(x,z,-.41));
  for(const s of [-1,1]){
    f.box('metal',iron,0,.043,.73*s,1.49,.033,.051);
    f.box('metal',iron,.73*s,.043,0,.051,.033,1.45);
    for(let i=-10;i<=10;i++){
      const cut=Math.abs(i)<4?.24:0;
      f.box('metal',0x56524a,i*.067,.038,s*(.708+cut)/2,.043,.031,.708-cut);
    }
  }
}

export function publicSpace(b,front,trees){
  // Passage behind St Nicholas and the fork to the school (186273092).
  walk(b,[[-37,-15],[-28,-21],[-19,-23],[-9,-24],[4,-25],[14,-26],[23,-24]],2.24);
  walk(b,[[-13,-25.7],[-12,-30],[-10,-34],[-10,-41],[-10.8,-45]],1.63);
  for(const i of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,16])grate(b,...trees[i]);
  for(const p of [[-41,-26],[-39,1],[-29,18],[-10,35],[-.87,55],[12,-28],[-21,-27],[27,48],[40,73],[58,101]])
    lamp(b,...p);
  for(const [i,u] of [1.53,11.92,16.64,21.37].entries()){
    const [x,,z]=front(u,0,5.09);
    pollard(b,x,z,i+1);
  }
  // A drain grate and end stones close each break in the planting.
  const f=elevation(b,front);
  for(const u of [.42,4.7,9.47,24.45]){
    f.box('carvedStone',0xaea59a,u,.099,5.06,.096,.14,1.29);
    for(let j=-6;j<=6;j++)f.box('metal',iron,u+j*.039,.061,4.01,.023,.017,.235);
  }
  // Worn edge along the museum planting. Taper the colour towards the
  // sheltered joint at the back of each slab, leaving both entries open.
  for(const [start,end] of [[.42,4.7],[9.47,24.45]]){
    const n=Math.ceil((end-start)/.51),step=(end-start)/n;
    for(let i=0;i<n;i++){
      const x=start+step*i;
      f.quad('paving',0xb39683,[x,.059,3.79],[x+step,.059,3.79],
        [x+step,.059,4.36],[x,.059,4.36],[.98,.98,.56,.59]);
      f.box('bandStone',0x776c61,x,.055,4.08,.013,.012,.557);
      f.box('graniteSetts',0x675e54,x+step/2,.02,5.91,step,.038,.312);
    }
  }
  // Edge of the park and plaza. The stone joints continue through the
  // seating area. Vary the tone at the garden side of the kerb.
  const curb=elevation(b,wall(16,63,Math.atan2(-17,33)));
  for(let i=0;i<37;i++)if(i<12||i>16){
    curb.box('carvedStone',i%3?0xab9d86:0xbaab94,i+.5,.064,0,.987,.133,.189);
    curb.box('graniteSetts',0x706358,i+.5,.012,-.29,.999,.039,.39);
  }
  for(const [x,z] of [[-15,23],[12,25],[-24,-25],[36,65],[53,80]]){
    turn(b,x,z,[[.014,.139],[.09,.14,iron,'metal'],[.15,.051,iron,'metal'],[.48,.045,iron,'metal'],
      [.49,.234,rim,'metal'],[1.01,.255,iron,'metal'],[1.05,.27,rim,'metal'],[1.06,0,0x171c18,'metal']],16);
    for(let i=0;i<16;i++){
      const d=elevation(b,wall(x,z,tau*i/16));
      d.box('metal',rim,0,.762,.243,.024,.49,.026);
    }
  }
}

// Glazing, blinds and display fittings on the reused shop bays. The silhouettes
// suggest street activity without assigning a tenant to an unverified address.
export function shopWindows(b,a){
  const point=wall(a.x,a.z,a.angle);
  const f=elevation(b,(x,y,z)=>point(x,y+(a.base??0),z));
  const inset=a.recessed&&!a.passage&&!a.arcade&&!a.portal&&!a.archBays;
  const display=inset?elevation(b,(x,y,z)=>point(x,y+(a.base??0),z-.32)):f;
  const n=a.shops??Math.max(2,Math.round(a.width/3.6));
  const run=a.passage?.shopEnd??a.width,hh=a.ground-.96;
  const shades=[0x948774,0x788882,0xb8a788,0x637479];
  for(let i=0;i<n;i++){
    if(a.arcade||a.archBays?.includes(i)||(a.portal&&i===Math.floor(n/2)))continue;
    const l=a.shopEdges?.[i]??i/n,r=a.shopEdges?.[i+1]??(i+1)/n;
    const x=run*(l+r)/2,ww=Math.min(run*(r-l)*.76,3.45);
    const door=i===Math.floor(n/2),style=(a.seed+i)%4;
    for(const s of [-1,1]){
      const u=x+s*ww*.24,w=ww*.435,low=hh*.145,high=hh*.746;
      const tone=[0x576360,0x46595e,0x676358,0x415355][style];
      // Muted shop interior below a brighter reflection of the opposite row.
      const bottom=door?.708:low;
      display.pane('glass',tone,u,(bottom+high)/2,.229,w,high-bottom,[.42,.48,1.17,1.04]);
      display.pane('glass',0x95a2a1,u,hh*.837,.231,w,hh*.121,[.72,.86,1,.86]);
      if(door){
        display.box('joinery',0x665646,u+s*(w/2-.042),hh*.456,.251,.064,hh*.61,.049);
        display.box('metal',0x8e8070,u,low*.48,.292,w,.087,.019);
        if(s===1){
          display.box('boards',0xd5cbb2,u,1.49,.252,.267,.374,.017);
          for(let j=0;j<6;j++)display.pane('metal',0x565145,u,1.592-j*.039,.264,j===0?.143:.197,.014);
        }
        continue;
      }
      const blind=Math.max(.061,(.123+.057*((a.seed+i*3+s+1)%5))*(high-low));
      display.pane('boards',shades[style],u,high-blind/2,.233,w,blind,.65);
      for(let j=1;j*.069<blind;j++)
        display.box('joinery',shades[style],u,high-j*.069,.242,w,.024,.028);
      display.box('metal',iron,u,high-blind,.257,w,.038,.038);
      if(inset&&(a.seed+i+s+1)%3===0){
        // Spotlight, tall necks and staggered pottery on a display plinth.
        display.pane('metal',0xf6cd8c,u,high-blind-.073,.25,w*.38,.034);
        display.box('boards',0x786459,u,low+.11,.243,w,.218,.05);
        for(let j=-1;j<=1;j++){
          const h=.251+.077*((i+j+4+a.seed)%5),v=u+j*w*.26;
          const c=[0xb48054,0xe7d6ac,0x719290][j+1];
          display.pane('ceramic',c,v,low+.221+h*.39,.271,w*.16,h*.78,[.46,.67,1,.82]);
          display.pane('ceramic',c,v,low+.221+h*.87,.271,w*.076,h*.26);
        }
      }else if(style===1||style===3){
        // Staggered shelves and book spines.
        for(const y of [low+.095,low+.417]){
          display.box('boards',0x80654a,u,y,.247,w,.047,.058);
          for(let j=0;j<11;j++){
            const t=j+i+a.seed+s+Math.floor(y*7);
            if(t%7===0)continue;
            const h=.125+.036*(t%4);
            display.box('boards',[0xb99d69,0x805043,0x5b6154,0x8e9181,0x4f4941][t%5],
              u+w*(j-5)/12,y+.022+h/2,.245,w*.066,h,.024);
          }
        }
      }else{
        // Fine rods suspend paired frames behind the transom.
        const y=low+(high-low)*.37;
        for(const sign of [-1,1])
          display.box('metal',0x858478,u+sign*w*.205,(high+y)/2,.241,.012,high-y,.01);
        display.box('joinery',0x554738,u,y,.247,w*.56,.606,.026);
        display.pane('boards',0xd8cdb3,u,y,.263,w*.493,.539);
        display.pane('render',style?0x967052:0x597267,u,y+.045,.265,w*.407,.346);
        display.pane('metal',0x736551,u,y-.19,.265,w*.266,.014);
      }
    }
    if(!door||!a.doorFrame){
      const length=ww*(.33+.047*(a.seed%6));
      f.box('metal',0xbeaa7a,x,hh+.462,.302,ww+.163,.017,.018);
      f.box('metal',0xbeaa7a,x,hh+.105,.302,ww+.163,.017,.018);
      for(const s of [-1,1]){
        f.box('metal',0xaf9262,x+s*length*.54,hh+.284,.308,length*.63,.024,.027);
        f.ring('castBronze',0xdbc79e,x+s*.065,hh+.286,.315,.089,.023,18);
      }
    }
  }
}

// The tunnel through Sedria opens into Metodova (ways 293669491 and
// 373410720). The first section of street continues east past the model.
export function metodova(b,a){
  const f=elevation(b,wall(a.x,a.z,a.angle)),{from,to,span}=a.passage,d=a.depth;
  const centre=z=>from+(from-to)*z/d;
  const p=(z,u,y)=>[centre(z)+u,y,z];
  // Lower the raised margins into the pavement at the western mouth.
  for(const s of [-1,1]){
    f.quad('graniteSetts',0x917266,p(.15,0,.047),p(.15,s*1.17,.047),
      p(12.45,s*1.17,.066),p(12.45,0,.066));
    f.quad('graniteSetts',0xb4a092,p(.95,s*1.17,.048),p(.95,s*2.47,.048),
      p(12.45,s*2.47,.068),p(12.45,s*1.17,.068));
  }
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const z=-1.38-2.7*j,u=centre(z)+s*(span/2-.052);
      f.box('bandStone',0x978972,u,1.242,z,.164,2.484,.276);
      f.box('bandStone',0xb89d77,u,2.478,z,.227,.146,.362);
    }
    for(let j=0;j<3;j++){
      const z=-d-5-10*j,u=centre(z)+s*5.3;
      f.box('render',j%2?0xd7b78e:0xcabc9f,u,4.6,z,2,9.2,10);
      f.box('bandStone',0x90806a,u,.292,z,2.13,.584,10);
      for(const y of [2.12,5.98])for(const k of [-3,0,3]){
        f.box('glass',0x435050,u-s,y,z+k,.102,2.16,1.43);
        f.box('carvedStone',0xd4bd97,u-s*1.09,y-1.11,z+k,.297,.137,1.62);
      }
    }
    for(const [u,v,y] of [[0,1.17,.046],[1.17,4.62,.105]])
      f.quad('graniteSetts',u?0xb2a392:0x786959,p(-d,u*s,y),p(-d,v*s,y),p(-d-36,v*s,y),p(-d-36,u*s,y));
  }
}

// Low iron edging photographed in the southern park, PO-WM-186115445.
// The opening in the north run aligns with the main promenade.
export function parkEdges(b){
  for(const [[x,z],[u,v]] of [
    [[16,63],[26.4,57.64]],[[32.1,54.71],[49,46]],[[50.4,48],[76.7,108]]
  ]){
    const f=elevation(b,wall(x,z,Math.atan2(v-z,u-x)));
    const length=Math.hypot(u-x,v-z),spans=Math.round(length/1.72),step=length/spans;
    for(let j=0;j<=spans;j++){
      const p=j*step;
      f.box('metal',iron,p,.28,0,.052,.56,.052);
      f.box('metal',rim,p,.527,0,.082,.059,.082);
      f.ring('metal',iron,p,.59,.01,.047,.046,10);
      if(j===spans)continue;
      for(const y of [.153,.443])f.box('metal',iron,p+step/2,y,0,step,.034,.037);
      for(let k=0;k<8;k++){
        const a=p+step*(k+.5)/8;
        f.ring('metal',rim,a,.333,.019,step/16,.021,12);
        f.box('metal',iron,a,.197,.019,.018,.084,.024);
      }
    }
  }
}

// Beyond the measured parcels, breaks in the roofline matter more than
// shop fittings. Keep the long northern school wing in one piece.
export function distantFront(b,frame,w,bays,seed){
  const a=elevation(b,frame);
  const school=seed===0,step=w/bays;
  const walls=[0xe7c688,0xdbc0ad,0xccbda2,0xe4d9c2,0xcaa18a,0xbcc1b3];
  const roofs=[0x964326,0x884331,0x765e52,0x784638];
  for(let start=0;start<bays;){
    const k=seed*13+start,n=school?bays:Math.min(bays-start,4+k%3);
    const count=bays-start-n<3?bays-start:n;
    const u=(start+count/2)*step,width=step*count,h=school?12.15:8.23+(k%3)*1.82;
    const ground=school?4.7:3.84,storeys=h>9?2:1;
    const level=(h-.56-ground)/storeys,colour=walls[k%walls.length];
    a.box('render',colour,u,h/2,-4,width,h,8);
    for(const y of [.49,ground-.18,ground+.06,h-.52,h-.27,h-.115])
      a.box('bandStone',0xdbccb5,u,y,.047,width,.132,.362);
    a.box('bandStone',0x897767,u,.218,.031,width,.436,.158);
    const trim=k%2?0xeddcc0:0xd8c4a9;
    for(let j=0;j<count;j++){
      const x=step*(start+j+.5);
      for(let i=0;i<=storeys;i++){
        const y=i?ground+level*(i-.5):ground*.53;
        const door=!i&&j===Math.floor(count/2);
        const hw=door?.954:school?.706:.644;
        if(door){
          a.arch('boards',0x534237,x,.02,.092,hw*2,ground-.52,.766,.164,trim,false);
          a.box('joinery',0x766044,x,1.343,.114,.077,2.69,.092);
          continue;
        }
        a.pane('glass',j%3?0x506061:0x3d4644,x,y,.08,hw*2,1.92);
        a.pane('glass',0x8f999a,x,y+.66,.086,hw*2,.544);
        for(const s of [-1,1]){
          a.box('skim',trim,x+s*(hw+.072),y,.086,.144,2.12,.177);
          a.box('skim',trim,x,y+s*1.021,.094,hw*2+.433,.149,.263);
        }
        a.box('joinery',0xc4b399,x,y,.107,.062,1.92,.096);
        a.box('joinery',0xc4b399,x,y+.38,.107,hw*2,.074,.096);
        if(school&&i===1)a.box('skim',trim,x,y+1.245,.161,1.93,.11,.29);
      }
    }
    for(const s of [-1,1]){
      const x=u+s*(width/2-.171);
      a.box('skim',trim,x,h/2,.076,.286,h,.18);
      if(s===1)a.box('metal',0x715c4d,x,h/2,.215,.103,h,.11);
    }
    const roof=roofs[k%4],rise=2.251+k%3*.354;
    a.quad('clay',roof,[u-width/2,h,.276],[u+width/2,h,.276],
      [u+width/2,h+rise,-4],[u-width/2,h+rise,-4]);
    a.quad('clay',roof,[u-width/2,h+rise,-4],[u+width/2,h+rise,-4],
      [u+width/2,h,-8.2],[u-width/2,h,-8.2]);
    for(const s of [-1,1]){
      const x=u+s*width/2;
      a.quad('render',colour,[x,h,.276],[x,h,-8.2],[x,h+rise,-4],[x,h+rise,-4]);
    }
    a.box('render',0xc6aa8e,u+.25*width,h+rise,-4.56,.74,1.92,.684);
    a.box('clay',0x765444,u+.25*width,h+rise+.94,-4.56,.897,.166,.792);
    start+=count;
  }
}
