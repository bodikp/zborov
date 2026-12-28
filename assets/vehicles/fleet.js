import {coachwork} from './coachwork.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';

// SI units. Body length, width, overall height, wheelbase and nose to front axle.
// See evidence/collections/transport for dimensions and variant choices.
export const fleet={
  ro:    [10.40, 2.5, 2.97, 5.40, 1.41],
  rto:   [10.52, 2.5, 2.90, 5.45, 1.57],
  c734:  [11.055,2.5, 3.165,5.60, 2.29],
  tr14:  [11.34, 2.5, 3.41, 5.42, 2.63],
  s1203: [4.52,  1.8, 1.90, 2.32, .96]
};
const sides=[-1,1], pi=Math.PI, vec=p=>new T.Vector3(...p);
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const clamp=x=>Math.max(0,Math.min(1,x));
const rounded=(x,y,w,h,r)=>{
  const path=new T.Shape();
  r=Math.min(r,w/2,h/2);
  for(let i=0;i<4;i++){
    const a=i*pi/2;
    path.absarc(x+(i===0||i===3?1:-1)*(w/2-r),y+(i<2?1:-1)*(h/2-r),r,a,a+pi/2,false);
  }
  return path;
};

// A repeatable metre-scale mix of washed paint, vertical grime and fine grit.
// The same texture crosses panel seams. Ground spray is baked separately.
export function roadFilm(){
  const n=512, texels=new Uint8Array(4*n*n);
  let seed=1807;
  const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const streak=range(n,()=>random()**5);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const u=2*pi*i/n,v=2*pi*j/n;
    const drip=streak[i]*(.51+.49*Math.sin(v*3+u));
    const fleck=random()>.998?random()*67:0;
    const cloud=Math.sin(3*u+Math.cos(v*2))+Math.sin(v*4+u*8);
    const loss=5+cloud*1.9+random()*4+drip*7+fleck;
    texels.set([255-loss*.8,255-loss,255-loss*1.19,255],(j*n+i)*4);
  }
  const t=new T.DataTexture(texels,n,n);
  t.name='rain streaks';
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.colorSpace=T.SRGBColorSpace;
  t.generateMipmaps=true;
  t.minFilter=T.LinearMipmapLinearFilter;
  t.magFilter=T.LinearFilter;
  t.needsUpdate=true;
  return t;
}

// RO lower body. Rain trails cross panel seams, while fine grit and dried
// splashes accumulate towards the skirt. Height is in metres above the road.
function skirtFilm(){
  const w=1024,h=512,rgba=new Uint8Array(4*w*h);
  let seed=1955;
  const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const noise=new Float32Array(w*h);
  for(const size of [128,64,32,16,8,4,2]){
    const cols=w/size,rows=h/size;
    const field=Float32Array.from({length:cols*(rows+1)},()=>random()-.5);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const x=i/size,y=j/size,a=Math.floor(x),b=Math.floor(y)*cols;
      const c=(a+1)%cols,u=x-a,v=y-Math.floor(y);
      noise[j*w+i]+=((1-u)*field[b+a]+u*field[b+c])*(1-v)
        +((1-u)*field[b+a+cols]+u*field[b+c+cols])*v;
    }
  }
  const drips=Array.from({length:w},()=>random()**6);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const y=2*j/h,k=j*w+i,n=noise[k];
    const mud=Math.min(1,Math.max(0,1.21-y+.19*n));
    const streak=drips[i]*Math.max(0,.55+noise[Math.floor(j/3)*w+i]);
    const grit=random()<.017*mud?random()*81:0;
    const loss=Math.min(180,Math.max(0,9+n*6+streak*18+mud*(26+random()*33)+grit));
    rgba.set([255-loss*.78,255-loss,255-loss*1.16,255],k*4);
  }
  const map=new T.DataTexture(rgba,w,h);
  map.name='lower enamel rain and road grit';
  map.wrapS=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}

export const wheelId=(x,r,z)=>['wheel',x,r,z].join(':');
export function motorVehicle(key,moving=false){
  const [length,width,height,base,over]=fleet[key];
  const van=key==='s1203', ro=key==='ro', rto=key==='rto', trolley=key==='tr14', karosa=key==='c734';
  const modern=trolley||karosa, scale=van?.63:1;
  const L=length/2, W=width/2, H=trolley?3.04:height;
  const nose=L-(van?.06:.04), front=L-over, rear=front-base;
  const radius=van?.33:ro?.535:.505, clearance=radius+(van?.046:.08);
  const bottom=van?.28:modern?.355:.41;
  const sill=van?1.21:ro?1.68:rto?1.55:trolley?1.40:1.68;
  const lintel=van?1.795:ro?2.535:rto?2.54:trolley?2.765:2.865;
  const root=new T.Group(), batches=new Map();
  let section='';
  root.name=key;
  function mat(name,color,roughness=.44,metalness=.08){
    return new T.MeshStandardMaterial({name,color,roughness,metalness,side:T.DoubleSide});
  }
  const paint=mat('enamel',karosa?0x125599:ro?0x9f131a:van?0xad251b:0xb7201d,.225,.12);
  const cream=mat('ivory',karosa?0xebece5:0xefe3c3,.255,.095);
  const chrome=mat('polished aluminium',0xc8c7bb,.23,.79);
  const steel=mat('pressed steel',0x797975,.48,.5);
  const dark=mat('seals',0x17181a,.59,0), tyre=mat('tyres',0x302f2c,.88,0);
  const interior=mat('upholstery',modern?0x394755:0x693a26,.78,0);
  cream.map=roadFilm();
  paint.map=ro?skirtFilm():cream.map;
  const amber=mat('indicator',0xeb720b,.22,.27), red=mat('stop light',0x9f0705,.2,.3);
  const lamp=mat('headlamp lens',0xe1dfc7,.15,.33);
  const diffuser=mat('prismatic cover',0xd4e0dd,.11,.15);
  Object.assign(diffuser,{transparent:true,opacity:.21,depthWrite:false});
  const reflector=mat('headlamp reflector',0xe5dfce,.19,.83);
  // Neutral daylight glazing. Use a dielectric highlight instead of metallic tint.
  const glass=mat('safety glass',0x475f66,.039,.04);
  Object.assign(glass,{transparent:true,opacity:karosa?.205:.304,depthWrite:false});
  const cover=ro?mat('roof cover',0xc8c4b5,.55,.21):null;
  // The wheel centres in 23720 are lighter than the recessed drum.
  const casting=ro?mat('cast wheel centre',0xafa999,.472,.269):null;
  const mirrorShell=ro?mat('mirror housing',0xcfcab9,.29,.34):null;
  const white=mat('lettering',0xf2ebd4);
  function add(g,m,p=[0,0,0]){
    if(g.index)g=g.toNonIndexed();
    g.translate(...p);
    const joint=moving?section:'';
    if(!batches.has(joint))batches.set(joint,new Map());
    const materials=batches.get(joint);
    if(!materials.has(m))materials.set(m,[]);
    materials.get(m).push(g);
  }
  function box(p,w,h,d,m,r=0){
    add(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,p);
  }
  function bar(a,b,r,m,n=10){
    const dir=vec(b).sub(vec(a));
    const g=new T.CylinderGeometry(r,r,dir.length(),n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec([0,1,0]),dir.normalize()));
    add(g,m,vec(a).lerp(vec(b),.5).toArray());
  }
  function loop(points,r,m,closed=true){
    const line=new T.CurvePath();
    for(let i=1;i<points.length+Number(closed);i++){
      const start=vec(points[i-1]),end=vec(points[i%points.length]);
      if(start.distanceTo(end)>.00001)line.add(new T.LineCurve3(start,end));
    }
    add(new T.TubeGeometry(line,Math.max(20,Math.ceil(line.getLength()/.035)),r,6,closed),m);
  }
  function patch(shape,project,m){
    const g=new T.ShapeGeometry(shape,6), a=g.attributes.position;
    for(let i=0;i<a.count;i++)a.setXYZ(i,...project(a.getX(i),a.getY(i)));
    g.computeVertexNormals();
    add(g,m);
  }
  // Smooth corners across the front, both sides and rear. Map a square
  // corner to a circular quadrant, leaving the middle of each panel flat.
  const corner=van?.347:modern?.118:rto?.939:.485;
  function skin(x,y,z,offset=0){
    const f=clamp((y-sill)/(lintel-sill));
    const tuck=clamp((bottom+.28-y)/.28)**2*.04;
    const shoulder=van?.033*Math.sin(pi*clamp((y-.866)/.344)):0;
    const inset=van?.105*f-shoulder:modern?.013*f:.074*f;
    // Compound van nose, with a scuttle ledge below the inclined glass.
    const hood=van&&x>0 ? .145*(1-Math.sqrt(1-clamp((y-.765)/.36)**2))+.091*clamp((y-1.125)/.05) : 0;
    const slope=hood+(x>0?(van?.188:ro?.197:rto?.238:.077):(van?.145:modern?.043:.205))*f;
    // Let the rear of the RO roll into the upper corner earlier than
    // the front. Keep the lower skirt and axle positions unchanged.
    const radius=ro&&x<0?corner+.128*f:corner;
    let u=Math.abs(x),v=Math.abs(z);
    const a=Math.max(0,u-nose+radius),b=Math.max(0,v-W+radius);
    if(a&&b){
      u+=a*(Math.sqrt(1-.5*(b/radius)**2)-1);
      v+=b*(Math.sqrt(1-.5*(a/radius)**2)-1);
    }
    return [Math.sign(x)*u*(1+(offset-slope-tuck)/nose),y,Math.sign(z)*v*(1+(offset-inset-tuck)/W)];
  }
  const side=s=>(x,y,o=0)=>skin(x,y,s*W,o);
  const end=s=>(z,y,o=0)=>skin(s*nose,y,z,o);
  function panel(fn,l,r,b,t,m,o=0,steps=1){
    if(t<=b||r<=l)return;
    const g=new T.PlaneGeometry(r-l,t-b,steps,Math.max(1,Math.ceil((t-b)*(van?24:6))));
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++)p.setXYZ(i,...fn(p.getX(i)+(l+r)/2,p.getY(i)+(t+b)/2,o));
    g.computeVertexNormals();
    add(g,m);
  }
  const bands=ro?[[bottom,paint],[1.55,cream]]:
    rto?[[bottom,paint],[.86,cream],[1.315,paint],[1.492,cream]]:
    karosa?[[bottom,paint],[.865,cream],[1.485,paint],[1.62,cream]]:
    trolley?[[bottom,paint],[.71,cream],[1.142,paint]]:[[bottom,paint]];
  const trim=van?paint:cream;
  const top=H-(modern?.105:van?0:.023);
  const belt=sill+.003;
  // Keep the shallow rear cut integral to the pressed side skin.
  const rearLip=u=>.558-.174*u**6-.011*u*u;
  function low(x){
    if(van&&Math.abs(x-rear)<=clearance+1e-8)return rearLip((x-rear)/clearance);
    const d=Math.min(Math.abs(x-front),Math.abs(x-rear));
    return d>=clearance?bottom:radius+Math.sqrt(clearance**2-d*d);
  }
  // Split at the exact wheel-well tangencies and each livery break.
  const doors=ro?[[2.43,3.71],[7.65,8.94]]:
    rto?[[2.61,3.80],[8.40,9.56]]:
    karosa?[[.30,1.27],[5.72,6.67]]:
    trolley?[[.43,1.77],[4.73,6.09],[9.05,10.39]]:[];
  // Stop mouldings at both jambs. A full-width strip would hang in the
  // entrance when the four leaves fold away.
  function moulding(fn,span,y0,y1,m,offset,steps,entrances){
    let edge=span;
    const run=(a,b)=>panel(fn,a,b,y0,y1,m,offset,Math.ceil(steps*(b-a)/(2*span)));
    if(ro&&entrances)for(const [a,b] of doors){
      run(nose-a,edge);
      edge=nose-b;
    }
    run(-span,edge);
  }
  const cuts=[-nose,nose];
  if(van&&moving)cuts.push(-.368,.84,nose-.169);
  if(!van)for(const [a,b] of doors)cuts.push(nose-a,nose-b);
  for(const ax of [front,rear]){
    for(let j=0;j<=48;j++)cuts.push(ax+clearance*Math.cos(pi*j/48));
  }
  for(let j=1;j<130;j++)cuts.push(nose*(2*j/130-1));
  cuts.sort((a,b)=>a-b);
  for(const s of sides){
    const fn=side(s);
    for(let j=0;j<bands.length;j++){
      const [y,m]=bands[j],y1=bands[j+1]?.[0]??belt;
      panel(end(s),-W,W,y,y1,m,0,48);
      for(let i=1;i<cuts.length;i++){
        const a=cuts[i-1],b=cuts[i];
        if((ro||modern||moving&&!van)&&s>0&&doors.some(([u,v])=>nose-(a+b)/2>u&&nose-(a+b)/2<v))continue;
        const outside=low((a+b)/2)===bottom;
        const floor=x=>Math.min(y1,Math.max(y,outside?bottom:low(x)));
        if(floor(a)>=y1&&floor(b)>=y1)continue;
        const rows=van?Math.ceil((y1-y)*24):4;
        const g=new T.PlaneGeometry(1,1,1,rows),p=g.attributes.position;
        for(let k=0;k<p.count;k++){
          const x=k%2?b:a;
          p.setXYZ(k,...fn(x,y1+(floor(x)-y1)*Math.floor(k/2)/rows));
        }
        if(van&&moving)section=vanJoint((a+b)/2,s);
        g.computeVertexNormals();add(g,m);
        section='';
      }
    }
    for(const ax of [front,rear]){
      const edge=[[ax+clearance,bottom],...range(49,i=>[ax+clearance*Math.cos(pi*i/48),van&&ax===rear?rearLip(Math.cos(pi*i/48)):radius+clearance*Math.sin(pi*i/48)]),[ax-clearance,bottom]];
      loop(edge.map(([x,y])=>fn(x,y,.009)),van?.012:modern?.014:rto?.046:.027,modern?dark:ro||van?paint:cream,false);
      for(let j=1;j<edge.length;j++){
        const [x,y]=edge[j-1],[u,v]=edge[j];
        const g=new T.PlaneGeometry(1,1),p=g.attributes.position;
        const inside=s*(W-(van&&ax===rear?.047:.48));
        [fn(x,y),fn(u,v),[x,y,inside],[u,v,inside]].forEach((q,i)=>p.setXYZ(i,...q));
        g.computeVertexNormals();add(g,dark);
      }
    }
    for(const fn of [side(s),end(s)]){
      const span=Math.abs(fn(0,belt)[0])>1?W:nose;
      panel(fn,-span,span,lintel,lintel+.02,trim,0,64);
      for(const [y] of bands.slice(1)){
        if(y>radius+clearance)moulding(fn,span,y-.009,y+.009,modern?dark:chrome,.004,64,s>0&&span===nose);
      }
    }
  }
  // Crown follows the same corners and rake as the glazing.
  const perimeter=[];
  for(const s of sides){
    for(let j=0;j<90;j++)perimeter.push([s*nose*(1-j/45),s*W]);
    for(let j=0;j<40;j++)perimeter.push([-s*nose,s*W*(1-j/20)]);
  }
  if(ro){
    add(coachwork('ro_crown'),cream);
    cover.map=cream.map;
    add(coachwork('ro_cover'),cover);
    // The roof sheet has low fittings in 2453 and 23720. Only
    // their exposed caps are modelled, not an opening mechanism.
    for(const x of [-3.76,-.35,3.79]){
      box([x,2.949,0],.272,.031,.326,steel,.014);
      box([x,2.962,0],.261,.015,.317,cover,.007);
    }
    for(const t of sides){
      bar([-4.022,2.813,t*.79],[3.998,2.813,t*.79],.011,steel);
    }
    glass.opacity=.285;
    paint.roughness=.32;
  }else{
    const roof=new T.PlaneGeometry(1,1,perimeter.length,14);
    const rp=roof.attributes.position;
    for(let i=0;i<rp.count;i++){
      const [x,z]=perimeter[i%(perimeter.length)];
      const a=Math.floor(i/(perimeter.length+1))*pi/28;
      const [u,,v]=skin(x,lintel,z);
      const roll=(1-Math.cos(a))*(modern?.135:van?.115:ro?.866:.597);
      const longitudinal=ro&&u<0?1.37*roll:roll;
      rp.setXYZ(i,u*(1-longitudinal/nose),lintel+(top-lintel)*Math.sin(a),v*(1-roll/W));
    }
    roof.computeVertexNormals();add(roof,van?paint:cream);
    const cap=range(perimeter.length,i=>new T.Vector2(rp.getX(rp.count-1-i),rp.getZ(rp.count-1-i)));
    patch(new T.Shape(cap),(x,z)=>[x,top,z],van?paint:cream);
  }
  loop(perimeter.map(([x,z])=>skin(x,lintel,z,.009)),.013*scale,chrome);
  box([0,bottom+.155,0],length-.73,.31,width-1.29,dark);
  if(ro){
    // Leave real stair wells in the deck. The first tread, pitch and
    // nosings are reconstructed, not dimensions from a section drawing.
    const floor=radius+clearance+.034, lip=W-.035, bay=.61;
    const deck=(left,right,z0,z1)=>box([(left+right)/2,floor-.024,(z0+z1)/2],
      right-left,.048,z1-z0,dark);
    // The inside face of the waist is visible from the opposite pavement.
    // Return the lining into the two jambs, leaving the step wells open.
    const lining=mat('saloon lining',0x56504a,.68,.037);
    for(const s of sides){
      moulding(side(s),nose,floor,belt,lining,-.036,66,s>0);
      panel(end(s),-W,W,floor,belt,lining,-.036,22);
      moulding(side(s),nose,belt-.058,belt,steel,-.044,66,s>0);
    }
    for(const pair of doors)for(const station of pair){
      const x=nose-station;
      const jamb=new T.PlaneGeometry(1,1,1,6),pos=jamb.attributes.position;
      for(let i=0;i<pos.count;i++){
        const y=floor+(.5+pos.getY(i))*(belt-floor);
        pos.setXYZ(i,...side(1)(x,y,-.036*(.5+pos.getX(i))));
      }
      jamb.computeVertexNormals();add(jamb,lining);
    }
    // Recessed risers receive less skylight. The rolled lip is exposed
    // to more wear in the centre of each passenger path.
    const riser=mat('recessed riser',0x3e3935,.72,.22);
    const edgeMetal=mat('oxidised nosing',0x615a50,.62,.54);
    const worn=mat('worn tread edge',0x959185,.45,.62);
    let edge=L-.27;
    deck(-edge,edge,-W+.07,lip-bay);
    for(const [a,b] of doors){
      const left=nose-b,right=nose-a,mid=(right+left)/2;
      deck(right,edge,lip-bay,W-.07);
      edge=left;
      for(let j=0;j<3;j++){
        const y=.47+j*(floor-.47)/3,z=lip-j*bay/3;
        box([mid,y-.021,z-bay/6],b-a,.042,bay/3,steel);
        box([mid,y+.096,z-bay/3],b-a,.224,.022,riser);
        box([mid,y-.01,z],b-a,.026,.026,edgeMetal,.006);
        const span=.69-.055*j;
        box([mid+.017*j,y-.002,z+.008],span,.011,.013,worn,.004);
        for(let k=1;k<6;k++)bar([left+.02,y,z-.031*k],[right-.02,y,z-.031*k],.004,dark,6);
      }
      for(const x of [left,right])box([x,.799,lip-bay/2],.024,.766,bay,steel);
    }
    deck(-L+.27,edge,lip-bay,W-.07);
  }else box([0,radius+clearance+.01,0],length-.54,.048,width-.14,dark);
  // Window openings have rubber surrounds, opening lights and solid corner infill.
  function windowBay(fn,a,b,y0,y1,split=false,frame=trim,depth=.006,mullion=0){
    const gap=van?.027:.038, r=van?.055:modern?.038:ro&&a< -3.5?.22:ro?.124:.145;
    const l=a+gap-(a===0?mullion:0),h=b-gap+(b===0?mullion:0),lo=y0+gap,hi=y1-gap;
    const p=(x,y)=>fn(x,y,depth);
    const outline=rounded((l+h)/2,(lo+hi)/2,h-l,hi-lo,r);
    const border=new T.Shape();
    border.moveTo(a,y0);border.lineTo(b,y0);border.lineTo(b,y1);border.lineTo(a,y1);border.closePath();
    border.holes.push(outline);
    patch(border,p,frame);
    // Include all four curved edges. A flat pane behind a rolled pillar
    // can leave an open triangular gap at grazing angles.
    const pane=new T.PlaneGeometry(1,1,24,16), pos=pane.attributes.position;
    for(let i=0;i<pos.count;i++){
      const y=lo+(hi-lo)*(pos.getY(i)+.5);
      const radius=Math.min(r,(h-l)/2,(hi-lo)/2);
      const dy=Math.max(0,radius-Math.min(y-lo,hi-y));
      const margin=radius-Math.sqrt(Math.max(0,radius*radius-dy*dy));
      const x=(l+h)/2+(h-l-2*margin)*pos.getX(i);
      pos.setXYZ(i,...fn(x,y,depth));
    }
    pane.computeVertexNormals();add(pane,glass);
    loop(outline.getPoints(10).map(q=>p(q.x,q.y)),(ro?.012:.019)*scale,dark);
    if(split){
      const y=hi-(hi-lo)*(ro?.164:.255);
      bar(p(l,y),p(h,y),.014,chrome);
      if(ro){
        // Rain deflector over the sliding light, as on the archival side view.
        for(let j=0;j<12;j++){
          const peak=t=>fn(l+.05+(h-l-.1)*t,hi+.015-.028*(2*t-1)**8,.031);
          bar(peak(j/12),peak((j+1)/12),.012,cream);
        }
      }else bar(p((l+h)/2,y),p((l+h)/2,hi),.012,steel);
    }
  }
  function vanJoint(x,s){
    if(x>.84&&x<=nose-.169)return ['Front doors','y',s*1.18,nose-.169,0,s*W].join(':');
    return s>0&&x>=-.368&&x<.84?'Sliding door:slide:-1.09:0:0:1':'';
  }
  // Stations measured aft of the nose. Right side is +Z.

  for(const s of sides){
    const fn=side(s);
    const margin=van?.169:modern?.119:rto?.139:.241, limit=nose-margin;
    for(const t of sides)panel(fn,t===1?limit:-nose,t===1?nose:-limit,sill,lintel,trim,0,12);
    const bays=(a,b,count)=>{
      for(let j=0;j<count;j++){
        const l=a+(b-a)*j/count,h=a+(b-a)*(j+1)/count;
        if(ro){
          panel(fn,l,h,belt,belt+.071,cream,.006,12);
          panel(fn,l,h,lintel-.033,lintel,cream,.006,12);
          windowBay(fn,l,h,belt+.071,lintel-.033,count>=3&&j>0&&(s>0||j<count-1));
        }else windowBay(fn,l,h,belt,lintel,!van&&(modern||j%2===0));
      }
    };
    if(van){
      bays(-limit,-.368,1);
      section=vanJoint(0,s);bays(-.368,.84,1);
      section=vanJoint(1,s);bays(.84,limit,1);section='';
      for(const x of [-1.54,-.011])bar(fn(x,sill,.012),fn(x,lintel,.012),.014,dark);
      for(const x of s>0?[-.368,.84,limit]:[.84,limit]){
        const bottomCut=x<0?.342:.469;
        loop(range(45,i=>fn(x,bottomCut+(sill-bottomCut)*i/44,.015)),.005,dark,false);
      }
      if(s>0)loop([-.368,.84].map(x=>fn(x,.342,.014)),.005,dark,false);
      const lip=[[.84,.469],[.857,.469],
        ...range(35,i=>[front-.446*Math.cos(i*pi/34),.469+.284*Math.sin(i*pi/34)]),
        [limit,.469]];
      loop(lip.map(([x,y])=>fn(x,y,.012)),.005,dark,false);
      for(const x of s>0?[-.248,.961]:[.961]){
        section=vanJoint(x,s);
        bar(fn(x-.065,1.135,.028),fn(x+.065,1.135,.028),.012,chrome);
        box(fn(x,1.13,.01),.15,.036,.021,dark,.009);section='';
      }
      for(const y of [.871,1.175])panel(fn,-nose,nose,y,y+.018,paint,.014,80);
      bar(fn(1.62,sill,.01),fn(1.62,lintel,.01),.012,dark);
    }else if(s<0){
      if(ro){
        // Short cab light, followed by the broader passenger lights.
        bays(-limit,-limit+1.04,1);
        bays(-limit+1.04,limit-.953,6);
        bays(limit-.953,limit,1);
      }else bays(-limit,limit,8);
      const x=front+.68;
      if(ro){
        // IMHD 23720. The cab door steps up over the arch. It is closed
        // and separate from the two powered passenger entrances.
        const aft=limit-.953;
        const jamb=u=>Math.max(.819,radius+Math.sqrt(Math.max(0,.689**2-(u-front)**2)));
        const seam=range(41,i=>{
          const u=aft+(limit-aft)*i/40;
          return fn(u,jamb(u),.012);
        });
        loop([fn(aft,lintel,.012),...seam,fn(limit,lintel-.109,.012)],.005,dark,false);
        for(const y of [.912,1.394,1.973])box(fn(limit,y,.017),.037,.083,.024,steel,.008);
        bar(fn(aft+.032,1.49,.031),fn(aft+.158,1.49,.032),.012,chrome);
        for(let j=1;j<6;j++){
          const u=aft-j*(2*limit-1.993)/6;
          bar(fn(u,low(u)+.015,.007),fn(u,1.543,.007),.003,steel);
        }
      }else if(!modern){
        for(const u of [x,x+.41])bar(fn(u,bottom+.1,.016),fn(u,sill,.016),.007,dark);
        bar(fn(x,bottom+.1,.016),fn(x+.41,bottom+.1,.016),.007,dark);
        bar(fn(x+.07,1.36,.034),fn(x+.24,1.36,.034),.016,chrome);
      }
    }else{
      let cursor=limit;
      for(const [a,b] of doors){
        const l=nose-b,h=nose-a;
        if(karosa&&a===doors[1][0]){
          bays(h,h+.711,1);
          bays(h+.711,cursor,2);
        }else if(cursor-h>.32)bays(h,cursor,a===doors[0][0]?(rto||ro?2:1):trolley?2:ro?3:4);
        else panel(fn,h,cursor,belt,lintel,trim,0,6);
        if(trolley){
          panel(fn,l,h,lintel-.147,lintel,cream,.061,10);
          panel(fn,l+.023,h-.023,lintel-.115,lintel-.086,steel,.069,10);
          for(const x of [l+.077,h-.077]){
            bar([x,.64,W-.148],[x,2.609,W-.148],.018,amber);
          }
          for(let j=0;j<3;j++)box([(l+h)/2,.405+.17*j,W-.092-.128*j],h-l-.052,.051,.175,steel);
          box([(l+h)/2,.46,W-.168],h-l,.164,.04,dark);
          for(const x of [l,h])box([x,.465,W-.047],.036,.235,.195,steel);
          box([(l+h)/2,.393,W-.033],h-l,.017,.104,chrome);
          for(let j=0;j<6;j++)bar([l+.04,.421,W-.015*j],[h-.04,.421,W-.015*j],.003,dark,6);
        }
        const count=ro?4:2;
        for(let j=0;j<count;j++){
          const x=l+(h-l)*j/count,z=l+(h-l)*(j+1)/count;
          // The two inner leaves slide toward their respective jambs.
          // VHC-RO-DATA specifies outward folding on the early four-leaf
          // urban entrances. The later inward pair is a different series.
          section=ro?['Doors','y',j%2?1.41:-1.41,j%2?z:x,0,W+.038,
            j===1?2*(z-x):j===2?-2*(z-x):0].join(':')
            :['Doors','y',j%2?1.31:-1.31,j%2?z:x,0,W].join(':');
          const doorBase=trolley?.532:bottom;
          // Cut the apertures through the skins so the entrance rails remain visible.
          const mid=(x+z)/2;
          const panes=karosa?[[.71,1.18],[1.25,2.66]]:
            trolley?[[1.364,2.542]]:ro?[[1.722,2.43]]:[[1.609,2.432]];
          const strip=(lo,hi)=>{
            for(const [y,m] of bands){
              const next=bands.find(([v])=>v>y)?.[0]??lintel;
              if(Math.min(next,hi)>Math.max(y,lo))
                panel(fn,x+.012,z-.012,Math.max(y,lo),Math.min(next,hi),m,.038,6);
            }
          };
          let level=doorBase;
          for(const [lo,hi] of panes){
            strip(level,lo);
            const pane=rounded(mid,(lo+hi)/2,z-x-.097,hi-lo,ro?.101:.063);
            const surround=rounded(mid,(lo+hi)/2,z-x-.024,hi-lo+.006,.001);
            surround.holes.push(pane);
            patch(surround,(u,v)=>fn(u,v,.04),trolley?paint:cream);
            patch(pane,(u,v)=>fn(u,v,.042),glass);
            loop(pane.getPoints(7).map(q=>fn(q.x,q.y,.05)),.016,dark);
            level=hi;
          }
          strip(level,lintel);
          if(modern)bar(fn(mid-.125,1.18,-.116),fn(mid-.125,2.617,-.116),.017,amber);
          bar(fn(x,bottom,.052),fn(x,lintel,.052),.022,dark);
          section="";
        }
        bar(fn(l,bottom,.031),fn(h,bottom,.031),.021,steel);
        for(const y of [.65,1.19,2.48])box(fn(l,y,.054),.042,.118,.045,steel,.009);
        cursor=l;
      }
      if(cursor+limit>.39)bays(-limit,cursor,Math.max(1,karosa?2:1));
      else panel(fn,-limit,cursor,belt,lintel,trim,0,8);
    }
    const f=end(s), e=W-(modern?.075:van?.084:rto?.029:.074);
    for(const t of sides)panel(f,t===1?e:-W,t===1?W:-e,sill,lintel,trim,0,12);
    if((ro&&s>0)||rto){
      // The outer upper corners fall away towards the A pillars. Wrap both
      // halves into the cheek instead of projecting flat rectangles on it.
      for(const t of sides){
        const half=(u,y,d=0)=>{
          const q=Math.abs(u)/e;
          const rise=clamp((y-sill)/(lintel-sill));
          const arch=(ro?.023+.108*q**3:.085*q**3.5)*rise;
          const lift=(ro?.082-.046*q**2:s>0?.102+.011*q**2:.011*q**2)*(1-rise);
          return f(u,y-arch+lift,d);
        };
        windowBay(half,t<0?-e:0,t<0?0:e,belt,lintel,false,cream,.009,ro?.018:0);
        if(ro){
          // Arched rain shield over each pane, including the turn down
          // at the outer corner in IMHD 26127 and the close-up of 22.
          const brow=(u,h)=>half(t*(.009+1.127*u),
            lintel-.018-.095*u**12-.018*(1-u)**8+.008*h,.008+.048*h);
          const strip=new T.PlaneGeometry(1,1,36,1),v=strip.attributes.position;
          for(let i=0;i<v.count;i++)v.setXYZ(i,...brow(v.getX(i)+.5,v.getY(i)+.5));
          strip.computeVertexNormals();add(strip,cream);
          loop(range(37,i=>brow(i/36,1)),.006,steel,false);
        }
        const a=t<0?-e:0;
        for(const y of [belt,lintel]){
          const rim=new T.PlaneGeometry(1,1,36,1);
          const v=rim.attributes.position;
          for(let j=0;j<v.count;j++){
            const u=a+(v.getX(j)+.5)*e;
            v.setXYZ(j,...(j<37?half(u,y,.009):f(u,y,.009)));
          }
          rim.computeVertexNormals();add(rim,cream);
        }
      }
    }else if(ro&&s<0){
      for(const t of sides)panel(f,t===1?.739:-e,t===1?e:-.739,belt,lintel,cream,0,12);
      panel(f,-.739,.739,belt,belt+.054,cream,0,16);
      panel(f,-.739,.739,lintel-.036,lintel,cream,0,16);
      windowBay(f,-.739,.739,belt+.054,lintel-.036,false,cream,.024);
    }else if(karosa&&s>0){
      // The interurban bus carries a single tall windshield below its roof brow.
      windowBay(f,-e,e,1.502,lintel,false,dark,.032);
      panel(f,-e,e,1.48,1.655,dark,.041,36);
    }else if(van||s<0&&karosa)windowBay(f,-e,e,belt,lintel,false,trim);
    else for(const t of sides)windowBay(f,t<0?-e:0,t<0?0:e,belt,lintel,false,modern?dark:cream);
    const w=van?.55:.88;
    // Follow the glazing along each blade, with a pin through the cowl.
    const fnGlass=(u,y,d)=>end(1)(s*u,y,d);
    const pad=karosa?.052:van?.018:.029;
    const start=ro?(s>0?.496:.719):trolley?(s>0?.818:.216):rto?.83:van?(s>0?.413:.786)*scale:w*.12;
    const pinY=sill+(rto?.129:ro?.078:.041);
    const pin=fnGlass(start,pinY,pad+.015);
    bar(fnGlass(start,pinY,-.005),pin,.022*scale,steel);
    const blade=ro?
      [fnGlass(start+.012*s,sill+.156,pad),fnGlass(start+.392*s,sill+.214,pad)]:trolley?
      [fnGlass(start-.06*s,sill+.078,pad),fnGlass(start-.473*s,sill+.547,pad)]:van?
      [fnGlass(start+.039*s*scale,sill+.086*scale,pad),
        fnGlass(start+.454*s*scale,sill+.501*scale,pad)]:rto?
      [fnGlass(.541,sill+.201,pad),fnGlass(.201,sill+.599,pad)]:
      [fnGlass(w*.57,sill+.09*scale,pad),fnGlass(w*1.15,sill+.35*scale,pad)];
    const hinge=vec(blade[0]).lerp(vec(blade[1]),.51).toArray();
    bar(pin,hinge,.012*scale,dark);
    bar(blade[0],blade[1],.014*scale,dark);
    bar(hinge,[hinge[0]+.015,hinge[1],hinge[2]],.018*scale,steel);
    if(ro){
      // The exposed back of the round mirror faces approaching traffic.
      // The short bent stem and two-bolt shoe are on the front pillar.
      const mount=y=>fnGlass(1.182,y,.022);
      const pivot=mount(1.908);
      bar(mount(1.874),mount(1.942),.021,steel);
      for(const y of [1.883,1.933]){
        bar(mount(y),fnGlass(1.182,y,.043),.009,chrome,6);
      }
      // Both 14 and 67 show rods splayed over the central mullion.
      const foot=[nose-.206,2.56,s*.038];
      const collar=[nose-.178,2.619,s*.089];
      bar(foot,collar,.014,steel);
      bar(collar,[nose-.09,2.861,s*.308],.006,chrome);
      const center=[nose-.106,1.939,s*1.327];
      const axis=vec([1,0,s*(s>0?.46:.214)]).normalize();
      const at=d=>vec(center).addScaledVector(axis,d).toArray();
      const elbow=[pivot[0]+.068,1.938,pivot[2]+s*.077];
      bar(pivot,elbow,.009,steel);
      bar(elbow,at(.026),.0085,chrome);
      bar(at(.015),at(.038),.016,steel,16);
      bar(at(-.009),at(.012),.071,mirrorShell,36);
      bar(at(-.012),at(-.007),.073,chrome,36);
      bar(at(-.014),at(-.011),.066,reflector,36);
    }else{
      // The early microbus and RTO use an upturned stalk at the belt.
      const lowStem=van||rto||(karosa&&s<0);
      const pivotHeight=lowStem?sill-.059:lintel-.086;
      const mount=fn(nose-(modern?.3:van?.564:rto?.728:.49),pivotHeight,.019);
      const arm=[nose-(van?.538:rto?.599:karosa&&s<0?-.028:.193),pivotHeight+(lowStem?.117:-.074),s*(W+.238*scale)];
      const center=arm[1]+(lowStem?.163:-.32)*scale;
      box(mount,.068*scale,.091*scale,.053*scale,steel,.016*scale);
      bar(mount,arm,.015*scale,lowStem?chrome:dark);
      bar(arm,[arm[0],center,arm[2]],.016*scale,lowStem?chrome:dark);
      box([arm[0],center,arm[2]],.078*scale,.355*scale,.184*scale,dark,.033*scale);
      box([arm[0]-.039*scale,center,arm[2]],.009,.31*scale,.15*scale,steel,.004);
    }
    // Wheel, tread grooves, recessed steel rim, ventilation holes and wheel nuts.
    for(const x of [front,rear]){
      const z=s*(W-(van?.159:.188));
      section=wheelId(x,radius,z);
      const at=d=>[x,radius,z+s*d*scale];
      function disk(d,t,r,m){bar(at(d),at(d+t),r*radius,m,48)}
      function torus(d,r,t,m){
        add(new T.TorusGeometry(r*radius,t*radius,10,64),m,at(d));
      }
      const twin=ro&&x===rear;
      for(let j=0;j<5;j++){
        const edge=-.13+j*.052;
        if(!twin)disk(edge,.047,1,tyre);
        else{
          // Closed tread discs would hide the hub inside the outer tyre.
          const path=[[.94,0],[1,0],[1,.047],[.94,.047],[.94,0]];
          add(new T.LatheGeometry(path.map(([r,h])=>new T.Vector2(radius*r,h)),48)
            .rotateX(s*pi/2),tyre,at(edge));
        }
      }
      for(const t of sides)torus(t*.105,.921,.077,tyre);
      // Leave the centre of the rear tyre open for the recessed wheel.
      if(twin){
        const turned=(points,m)=>{
          const profile=points.map(([r,h])=>new T.Vector2(radius*r,h));
          add(new T.LatheGeometry(profile,64).rotateX(s*pi/2),m,at(0));
        };
        disk(-.412,.246,.998,tyre);
        turned([[.57,-.128],[.955,-.128],[.955,.133],[.57,.133],[.57,-.128]],dark);
        turned([[.51,-.102],[.6,-.102],[.606,.144],[.577,.162],
          [.546,.15],[.533,.1],[.525,-.025],[.5,-.071],[.51,-.102]],casting);
        disk(-.124,.044,.536,dark);
        torus(.149,.58,.017,casting);
        torus(-.037,.504,.012,steel);
        // The shallow centre on the front axle and projecting rear barrel
        // read differently in IMHD 23720. The inner contour is estimated.
        turned([[.136,-.089],[.24,-.089],[.222,-.042],[.187,-.008],
          [.164,.128],[.174,.14],[.174,.157],[.136,.157],[.136,-.089]],casting);
        disk(.151,.023,.137,steel);
        disk(.169,.017,.113,casting);
        for(let j=0;j<6;j++){
          const u=pi*j/3-.19;
          const pt=(r,h)=>[x+r*Math.cos(u),radius+r*Math.sin(u),z+s*h];
          add(new RoundedBoxGeometry(.177,.08,.045,2,.011).rotateZ(u),casting,pt(.187,-.048));
          bar(pt(.108,-.026),pt(.248,-.022),.012,casting);
          bar(pt(.25,-.044),pt(.25,.001),.03,casting,8);
          bar(pt(.25,.001),pt(.25,.013),.013,steel,6);
          bar(pt(.083,.155),pt(.083,.168),.009,steel,6);
        }
      }else{
        disk(-.115,.248,.959,dark);
        disk(.131,.019,.604,ro?casting:steel);torus(.15,.576,.03,ro?casting:chrome);
        disk(.15,.012,.484,ro||x===rear?dark:modern?steel:cream);
      }
      torus(.137,.808,.009,dark);torus(.137,.73,.008,dark);
      if(ro&&!twin){
        // Six cast arms and separate clamps on the front wheel of 39 in IMHD 2454.
        const depth=.188;
        disk(.158,depth-.12,.194,casting);
        disk(depth+.037,.012,.128,steel);
        disk(depth+.048,.009,.093,casting);
        torus(.162,.502,.016,casting);
        for(let j=0;j<6;j++){
          const angle=pi*j/3-.19;
          const atRadius=(r,d)=>[x+r*Math.cos(angle),radius+r*Math.sin(angle),z+s*d];
          // Flared cast webs with a raised central rib running to the clamp.
          const web=new RoundedBoxGeometry(.192,.097,.051,3,.012);
          const p=web.attributes.position;
          for(let k=0;k<p.count;k++){
            const t=p.getX(k)/.192+.5;
            p.setY(k,p.getY(k)*(1-.39*Math.sin(t*pi)-.16*t));
            p.setZ(k,p.getZ(k)+s*(depth-.173)*(.5-t));
          }
          web.computeVertexNormals();
          web.rotateZ(angle);
          add(web,casting,atRadius(.153,(depth+.173)/2));
          bar(atRadius(.079,depth+.024),atRadius(.229,.198),.013,casting);
          bar(atRadius(.246,.17),atRadius(.246,.204),.036,casting,8);
          bar(atRadius(.246,.2),atRadius(.246,.21),.014,chrome,6);
          bar(atRadius(.073,depth+.032),atRadius(.073,depth+.044),.01,chrome,6);
        }
      }else if(!ro){
        if(!van&&x===rear){
          disk(-.412,.246,.998,tyre);
          disk(-.448,.037,.581,steel);
          torus(.154,.475,.024,steel);
          disk(.163,.029,.357,dark);
          disk(.193,.033,.235,steel);
          disk(.225,.016,.157,dark);
        }
        disk(.161,.045,x===rear?.313:.24,steel);
        disk(.202,.01,.21,chrome);
        for(let j=0;j<(van?5:10);j++){
          const a=2*pi*j/(van?5:10);
          for(const [r,d,t,m] of [[.429,.16,.049,dark],[.28,.177,.027,chrome]]){
            const p=at(d);
            p[0]+=radius*r*Math.cos(a);p[1]+=radius*r*Math.sin(a);
            bar(p,[p[0],p[1],p[2]+s*.027*scale],radius*t,m,8);
          }
        }
      }
      if(modern&&x===front){
        disk(.212,.014,.175,steel);
        for(let k=0;k<8;k++){
          const p=at(.224);
          p[0]+=.059*Math.cos(pi*k/4);p[1]+=.059*Math.sin(pi*k/4);
          bar(p,[p[0],p[1],p[2]+s*.012],.009,dark,6);
        }
      }
      // Short angled valve stem between studs, rolled lip and retaining ring.
      const stem=at(twin?.064:.144),tip=at(twin?.117:.192);
      stem[0]+=.504*radius;tip[0]+=.484*radius;
      stem[1]+=.132*radius;tip[1]+=.15*radius;
      bar(stem,tip,.008*scale,dark,8);
      torus(.15,.599,.009,steel);
      if(!van&&!twin&&x===rear)torus(.187,.333,.013,steel);
      if(van)add(new T.SphereGeometry(.141,32,12).scale(1,1,.37),chrome,at(.197));
      section='';
      box([x-clearance-.03,bottom-.052,s*(W-.174)],.028,.29*scale,.275*scale,dark);
    }
    if(!van){
      for(const x of [rear-.98,rear+1.03,front-.93]){
        if(s>0&&doors.some(([a,b])=>nose-x>a-.03&&nose-x<b+.03))continue;
        bar(fn(x,bottom+.04,.01),fn(x,1.18,.01),.005,dark);
        box(fn(x+.084,1.103,.017),.091,.036,.02,chrome,.008);
      }
      for(const x of [front-.71,rear-.72,-nose+.32]){
        box(fn(x,1.24,.022),.103,.054,.022,amber,.009);
      }
    }
  }
  if(van){
    for(const s of sides){
      const p=end(-1);
      for(const h of [.776,1.106]){
        bar(p(s*.617,h,.021),p(s*.617,h+.063,.021),.017,chrome);
        bar(p(s*.626,h+.02,.024),p(s*.683,h+.02,.024),.01,steel);
      }
    }
  }
  // Short exhaust tail, recessed tread and flaps behind each rear wheel.
  if(!trolley){
    const pipe=[-nose+.465,bottom-.027,-W*.55];
    bar(pipe,[-nose-.023,bottom-.05,-W*.55],.041*scale,steel);
    bar(pipe,[-nose+.535,bottom+.11,-W*.55],.041*scale,steel);
    bar([-nose+.535,bottom+.11,-W*.55],[-nose+.638,bottom+.11,0],.045*scale,dark);
    bar([-nose-.023,bottom-.05,-W*.55],[-nose-.026,bottom-.05,-W*.55],.032*scale,dark);
  }
  for(const x of [rear,front])bar([x,radius,-W+.14],[x,radius,W-.14],.095*scale,dark);
  // VHC-RO-DATA. One urban 2 + 1 arrangement. Double seats follow
  // the uninterrupted side. The two wells break the single row.
  if(ro){
    const cushion=mat('urban passenger squab',0x553e32,.63,.018);
    const backrest=mat('padded backrest',0x49372d,.54,.024);
    const piping=mat('seat binding',0x322820,.48,.05);
    const frame=mat('interior tubing',0x676560,.385,.419);
    const floor=radius+clearance+.034;
    function citySeat(x,z,crew=false,dir=1){
      const y=floor+(crew?.441:.388), h=crew?.456:.355;
      // A shallow dished back and a separate rolled upper edge. Upholstery
      // and frame dimensions are estimates, including the spacing at each end.
      const at=(dx,dy,dz)=>[x+dir*dx,y+dy,z+dz];
      box(at(0,0,0),.416,.108,.422,crew?interior:cushion,.051);
      const shell=new RoundedBoxGeometry(.077,h,.419,3,.032);
      const pos=shell.attributes.position;
      for(let i=0;i<pos.count;i++){
        const v=pos.getY(i)/h+.5;
        pos.setX(i,dir*(pos.getX(i)-.071*v+.036*(pos.getZ(i)/.21)**2));
      }
      shell.computeVertexNormals();
      add(shell,backrest,at(-.175,.046+h/2,0));
      for(const side of sides){
        const d=side*.179;
        bar(at(-.203,-.044,d),at(-.259,h+.022,d),.012,frame);
        bar(at(-.147,.048,d),at(.158,.048,d),.004,piping,6);
      }
      bar(at(-.259,h+.021,-.18),at(-.259,h+.021,.18),.013,frame);
      // Low bright hoops just above the squabs in the driver-side crop
      // of 23720. Fit one aisle grip to each bank of transverse seats.
      if(!crew&&z>-.7){
        const hoop=range(15,i=>at(-.261,h+.021+.119*Math.sin(pi*i/14),.155*Math.cos(pi*i/14)));
        loop(hoop,.014,chrome,false);
      }
      bar(at(-.178,-.064,0),at(.162,-.064,0),.022,frame);
      bar([x,floor,z],at(0,-.059,0),.027,frame);
    }
    for(let row=0;row<9;row++){
      const x=3.15-.921*row;
      for(const z of [-.948,-.509])citySeat(x,z);
      bar([x,1.507,-1.14],[x,1.507,-.315],.018,frame);
    }
    for(const x of [3.29,.974,.146,-.682,-1.51,-4.373])citySeat(x,.928);
    citySeat(nose-1.09,-W*.55,true);
    // Rear boarding station faces the second stair, outside the leaf sweep.
    citySeat(-2.087,.919,true,-1);
    box([-2.385,1.863,.904],.174,.047,.507,backrest,.019);
    for(const z of [.706,1.103])bar([-2.37,floor,z],[-2.37,1.844,z],.015,frame);
    for(const x of [-3.94,-2.39,1.33,2.877]){
      bar([x,floor,.553],[x,lintel-.19,.553],.016,frame);
    }
    for(const x of [-3.37,-1.61,.21,2.044]){
      bar([x,floor,-.266],[x,lintel-.19,-.266],.016,frame);
    }
    for(const z of [-.266,.553])bar([-4.31,lintel-.19,z],[3.81,lintel-.19,z],.017,frame);
    // Lampholders under the crown. The archive names incandescent
    // fixtures but gives no spacing. Keep the daylight fittings unlit.
    const bowl=mat('ceiling opal glass',0xd6d0bb,.33,.018);
    for(const x of [-3.53,-2.14,-.75,.64,2.03,3.42]){
      bar([x,2.886,0],[x,2.932,0],.111,frame,32);
      add(new T.SphereGeometry(.096,24,12).scale(1,.43,1),bowl,[x,2.889,0]);
    }
    // Narrow anti-slip wooden gratings on the linoleum at both landings.
    const tread=mat('landing slats',0x795838,.74,.01);
    for(const [a,b] of doors)for(let j=0;j<8;j++){
      box([nose-(a+b)/2,floor+.008,.037+j*.073],b-a-.046,.016,.061,tread,.004);
    }
  }
  if(!ro)for(const s of sides){
    for(let i=0;i<(van?3:11);i++){
      const x=van?1.19-i*1.065:nose-1.11-i*.859;
      if(s>0&&doors.some(([a,b])=>nose-x>a-.36&&nose-x<b+.22))continue;
      const z=s*(van?.455:.727), y=van?.948:1.44;
      const pair=karosa&&i>0, bw=pair?.368:van||i===0?.456:.762;
      for(const center of pair?[z-.193,z+.193]:[z]){
        const rise=(karosa?.511:van?.438:.417)+.013*Math.sin(7*x+center);
        const recline=karosa?.157:van?.102:.058;
        const back=new RoundedBoxGeometry(.105,rise,bw,2,.045);
        back.rotateZ(recline);
        add(back,interior,[x-.184,y+.043+rise/2,center]);
        box([x,y,center],.422,.112,bw,interior,.048);
        const crown=x-.184-recline*rise/2;
        // Stitched seat edge and twin frame tubes behind the backrest.
        for(const q of sides){
          const z=center+q*(bw/2-.039);
          bar([x-.187,y+.047,z],[x+.179,y+.047,z],.006,interior);
          bar([x-.224,y-.041,z],[crown-.043,y+rise-.01,z],.013,steel);
        }
        if(i===0||karosa){
          for(const d of [-.082,.082])bar([crown,y+rise,center+d],[crown,y+rise+.106,center+d],.009,steel);
          box([crown,y+rise+.127,center],.117,.124,.29,interior,.053);
        }else if(!van){
          const grip=range(13,j=>[crown,y+rise+.029+.081*Math.sin(j*pi/12),center+.149*Math.cos(j*pi/12)]);
          loop(grip,.011,steel,false);
        }
      }
      if(!van)bar([x,y-.086,z],[x,1.09,z],.038,steel);
    }
    if(!van){
      bar([-nose+.49,lintel-.19,s*.51],[nose-.52,lintel-.19,s*.51],.018,steel);
      for(const x of [rear,front,0])bar([x,1.14,s*.51],[x,lintel,s*.51],.018,steel);
    }
  }
  box([nose-.43,sill-.097,0],.42,.21,width-.52,dark,.062);
  add(new T.TorusGeometry(.188*scale,.016,8,36).rotateX(1.01),dark,[nose-.705,sill+.046,-W*.55]);
  function face(s,z,y,w,h,r,m,d=.024){
    patch(rounded(z,y,w,h,r),(x,v)=>end(s)(x,v,d),m);
  }
  // Cab instruments, split sun visors and grab rails behind the screen.
  const vinyl=mat('instrument cowl',0x292a26,.52,.02);
  const driver=-W*.55;
  const steering=[nose-.705,sill+.046,driver];
  bar([nose-.48,sill-.269,driver],steering,.031*scale,steel);
  for(let j=0;j<3;j++){
    const a=pi*(2*j/3+.5);
    const d=.186*scale;
    bar(steering,[steering[0]+d*Math.cos(a),steering[1]+d*Math.sin(a)*.532,driver+d*Math.sin(a)*.847],.009*scale,dark);
  }
  box([nose-.48,sill+.032,driver],.276*scale,.108*scale,.509*scale,vinyl,.046*scale);
  for(const t of sides){
    box([nose-(van?.521:.398),lintel-.061,t*W*.43],.052,.118*scale,.59*scale,vinyl,.018);
    if(!van){
      for(let j=0;j<9;j++){
        const x=ro?-4.25+j*1.001:rear-1.43+j*.968;
        if(t>0&&doors.some(([a,b])=>nose-x>a-.16&&nose-x<b+.16))continue;
        const grip=ro?(t<0?-.266:.553):t*.509;
        bar([x,ro?2.838:lintel-.032,t*.727],[x,lintel-.182,grip],.013,chrome);
        if(karosa)box([x,lintel-.19,t*.819],.958,.036,.572,steel,.014);
      }
    }
  }
  if(!van){
    for(const [a,b] of doors){
      for(const x of [nose-a-.084,nose-b+.084]){
        const rail=modern?amber:chrome;
        bar([x,.918,W-.29],[x,lintel-.137,W-.29],.02,rail);
        bar([x,lintel-.14,W-.29],[x,lintel-.14,W-.056],.017,rail);
        bar([x,1.126,W-.29],[x,1.126,W-.053],.02,rail);
        for(const y of [1.24,2.23])bar([x,y,W-.29],[x,y+.052,W-.29],.025,dark);
      }
    }
  }
  // Small period-style destination blinds and model lettering, drawn as relief.
  const glyph={
    A:'25755',B:'65656',J:'11152',D:'65556',E:'74747',I:'72227',K:'55655',O:'25552',
    R:'65655',S:'74617',V:'55552',Z:'71247',0:'75557',1:'26227',2:'71747',3:'71717',
    4:'55711',5:'74717',6:'74757',7:'71111',8:'75757',9:'75717','-':'00700'
  };
  const plateOffset=rto?0:.014;
  function letters(text,s,y,size,m,d,offset=0){
    for(const [i,c] of [...text].entries()){
      const pattern=glyph[c];
      if(!pattern)continue;
      for(let j=0;j<5;j++)for(let k=0;k<3;k++){
        if(Number(pattern[j])&(4>>k)){
          const z=offset-((i-(text.length-1)/2)*4+k-1)*size*s;
          box(d===0?[s*(L+plateOffset+.001),y+(2-j)*size,z]:end(s)(z,y+(2-j)*size,d),.004,size*1.015,size*1.015,m);
        }
      }
    }
  }
  for(const s of sides){
    const y=bottom+.109*scale;
    if(!rto)box([s*(L-.065),y,0],.13,(karosa?.225:.174)*scale,width-.135,karosa?paint:trolley?dark:chrome,.055*scale);
    else box([s*(L-.057),y,0],.102,.155,.546,steel,.03);
    if(!modern&&!rto)box([s*(L-.012),y,0],.021,.038,width-.202,dark,.009);
    const py=s<0&&(karosa||rto)?1.003:van?(s>0?.352:.451):y+.028;
    if(van&&s<0)box([-L+.028,py,0],.063,.073,.287,steel,.005);
    if(karosa&&s<0)box([-L+.021,py,0],.046,.112,.438,steel,.005);
    box([s*(L+plateOffset-.008),py,0],.014,.136*scale,.482*scale,modern?white:cream,.006);
    letters(van?'BJ 1203':ro?'BJ 7060':rto?'BJ 7061':karosa?'BJ 0734':'BJ 1414',s,py,.0145*scale,dark,0);
    // The front and rear lights are built together, once per flank.
    if(s<0)continue;
    for(const t of sides){
      const z=t*(van?.617:trolley?.843:karosa?.946:ro?.84:.966),h=van?.625:modern?.831:ro?.828:.801;
      const round=!trolley;
      const w=karosa?.208:ro?.202:round?.261*scale:.32;
      if(round){
        // A recessed reflector, filament shield and vertically fluted lens.
        const r=van?.088:karosa?.098:ro?.094:.119;
        const pole=end(1)(z,h,0), x=van?nose+.039:karosa?nose+.068:pole[0]+(rto?.047:.076);
        const axis=vec([1,0,rto?t*.31:0]).normalize();
        const at=(u,v,d)=>[x+d*axis.x-u*axis.z,h+v,pole[2]+d*axis.z+u*axis.x];
        bar(at(0,0,-.128),at(0,0,-.031),r+.023,dark,40);
        for(const [size,d,m] of [[.016,-.018,dark],[.01,-.003,chrome]]){
          loop(range(48,j=>at((r+.006)*Math.cos(j*pi/24),(r+.006)*Math.sin(j*pi/24),d)),size,m);
        }
        for(const m of [reflector,diffuser]){
          const surface=new T.BufferGeometry();
          const rings=10,points=[],indices=[];
          for(let j=0;j<=rings;j++)for(let k=0;k<(j?48:1);k++){
            const f=j/rings,u=r*f*Math.cos(k*pi/24),v=r*f*Math.sin(k*pi/24);
            const d=m===reflector?-.029+.026*f*f:.017*(1-f*f)+.0016*Math.cos(u*520);
            points.push(vec(at(u,v,d)));
            if(!j)continue;
            const base=1+48*(j-1),a=base+k,b=base+(k+1)%48;
            if(j===1)indices.push(0,a,b);
            else indices.push(a-48,a,b,a-48,b,b-48);
          }
          surface.setFromPoints(points);
          surface.setIndex(indices);
          surface.setAttribute('uv',new T.BufferAttribute(new Float32Array(points.length*2),2));
          surface.computeVertexNormals();
          add(surface,m);
        }
        add(new T.SphereGeometry(.019,14,8),lamp,at(0,0,-.013));
      }else{
        // Recess the lenses into the raised 14Tr front pressing.
        if(t>0){
          face(1,0,.872,2.26,.412,.057,paint,.029);
          face(1,0,.872,2.206,.369,.048,cream,.032);
          face(1,0,.487,1.256,.126,.014,dark,.046);
        }
        face(1,z,h,w+.045,w*.51+.045,.041,dark,.033);
        face(1,z,h,w,w*.52,.025,chrome,.043);
        face(1,z,h,w-.037,w*.52-.037,.02,lamp,.054);
        for(let i=-6;i<=6;i++){
          const u=z+i*w*.058,dy=.165*w;
          bar(end(1)(u,h-dy,.059),end(1)(u,h+dy,.059),.002,chrome,5);
        }
      }
      if(rto||van){
        const z=t*(rto?1.116:.739), y=rto?1.073:.506;
        const mount=end(1)(z,y,.036), axis=vec([.78,0,t*.626]).normalize();
        const tip=d=>vec(mount).addScaledVector(axis,d*scale).toArray();
        bar(tip(-.023),tip(.01),.081*scale,chrome,32);
        add(new T.SphereGeometry(.071*scale,32,16).scale(1,rto?1.34:1,1),amber,tip(.008));
      }else if(ro){
        face(1,z,1.126,.084,.182,.04,chrome,.043);
        face(1,z,1.126,.058,.154,.028,amber,.051);
      }
      if(trolley){
        const f=end(1);
        panel(f,t>0?1.062:-1.175,t>0?1.175:-1.062,1.435,2.734,glass,.028,8);
        bar(f(t*1.062,1.421,.033),f(t*1.062,2.74,.033),.019,dark);
        face(1,t*.515,.475,.057,.157,.005,dark,.054);
        face(1,t*1.046,.823,.062,.151,.013,amber,.056);
        face(1,t*1.046,.825,.059,.009,.003,chrome,.063);
        face(1,t*.794,.485,.226,.101,.021,dark,.086);
        face(1,t*.794,.485,.184,.072,.015,lamp,.095);
      }
      const v=t*(W-(van?.157:.223));
      if(trolley){
        for(const z of [t*.762,t*.989]){
          face(-1,z,.802,.194,.214,.016,dark,.034);
          face(-1,z,.847,.159,.069,.012,z*t>.8?amber:lamp,.046);
          face(-1,z,.753,.159,.084,.012,red,.046);
        }
      }else{
      face(-1,v,rto?.931:h,.174*scale,.416*scale,.058,dark,.032);
      for(let j=-1;j<=1;j++){
        face(-1,v,(rto?.931:h)+j*.13*scale,.144*scale,.117*scale,.023,j===1?amber:j===0?red:lamp,.044);
      }
      }
      if(!van)for(const q of ro?[-1]:sides)face(q,t*.936,lintel+.008,.128,.069,.024,q>0?amber:red,.036);
    }
  }
  const gy=van?.621:karosa?1.218:trolley?1.021:ro?1.013:.991;
  const gw=van?.977:trolley?.335:karosa?1.53:ro?.897:1.214;
  const gh=van?.197:trolley?.104:karosa?.207:ro?.768:.652;
  const gr=rto?.263:van?.076:.045;
  if(!van)face(1,0,gy,gw+.059,gh+.059,gr+.024,chrome,trolley?.036:.025);
  face(1,0,gy,gw,gh,gr,dark,.039);
  if(ro||rto||van){
    // Ten separate blade pairs on the visible core in IMHD 26127.
    const rows=ro?10:11;
    for(let i=0;i<rows;i++){
      const y=gy+(i-(rows-1)/2)*gh/(rows+1);
      const a=Math.max(0,Math.abs(y-gy)-gh/2+gr);
      const z=gw/2-gr+Math.sqrt(Math.max(0,gr*gr-a*a));
      if(ro){
        // Blades terminate separately either side of the three centre ribs.
        for(const t of sides){
          box([nose+.063,y,t*(z+.071)/2],.041,.016,z-.071,chrome,.007);
          box([nose+.046,y-.013,t*(z+.071)/2],.013,.011,z-.071,steel);
        }
      }else bar(end(1)(-z,y,.054),end(1)(z,y,.054),van?.0045:.009,ro||rto?chrome:dark);
    }
    if(ro)box([nose+.063,gy,0],.041,gh,.123,dark);
    if(rto)for(let j=-5;j<=5;j++){
      const z=j*.1;
      bar(end(1)(z,gy-.287,.058),end(1)(z,gy+.287,.058),.009,chrome);
    }
    if(ro){
      face(1,0,1.478,.576,.131,.02,steel,.028);
      face(1,0,1.478,.562,.117,.012,paint,.037);
      // Raised script on the narrow plate in IMHD 23011. Dimensions
      // here describe the visible strokes, not a factory type specimen.
      const stroke=(i,points)=>loop(points.map(([x,y])=>
        end(1)((2-i)*.085-x*.058,1.472+y*.078,.054)),.0055,chrome,false);
      stroke(0,[[.44,.35],[.27,.5],[-.27,.5],[-.47,.36],[-.47,.16],[-.31,.05],[.31,-.05],[.47,-.16],[.47,-.36],[.27,-.5],[-.27,-.5],[-.47,-.35]]);
      stroke(0,[[-.28,.74],[0,.62],[.28,.74]]);
      stroke(1,[[-.44,.5],[-.44,-.5]]);
      stroke(1,[[.46,.5],[-.44,-.09]]);
      stroke(1,[[-.18,.07],[.47,-.5]]);
      stroke(2,range(25,j=>[.47*Math.sin(j*pi/12),.5*Math.cos(j*pi/12)]));
      stroke(3,[[-.43,-.5],[-.43,.5],[.06,.5],[.32,.41],[.46,.23],[.46,-.23],[.32,-.41],[.06,-.5],[-.43,-.5]]);
      stroke(4,[[-.51,-.5],[0,.5],[.51,-.5]]);
      stroke(4,[[-.32,-.15],[.32,-.15]]);
      // Rolled seam at the colour break and fasteners at the panel joints.
      const edge=end(1);
      loop(range(57,i=>edge((i-28)*W/28,1.552,.018)),.009,steel,false);
      for(const side of sides){
        for(const z of [.29,.617,.92])add(new T.SphereGeometry(.011,10,6),chrome,edge(side*z,1.551,.024));
        const handle=range(17,i=>edge(side*(.743+.012*i),1.424+.009*Math.sin(i*pi/16),.034+.027*Math.sin(i*pi/16)));
        loop(handle,.012,chrome,false);
        for(const i of [0,16])bar(edge(side*(.743+.012*i),1.424,.011),handle[i],.015,steel);
      }
      box([nose+.088,1.015,0],.013,.694,.014,chrome,.005);
      for(const t of sides){
        for(let j=0;j<7;j++)bar([nose+.062,.688,t*(.046+.065*j)],[nose+.062,1.344,t*(.046+.065*j)],.005,steel);
        box([nose+.088,1.015,t*.043],.013,.694,.014,chrome,.005);
      }
    }else if(rto){
      const motif=range(31,j=>end(1)((j-15)*.012,1.435+.022*Math.cos(j*pi/15),.042));
      loop(motif,.009,chrome,false);
      face(1,0,1.45,.052,.052,.025,chrome,.047);
    }
  }else{
    if(karosa){
      for(const t of sides){
        const x=nose+.046;
        box([x,.448,t*.762],.022,.091,.315,dark,.014);
        box([x+.008,.448,t*.762],.022,.056,.26,steel,.012);
        for(let j=0;j<5;j++)box([x+.02,.448,t*.762+.045*(j-2)],.006,.059,.016,dark);
        box([x,.452,t*1.151],.03,.193,.06,dark,.015);
        // Stamped corner irons with bolts on the blue front rail.
        for(const z of [t*.364,t*1.036])bar([x,.477,z],[x+.018,.477,z],.019,chrome,6);
      }
      for(let i=-16;i<=16;i++)box([nose+.047,gy,i*.043],.015,.195,.011,paint);
      face(1,0,.829,2.274,.366,.027,dark,.021);
      for(let i=-3;i<=3;i++)face(1,0,.83+i*.042,1.386,.009,.003,steel,.032);
    }else letters('SKODA',1,gy,.011,chrome,.049);
    const signHeight=trolley?lintel+.075:lintel-.176;
    face(1,0,signHeight,trolley?.803:1.566,trolley?.159:.226,.025,dark,.044);
    letters(trolley?'14':'BARDEJOV',1,signHeight,trolley?.019:.025,cream,.063);
    if(karosa){
      for(const t of sides){
        face(1,t*.545,.819,.157,.157,.074,chrome,.048);
        face(1,t*.545,.819,.114,.114,.056,lamp,.053);
        face(1,t*.871,.314,.168,.092,.019,chrome,.018);
        face(1,t*.871,.314,.13,.068,.013,lamp,.026);
        face(1,t*1.052,1.194,.079,.163,.016,amber,.043);
      }
      face(1,0,.813,.741,.303,.021,paint,.048);
      face(1,0,.813,.399,.195,.013,dark,.055);
      face(1,0,.813,.358,.16,.01,paint,.06);
      face(1,0,1.217,1.842,.343,.019,paint,.009);
      face(1,.617,1.257,.485,.14,.018,dark,.063);
      for(let j=0;j<5;j++)face(1,.617,1.21+j*.021,.45,.006,.002,steel,.071);
    }
    if(karosa){
      panel(end(-1),-W,W,.609,1.242,cream,.012,44);
      const lid=rounded(0,1.002,1.568,.671,.041);
      patch(lid,(z,y)=>end(-1)(z,y,.023),cream);
      loop(lid.getPoints(8).map(q=>end(-1)(q.x,q.y,.027)),.009,dark);
      for(const t of sides){
        face(-1,t*.527,1.337,.158,.034,.006,steel,.036);
        face(-1,t*.684,.734,.037,.037,.017,chrome,.035);
      }
      for(const t of sides){
        const fn=side(t);
        for(let j=0;j<2;j++)panel(fn,-nose+.627,-nose+2.162-j*.184,1.304-j*.19,1.365-j*.19,paint,.023,16);
      }
    }
  }
  if(rto){
    face(1,0,2.655,1.064,.184,.067,steel,.044);
    face(1,0,2.655,1.015,.155,.066,dark,.058);
    letters('ZBOROV',1,2.655,.019,cream,.072);
  }
  if(van){
    // Dolní Kalná 4810 shows a black horizontal grille, offset name
    // strip and independent selective-yellow auxiliary lamps.
    face(1,0,.622,1.468,.283,.129,paint,.025);
    face(1,0,.622,1.399,.208,.101,dark,.03);
    loop(range(37,i=>end(1)((i-18)*.036,.766-.012*((i-18)/18)**4,.035)),.01,paint,false);
    for(const t of sides)face(-1,t*.138,.952,.033,.058,.008,chrome,.021);
    const yellow=mat('fog lamp glass',0xf4c62e,.173,.28);
    for(const s of sides){
      const z=s*.377;
      bar([nose+.013,.497,z],[nose+.088,.497,z],.059,chrome,28);
      add(new T.SphereGeometry(.052,24,16).scale(.43,1,1),yellow,[nose+.087,.497,z]);
      bar([nose+.066,.405,z],[nose+.066,.464,z],.011,steel);
    }
    face(1,-.313,.636,.306,.042,.006,steel,.064);
    face(1,-.313,.636,.292,.034,.004,dark,.068);
    letters('SKODA 1203',1,.636,.0056,cream,.072,-.313);
    for(const y of [.791,.868,1.129])panel(end(1),-W,W,y,y+.019,paint,.013,40);
    // Rolled sun visor above the front seal and a recessed bonnet seam.
    panel(end(1),-.759,.759,lintel-.017,lintel+.037,paint,.068,42);
    for(const y of [lintel-.017,lintel+.037]){
      const brim=new T.PlaneGeometry(1,1,42,1);
      const p=brim.attributes.position;
      for(let j=0;j<p.count;j++)p.setXYZ(j,...end(1)(p.getX(j)*1.518,y,j<43?.068:-.009));
      brim.computeVertexNormals();add(brim,paint);
    }
    for(const t of sides){
      const cap=new T.PlaneGeometry(1,1),v=cap.attributes.position;
      for(let i=0;i<4;i++)v.setXYZ(i,...end(1)(t*.759,lintel+(i<2?.037:-.017),i%2?.068:-.009));
      cap.computeVertexNormals();add(cap,paint);
    }
    loop(range(38,i=>end(1)(-.629+i*.034,1.127,.017)),.005,dark,false);
    for(const t of sides){

      // Wrap the ends of the bright bumper around both front corners.
      const curve=range(18,i=>end(1)(t*(.46+i*.025),.385,.076));
      loop(curve,.044,chrome,false);
      loop(curve.map(([x,y,z])=>[x+.042,y,z+t*.016]),.009,dark,false);
    }
    face(-1,0,.76,.52,.045,.01,chrome,.026);
    for(const t of sides)bar(end(-1)(t*.744,.47,.019),end(-1)(t*.744,1.215,.019),.005,dark);
  }
  if(trolley){
    const matContact=mat('contact strip',0x80614a,.37,.55);
    box([.16,3.075,0],4.05,.217,1.23,steel,.056);
    for(const s of sides){
      for(let j=0;j<28;j++)box([-1.52+j*.126,3.09,s*.619],.076,.119,.012,dark);
      for(const x of [-3.81,-.99,.19]){
        box([x,2.946,s*.365],.337,.057,.256,steel,.014);
        bar([x,2.958,s*.365],[x,3.323,s*.365],.054,dark);
        if(x< -3){
          box([x,3.286,s*.398],.153,.061,.164,steel,.009);
          for(const dz of [-.063,.063])bar([x,3.288,s*.398+dz],[x,3.393,s*.398+dz],.014,steel);
        }
        for(let j=0;j<4;j++)bar([x,3.066+j*.044,s*.365],[x,3.08+j*.044,s*.365],.084,steel);
      }
      bar([.21,3.272,s*.364],[-5.45,3.365,s*.446],.032,cream);
      bar([.12,3.274,s*.364],[-1.32,3.3,s*.386],.058,dark);
      // Swivelling collector shoe, pivot, copper insert and sprung heel.
      const z=s*.446;
      bar([-5.403,3.347,z-.056],[-5.403,3.347,z+.056],.037,steel,16);
      box([-5.448,3.382,z],.368,.041,.073,dark,.014);
      for(const dz of [-.032,.032]){
        bar([-5.618,3.391,z+dz],[-5.299,3.391,z+dz],.012,steel);
        bar([-5.618,3.39,z+dz],[-5.656,3.353,z+dz],.009,steel);
      }
      box([-5.453,3.403,z],.283,.014,.044,matContact);
      bar([-5.515,3.344,z],[-5.434,3.378,z],.019,dark);
      const spring=new T.CatmullRomCurve3(range(109,i=>[-.127-i*.009,3.277+.054*Math.cos(pi*i/3),s*.36+.054*Math.sin(pi*i/3)]).map(vec));
      add(new T.TubeGeometry(spring,180,.009,6),steel);
      bar([-5.509,3.359,s*.446],[-5.708,2.32,s*.446],.009,dark);
      bar([-5.708,2.32,s*.446],[-5.708,1.124,s*.446],.009,dark);
      bar([-5.584,1.128,s*.446],[-5.733,1.128,s*.446],.128,steel,24);
      bar([-5.733,1.128,z],[-5.735,1.128,z],.093,dark,24);
      for(let i=0;i<6;i++){
        const p=[-5.727,1.128+.106*Math.sin(pi*i/3),z+.106*Math.cos(pi*i/3)];
        bar(p,[p[0]-.009,p[1],p[2]],.009,chrome,6);
      }
    }
  }else{
    for(const x of van||ro?[]:karosa?[3.26,.87,-1.54,-3.79]:[front-.4,rear+.5]){
      const rise=height-top;
      box([x,top+.001,0],.841,.022,.852,dark,.011);
      box([x,top+rise*.45,0],.724,rise*.89,.723,steel,.008);
      box([x,height-.009,0],.792,.018,.822,cream,.008);
      if(karosa)for(let j=0;j<8;j++)for(const t of sides){
        box([x-.303+j*.086,top+.05,t*.369],.012,.078,.014,cream,.003);
        box([x+t*.366,top+.05,-.31+j*.086],.014,.078,.012,cream,.003);
      }
    }
  }
  if(rto){
    for(const t of sides){
      face(1,t*.697,1.391,.131,.137,.008,paint,.037);
      for(const s of sides)loop(range(12,i=>end(s)(t*(.422+i*.049),.58,.079)),.014,paint,false);
    }
  }
  if(ro||rto){
    const hitch=ro?.26:.29;
    bar([-L+.21,.423,0],[-L-hitch+.076,.423,0],.053,dark);
    add(new T.TorusGeometry(.055,.021,8,32).rotateX(pi/2),steel,[-L-hitch+.076,.423,0]);
    for(const t of sides){
      bar([-L+.391,.42,t*.312],[-L-.032,.429,0],.034,steel);
      // Articulated chrome corner bumpers wrap around the nose.
      for(const s of sides){
        const pts=range(22,i=>i<12?end(s)(t*(.33+(W-.33)*i/11),.592,rto?.009:.056):
          side(t)(s*(nose-.45*(i-11)/10),.592,rto?.009:.056));
        loop(pts,rto?.068:.054,rto?cream:chrome,false);
        if(!rto)loop(pts.map(([x,y,z])=>[x+s*.031,y,z+t*.042]),.013,dark,false);
      }
    }
  }
  for(const s of sides){
    const fn=side(s);
    if(!van){
      // Underfloor inspection hatches and the side flash follow the sill.
      for(const y of [sill-.068,sill-.098])moulding(fn,nose,y,y+.012,chrome,.015,92,s>0);
      for(let i=0;i<3;i++){
        const x=rear+1.308+i*1.285;
        if(s>0&&doors.some(([a,b])=>nose-x>a-.66&&nose-x<b+.66))continue;
        const outline=rounded(x,.756,1.23,.561,.037);
        loop(outline.getPoints(4).map(q=>fn(q.x,q.y,.008)),ro?.0025:.005,dark);
        box(fn(x,.944,.012),.159,.051,.019,steel,.009);
        box(fn(x,.94,.021),.136,.024,.009,dark);
      }
      if(karosa)for(let i=0;i<10;i++)panel(fn,-nose+.18,-nose+.677,1.18+i*.029,1.194+i*.029,dark,.014,5);
      for(const x of [rear,front]){
        const q=range(40,i=>fn(x+(clearance+.067)*Math.cos(pi*i/39),radius+(clearance+.067)*Math.sin(pi*i/39),.012));
        loop(q,.008,modern?steel:chrome,false);
      }
    }
    if(van){
      // Rolled wheel lip and bright headlamp bridge on the early microbus.
      bar(fn(-.338,1.218,.017),fn(.815,1.218,.017),.006,chrome);
      for(const x of [front]){
        const q=range(40,i=>fn(x+(clearance+.033)*Math.cos(pi*i/39),radius+(clearance+.033)*Math.sin(pi*i/39),.016));
        loop(q,.011,paint,false);
      }
      for(let i=0;i<9;i++)panel(fn,-nose+.07,-nose+.175,1.245+i*.049,1.265+i*.049,dark,.015,5);
    }
  }
  // Rear engine access panels, van tailgate and seal. Retain door-side asymmetry.
  const hatch=rounded(0,van?.881:.998,van?1.49:1.567,van?.706:.674,.055);
  if(van||karosa){
  if(van)loop(hatch.getPoints(9).map(q=>end(-1)(q.x,q.y,.014)),.007,dark);
  face(-1,0,van?.952:1.261,.259,.037,.012,chrome,.021);
  }
  if(rto){
    panel(end(-1),-W,W,.688,1.405,paint,.018,60);
    face(-1,0,2.655,.951,.172,.044,steel,.059);
    face(-1,0,2.655,.903,.142,.044,cream,.068);
    letters('ZBOROV',-1,2.655,.016,dark,.08);
    letters('SKODA',-1,1.244,.015,chrome,.052);
  }
  if(trolley){
    for(const t of sides){
      bar(end(-1)(t*.059,2.07,.036),end(-1)(t*1.065,2.07,.036),.017,steel);
      bar([-5.728,1.127,t*.446],[-5.736,1.127,t*.446],.069,chrome,32);
      for(const z of [t*.446]){
        add(new T.TorusGeometry(.112,.009,8,36).rotateY(pi/2),chrome,[-5.729,1.127,z]);
        bar([-5.684,1.127,z],[-5.738,1.127,z],.049,dark,20);
      }
      for(let i=0;i<6;i++){
        const y=1.127+.088*Math.sin(i*pi/3),z=t*.446+.088*Math.cos(i*pi/3);
        bar([-5.728,y,z],[-5.738,y,z],.011,dark,6);
      }
    }
  }
  if(karosa||trolley){
    for(const s of sides){
      const fn=side(s);
      for(let j=0;j<9;j++){
        panel(fn,-nose+.13,-nose+.589,1.13+j*.033,1.15+j*.033,dark,.017,6);
      }
    }
  }
  // Early urban RO. Roll the front back above the bumper and ease the
  // rake into the roof. Both urban pictures show the error above the
  // headlights. Preserve the wheel opening, door jambs and tow point.
  function roundCab(geometry){
    const {position,normal}=geometry.attributes;
    const smooth=u=>u*u*(3-2*u),slope=u=>6*u*(1-u);
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),y=position.getY(i);
      if(x<=4.28||y<=.61)continue;
      const nose=clamp((x-4.37)/.72),belt=clamp((y-.61)/.73);
      const top=clamp((y-1.47)/1.12),cap=clamp((y-2.26)/.4);
      const depth=.083*smooth(belt)+.086*smooth(top)-.047*smooth(cap);
      const u=x-smooth(nose)*depth;
      const arc=clamp((u-4.28)/.63);
      position.setX(i,u);
      position.setY(i,y-.042*smooth(top)*smooth(arc));
      // Transform normals by the inverse transpose of the two bends.
      const nx=normal.getX(i)/(1-slope(nose)*depth/.72);
      const dy=.083*slope(belt)/.73+.086*slope(top)/1.12-.047*slope(cap)/.4;
      const ny=(normal.getY(i)+nx*smooth(nose)*dy)/(1-.042*slope(top)*smooth(arc)/1.12);
      const n=vec([nx+ny*.042*smooth(top)*slope(arc)/.63,ny,normal.getZ(i)]).normalize();
      normal.setXYZ(i,n.x,n.y,n.z);
    }
  }
  for(const [joint,materials] of batches)for(const [m,gs] of materials){
    const geometry=mergeVertices(mergeGeometries(gs),1e-5);
    if(ro)roundCab(geometry);
    const normals=geometry.attributes.normal;
    for(let i=0;i<normals.count;i++){
      if(normals.getX(i)===0&&normals.getY(i)===0&&normals.getZ(i)===0)normals.setXYZ(i,0,1,0);
    }
    // Small variations of the normal break up long, perfectly straight
    // reflections on sheet metal. Keep the glazing much flatter.
    if(m===paint||m===cream||m===glass){
      const pos=geometry.attributes.position;
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
        const n=new T.Vector3().fromBufferAttribute(normals,i);
        const k=m===glass?.0028:.013;
        n.x+=k*Math.sin(9*x+3*y+.17*Math.sin(31*z));
        n.y+=k*(Math.sin(19*y+3*z+.6*Math.cos(7*x))+.55*Math.sin(8*x+17*z));
        n.z+=k*Math.sin(11*z-5*y+.37*Math.sin(9*x));
        n.normalize();
        normals.setXYZ(i,n.x,n.y,n.z);
      }
    }
    // A warm film along the skirts, strongest in the spray behind the wheels.
    if([paint,cream,chrome,steel,tyre,cover,casting].includes(m)){
      const pos=geometry.attributes.position;
      const color=new Float32Array(pos.count*3);
      const uv=geometry.attributes.uv;
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
        if(ro&&m===paint)uv.setXY(i,(x+z)/4,y/2);
        else if(m.map)uv.setXY(i,(x+z)/2.71,(y+.19*z+.1*x)/2.19);
        const streak=.68+.16*Math.sin(x*33+z*37)+.08*Math.sin(x*183+y*4);
        const spray=Math.max(...[front,rear].map(ax=>Math.exp(-((x-ax+clearance)**2+y*y)*1.4)));
        const dust=clamp((1-y/(1.38*scale))*.71+spray*.69)*streak;
        const ripple=.028*Math.sin(6.4*x+2*y+z)*Math.sin(15*y+2*z);
        const tone=m===tyre?.78+dust*.21:clamp(.968+ripple-dust*.61);
        color.set([tone,tone*(1-.105*dust),tone*(1-.21*dust)],i*3);
      }
      geometry.setAttribute('color',new T.BufferAttribute(color,3));
      m.vertexColors=true;
    }
    const mesh=new T.Mesh(geometry,m);
    mesh.name=m.name;
    mesh.castShadow=m!==glass&&m!==diffuser;mesh.receiveShadow=true;if(joint)mesh.userData.joint=joint;
    root.add(mesh);
  }
  return root;
}
