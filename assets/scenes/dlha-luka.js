import {createGroundCover} from '../ground/field.js';
import * as T from 'three';
import {construction,toolsFor} from '../architecture/batch.js';
import {finishLibrary} from '../materials/architecture.js';
import {buildHouse} from '../architecture/house.js';
import {chooseFamily,resolveHouse} from '../architecture/resolve.js';
import {buildAnna} from '../architecture/dlha-luka.js';
import {gardenTree} from '../vegetation/study-tree.js';
import {grade,clearance,bridge,deckHeight,distance} from '../../packages/world/dlha-luka.js';
import survey from '../../places/sk/localities/dlha-luka/survey.json' with {type:'json'};
import scene from '../../scenes/locations/dlha-luka/kostolna/2026/scene.json' with {type:'json'};

const frame=(X,Z,yaw,Y=grade(X,Z))=>{
  const c=Math.cos(yaw),s=Math.sin(yaw);
  return (x,y,z)=>[X+x*c+z*s,Y+y,Z-x*s+z*c];
};
const ground=(x,y,z)=>[x,grade(x,z)+y,z];
const seed=i=>Math.abs(Math.sin(i*135.13+2.7)*6147.3)%1;

export function property(lot){
  const {id,kind:tag,width,depth,levels,tone}=lot;
  const service=['garage','farm_auxiliary','shed','carport'].includes(tag)||!levels&&width*depth<52;
  const guess=service?2.64:3.15*(levels||(+id%4===0?2:1))+.48;
  const eave=lot.peak?Math.max(2.5,lot.peak-Math.min(4.1,.38*Math.min(width,depth))):guess;
  const template=chooseFamily({id,year:2026,width,depth,eave,tag,end:width<depth});
  const house=template&&resolveHouse({template,width,depth},{id,year:2026,sampledTone:tone});
  return {eave,house,service};
}

// Reduced pitched envelope for peripheral lots and dimensions outside the
// residential catalogue. Each colour and box stays attached to its OSM way.
function envelope(batch,point,lot,eave,detail){
  const {box,quad}=toolsFor(batch,point);
  const {width:w,depth:d,id}=lot;
  const paint=[0xd9cba8,0xebd9c7,0xdcd4c2,0xe0ab81,0xc9bcab][id%5];
  const h=eave,r=Math.min(3.8,Math.min(w,d)*.33),a=w/2+.32,b=d/2+.32;
  box('plain',paint,0,h/2-1,0,w,h+2,d);
  const gable=w<d;
  const p=(x,y,z)=>gable?[z,y,-x]:[x,y,z];
  const x=gable?b:a,z=gable?a:b;
  for(const s of [-1,1]){
    quad('standing',lot.tone??0x71615c,p(-x,h,s*z),p(x,h,s*z),p(x,h+r,0),p(-x,h+r,0));
    const peak=p(s*x,h+r,0);
    quad('plain',paint,p(s*x,h,-z),p(s*x,h,z),peak,peak);
  }
  if(!detail)return;
  for(const side of [1,-1])for(let y=1.65;y<h-.45;y+=3.1)for(let i=1;i<=Math.floor(w/3);i++){
    const cx=-w/2+w*i/(Math.floor(w/3)+1);
    box('plain',0xf5eee3,cx,y,side*(d/2+.04),1.55,1.61,.14);
    box('plain',0x47565e,cx,y,side*(d/2+.12),1.32,1.39,.07);
    box('plain',0xe3dacc,cx,y,side*(d/2+.18),.07,1.42,.05);
  }
}

function terrain(group){
  const axis=(n,base)=>Array.from({length:n},(_,i)=>{
    const a=i-(n-1)/2;
    return base+Math.sign(a)*(Math.min(94,Math.abs(a))*2+Math.max(0,Math.abs(a)-94)*38);
  });
  const xs=axis(385,40),zs=axis(315,-10);
  const mesh=new T.PlaneGeometry(1,1,xs.length-1,zs.length-1).rotateX(-Math.PI/2);
  const points=mesh.attributes.position,colors=[],color=new T.Color();
  for(let i=0;i<points.count;i++){
    const x=xs[i%xs.length],z=zs[Math.floor(i/xs.length)],h=grade(x,z);
    const outside=Math.max(Math.abs(x-55)-95,Math.abs(z+25)-70,0);
    points.setXYZ(i,x,h-.075-Math.min(.85,outside*.009),z);
    color.set(h>18?0x526d3c:0x708844).multiplyScalar(.82+seed(i)*.26);
    colors.push(...color.toArray());
  }
  mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  mesh.computeVertexNormals();
  const grass=new T.Mesh(mesh,new T.MeshStandardMaterial({vertexColors:true}));
  grass.receiveShadow=true;group.add(grass);
  // Interpolate the emitted triangles inside the two-metre grid, including
  // the small offset below paving. The survey itself is not the mesh.
  return (x,z)=>{
    const u=(x-40)/2+192,v=(z+10)/2+157,i=Math.floor(u),j=Math.floor(v);
    const a=u-i,b=v-j,k=j*xs.length+i;
    const h=idx=>points.getY(idx);
    return a+b<=1 ? h(k)*(1-a-b)+a*h(k+1)+b*h(k+xs.length)
      : h(k+1+xs.length)*(a+b-1)+(1-a)*h(k+xs.length)+(1-b)*h(k+1);
  };
}

function streets(batch){
  const margins=[],paved=[];
  const {quad,box}=toolsFor(batch,ground);
  // Offset adjacent segments at their shared bisector to avoid open joins.
  function strip(line,width,y,c,offset=0,m='plain'){
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],r=width/2+Math.abs(offset)+.26;
      if(Math.min(a[0],b[0])<130+r&&Math.max(a[0],b[0])>-40-r&&
        Math.min(a[1],b[1])<36+r&&Math.max(a[1],b[1])>-90-r)paved.push({a,b,r});
    }
    let prev;
    const normal=([a,b],[x,z])=>{
      const l=Math.hypot(x-a,z-b)||1;
      return [(b-z)/l,(x-a)/l];
    };
    for(let i=0;i<line.length;i++){
      const [x,z]=line[i],a=normal(line[Math.max(i-1,0)],line[i]),b=normal(line[i],line[Math.min(i+1,line.length-1)]);
      const f=1/Math.max(.55,1+a[0]*b[0]+a[1]*b[1]);
      const ends=[offset-width/2,offset+width/2].map(d=>[x+(a[0]+b[0])*d*f,y,z+(a[1]+b[1])*d*f]);
      if(prev){
        const n=Math.ceil(Math.hypot(x-line[i-1][0],z-line[i-1][1])/1.6);
        const point=(j,t)=>prev[j].map((a,k)=>a+(ends[j][k]-a)*t);
        const count=Math.hypot(x-50,z+20)<240?Math.ceil(width/1.1):1;
        function sample(j,k){
          const a=point(0,k/n),b=point(1,k/n);
          return a.map((v,l)=>v+(b[l]-v)*j/count);
        }
        for(let k=0;k<n;k++)for(let j=0;j<count;j++)
          quad(m,c,sample(j,k),sample(j+1,k),sample(j+1,k+1),sample(j,k+1));
      }
      prev=ends;
    }
  }
  for(const {kind,id,points} of survey.ways){
    const width={stream:9.6,primary:7.2,service:3.3,footway:1.7,track:2.6,cycleway:2.3}[kind]??5.3;
    if(id==='1447721673')continue;
    if(kind==='stream'){

      strip(points,width,.066,0x49706a);
      if(id==='803031721')for(let i=-125;i<91;i++){
        const cx=157.6-i*.021;
        box('plain',0x426767,cx,-6.33-grade(cx,i),i,10,.29,1.03);
      }
    }else if(kind==='footway'){
      if(id!=='1468574906')strip(points,width,.094,0xb3b0a3,0,'concrete');
    }else{
      const y=kind==='primary'?.05:kind==='service'?.029:.041;
      strip(points,width+.52,.022,0x968d7f);
      strip(points,width,y,kind==='track'?0xa69980:0x575758,0,'asphalt');
      if(kind==='primary')for(const offset of [-3.3,0,3.3])strip(points,.12,.062,0xefe9da,offset);
    }
  }
  const cross=toolsFor(batch,(x,y,z)=>ground(-8.3+.966*x+.26*z,y,-7.2-.26*x+.966*z)).box;
  for(let j=-4;j<=4;j++)cross('plain',0xede8dd,j*.77,.073,0,.42,.028,3.1);
  strip([[-1.9,4.8],[-4.6,-8.3]],1.6,.09,0xb3afa4);
  strip([[-32.8,-77.8],[-40,-83],[-51.6,-86.6],[-53,-92.2]],2.8,.1,0xd9c7a7,0,'court');
  strip([[-49.8,-86],[-53,-98]],6.25,.117,0xd9c7a7,0,'court');
  // Bridge template, fitted to both mapped ends. Local X runs along the deck.
  const [[x,z],[u,v]]=bridge,len=Math.hypot(x-u,z-v),a=Math.atan2(z-v,x-u);
  const deck=toolsFor(batch,(i,j,k)=>[u+i*Math.cos(a)-k*Math.sin(a),deckHeight(u+i*Math.cos(a))-.15+j,v+i*Math.sin(a)+k*Math.cos(a)]).box;
  deck('plain',0x817b71,len/2,.074,0,len,.15,2.34);
  for(const side of [-1,1]){
    for(const h of [.29,.68,1.15])deck('metal',0x526977,len/2,h,side*1.07,len,.065,.065);
    for(let j=0;j<=66;j++)deck('metal',0x547585,len*j/66,.65,side*1.07,j%6?.025:.085,1,.05);
  }
  box('metal',0x48535b,133.3,1.52,14,.08,3.04,.08);
  box('plain',0x155fad,133.3,2.7,14,.61,.73,.09);
  box('plain',0xfcf5dc,133.3,2.7,14,.49,.56,.1);
  box('plain',0x283b4b,133.3,2.7,14,.36,.22,.11);
  // Paired gate posts and the low boundary along the public approach.
  for(const t of [-1,1])box('limewash',0xd2c09c,-36+t*1.24,.8,-80.1-t*1.68,.48,1.6,.48);
  // Repeated garden bays along visible verge runs. Leave vehicle openings
  // in the rail and join the apron to the same station on the road.
  const runs=[
    [[3,1.6],[29,12.5]],[[30,12.8],[53,19.2]],[[54,19.4],[63,20]],
    [[82,18.3],[102,13.3]],[[103,13],[123,8]],
    [[3,10.8],[31,22.4]],[[33,23.1],[60,29.2]],[[61,29.4],[83,27.5]],
    [[-17,-10],[-22,-29]], [[-23,-33],[-32,-67]],
    [[-1,-15],[-8,-42]],[[-9,-45],[-19,-80]]
  ];
  for(const [index,[[x,z],[u,v]]] of runs.entries()){
    const l=Math.hypot(u-x,v-z),a=(u-x)/l,b=(v-z)/l;
    const {box:piece}=toolsFor(batch,(i,j,k)=>ground(x+i*a-k*b,j,z+i*b+k*a));
    const opening=Math.min(l-2,3.5+seed(index)*.48*l);
    const tone=[0x535b49,0x704937,0x415650,0x414444][index%4];
    const side=index<5||index>=10?-1:1;
    margins.push({x,z,a,b,l,opening,side});
    const apron=toolsFor(batch,(i,j,k)=>ground(x+i*a-k*b,j,z+i*b+k*a));
    for(let n=0;n<6;n++){
      const a=opening-1.6,b=opening+1.6,p=side*(n-1.5),q=p+side;
      apron.quad('concrete',0xa99e8c,[a,.071,p],[b,.071,p],[b,.071,q],[a,.071,q]);
    }
    for(let i=0;i<l;i+=.16){
      if(Math.abs(i-opening)<1.69)continue;
      if(index%3===0){
        if(Math.round(i/.16)%4===0)piece('plain',0x4a632b,i,.48,side*.2,.78,1.17+seed(i)*.34,.72);
      }else piece('joinery',tone,i,.55,0,.094,1.02+seed(i)*.07,.062);
    }
    for(let i=0;i<l-1;i+=2){
      if(Math.abs(i+1-opening)<2.2)continue;
      piece('plain',0x999284,i+1,.05,0,2,.29,.21);
      piece('metal',tone,i,.59,0,.124,1.25,.12);
      for(const h of [.29,.94])piece('metal',tone,i+1,h,0,2,.058,.064);
    }
  }
  const poles=[[-17.4,-12],[-23.6,-35],[-30,-58],[-41,-95]];
  for(const [x,z] of poles){
    box('concrete',0xaba392,x,4.65,z,.29,9.3,.29);
    box('metal',0x5c5e60,x,8.8,z,1.8,.09,.12);
  }
  for(let i=1;i<poles.length;i++)for(const side of [-.73,0,.73]){
    const [x,z]=poles[i-1],[u,v]=poles[i];
    for(let j=0;j<10;j++){
      const p=(t,h)=>[x+(u-x)*t+side,8.9-2*t*(1-t)+h,z+(v-z)*t];
      quad('plain',0x332f29,p(j/10,0),p((j+1)/10,0),p((j+1)/10,.035),p(j/10,.035));
    }
  }
  // Only dress the narrow public strip alongside the fitted fence runs.
  // Keep the access openings clear even where the pavement is discontinuous.
  return (x,z)=>{
    for(const m of margins){
      const t=(x-m.x)*m.a+(z-m.z)*m.b;
      const d=((z-m.z)*m.a-(x-m.x)*m.b)*-m.side;
      if(t<.2||t>m.l-.2||Math.abs(t-m.opening)<1.94||d<.28||d>2.1)continue;
      if(!paved.some(p=>distance(x,z,p.a,p.b)<p.r))return 'verge';
    }
  };
}

function planting(group){
  const trees=survey.trees.filter(([x,z])=>clearance(x,z)>4&&Math.hypot(x+55,z+90)>19);
  const crown=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:1}),trees.length*3);
  const stem=new T.InstancedMesh(new T.CylinderGeometry(.1,.19,1,5),new T.MeshStandardMaterial({color:0x574133}),trees.length);
  const o=new T.Object3D(),c=new T.Color();
  let count=0,k=0,tree,crowns=0;
  const foliage=new T.IcosahedronGeometry(1,1);
  const attr=foliage.attributes.position;
  for(let i=0;i<attr.count;i++){
    const f=.84+.27*seed(attr.getX(i)*16+attr.getZ(i)*31);
    attr.setXYZ(i,attr.getX(i)*f,attr.getY(i)*f,attr.getZ(i)*f);
  }
  foliage.computeVertexNormals();
  const shrubs=new T.InstancedMesh(foliage,new T.MeshStandardMaterial({roughness:1}),12000);
  let leaves=0;
  for(const [x,z,h] of trees){
    const y=grade(x,z);
    if(clearance(x,z)<9&&k++<4){
      tree??=gardenTree('lime',1,0,0,1);
      const copy=tree.clone();copy.position.set(x,y,z);copy.scale.multiplyScalar(h);copy.rotation.y=x;
      group.add(copy);continue;
    }
    o.position.set(x,y+h*.18-1,z);o.scale.set(1,h*.46+2,1);o.rotation.set(0,0,0);o.updateMatrix();
    stem.setMatrixAt(count,o.matrix);
    if(clearance(x,z)<45&&leaves<11970){
      for(let j=0;j<22;j++){
        const a=j*2.4+x,b=.28*Math.sqrt(1-j/22);
        o.position.set(x+Math.cos(a)*b*h,y+h*(.41+j*.024),z+Math.sin(a)*b*h);
        o.scale.setScalar(h*(.165+.055*seed(j)));o.rotation.set(a,j,0);o.updateMatrix();
        shrubs.setMatrixAt(leaves,o.matrix);
        shrubs.setColorAt(leaves++,c.setHSL(.207+seed(x+z)*.055,.45,.14+seed(j)*.062+j*.002));
      }
    }
    const close=clearance(x,z)<135;
    for(let j=0;j<(close?3:1);j++){
      const i=crowns++;
      o.position.set(x+Math.cos(i*2.1)*h*.15,y+h*(.54+j*.085),z+Math.sin(i*2.1)*h*.15);
      o.scale.set(h*.28,h*.335,h*.28);o.rotation.set(.1*i,i,0);o.updateMatrix();
      crown.setMatrixAt(i,o.matrix);crown.setColorAt(i,c.setHSL(.205+seed(count)*.052,.43,.143+seed(i)*.075));
    }
    count++;
  }
  crown.count=crowns;stem.count=count;crown.castShadow=stem.castShadow=true;
  shrubs.count=leaves;shrubs.castShadow=true;group.add(crown,stem,shrubs);
}

export function* properties(){
  const church=scene.instances[0].transform.way;
  for(const lot of survey.lots){
    if(lot.id===church)continue;
    const {house,eave}=property(lot),d=clearance(...lot.at);
    yield {lot,house:d<48?house:null,eave,detail:d<125};
  }
}

export function compose({textured=true}={}){
  const group=new T.Group(),batch=construction(),library=textured?finishLibrary():null;
  const height=terrain(group),cover=streets(batch);
  const groundCover={create:createGroundCover,parent:group,sample(x,z){
    if(x< -40||x>130||z< -90||z>36)return;
    return {height:height(x,z),cover:cover(x,z),cut:.67};
  }};
  const {x,z,yaw}=scene.instances[0].transform;
  batch.part('anna');buildAnna(batch,frame(x,z,yaw));
  for(const {lot,house,eave,detail} of properties()){
    const [u,v]=lot.at;
    const point=frame(u,v,lot.yaw);

    batch.part(lot.id);
    if(house)buildHouse(batch,house,{point,height:eave,floor:-1.35});
    else envelope(batch,point,lot,eave,detail);
  }
  batch.finish(group,library,{label:'Dlhá Lúka'});
  planting(group);
  return {group,groundCover,parts:{},dispose(){group.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});library?.dispose?.()}};
}
