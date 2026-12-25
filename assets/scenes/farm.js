import * as T from 'three';
import { bays, bayX } from './farm-plots.js';
import { makeTile } from '../materials/tile.js';
import { getFinish, span } from '../materials/catalog.js';
import { surfaceMaps } from '../materials/mesh.js';
import { random } from '../ground/catalog.js';

// Batch by finish rather than allocating one mesh for every picket or roof lap.
// The U axis of a beam runs with the grain. UVs use the same metres as the Lab.
function builder(farm){
  const batches=new Map(),rng=random(911),metres=span/1000;
  let frame=new T.Matrix4();
  function place(x,y,z,yaw,draw){
    const saved=frame;
    frame=frame.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z));
    draw();
    frame=saved;
  }
  function add(id,g,x,y,z,rx,ry,rz,w,h,depth,tint,offU,offV){
    if(!batches.has(id))batches.set(id,{p:[],uv:[],c:[],idx:[]});
    const {p,uv,c,idx}=batches.get(id);
    const matrix=frame.clone().multiply(new T.Matrix4()
      .makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z));
    const offset=p.length/3,pt=new T.Vector3(),sun=new T.Vector3();
    const {position,normal,uv:tex}=g.attributes;
    const floor=g.type==='PlaneGeometry';
    for(let i=0;i<position.count;i++){
      pt.fromBufferAttribute(position,i).applyMatrix4(matrix);
      sun.fromBufferAttribute(normal,i);
      const u=Math.abs(sun.x)>.99&&depth?depth:w,v=Math.abs(sun.y)>.99&&depth?depth:h;
      uv.push((tex.getX(i)*u+offU)/metres,(tex.getY(i)*v+offV)/metres);
      p.push(pt.x,pt.y,pt.z);
      let tone=tint*(.65+.35*Math.min(1,Math.max(0,pt.y)*2.6))*(.88+.12*tex.getY(i));
      if(floor){
        const {x,z}=pt;
        tone*=1+.095*Math.sin(x*2.9+z*3.3)+.138*Math.sin(x*1.2-z*.85)+.18*Math.cos(z*.53+x*.4);
        if(farm){
          // Fade the open ground into the building edges and well ring.
          const dist=Math.min(Math.max(Math.abs(x+5.35)-5.5/2,Math.abs(z-1)-5.5),
            Math.max(Math.abs(x+.15)-4.5,Math.abs(z+8.45)-2.5),
            Math.max(Math.abs(x-6.04)-1.69,Math.abs(z+2.96)-2.75),
            Math.max(Math.abs(x-6.32)-1.48,Math.abs(z-1.95)-1.32),
            Math.hypot(x-2.39,z-3.59)-.74,Math.max(1.48-Math.abs(x),Math.abs(z-9)));
          tone*=1-.64*Math.exp(-3.8*Math.max(0,dist));
        }
      }
      if(id==='glass')tone*=.77+.75*tex.getY(i);
      c.push(tone,tone,tone);
    }
    for(const i of g.index.array)idx.push(offset+i);
    g.dispose();
  }
  function box(id,x,y,z,w,h,d,rx=0,ry=0,rz=0,tint=1,u=0,v=0){
    add(id,new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz,w,h,d,tint,u,v);
  }
  function post(id,x,y,z,w,h,d=w){
    box(id,x,y,z,h,w,d,0,0,Math.PI/2,.8+.35*rng(),rng(),.02);
  }
  function round(id,x,y,z,base,top,height,rx=0,rz=0,tint=1){
    add(id,new T.CylinderGeometry(top,base,height,18),x,y,z,rx,0,rz,Math.PI*(base+top),height,0,tint,0,0);
  }
  function ground(id,x,z,w,d,y=0,irregular=0){
    const plane=new T.PlaneGeometry(w,d,Math.min(90,Math.ceil(w*4)),Math.min(90,Math.ceil(d*4)));
    const {position:p,uv}=plane.attributes;
    for(let i=0;i<p.count;i++){
      const t=uv.getY(i),u=uv.getX(i);
      if(u===0||u===1)p.setX(i,p.getX(i)+irregular*(rng()-.5));
      if(t===0||t===1)p.setY(i,p.getY(i)+irregular*(rng()-.5));
    }
    add(id,plane,x,y,z,-Math.PI/2,0,0,w,d,0,1.36,0,0);
  }
  async function finish(root,cpu,signal){
    for(const [id,batch] of batches){
      signal?.throwIfAborted();
      const geom=new T.BufferGeometry();
      geom.setAttribute('position',new T.Float32BufferAttribute(batch.p,3));
      geom.setAttribute('uv',new T.Float32BufferAttribute(batch.uv,2));
      geom.setAttribute('color',new T.Float32BufferAttribute(batch.c,3));
      geom.setIndex(batch.idx);
      geom.computeVertexNormals();
      const simple={glass:0x536968,iron:0x39332d,shadow:0x29231e};
      const options=Object.hasOwn(simple,id) ? {color:simple[id],roughness:id==='glass'?.14:.78}
        : {...surfaceMaps(makeTile(id,{n:cpu?256:512})),roughness:1,
            metalness:['seam','corrugated'].includes(id)?.43:0};
      const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({...options,vertexColors:true}));
      mesh.name='Farm · '+id;
      if(!Object.hasOwn(simple,id))mesh.userData.finish=getFinish(id).id;
      mesh.receiveShadow=true;
      mesh.castShadow=id!=='grass';
      root.add(mesh);
      if(signal)await new Promise(resolve=>setTimeout(resolve,0));
    }
    signal?.throwIfAborted();
  }
  function leaves(x,y,z){
    for(let i=0;i<6;i++){
      const a=2.40*i;
      const g=new T.SphereGeometry(1,7,5).scale(.081,.027,.132);
      add('clover',g,x+.088*Math.sin(a),y+.037*i,z+.088*Math.cos(a),-.18-.14*i,a,0,
        .23,.3,0,.73+rng()*.45,rng(),rng());
    }
  }
  return {place,box,post,round,ground,leaves,finish};
}

export async function buildFarm(root,def,cpu=false,signal){
  const {place,box,post,round,ground,leaves,finish}=builder(!!def.year);
  const rng=random(812),pi=Math.PI,late=def.year===1950;
  const timber=late?'silver':'sawn';
  function pitch(id,x,y,z,width,length,angle){
    // Step down the pitch in real overlapping courses, including a projecting
    // lip at the eave. UV origin follows the bottom edge of each course.
    const unit=({shake:.2,beaver:.15,pantile:.3,thatch:.3,felt:.6,diamond:.2})[id]||length;
    const t=id==='thatch'?.14:id==='felt'?.012:.038;
    const a=Math.sin(angle),b=Math.cos(angle);
    for(let j=0;j*unit<length-1e-6;j++){
      const run=Math.min(unit,length-j*unit),s=j*unit+run/2;
      // Move by whole modules so seams stay staggered without repeating the
      // same knots and stains every six rows. The lap shades the course below.
      const module=id==='shake'?.12:id==='beaver'?.2:0;
      const u=module*Math.floor(rng()*9);
      box(id,x,y+a*s,z-b*s,width,t,run+.014,angle+.02/unit,0,0,.82+rng()*.26,u,j*unit);
      if(module)box('shadow',x,y+a*j*unit-.006,z-b*j*unit,width,.016,.022,angle);
    }
    if(id==='seam')for(let u=.6;u<width;u+=.6)
      box(id,x-width/2+u,y+a*length/2+.027,z-b*length/2,.02,.034,length,angle);
    box('silver',x,y-.09,z,width,.14,.075);
    for(let u=-width/2+.21;u<width/2;u+=.76)
      box('sawn',x+u,y+a*length/2-.16,z-b*length/2,.106,.166,length,angle);
  }
  function roof(id,w,d,h,angle=.61){
    const run=d/2+.36,length=run/Math.cos(angle);
    for(const side of [0,pi])place(0,0,0,side,()=>pitch(id,0,h,run,w+.74,length,angle));
    const rise=Math.tan(angle)*run;
    for(const side of [-1,1])place(side*w/2,0,0,side*pi/2,()=>{
      // Gable planking and barge boards.
      for(let i=0;i<rise;i+=.145)
        box(timber,0,h+i+.056,0,Math.min(d,Math.max(.03,(rise-i-.128)*2/Math.tan(angle))),.15,.085,0,0,0,.83+rng()*.29,i,.005);
      for(const s of [-1,1])box('hewn',s*run/2,h+run*Math.tan(angle)/2-.08,.31,length,.155,.09,0,0,-s*angle);
    });
    round(id,0,h+run*Math.tan(angle),0,.098,.098,w+.81,0,pi/2);
  }
  function window(x,y,z,trim){
    box('shadow',x,y,z,1.03,1.21,.055);
    box('glass',x,y,z+.031,.92,1.13,.045);
    for(const s of [-1,0,1]){
      post(trim,x+s*.49,y,z+.069,s?.087:.05,1.23,.075);
      box(trim,x,y+(s?s*.57:.16),z+.083,1.08,s?.081:.045,.09);
    }
    box(trim,x,y-.65,z+.11,1.21,.085,.27);
    box(trim,x,y+.672,z+.096,1.22,.10,.15);
  }
  function door(x,z,w,h,wood,brace){
    box('shadow',x,h/2,z,w+.14,h,.1);
    const n=Math.ceil(w/.16);
    for(let i=0;i<n;i++)post(wood,x-w/2+(i+.5)*w/n,h/2+.021,z+.075,w/n-.004,h-.044,.065);
    for(const s of [-1,1]){
      post('hewn',x+s*(w/2+.06),h/2,z+.06,.125,h,.18);
      box(wood,x,h*(.5+s*.33),z+.14,w,.1,.055);
      box('iron',x+w*.34,h*(.5+s*.33),z+.177,w*.29,.051,.021);
    }
    box('hewn',x,h+.071,z+.06,w+.34,.15,.19);
    if(brace)box(wood,x,h/2,z+.14,Math.hypot(w,h*.58),.102,.05,0,0,Math.atan2(h*.58,w));
    box('iron',x-w*.33,h*.47,z+.161,.17,.044,.05);
  }
  ground('grass',0,0,145,145,-.025);
  if(!def.year){
    ground('grit',0,-.2,29.6,7.5,-.012,.21);
    bays.forEach(([wall,base,wood,cover,apron],i)=>place(bayX(i),0,0,0,()=>{
      ground(apron,0,1,3.52,4.8);
      box(base,0,.26,0,3.25,.56,.5);
      box(wall,0,1.6,0,3.17,2.12,.43);
      box(base,0,.26,-.79,.49,.56,1.3);
      box(wall,0,1.6,-.79,.43,2.12,1.3);
      window(-.67,1.6,.224,wood);
      for(let j=0;j<8;j++)box(wood,.85,.67+.24*j,.24,1.28,.237,.12,0,0,0,.9+.15*rng(),0,.24*j);
      post(wood,.1,1.57,.31,.13,2.14);
      pitch(cover,0,2.54,.66,3.5,2.7,.47);
    }));
    return finish(root,cpu,signal);
  }

  ground('yard',0,-1,16,20,0,.29);
  ground(late?'macadam':'twin',0,15,2.4,12.3,.009,.12);
  ground('ruts',0,4,2.4,9.7,.012,.28);
  ground('trampled',4.1,-3.7,3.6,3.3,.014,.32);
  ground('litter',.1,-6.4,4.5,3.5,.016,.21);

  // A long dwelling. In the second study a rendered replacement sits on
  // a stone plinth. No assumption of continuity at a real address.
  place(-5.35,0,1,pi/2,()=>{
    const trim=late?'peeling':'planed';
    box('fieldstone',0,.28,0,11.14,.59,5.51);
    if(late)box('render',0,1.76,0,11,2.4,5.4);
    else for(let j=0;j<10;j++){
      const tail=j%2===0?.25:.04;
      box('hewn',0,.682+j*.24,0,10.96,.241,5.41,0,0,0,.89+.25*rng(),rng(),j*.24);
      for(const sign of [-1,1])
        box('hewn',sign*5.45,.68+j*.24,0,5.73-tail,.241,.18,0,pi/2,0,.9+rng()*.21,rng(),j*.24);
    }
    for(const x of [-4,-1.97,2.04,4])window(x,1.71,2.73,trim);
    for(const side of [-1,1])place(side*5.55,0,0,side*pi/2,()=>{
      for(const x of [-1.24,1.24])window(x,1.71,.015,trim);
    });
    door(0,2.74,1.11,2.33,late?'painted':'sawn',false);
    for(let i=0;i<2;i++)box('sandstone',0,.065+i*.127,3.33-i*.31,1.58,.13,.38);
    box('handbrick',1.63,4.91,.54,.65,1.91,.6);
    box('firedbrick',1.63,5.85,.54,.79,.16,.74);
    box('shadow',1.63,5.94,.54,.48,.04,.45);
    roof(late?'beaver':'shake',11,5.4,2.94);
  });

  function shed(w,d,h,tile,stable=false){
    box('rubble',0,.16,0,w+.09,.35,d+.11);
    box('shadow',0,h/2,0,w-.08,h-.07,d-.08);
    for(const side of [-1,1]){
      for(const sideWall of [false,true]){
        const L=sideWall?d:w;
        place(sideWall?side*w/2:0,0,sideWall?0:side*d/2,sideWall?pi/2:0,()=>{
          const n=Math.round(L/.2);
          for(let j=0;j<n;j++)post(timber,-L/2+(j+.5)*L/n,h/2+.17,0,L/n-.009,h-.34,.072);
          for(const y of [.37,h-.11])box('hewn',0,y,side*.04,L,.152,.127);
        });
      }
    }
    if(stable){
      door(-w*.22,d/2+.09,1.23,2.11,'silver',true);
      window(w*.23,1.46,d/2+.07,'sawn');
    }else for(const sign of [-1,1])door(sign*.83,d/2+.09,1.54,h-.24,'sawn',true);
    roof(tile,w,d,h,.66);
  }
  place(-.15,0,-8.45,0,()=>shed(9,5,3.11,late?'seam':'shake'));
  place(6.04,0,-2.96,-pi/2,()=>shed(5.5,3.38,2.54,late?'corrugated':'shake',true));
  place(6.32,0,1.95,-pi/2,()=>{
    box('cobble',0,.27,0,2.78,.55,3.04);
    box('limewash',0,1.42,0,2.64,1.86,2.96);
    door(0,1.48,.88,1.86,'silver',true);
    roof(late?'shake':'thatch',2.64,2.96,2.29,.8);
  });

  // Well ring, two fork posts, windlass, crank, suspended bucket and cap.
  place(2.39,0,3.59,.29,()=>{
    round('rubble',0,.38,0,.74,.72,.76);
    round('sandstone',0,.8,0,.785,.785,.12);
    round('shadow',0,.863,0,.57,.57,.013);
    for(const s of [-1,1])post('hewn',s*.72,1.12,0,.158,2.24);
    round('sawn',0,1.6,0,.114,.114,2.03,0,pi/2);
    round('iron',0,1.32,0,.018,.018,.53);
    round('silver',0,1.04,0,.142,.19,.33);
    round('iron',0,1.14,0,.188,.188,.032);
    post('iron',1,1.47,0,.046,.31);
    round('hewn',1.1,1.31,0,.045,.045,.26,0,pi/2);
    roof('shake',1.66,1.24,2.16);
  });

  function fence(x,z,yaw,length,h){
    place(x,0,z,yaw,()=>{
      const count=Math.round(length/1.73);
      for(let i=0;i<=count;i++)post('hewn',length*i/count,h*.53,0,.135,h*1.06);
      for(const y of [.28,h-.23])box('split',length/2,y,.055,length,.098,.079);
      for(let u=.16;u<length-.08;u+=.168){
        const height=h*(.87+.15*rng());
        post(late&&rng()<.14?'sawn':'silver',u,height/2,.12,.108,height,.042);
      }
    });
  }
  for(const sign of [-1,1]){
    fence(sign<0?-8.6:1.58,9,0,7.02,1.15);
    fence(sign*8.6,9,pi/2,20.7,1.01);
    post('hewn',sign*1.53,.82,9,.21,1.64);
    // Both leaves are open to keep the repeatable walk clear.
    place(sign*1.44,0,8.9,pi/2-sign*.07,()=>{
      for(const y of [.23,1.06])box(timber,.68,y,0,1.37,.128,.07);
      for(let i=0;i<10;i++)post(late?'peeling':'sawn',.069+i*.137,.665,.06,.118,1.26,.044);
      box('split',.68,.65,-.06,1.53,.12,.07,0,0,.56);
      for(const y of [.26,1.07])box('iron',.12,y,-.102,.31,.056,.038);
    });
  }
  fence(-8.6,-11.7,0,17.2,1.07);
  // Covered fuel stack. End grain faces the yard.
  place(-1.91,0,-3.75,pi/2,()=>{
    for(const s of [-1,1])post('sawn',s*1.32,.83,0,.128,1.66);
    for(let j=0;j<7;j++)for(let k=0;k<13-j%2;k++){
      const x=-1.12+k*.184+(j%2)*.09,y=.125+j*.159,z=rng()*.14;
      round('silver',x,y,z,.088,.09,.81,pi/2);
      round('endgrain',x,y,z+.41,.083,.083,.022,pi/2,0,.75+rng()*.4);
    }
    pitch(late?'felt':'shake',0,1.48,.67,3.03,1.34,.17);
  });
  // Kitchen garden and drying hay.
  for(let row=0;row<3;row++){
    const z=4.6+row*1.27;
    box('trampled',6,.071,z,3.33,.13,.93);
    for(let i=0;i<8;i++)for(let j=0;j<2;j++)
      leaves(4.64+i*.393,.18,z+(j-.5)*.41);
  }
  for(const [x,z] of [[-6.77,-8],[-5.72,-9.86]]){
    post('split',x,1.39,z,.058,2.78);
    round('thatch',x,.83,z,.83,.61,1.66);
    round('thatch',x,2.09,z,.62,.08,.88);
    for(let j=0;j<44;j++){
      const a=j*2*pi/44,r=.76+.05*rng();
      box('thatch',x+Math.sin(a)*r,.87,z+Math.cos(a)*r,.095,1.22+rng()*.48,.049,-.17,a,.09,.8+rng()*.4);
    }
  }
  // Empty wagon parked clear of the central wheel tracks.
  place(2.86,0,-.17,-.25,()=>{
    box('sawn',0,.78,0,1.12,.14,2.28);
    for(const s of [-1,1]){
      round('hewn',0,.5,s*.78,.086,.086,1.68,0,pi/2);
      for(const z of [-.78,.78])place(s*.75,.50,z,pi/2,()=>{
        round('iron',0,0,0,.117,.117,.24,pi/2);
        for(let j=0;j<24;j++){
          const a=j*pi/12;
          box('iron',.47*Math.sin(a),.47*Math.cos(a),0,.13,.061,.075,0,0,-a);
          if(j<6)box('sawn',0,0,0,.91,.05,.05,0,0,a);
        }
      });
      for(let i=0;i<3;i++)
        box('sawn',s*(.53+.037*i),.92+.14*i,0,2.3,.133,.065,0,pi/2);
      for(const z of [-.91,.91])post('hewn',s*.62,1.04,z,.068,.68);
    }
  });
  await finish(root,cpu,signal);
}
