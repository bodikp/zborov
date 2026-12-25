// A synthetic street exercise. Lot stations belong to the SNP section in the
// Lab, never to the geodetic atlas. Activate just one furnished plot at a time.
import * as T from 'three';
import {streetStudies,streetLayout} from './streets.js';
import {roomStudy,roomName} from '../household/households.js';
import {disposeAsset,walkLayout} from '../household/catalog.js';
import {display} from '../household/display.js';
import {requestDaylight} from '../household/lighting.js';
import {contacts} from '../household/contacts.js';
import {kit} from '../household/kit.js';
import {hero} from '../household/staging.js';
import {Surface,radial,turn} from '../vegetation/geometry.js';
import {Strips,point,tint} from '../ground/geometry.js';

const street=streetLayout(streetStudies[0]);
const eye=1.65, radius=.25, {abs,hypot,min,max}=Math, clamp=t=>max(0,min(1,t));
const slots=[
  [3,0,1,-1],[3,1,1,1],[2,0,0,2],[2,1,0,3],
  [1,0,0,0],[1,1,1,0],[4,0,0,1],[4,1,1,-2],
  [5,0,0,-2],[5,1,1,2],[6,0,0,-1],[6,1,1,3],
  [4,1,0,4],[6,1,0,-3],[1,1,0,-4],[5,1,0,-5],
  [1,0,1,4],[4,0,1,-3],[6,0,1,-4],[5,0,1,-5]
];
export const studyLots=slots.map(([n,style,k,i])=>{
  const lot=street.lots.find(l=>l.k===k&&l.i===i);
  return {id:'H'+n,style,...lot};
});

const distance=([x,z],[a,b],[c,d])=>{
  const u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1));
  return hypot(x-a-t*u,z-b-t*v);
};
function nearLine(p,points){
  let d=Infinity;
  for(let i=1;i<points.length;i++)d=min(d,distance(p,points[i-1],points[i]));
  return d;
}

function site(lot,bounds,house){
  const {id,side,wall,drive,lo,hi}=lot;
  const centre=(lo+hi)/2, streetX=street.route(drive);
  const gate=[streetX+side*wall,drive];
  const floor=street.elevation(...gate);
  // L-shaped farms and verandas need a wide lot. Elsewhere the narrow
  // end faces the lane, with the path turning under the long eaves.
  const across=id==='H2'||id==='H3', toward=drive>centre?1:-1;
  const cos=across?0:toward, sin=across?-side:0;
  const half=across?max(-bounds.min.x,bounds.max.x):max(-bounds.min.z,bounds.max.z);
  if(half+.08>(hi-lo)/2)throw Error('Roof exceeds frontage '+id);
  const depth=across?bounds.max.z:max(-bounds.min.x,bounds.max.x);
  const cx=gate[0]+side*(depth+(across?5.5:2.6)),cz=centre;
  const forward=([x,z])=>[cx+cos*x+sin*z,cz-sin*x+cos*z];
  const inverse=(x,z)=>[cos*(x-cx)-sin*(z-cz),sin*(x-cx)+cos*(z-cz)];
  const [x,z]=house.entry, entry=forward(house.entry);
  const turn=forward([x,across?bounds.max.z+1.7:z+1.34]);
  const driveEnd=[gate[0]+side*1.28,drive];
  const approach=[[streetX-side*1.2,drive],gate,driveEnd,turn,entry];
  const height=(x,z)=>{
    const d=(x-street.route(z))*side-wall;
    return T.MathUtils.lerp(street.elevation(x,z),floor,clamp(d/1.65));
  };
  return {cx,cz,yaw:Math.atan2(sin,cos),gate,forward,inverse,approach,height,floor};
}

function terrain(root,lot,plot,bounds){
  const {lo,hi,drive,wall,side,from,to}=lot;
  const {height,approach,inverse}=plot;
  const ground=new Strips(),green=new Strips(),fence=kit(lot.seed),rand=fence.rand;
  const lawn=tint(0x808343),dark=tint(0x4a592b),earth=tint(0xb39670);
  const road=tint(0x60605d),stone=tint(0xa8a496);
  const lane=street.halfRoad;
  const width=to-from;
  // All bands share vertices at the gate break. Keep the second half of
  // the track free of vegetation all the way to the final stone tread.
  function sample(x,z){
    const u=(x-street.route(z))*side, [a,b]=inverse(x,z);
    const d=max(0,bounds.min.x-a,a-bounds.max.x,bounds.min.z-b,b-bounds.max.z);
    const path=nearLine([x,z],approach);
    const r=clamp(.47+.25*Math.sin(.85*x+.7*Math.cos(z))+.22*Math.sin(.87*z)+.12*Math.cos(3*x+z*2));
    const verge=lot.k===1&&u>lane&&u<wall&&abs(u-lane-.78)<.33;
    const walk=clamp((u<wall+1.1?width*.5:.73)+rand()*.16-path);
    const wear=clamp(2.3*walk+(verge?.64:0));
    const color=dark.clone().lerp(lawn,r).lerp(earth,wear);
    color.multiplyScalar(.56+.44*clamp(d+.25));
    if(u>lane&&u<wall&&abs(z-drive)<width/2){
      if(lot.apron==='lattice')color.copy(lawn).lerp(dark,.63);
      else if(lot.apron==='concrete')color.copy(stone);
    }
    const y=height(x,z);
    if(u>lane+.25&&d>.2&&wear<.18&&rand()<.43&&abs(z-drive)<12){
      for(let i=0;i<4;i++){
        const bx=x+rand()*.09,bz=z+rand()*.09;
        const c=color.clone().multiplyScalar(.84+rand()*.37);
        const k=green.vertex(point(bx,y-.027,bz),c);
        green.vertex(point(bx+.021,y-.027,bz+.013),c);
        green.vertex(point(bx+.12*rand()-.06,y+.05+.17*rand(),bz+.096*rand()),c.multiplyScalar(1.41));
        green.face(k,k+1,k+2);
      }
    }
    return color.multiplyScalar(.81+rand()*.36);
  }
  // Separate the asphalt from the verge so its edge stays crisp. Every
  // pair of adjacent ribbons is sampled at the same longitudinal stations.
  const stations=[-110,-95,from,to,lo,hi,95,110];
  for(const s of studyLots)stations.push(s.lo,s.hi,s.from,s.to);
  for(let k=-90;k<=90;k+=2)if(abs(k-drive)>12.6)stations.push(k);
  for(let k=-105;k<=105;k++)stations.push(drive+k*.12);
  const zs=[...new Set(stations)].sort((a,b)=>a-b);
  for(const [start,end,count,paving] of [[-60,-lane,9],[-lane,0,13,1],[0,lane,13,1],
    [lane,lane+.14,1,2],[lane+.14,wall,16],[wall,wall+1.65,12],[wall+1.65,wall+24,146],[wall+24,76,8]]){
    for(let j=0;j<zs.length;j++)for(let i=0;i<=count;i++){
      const z=zs[j], x=street.route(z)+side*T.MathUtils.lerp(start,end,i/count);
      const color=paving?(paving===1?road:stone).clone().multiplyScalar(.92+.16*rand()):sample(x,z);
      const k=ground.vertex(point(x,height(x,z),z),color);
      ground.uv[2*k]=x*.74;
      ground.uv[2*k+1]=z*.74;
      if(i&&j){
        if(side===1){ground.face(k-count-2,k-1,k);ground.face(k-count-2,k,k-count-1)}
        else {ground.face(k-count-2,k,k-1);ground.face(k-count-2,k-count-1,k)}
      }
    }
  }
  // A perforated slab has grass in the cut-outs. Keep the web at the
  // same elevation as the ramp and sample each corner on the actual grade.
  if(!['gravel','concrete'].includes(lot.apron)){
    const open=lot.apron==='lattice',slab=lot.apron==='slab',rows=slab?3:Math.round(width/.136);
    const span=wall-lane-.14,cols=slab?2:Math.round(span/(open?.14:.25));
    function quad(x0,x1,z0,z1,c){
      const k=ground.xyz.length/3;
      for(const [u,z] of [[x0,z0],[x0,z1],[x1,z1],[x1,z0]]){
        const x=street.route(z)+side*(lane+.14+u);
        ground.vertex(point(x,height(x,z)+.005,z),c);
        ground.uv[ground.uv.length-2]=x*.74;
        ground.uv[ground.uv.length-1]=z*.74;
      }
      if(side===1){ground.face(k,k+1,k+2);ground.face(k,k+2,k+3)}
      else {ground.face(k,k+2,k+1);ground.face(k,k+3,k+2)}
    }
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const x0=i*span/cols,x1=(i+1)*span/cols,z0=from+j*width/rows,z1=from+(j+1)*width/rows;
      const c=(lot.apron==='two-tone'&&(i+j)%3===0?tint(0x995f4d):stone.clone()).multiplyScalar(.82+.22*rand());
      if(open){
        quad(x0,x1,z0,z0+.034,c);quad(x0,x0+.034,z0+.034,z1,c);
      }else quad(x0+.004,x1-.004,z0+.004,z1-.004,c);
    }
  }
  backdrop(fence,plot,lot);
  orchard(green,plot,lot,bounds,rand);
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91});
  const samples=new Uint8Array(128*128*4);
  for(let k=0;k<samples.length;k+=4){
    const q=144+109*rand()**.58;
    samples.set([q,q,q,255],k);
  }
  const map=new T.DataTexture(samples,128,128);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;
  const dirt=mat.clone();
  dirt.map=dirt.bumpMap=map;dirt.bumpScale=.016;
  for(const [name,g] of [['SNP',ground],['Verge',green]]){
    const o=new T.Mesh(g.geometry(),name==='SNP'?dirt:mat);
    o.name=name;o.receiveShadow=true;o.castShadow=name==='Verge';root.add(o);
  }
  for(const [a,b] of [[lo,from-.08],[to+.08,hi]]){
    const n=Math.ceil((b-a)/1.91);
    const at=(z,h)=>{const x=street.route(z)+side*wall;return [x,height(x,z)+h,z]};
    for(let i=0;i<=n;i++){
      const z=T.MathUtils.lerp(a,b,i/n);
      fence.box('post','oak',at(z,.58),[.16,1.16,.16]);
      fence.box('cap','beam',at(z,1.18),[.19,.042,.19]);
      if(i===0)continue;
      const last=T.MathUtils.lerp(a,b,(i-1)/n);
      for(const h of [.27,.77])fence.beam('rail','beam',at(last,h),at(z,h),.076,.081);
      const m=Math.round((z-last)/.139);
      for(let q=1;q<m;q++){
        const h=.91+rand()*.105,p=at(T.MathUtils.lerp(last,z,q/m),h/2+.054);p[0]-=.063*side;
        fence.box('picket',rand()<.38?'oak':'wood',p,[.045,h,.102],[rand()*.034,0,0]);
      }
    }
  }
  root.add(display({root:fence.root,items:[]}));
  disposeAsset(fence.root);
  return ()=>{map.dispose();mat.dispose();dirt.dispose()};
}

// All thresholds and treads are read from the same meshes as the visible
// house. Hash broad-phase geometry once so a manual walk stays inexpensive.
function walking(a,plot,lot){
  const {entry:[door,edge],floor}=a.house;
  const steps=[],obstacles=new Map(),{clear:inside}=walkLayout(a);
  const bucket=(x,z)=>Math.floor(x)*1000+Math.floor(z);
  a.root.updateMatrixWorld(true);
  for(const part of a.root.children)if(!a.items.includes(part))part.traverse(m=>{
    if(!m.isMesh)return;
    const {min:l,max:r}=new T.Box3().setFromObject(m,true);
    if(/^(?:.*threshold|step|stone step|.*tread)(?:_\d+)?$/.test(m.name)){
      steps.push({l,r});return;
    }
    if(r.y<floor+.075||l.y>=floor+1.8)return;
    // The plank-house canopy is above the two steps but below indoor
    // clearance height. No occupied room extends into this canopy.
    if((lot.id==='H4'||lot.id==='H5')&&l.y>=.296+1.8&&l.z>a.recipe.config.span/2+.11)return;
    for(let i=Math.floor(l.x-radius);i<=r.x+radius;i++)for(let j=Math.floor(l.z-radius);j<=r.z+radius;j++){
      const key=bucket(i,j);
      if(!obstacles.has(key))obstacles.set(key,[]);
      obstacles.get(key).push({l,r});
    }
  });
  const stair=steps.filter(({l,r})=>l.x<door&&r.x>door&&r.z>=edge-.5&&r.y<=floor+1e-5);
  const sill=steps.find(({l,r})=>l.x<door&&r.x>door&&r.y>floor+.001&&l.z>=a.house.inside[1]);
  if(!sill||!stair.length)throw Error('Entry geometry missing '+lot.id);
  const top=min(...stair.map(({l})=>l.z));
  const probe=(x,z)=>!(obstacles.get(bucket(x,z))??[]).some(({l,r})=>
    max(0,l.x-x,x-r.x)**2+max(0,l.z-z,z-r.z)**2<radius**2-1e-8);
  const local=(x,z)=>inside(x,z)&&probe(x,z);
  function clear(x,z){
    const [ax,az]=plot.inverse(x,z);
    if(local(ax,az))return true;
    const road=(x-street.route(z))*lot.side;
    if(road<=lot.wall-.36&&road>=-lot.wall+.4&&z>lot.lo+.1&&z<lot.hi-.1)return true;
    if(az<edge-1e-5||!probe(ax,az))return false;
    if(road<lot.wall+.36&&(z<lot.from+radius||z>lot.to-radius))return false;
    return nearLine([x,z],plot.approach)<.54;
  }
  function height(x,z){
    const [ax,az]=plot.inverse(x,z);
    let support=inside(ax,az)&&az<top?floor:0;
    for(const {l,r} of steps)if(ax>=l.x&&ax<=r.x&&az>=l.z&&az<=r.z)support=max(support,r.y);
    return eye+(support?plot.floor+support:plot.height(x,z));
  }
  const pose=([x,z])=>[x,height(x,z),z];
  function step(pos,delta,distance){
    const n=max(1,Math.ceil(abs(distance)*hypot(delta.x,delta.z)/.022));
    for(let i=0;i<n;i++){
      const x=pos.x+delta.x*distance/n,z=pos.z+delta.z*distance/n;
      if(clear(x,z)){pos.x=x;pos.z=z}
      else if(clear(x,pos.z))pos.x=x;
      else if(clear(pos.x,z))pos.z=z;
    }
    pos.y=height(pos.x,pos.z);
  }
  // The nominal width is the sill stock. The occupied clearance can be
  // smaller because of the casing, the open leaf and the visitor envelope.
  const mid=(sill.l.z+sill.r.z)/2;
  let clearWidth=radius*2;
  for(const s of [-1,1]){
    for(let d=.005;d<2&&local(door+s*d,mid);d+=.005)clearWidth+=.005;
  }
  const frame={centre:pose(plot.forward([door,mid])),
    outward:[Math.sin(plot.yaw),0,Math.cos(plot.yaw)],sill:sill.r.y+plot.floor,
    width:sill.r.x-sill.l.x,clearWidth:min(sill.r.x-sill.l.x,clearWidth),
    treads:stair.map(({l,r})=>({start:l.z,end:r.z,y:r.y}))};
  frame.centre[1]=frame.sill;
  return {clear,local,height,step,pose,frame};
}

// Use a 4 cm planning grid, then check each shortcut in continuous space.
// The resulting path keeps a meaningful pause point in every intended room.
function tour(a,plot,walking){
  const {entry,inside,walk}=a.house;
  const cell=.04;
  const x0=min(...walk.map(v=>v[0]))-.08,z0=min(...walk.map(v=>v[1]))-.08;
  const W=Math.ceil((max(...walk.map(v=>v[2]))-x0)/cell)+3;
  const H=Math.ceil((max(...walk.map(v=>v[3]))-z0)/cell)+3;
  const index=([x,z])=>Math.round((z-z0)/cell)*W+Math.round((x-x0)/cell);
  const point=i=>[x0+(i%W)*cell,z0+Math.floor(i/W)*cell];
  const grid=new Uint8Array(W*H);
  for(let i=0;i<grid.length;i++)grid[i]=+walking.local(...point(i));
  function line([x,z],[u,v]){
    const n=max(1,Math.ceil(hypot(x-u,z-v)/.01));
    for(let k=0;k<=n;k++)if(!walking.local(x+(u-x)*k/n,z+(v-z)*k/n))return false;
    return true;
  }
  const path=[entry];
  for(const destination of [inside,...Object.values(a.design.destinations)]){
    const start=index(path.at(-1)),end=index(destination),queue=[start];
    const prev=new Int32Array(grid.length).fill(-1);
    prev[start]=start;
    for(let j=0;j<queue.length&&prev[end]<0;j++){
      const i=queue[j];
      for(const k of [i-1,i+1,i-W,i+W])if(grid[k]&&prev[k]===-1){
        prev[k]=i;queue.push(k);
      }
    }
    if(prev[end]<0)throw Error('Blocked room '+a.recipe.id+' '+destination);
    const raw=[destination];
    for(let i=end;i!==start;i=prev[i])raw.push(point(i));
    raw.push(point(start));
    while(raw.length){
      const k=raw.findIndex(p=>line(path.at(-1),p));
      if(k<0)throw Error('Unsafe room link '+a.recipe.id+' '+destination);
      path.push(raw[k]);raw.length=k;
    }
  }
  return [...plot.approach.slice(0,-1),...path.map(plot.forward)].map(walking.pose);
}

export function threshold(index=0){
  const lot=studyLots[index];
  if(!lot)throw new RangeError('Unknown demonstration plot');
  const {id,style}=lot;
  const a=roomStudy(id,style),root=new T.Group();
  const bounds=new T.Box3().setFromObject(a.root,true);
  const plot=site(lot,bounds,a.house);
  const walk=walking(a,plot,lot),route=tour(a,plot,walk);
  const shell=new T.Group(),pieces=new T.Group();
  const marks=contacts(a.items);
  for(const item of a.items)pieces.add(item);
  const visual=display({root:a.root,items:[]});
  shell.add(visual,display({root:pieces,items:[]}),marks);
  disposeAsset(pieces);
  if(id==='H3'){
    // Close the 47.5 mm joint from the upper stone to the veranda deck.
    const k=kit(lot.seed),[x,z]=a.house.entry;
    k.box('Porch nosing','oak',[x,.276,z-.46625],[1.92,.068,.0475]);
    shell.add(k.root);
  }
  const release=typeof window!=='undefined'?
    requestDaylight(visual,roomName(id,style),s=>{root.userData.light=s},a.recipe):null;
  shell.position.set(plot.cx,plot.floor,plot.cz);
  shell.rotation.y=plot.yaw;
  shell.name=id;
  root.add(shell);
  const free=terrain(root,lot,plot,bounds);
  disposeAsset(a.root);
  const {clear,step,height,frame}=walk;
  const destinations=Object.fromEntries(Object.entries(a.design.destinations).map(([key,p])=>
    [key,walk.pose(plot.forward(p))]));
  const look=[plot.cx,plot.floor+1.93,plot.cz];
  return {root,id,style,frame,route,destinations,start:route[0],look,height,clear,step,
    gate:route[1],entry:route[4],dispose(){release?.();free();disposeAsset(root)}};
}

// Neighbouring plots use pitched silhouettes and windows until selected.
// Keep the slope, bay lengths and farm orientation tied to the same G5 recipe.
function backdrop(k,plot,current){
  for(const lot of studyLots){
    if(lot===current)continue;
    const {id,style}=lot,p=hero(id,style);
    const span=p.span;
    const length=p.room+({H1:p.hall+p.stable,H2:p.hall+span,
      H3:p.kitchen+p.pantry+p.stable,H4:p.kitchen+p.rear,
      H5:p.hall+p.rear,H6:p.hall+p.small+p.stable})[id];
    const across=id==='H2'||id==='H3', yaw=across?-lot.side*Math.PI/2:lot.i<0?Math.PI:0;
    const high=({H1:2.96,H2:3.13,H3:3.465,H4:3.13,H5:3.01,H6:2.82})[id];
    const pitch=p.pitch*Math.PI/180;
    const depth=across?span/2+(p.wing??0)/2+(p.porch??0)+.615:length/2+.51;
    const cx=street.route(lot.drive)+lot.side*(lot.wall+depth+(across?5.5:2.6));
    const cz=(lot.lo+lot.hi)/2,y=plot.height(cx,cz);
    const parent=k.group('SNP '+lot.seed,[cx,y,cz],[0,yaw,0]);
    const wall=({H1:'beam',H2:'oak',H3:'lime',H4:'plaster',H5:'walnut',H6:'wood'})[id];
    const tile=({H3:'terracotta',H4:'terracotta',H6:'steel'})[id]??'shingle';
    const part=(mat,pos,dims,angle=0)=>k.box('neighbour',mat,pos,dims,[angle,0,0],parent);
    const building=(x,z,l,d,top)=>{
      part('stone',[x,.08,z],[l+.08,.47,d+.08]);
      part(wall,[x,(top+.31)/2,z],[l,top-.31,d]);
      const ridge=top+d*.5*Math.tan(pitch),eave=d*.5+.34;
      for(const s of [-1,1]){
        part(tile,[x,ridge-eave*.5*Math.tan(pitch),z+s*eave*.5],
          [l+.39,.15,eave/Math.cos(pitch)],s*pitch);
        const end=x+s*l/2;
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(
          [end,top,z-d/2,end,ridge,z,end,top,z+d/2],3));
        g.computeVertexNormals();
        k.mesh('gable',wall,g,null,null,parent);
        for(const i of [-1,1]){
          part('cream',[end+s*.04,1.69,z+i*1.16],[.12,1.24,1.02]);
          part('#333a38',[end+s*.107,1.69,z+i*1.16],[.027,1.08,.86]);
          part('cream',[end+s*.128,1.69,z+i*1.16],[.03,1.09,.05]);
        }
      }
    };
    const z=-(p.wing??0)*.5;
    building(0,z,length,span,high);
    if(p.wing)building((p.side?-1:1)*(length-span)*.5,span/2,span,p.wing,high);
    if(p.porch)part(tile,[0,high-.17,z+span/2+p.porch/2],[length,.11,p.porch+.26],.18);
    part('brick',[-1.2,high+.95,z],[.56,3.83,.53]);
    const front=z+span/2;
    part('beam',[0,1.34,front+.05],[1.07,2.09,.13]);
    for(const q of [-.34,-.16,.23]){
      part('cream',[q*length,1.8,front+.044],[.96,1.22,.102]);
      part('#384441',[q*length,1.8,front+.1],[.81,1.09,.04]);
    }
  }
}

// Orchard crowns interrupt the straight roofline but leave the gate clear.
// A low fork and multiple ranks of shoots make the backs of the leaves read
// from both directions of the route.
function orchard(g,plot,lot,bounds,rand){
  const bark=tint(0x65503d);
  const [frontX,frontZ]=plot.approach[1];
  const plots=[
    [frontX+lot.side*1.36,lot.drive>(lot.hi+lot.lo)/2?lot.lo+2.5:lot.hi-2.5,1],
    plot.forward([bounds.min.x-3.85,bounds.min.z-3.35]).concat(1.4),
    plot.forward([bounds.max.x+4.4,bounds.min.z-3.75]).concat(1.65),
    [frontX-lot.side*15,frontZ+5,1.4]
  ];
  for(const [x,z,size] of plots){
    const base=point(x,plot.height(x,z)-.09,z);
    const fork=base.clone().add(point(.18,size*1.39,-.2));
    const trunk=new Surface();
    trunk.tube([base,base.clone().lerp(fork,.53).add(point(-.06,0,0)),fork],.169,.105,7,bark);
    for(let i=0;i<10;i++){
      const a=i*turn, start=base.clone().lerp(fork,.72+rand()*.28);
      const joint=start.clone().add(radial(a,.77*size,size*(.54+.41*rand())));
      const tip=joint.clone().add(radial(a+.23,size*(1.21-i*.088),size*(.54+.15*i)));
      trunk.tube([start,joint,tip],.078,.018,5,bark);
      for(let j=0;j<7;j++){
        const node=joint.clone().lerp(tip,j/6);
        const dir=a+j*turn;
        const end=node.clone().add(radial(dir,size*(.41+.44*rand()),size*(.32+.51*rand())));
        g.stem(node,end,.024,bark,base.y);
        const color=tint(0x3e5521).lerp(tint(0x899442),rand());
        for(let q=0;q<24;q++){
          const origin=node.clone().lerp(end,rand()).add(radial(q*turn,.42*rand(),rand()*.44));
          const leaf=origin.clone().add(radial(q*turn+dir,.17+.19*rand(),.22*rand()-.09));
          g.leaf(origin,leaf,.092,color,base.y,q*.42);
        }
      }
    }
    const offset=g.xyz.length/3;
    g.xyz.push(...trunk.pos);g.uv.push(...trunk.uv);g.colors.push(...trunk.colors);
    for(const v of trunk.indices)g.indices.push(offset+v);
  }
}
