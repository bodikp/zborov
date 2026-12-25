import * as T from 'three';
import {createAsset,defaults, disposeAsset, study, walkLayout} from '../assets/household/catalog.js';
import {furnish} from '../assets/household/households.js';

const box=o=>new T.Box3().setFromObject(o,true);
function meshes(o){
  const a=[];
  o.traverse(m=>{if(m.isMesh)a.push([m.name,box(m),m])});
  return a;
}
const overlap=(a,b,d=.008)=>['x','y','z'].every(k=>a.min[k]+d<b.max[k]&&b.min[k]+d<a.max[k]);
// Test actual triangles before rejecting a sloping roof above a mounted lamp.
function touches(mesh,b){
  const {index,attributes:{position}}=mesh.geometry,t=new T.Triangle();
  const vertex=(v,i)=>v.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld);
  for(let i=0;i<(index?.count??position.count);i+=3){
    vertex(t.a,i);vertex(t.b,i+1);vertex(t.c,i+2);
    if(b.intersectsTriangle(t))return true;
  }
  return false;
}
function route(a,errors,shell){
  const {house:h,design}=a, {clear}=walkLayout(a), step=.04;
  const lo=Math.min(...h.walk.map(w=>w[0]))-step,back=Math.min(...h.walk.map(w=>w[1]))-step;
  const W=Math.ceil((Math.max(...h.walk.map(w=>w[2]))-lo)/step)+2;
  const H=Math.ceil((Math.max(...h.walk.map(w=>w[3]))-back)/step)+2;
  const grid=new Uint8Array(W*H), index=([x,z])=>Math.round((z-back)/step)*W+Math.round((x-lo)/step);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(clear(lo+i*step,back+j*step))grid[j*W+i]=1;
  for(const [name,b,m] of shell){
    if(b.min.y>=h.floor+1.8||b.max.y<=h.floor+.08)continue;
    if(!touches(m,new T.Box3(new T.Vector3(lo,h.floor+.08,back),new T.Vector3(lo+W*step,h.floor+1.8,back+H*step)))) continue;
    // Above the two stone steps of the regional porch the upper
    // tread, not the indoor finish, is the highest possible support.
    const stepZone=['H4','H5'].includes(a.recipe.id)&&b.min.y>=.296+1.8;
    if(stepZone&&b.max.z>0&&!touches(m,new T.Box3(
      new T.Vector3(lo,h.floor+.08,0),new T.Vector3(lo+W*step,h.floor+1.8,a.recipe.config.span/2+.11+.25)
    )))continue;
    const x0=Math.max(0,Math.floor((b.min.x-lo-.25)/step)), x1=Math.min(W-1,Math.ceil((b.max.x-lo+.25)/step));
    const z0=Math.max(0,Math.floor((b.min.z-back-.25)/step)), z1=Math.min(H-1,Math.ceil((b.max.z-back+.25)/step));
    for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
      const x=i*step+lo,z=j*step+back;
      if(stepZone && z>a.recipe.config.span/2+.11)continue;
      if(Math.max(0,b.min.x-x,x-b.max.x)**2+Math.max(0,b.min.z-z,z-b.max.z)**2<.25**2)grid[j*W+i]=0;
    }
  }
  const queue=[index(h.entry)];
  if(!grid[queue[0]])errors.add('blocked entry');
  grid[queue[0]]=2;
  for(let i=0;i<queue.length;i++)for(const d of [1,-1,W,-W]){
    const k=queue[i]+d;if(grid[k]===1){queue.push(k);grid[k]=2}
  }
  const [x,,z]=design.eye;
  for(const [name,p] of Object.entries({inside:h.inside,...design.destinations,camera:[x,z]})){
    if(!clear(...p)||grid[index(p)]!==2) errors.add('unreachable '+name+' '+p.map(n=>n.toFixed(2)));
  }
}

function fittings(a,shell,errors){
  const {id}=a.recipe;
  const flues=a.items.filter(o=>o.userData.port).map(o=>o.localToWorld(new T.Vector3(...o.userData.port.position)));
  const centers=re=>shell.filter(([name])=>re.test(name)).map(([,b])=>b.getCenter(new T.Vector3()));
  if(id==='H3'){
    const [a1,a2]=flues;
    const axis=new T.Vector3(...a.house.heat.axis),duct=box(a.root.getObjectByName('heat duct'));
    if(flues.length!==2||a1.clone().lerp(a2,.5).distanceTo(axis)>.001||
        Math.abs(a1.distanceTo(a2)-duct.getSize(new T.Vector3()).x)>.001) errors.add('heat duct');
  }else if(id==='H6'){
    const pipes=centers(/^stovepipe/),caps=centers(/^chimney throat/);
    if(pipes.length!==2||!pipes.every(p=>caps.some(c=>Math.hypot(p.x-c.x,p.z-c.z)<.001)))errors.add('stovepipe');
  }else{
    if(flues.length!==(id==='H5'?2:1))errors.add('missing outlet');
    for(const p of flues){
      // H1/H2 have proposed smoke exits only. Check the mouth at the
      // wall, without assuming a surviving masonry chimney in these farms.
      const mates=shell.filter(([,b])=>b.distanceToPoint(p)<.02);
      if(!mates.length)errors.add('outlet off wall');
      if(['H4','H5'].includes(id)&&!mates.some(([s,b])=>s.startsWith('chimney breast')&&
          Math.abs(b.getCenter(new T.Vector3()).z-p.z)<.001)) errors.add('breast alignment');
    }
  }
  for(const o of a.items){
    const {attachment:m,instance:key}=o.userData;
    if(m.ceiling!==undefined||m.wall!==undefined){
      const b=box(o).expandByScalar(.007);
      if(!shell.some(([name,q,t])=>(m.wall!==undefined||/beam|joist|ceiling/.test(name))&&b.intersectsBox(q)&&touches(t,b)))
        errors.add('loose mount '+key);
    }
    if(m.on){
      const parent=a.byKey.get(m.on);
      if(!box(parent).expandByScalar(.012).intersectsBox(box(o)))errors.add('off support '+key);
    }
  }
}

// Exercise each mechanism alone. Clear loose objects off lids, lift the
// cloth for a drawer and leave the other furniture at the saved pose.
function adjustments(t){
  const {asset:id,config:p}=t.o.userData;
  if(!['01','02','08','09','10','14'].includes(id))return [];
  const moves=[];
  for(const field of ['door','lid','drawer','extension']){
    const spec=study(id).params[field];
    if(!spec||spec[9]&&!spec[9].includes('ABC'[p.variant]))continue;
    for(const f of [0,.5,1]){
      const val=Math.round(spec[4]*f);
      if(val===p[field])continue;
      const o=createAsset(id,{...p,[field]:val});
      o.position.copy(t.o.position);o.quaternion.copy(t.o.quaternion);o.updateMatrixWorld();
      const parts=[];
      o.traverse(c=>{if(/^(hinged door|hinged cast door|lid|drawer|pull-out)(_|$)/.test(c.name)&&c.isGroup)parts.push(...meshes(c))});
      if(parts.length)moves.push({label:field+' '+val,parts,b:box(o)});
      disposeAsset(o);
    }
  }
  return moves;
}
function check(a){

  const errors=new Set(),shell=a.root.children.filter(c=>!c.userData.instance).flatMap(meshes);
  route(a,errors,shell);
  fittings(a,shell,errors);
  const items=a.items.map(o=>({o,b:box(o),key:o.userData.instance,parts:meshes(o),mount:o.userData.attachment}));
  function clashes(p,q,desc){
    for(const [name,b] of p)for(const [name2,c,m] of q)if(overlap(b,c)&&touches(m,b.clone().expandByScalar(-.002))){
      errors.add(desc+' ('+name+' / '+name2+')');return;
    }
  }
  for(const [i,t] of items.entries()){
    const {b,mount,key}=t;
    if(!Object.keys(mount).length&&Math.abs(b.min.y-a.house.floor)>.002)errors.add('floor '+key);
    for(const move of adjustments(t)){
      const others=items.filter(s=>s!==t&&s.mount.on!==key&&a.byKey.get(s.mount.on)?.userData.attachment.on!==key&&overlap(move.b,s.b));
      for(const s of others)clashes(move.parts,s.parts,key+' '+move.label+' vs '+s.key);
      clashes(move.parts,shell.filter(([,c])=>overlap(move.b,c)),key+' '+move.label+' vs shell');
    }
    const nearby=shell.filter(([,c])=>overlap(b,c));
    clashes(t.parts,nearby,key+' vs shell');
    for(const s of items.slice(0,i)){
      if(!overlap(b,s.b)||mount.on===s.key||a.byKey.get(mount.on)?.userData.attachment.on===s.key)continue;
      clashes(t.parts,s.parts,key+' vs '+s.key);
    }
  }
  return [...errors];
}
const ids=process.argv.slice(2), used=new Set();
let total=0,failed=0;
for(const id of ids.length?ids:['H1','H2','H3','H4','H5','H6'])for(const style of [0,1]){
  const p=defaults(id,1);
  const limit=i=>({...p,...Object.fromEntries(Object.entries(study(id).params).map(([k,v])=>[k,v[i]]))});
  for(const [variant,config] of Object.entries({A:defaults(id),B:p,C:defaults(id,2),min:limit(3),max:limit(4),resize:{...p,span:p.span-.1}})){
    total++;
    const a=furnish(id,config,style);
    a.items.forEach(o=>used.add(o.userData.asset));
    const errors=check(a);
    if(errors.length){failed++;console.log(id,style,variant,errors.join(', '))}
    disposeAsset(a.root);
  }
}
console.log(total+' layouts, '+failed+' failures, '+used.size+' types', [...used].sort().join(' '));
if(failed||(!ids.length&&used.size!==20))process.exitCode=1;
