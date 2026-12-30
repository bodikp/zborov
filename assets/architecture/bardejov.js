// Individual L2 exteriors. Horizontal controls are in the town survey.
// Vertical dimensions, openings and pigment are estimates for street review.
import {frame,balustrade,dormer} from './components.js';
import {elevation,hip,turn} from './stonework.js';
import {slattedBench} from './slatted-bench.js';
import {sash} from './townhouse.js';

const pale=0xf3e5c7,sand=0xd0b998,brick=0xa74e32,slate=0x48494a;
const face=t=>elevation(t.batch,t.point);
const sides=[-1,1];
function gable(t,w,d,h,rise,paint){
  hip(t,'clay',brick,0,0,w+.62,d+.52,h,rise,w+.62,false);
  for(const s of sides){
    const g=t.at(s*w/2,0,0,s*Math.PI/2);
    g.polygon('render',paint,[[-d/2,h,0],[d/2,h,0],[0,h+rise,0]]);
    for(const sign of sides)g.pipe('bandStone',pale,[sign*d/2,h,.03],[0,h+rise,.03],.14);
  }
}
function lancet(t,w,h){
  const f=face(t);
  f.arch('glass',0x39444c,0,0,.055,w,h,w*.88,.14,sand);
  for(const k of [-1,0,1])f.box('ashlar',sand,k*w/4,h*.43,.12,.072,h*.86,.12);
  f.ring('ashlar',sand,0,h-w*.66,.14,w*.19,.085,12);
  f.box('bandStone',sand,0,-.08,.12,w+.52,.18,.4);
}
function needle(b,x,z,y,r,h){
  turn(b,x,z,[[y,r,slate],[y+h*.12,r*.75,slate,'standing'],[y+h,.09,slate,'standing'],
    [y+h+.4,.24,0xd1a446,'metal'],[y+h+.7,.04,0xd1a446,'metal']],8);
  const t=frame(b).at(x,y+h,z);
  t.box('metal',0x59442d,0,1.34,0,.09,1.85,.09);
  t.box('metal',0x59442d,0,1.66,0,.96,.09,.09);
}
export function basilica(b,base){
  const t=frame(b).at(24,base,-119,.107);
  // The south edge steps back behind the side chapels. The narrower
  // eastern range ends in a polygon, with windows between buttresses.
  const nave=t.at(-2.5,0,0);
  nave.box('limewash',0xeedcb0,0,9.8,0,35,21.6,20);
  gable(nave,35,20,20.6,10.4,pale);
  const choir=t.at(21,0,0);
  choir.box('limewash',pale,0,8.35,0,14,18.9,13);
  gable(choir,14,13,17.8,7.6,pale);
  const [x,,z]=t.point(28,0,0);
  turn(b,x,z,[[base-1,6.5,pale],[base+17.8,6.5,pale,'limewash'],[base+25.4,.04,brick,'clay']],8,Math.PI/8-.107);
  for(const a of [0,Math.PI/4,Math.PI/2,3*Math.PI/4,Math.PI]){
    const wall=t.at(28,0,0,a).at(0,0,5.98);
    lancet(wall.at(0,4.2,0),2.45,12.85);
    wall.box('ashlar',sand,2.36,7.34,.5,.88,16.8,1.15);
    wall.box('bandStone',sand,2.36,3.2,.91,1.05,8.8,1.15);
  }
  for(const side of sides){
    const f=choir.at(0,0,side*6.5,side===1?0:Math.PI);
    for(const u of [-3.5,3.5])lancet(f.at(u,4.2,0),2.69,12.85);
    for(const u of [-6.85,0,6.85])f.box('ashlar',sand,u,7.34,.58,.89,17.1,1.32);
    f.box('bandStone',pale,0,17.58,.06,14,.4,.76);
  }
  for(const s of sides){
    const a=nave.at(0,0,s*10,s===1?0:Math.PI);
    for(let j=-2;j<=2;j++){
      lancet(a.at(j*6.8,7.8,0),2.5,11.8);
      a.box('ashlar',sand,j*6.8+3.32,8.8,.48,.88,19.2,1.1);
      a.box('bandStone',sand,j*6.8+3.32,3.4,.84,1.08,7.7,.92);
    }
    a.box('bandStone',pale,0,20.36,0,35,.44,.73);
  }
  const chapel=t.at(2.4,0,13.2);
  chapel.box('limewash',pale,0,4.2,0,22,9.4,7);
  hip(chapel,'clay',brick,0,0,22.7,7.7,8.9,4.1,18);
  for(const i of [-9,-5,5,9])lancet(chapel.at(i,1.8,3.5),1.7,5.7);
  const porch=chapel.at(0,0,2.1,Math.PI/2);
  porch.box('limewash',pale,0,5.3,0,4.5,11.3,6.1);
  gable(porch,4.5,6.1,10.95,5.3,pale);
  const entry=chapel.at(0,0,4.36);
  lancet(entry.at(0,7.4,0),1.65,3.05);
  face(entry).arch('boards',0x624334,0,.16,.1,3.4,5.6,2.35,.36,sand);
  for(let j=0;j<3;j++)chapel.box('ashlar',sand,0,j*.116,5.32-j*.32,5,.15,1.9-j*.45);
  const tower=t.at(-14,0,8);
  tower.box('limewash',0xeee1bf,0,17.6,0,9.7,39.2,9.7);
  for(const y of [4.9,12.8,18.65,23.3,33.6,37.2])tower.box('bandStone',sand,0,y,0,10.3,.48,10.3);
  tower.box('boards',0x554536,0,38.75,0,10.7,2.85,10.7);
  for(let j=0;j<4;j++){
    const f=tower.at(0,0,0,j*Math.PI/2).at(0,0,4.87);
    for(const [y,h,count] of [[8,3.25,1],[14.2,2.94,2],[19.6,2.38,3],[25.1,6.17,3]]){
      for(let k=0;k<count;k++)face(f).arch('glass',0x2a2521,(k-(count-1)/2)*1.61,y,.06,1.12,h,.75,.13,sand,false);
    }
    if(j===0)face(f).arch('boards',0x3f2b20,0,0,.1,2.4,4.35,1.42,.21,sand);
    for(const s of sides)f.box('ashlar',sand,s*4.54,17.6,.075,.54,39.2,.3);
    for(let i=-4;i<=4;i++)f.box('oak',0x392f27,i*1.14,38.71,.58,.13,2.93,.16);
    f.box('oak',0x342b26,0,37.46,.56,10.95,.23,.25);
    f.box('oak',0x342b26,0,39.92,.56,10.95,.23,.25);
    for(const s of sides)face(f).strip('metal',slate,[-1,35.32-s*.74],[1,35.32+s*.74],.15,.09);
  }
  for(const a of sides)for(const c of sides){
    const [u,,v]=tower.point(a*4.5,0,c*4.5);needle(b,u,v,base+39.65,1.32,7.5);
  }
  const [u,,v]=tower.point(0,0,0);needle(b,u,v,base+39.65,7.1,26.435);
  const [i,,k]=t.point(12.47,0,0);needle(b,i,k,base+30.25,1.65,8.885);
}

// The east projection runs along the hall. Its south return is the
// narrow end in BJ-FM-9835. Local x goes north, positive z faces east.
function hallStair(t){
  const bay=t.at(1.11,0,-6.85,Math.PI),olive=0x536044,trim=0xb6a482;
  const level=2.85,depth=2.08;
  bay.box('courses',trim,0,1.23,depth/2,5,3.16,depth);
  bay.box('ashlar',sand,0,level-.08,1.06,5.12,.16,2.16);
  for(const x of [-2.43,0,2.43]){
    bay.box('oak',olive,x,3.78,2,.17,2.04,.16);
    bay.box('ashlar',trim,x,2.97,2,.24,.25,.25);
  }
  balustrade(bay,0,level,2.06,4.9,.9,0x403c33);
  face(bay).arch('boards',0x51382a,0,level,.04,1.29,1.86,.55,.12,trim,false);
  // Projecting glazed chamber above the open landing.
  bay.box('render',0x927858,0,6.4,depth/2,5,3.34,depth);
  for(const y of [4.77,5.36,7.33,8.04])bay.box('joinery',olive,0,y,1.08,5.22,.13,2.24);
  for(const [i,a] of [bay.at(0,0,depth),bay.at(-2.5,0,1.04,-Math.PI/2),bay.at(2.5,0,1.04,Math.PI/2)].entries()){
    const wide=i===0;
    const f=face(a),n=wide?5:2;
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*.95;
      sash(f,u,6.33,.74,1.77,olive,0,j,0x413727);
      f.box('joinery',olive,u-.47,6.38,.08,.095,3.24,.18);
      f.ring('bandStone',trim,u,5.05,.1,.21,.055,10);
      for(let k=0;k<3;k++)f.pane('render',0x803d30,u,4.95+.1*k,.11,.26,.046);
      f.pane('render',sand,u,7.7,.1,.73,.46);
    }
    f.box('joinery',olive,n*.475,6.38,.08,.095,3.24,.18);
  }
  const cap=bay.at(0,0,.3,Math.PI/2);
  bay.box('render',0x927858,0,8.38,1.05,5.05,.65,2.15);
  bay.box('oak',0x413729,0,8.72,.99,5.45,.23,2.8);
  hip(cap,'clay',0x8c402e,0,0,4.64,5.62,8.82,2.38,3.57);
  bay.pipe('metal',slate,[0,11,1.83],[0,12.63,1.83],.04);
  bay.pipe('metal',slate,[0,11.62,1.83],[0,11.84,1.83],.12,10);
  // Steps run north from the gated portal. Leave the opening under
  // the chamber clear and carry the rail on the actual stair pitch.
  const run=3.82,count=14,bottom=.36;
  for(let i=0;i<count;i++){
    const u=-2.5-run+(i+.5)*run/count,h=bottom+(level-bottom)*(i+1)/count;
    bay.box('ashlar',trim,u,(h-.4)/2,1,run/count+.005,h+.4,1.94);
    bay.box('ashlar',sand,u,h-.045,1,run/count+.045,.09,2.02);
    bay.box('oak',0x494338,u,h+.44,1.97,.085,.91,.095);
  }
  bay.pipe('oak',0x494338,[-6.32,bottom+.96,1.97],[-2.46,level+.96,1.97],.084);
  const gate=bay.at(-6.32,bottom,1,-Math.PI/2),f=face(gate);
  for(const s of sides){
    gate.box('ashlar',trim,s*.92,1.55,0,.24,3.4,.34);
    gate.box('ashlar',sand,s*.92,2.96,0,.39,.18,.51);
  }
  gate.box('ashlar',sand,0,3,0,2.18,.27,.38);
  f.arch('ashlar',trim,0,3.08,0,1.89,.85,.85,.12,sand,false);
  balustrade(gate,0,.08,.08,1.64,1.83,0x39352f);
  for(const s of sides)gate.pipe('metal',slate,[s*.8,.22,.12],[-s*.8,1.82,.12],.026);
}

export function hall(b,base){
  const t=frame(b).at(51.6,base,-26.5,-Math.PI/2+.079);
  t.box('limewash',0xf1d9ad,0,3.8,0,28.3,9.15,13.7);
  gable(t,28.3,13.7,8.38,12.72,pale);
  // Three roof penetrations in the aerial. Their height and caps are estimates.
  for(const [x,z] of [[-6.3,-1.26],[-4.4,1.36],[5.2,1.64]]){
    t.box('limewash',pale,x,19.45,z,1.08,5.15,.93);
    t.box('bandStone',sand,x,21.6,z,1.22,.23,1.07);
    hip(t,'clay',brick,x,z,1.34,1.18,22,.52,.91);
  }
  for(const y of [.34,4.1,8.19])t.box('ashlar',sand,0,y,0,28.7,.32,14.16);
  for(const s of sides){
    const end=t.at(s*14.16,0,0,s*Math.PI/2),f=face(end);
    for(let i=-1;i<=1;i++)sash(f,i*3.45,6.13,1.34,2,sand,0,i+4,0x503c31);
    for(const i of [-3,3])sash(f,i,2,.9,1.3,sand,0,i+3);
    f.arch('boards',0x5e402b,0,.2,.15,1.95,3.38,1.12,.21,sand,false);
    for(const y of [10.63,13.52]){
      for(const x of [-3.37,0,3.37])f.pane('glass',0x403833,x,y,.055,.68,1.14);
    }
    if(s===1){
      f.pane('render',0x894c35,0,13.58,.12,1.13,1.45);
      f.pane('ashlar',sand,0,13.33,.16,.73,.79);
      for(const sign of sides)f.strip('bandStone',sand,[sign*.95,13.99],[0,14.84],.2,.17);
      const brass=0xc6a861;
      f.ring('metal',0x342e21,0,16.5,.09,.47,.93,32);
      f.ring('metal',brass,0,16.5,.11,.89,.06,32);
      for(let k=0;k<12;k++){
        const a=k*Math.PI/6;
        const tick=r=>[Math.sin(a)*r,16.5+Math.cos(a)*r];
        f.strip('metal',brass,tick(.62),tick(.8),.125,.044);
      }
      for(const [x,y] of [[-.43,16.81],[.04,17.16]])f.strip('metal',brass,[0,16.5],[x,y],.14,.055);
      for(const sign of sides)for(let j=1;j<6;j++){
        end.box('ashlar',sand,sign*6.85*(1-j/6),8.4+12.72*j/6,.02,.29,.56,.33);
      }
      // Roof crest silhouette only. No claim for the figure's detail.
      end.pipe('metal',slate,[0,21,0],[0,22.77,0],.18,8,.12);
      end.pipe('metal',slate,[-.52,22.42,0],[.38,22.15,0],.067);
      end.pipe('metal',slate,[-.45,21.62,0],[-.45,23.2,0],.04);
    }
    const side=t.at(0,0,s*6.85,s===1?0:Math.PI),wall=face(side);
    for(let i=-3;i<=3;i++){
      if(s===-1&&i>=0&&i<=1)continue;
      sash(wall,i*3.8,6.04,1.31,2,sand,0,i+4,0x49382e);
      if(s===-1&&i===2)continue;
      sash(wall,i*3.8,2,1.02,1.45,sand,0,i+4,0x49382e);
    }
    for(let i=-13;i<=13;i++)side.box('ashlar',sand,i,7.92,.21,.3,.39,.36);
  }
  hallStair(t);
}

// Open barrel vault. Extrude the intrados, leaving the passage clear.
function vault(t,span,spring,rise,top,depth,trim){
  const r=span/2,n=24;
  for(let i=0;i<n;i++){
    const pt=j=>[-r*Math.cos(j*Math.PI/n),spring+rise*Math.sin(j*Math.PI/n)];
    const a=pt(i),b=pt(i+1),d=depth/2;
    t.quad('ashlar',sand,[...a,-d],[...b,-d],[...b,d],[...a,d]);
    for(const s of sides){
      t.quad(depth>1?'courses':'limewash',depth>1?0xb2a18a:0xf1e9da,[...a,s*d],[...b,s*d],[b[0],top,s*d],[a[0],top,s*d]);
      const edge=span*(depth>1?.079:.086);
      const outer=j=>[-(r+edge)*Math.cos(j*Math.PI/n),spring+(rise+edge)*Math.sin(j*Math.PI/n)];
      const color=i%3===0?trim:trim+0x0c0b0a;
      const pt=(v,z)=>[...v,s*(d+z)];
      t.quad(depth>1?'clay':'render',color,pt(a,.022),pt(b,.022),pt(outer(i+1),.022),pt(outer(i),.022));
      face(t).strip('skim',sand,a,outer(i),s*(d+.026),.021);
    }
  }
}

// The three bays look east into Rhodyho. Only one arch returns north.
// Frame origin is the midpoint of the east edge of way 113553360.
export function arcade(b,h){
  const t=frame(b).at(26.86,h,109.85,Math.PI/2+.036);
  const trim=0x77717b,plaster=0xf1e9da,wood=0x413431;
  const body=t.at(0,0,-11.72,Math.PI/2);
  body.box('limewash',plaster,0,5.45,0,23.44,3.06,11.16);
  body.box('limewash',plaster,1.46,1.8,0,20.52,4.35,11.16);
  hip(body,'standing',0x634839,0,0,25.4,13.1,7.05,6.7,16.6);
  body.box('boards',0x48372c,0,7,0,25.36,.14,13.06);
  for(const [y,w] of [[4.03,.22],[4.18,.13],[6.9,.19]])
    body.box('skim',pale,0,y,0,23.74,w,11.48);
  const wall=face(t);
  for(const x of [-3.4,0,3.4]){
    vault(t.at(x,0,-.33),2.74,2.45,1.13,3.98,.66,trim);
    sash(wall,x,5.65,1.08,1.46,pale,0,4,wood);
  }
  for(const x of [-5.1,-1.7,1.7,5.1]){
    const [u,,v]=t.point(x,0,-.33);
    const r=Math.abs(x)>4?.49:.405;
    turn(b,u,v,[[h,r+.09],[h+.79,r+.09,plaster],[h+.94,r,plaster],
      [h+1,r+.015,sand],[h+1.09,r-.055,plaster],[h+2.09,r-.055,plaster],
      [h+2.16,r+.02,trim],[h+2.39,r+.075,trim],[h+2.45,r+.08,pale]],8);
    t.box('limewash',plaster,x,3.22,-.33,.66,1.55,.66);
  }
  const side=t.at(5.25,0,-1.79,Math.PI/2);
  vault(side,2.26,2.45,1.13,3.98,.66,trim);
  t.box('limewash',plaster,-5.25,1.86,-1.79,.66,4.2,2.26);
  const north=t.at(5.58,0,0,Math.PI/2);
  sash(face(north),1.66,5.65,.91,1.38,pale,0,4,wood);
  for(const u of [5,11,17,21]){
    sash(face(north),u,5.65,1.04,1.43,pale,0,4,wood);
    sash(face(north),u,2.1,.83,1.22,sand,0,4,wood);
  }
  for(const end of [t,north]){
    const x=end===t?5.58:0;
    for(let i=0;i<9;i++){
      const y=4.28+i*.28,s=end===t?-1:1;
      end.polygon('render',trim,[[x,y,.012],[x+s*.54,y+.14,.012],[x,y+.27,.012]]);
      end.polygon('render',0xb5ada6,[[x+s*.54,y,.016],[x+s*.54,y+.14,.016],[x,y+.27,.016]]);
    }
  }
  t.box('courses',0xb3a28c,0,.1,-1.99,10.3,.35,1.96);
  for(let j=0;j<4;j++)t.box('ashlar',sand,-2.45,.32+j*.11,-2.45-j*.135,2,.14,1.1-j*.27);
  const inner=face(t.at(0,0,-2.92));
  inner.arch('boards',wood,-2.45,.63,.05,1.66,2.58,.85,.19,sand,false);
  sash(inner,3.4,2.16,.94,1.52,sand,0,2,wood);
  north.box('render',0xac9887,4.45,7,-.32,.81,3.45,.85);
  north.box('standing',0x504541,4.45,8.76,-.32,.99,.16,1.02);
}

export function bridge(b,y){
  const t=frame(b).at(-11.905,y,245.585,.02126);
  // The mapped 37 m includes solid abutments. Pitch and spring line
  // are provisional estimates from BJ-WM-198089260.
  const span=6.35;
  for(const s of sides)t.box('courses',0xb2a18a,s*17.23,-3.5,0,2.72,6.5,5.86);
  for(let j=-2;j<=2;j++)vault(t.at(j*span,0,0),span-1.59,-3.35,2.07,-.27,5.85,0x994e35);
  for(let i=0;i<6;i++)t.box('courses',0xb2a18a,(i-2.5)*span,-3.5,0,1.595,6.5,5.86);
  t.box('court',0xb7a895,0,-.14,0,37.18,.48,6.08);
  for(const s of sides){
    t.box('courses',0xbba788,0,.55,s*2.75,37.14,1.04,.5);
    t.box('ashlar',0xb5a592,0,1.11,s*2.75,37.22,.16,.62);
  }
}

// No. 27. BJ-OSM-01 way 113553119 and MP-167 sheet 3-8.
// The high ridge is normal to the square. Its shorter offset continuation
// follows the street wall of the rear wing. Heights and sash bays inferred.
export function exitRoof(batch,a){
  const {x,z,base,angle,width:w,depth:d,eave:h,roof,paint,trim}=a;
  const t=frame(batch).at(x,base,z,-angle);
  const slope=Math.tan(a.pitch*Math.PI/180),rise=(w/2+.22)*slope;
  hip(t.at(w/2,0,-d/2,Math.PI/2),'clay',roof,0,0,d+.58,w+.44,h,rise,d-6.2);
  const light=(f,width,s)=>{
    const height=width*.74;
    dormer(f,{w:width,h:height,run:(height+width*.36)/s,slope:s,
      style:{color:trim},tone:roof,cover:'clay'});
  };
  for(const u of [3.3,7.7])light(t.at(u,h+.47,-.12),1.37,rise/3.39);
  for(const v of [5.1,11.3,17.5])light(t.at(w-.36,h+.36,-v,Math.PI/2),1.82,slope);
  // Local +X goes south along the exposed Rhodyho wall, +Z faces west.
  const wing=frame(batch).at(34.53,base,131.65,-1.589);
  wing.box('render',paint,0,h/2-.3,-3.07,14.02,h+.6,6.14);
  for(const y of [a.ground,h-.25])wing.box('skim',trim,0,y,.07,14,.2,.24);
  for(let i=0;i<4;i++)for(const y of [2.1,a.ground+a.storey*.48])
    sash(face(wing),-5.03+i*3.34,y,1.14,1.86,trim,1,i+3);
  hip(wing,'clay',roof,-1,-3.07,16.49,6.56,h,3.1,10.1);
  light(wing.at(-3.25,h+.39,-.22),1.55,3.1/3.28);
}

// Prašná bašta, way 113553265. The eaves sit above three blind
// storeys. BJ-FM-511840 constrains the small covered stair and finial.
export function powderTower(batch,base){
  const t=frame(batch).at(7.18,base,186.2,-.194);
  const render=0xe8c998;
  const h=15.53,rise=10.8;
  t.box('limewash',render,0,h/2-.18,0,7.72,h+.32,8.2);
  t.box('boards',0x5e392b,0,h-.06,0,8.43,.18,8.84);
  hip(t,'clay',0xae5835,0,0,8.58,8.94,h,rise,.04);
  t.pipe('metal',slate,[0,h+rise,0],[0,h+rise+1.57,0],.052);
  for(const y of [h+rise+.5,h+rise+1.16])t.pipe('metal',slate,[-.36,y,0],[.36,y,0],.038);
  for(let i=0;i<4;i++){
    const f=t.at(0,0,0,i*Math.PI/2),d=i%2?4.29:4.47;
    // A narrow dormer set into each plane of the pyramidal roof.
    const vent=f.at(0,h+2,d*(1-2/rise)+.04);
    vent.pane('joinery',0x352920,0,.49,0,.41,.98);
    for(const s of sides)vent.quad('clay',brick,[s*.33,0,.05],[s*.33,0,-.32],
      [0,1.35,-.94],[0,1.35,.05]);
  }
  for(const u of [-2.7,0,2.7])t.at(3.87,h-3.1,u,Math.PI/2).pane('joinery',0x30221d,0,0,0,.2,.28);
  const stair=t.at(2.5,0,-4.82,Math.PI/2);
  stair.box('render',0xddb67f,0,2.12,0,3.16,4.46,1.55);
  gable(stair,3.6,1.92,4.35,2.35,render);
  stair.pane('boards',0x483125,0,1.05,.79,1.23,2.1);
  for(let i=0;i<3;i++)stair.box('bandStone',sand,0,i*.15,1.43-i*.24,1.56,.16,.31);
}

// Glazed head of the stairs, way 1234309544. The north edge faces
// the four backless seats. The curved rim follows the surveyed return.
export function stairEnclosure(batch,base,ring){
  const steel=0x50585b,glass=0x91b7b3;
  const t=frame(batch),top=base+3.75;
  const at=([x,z],y)=>[x,y,z];
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length],n=i===ring.length-1?3:i===0?4:1;
    const p=(j,y)=>at(a.map((v,k)=>v+(b[k]-v)*j/n),y);
    for(let j=0;j<n;j++){
      t.quad('glazing',glass,p(j,base),p(j+1,base),p(j+1,top),p(j,top));
      t.pipe('metal',steel,p(j,base),p(j,top),.051,6);
    }
    for(const y of [top,base+.045])t.pipe('metal',steel,at(a,y),at(b,y),.075,6);
    t.quad('glazing',glass,at(a,top),at(b,top),[30,top,206],[30,top,206]);
  }
  const f=t.at(27.67,base,202.5,-.154);
  for(const u of [1.63,3.65]){
    for(const v of [0,4.47])f.box('metal',steel,u,1.88,v,.12,3.75,.14);
    f.box('glazing',glass,u,1.84,2.24,.025,3.68,4.47);
    f.box('metal',steel,u,3.7,2.24,.16,.14,4.47);
  }
  f.box('metal',0x3c4445,2.64,2.9,1.02,2.02,1.35,2.05);
  f.pane('glass',0x586562,2.64,1.1,1.03,2.04,2.2);
  for(const x of [.02,1.63,4.04,6.12]){
    const [u,y,v]=f.point(x,0,-2.04);
    slattedBench(batch,u,y,v,.154+Math.PI/2,{backless:true,length:3.75});
  }
}

// Low end wall and chamfered gable behind the glazed stair in BJ-FM-511842.
// West of the high path, the lighter north end faces the terrace café.
export function terraceHouse(batch,base){
  const t=frame(batch).at(12.27,base,223.08,-.085),paint=0xead49e;
  const w=9.58,d=15.2,h=5.74;
  t.box('render',paint,0,h/2-.32,0,w,h+.64,d);
  t.box('courses',0x99806a,0,.41,0,w+.13,.86,d+.13);
  hip(t.at(0,0,0,Math.PI/2),'clay',0xa35035,0,0,d+.58,w+.54,h,2.45,d-2.9);
  const end=t.at(0,0,-d/2,Math.PI);
  end.polygon('render',paint,[[-w/2,h-.03,0],[w/2,h-.03,0],[2.76,h+1.67,0],[-2.76,h+1.67,0]]);
  for(const s of sides)end.pipe('standing',slate,[s*w/2,h,.05],[s*2.76,h+1.67,.05],.078);
  end.box('standing',slate,0,h+1.67,.04,5.54,.12,.14);
  const street=t.at(w/2,0,0,Math.PI/2);
  for(const u of [-5.4,-2.2,1.8,5.2])sash(face(street),u,3.1,1.16,1.86,pale,0,1);
  street.pane('boards',0x422d25,0,1.22,.06,1.36,2.46);
  street.box('skim',pale,0,h-.31,.06,d,.26,.22);
}
