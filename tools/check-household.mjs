// npm run check:household — one hundred independent legal designs per asset.
// Exact geometry tests live alongside the generators. Here we additionally
// check topology, transforms, contact candidates and coincident solids.
import * as T from 'three';
import {createAsset, defaults, disposeAsset, studies} from '../assets/household/catalog.js';
import {random} from '../assets/household/kit.js';

function parameters(a, i) {
  const rand=random(470119+i*1391), p=defaults(a.id,i%3,Math.floor(rand()*4294967296));
  if (i<3) return p;
  for (const [key,[,,,lo,hi,step]] of Object.entries(a.params)) {
    const n=Math.round((hi-lo)/step);
    const f=i<6?0:i<9?n:i<15?((i+key.length)%2)*n:Math.floor(rand()*(n+1));
    p[key]=+(lo+f*step).toFixed(8);
  }
  return p;
}

function inspect(root) {
  const parts=[], names=new Set(), solids=new Map(), errors=new Set();
  let triangles=0;
  root.traverse(o=>{
    const issue=msg=>errors.add(o.name.replace(/_\d+$/,'')+' '+msg);
    if (names.has(o.name)) issue('repeated part ID');
    names.add(o.name);
    if (!o.isMesh) return;
    const g=o.geometry, idx=g.index?.array, pos=g.attributes.position, P=pos.array;
    const count=idx?idx.length:pos.count, m=o.matrixWorld;
    if (!m.elements.every(Number.isFinite) || !(m.determinant()>0)) issue('singular transform');
    if (!pos.count || count%3 || !g.attributes.normal) issue('bad attributes');
    for(const a of Object.values(g.attributes)) {
      if(a.count!==pos.count) issue('attribute lengths');
      for(let i=0;i<a.array.length;i++) if(!Number.isFinite(a.array[i])) {issue('non-finite vertex'); break}
    }
    triangles+=count/3;
    for(let i=0;i<count;i+=3){
      const a=3*(idx?idx[i]:i), b=3*(idx?idx[i+1]:i+1), c=3*(idx?idx[i+2]:i+2);
      if(Math.max(a,b,c)>=P.length) {issue('index out of bounds');break}
      const x=P[b]-P[a], y=P[b+1]-P[a+1], z=P[b+2]-P[a+2];
      const u=P[c]-P[a], v=P[c+1]-P[a+1], w=P[c+2]-P[a+2];
      if (!((y*w-z*v)**2+(z*u-x*w)**2+(x*v-y*u)**2>1e-25)) {issue('zero area');break}
    }
    const box=new T.Box3().setFromObject(o,true);
    let detached=false;
    for(let node=o;node;node=node.parent)if(node.userData.detached)detached=true;
    if (!detached) parts.push({box, name:o.name});
    if(g.type==='BoxGeometry' && !o.material.transparent){
      const key = [g.parameters.width,g.parameters.height,g.parameters.depth,...m.elements].map(x=>Math.round(x*1e7)).join('.');
      if(solids.has(key)) issue('duplicates '+solids.get(key));
      solids.set(key,o.name);
    }
  });
  // Reject disconnected components. The test is conservative on rotated
  // members and relief, so fitted pairs also have mechanism-specific checks.
  const eps=.0025;
  parts.sort((a,b)=>a.box.min.x-b.box.min.x);
  const parent=parts.map((_,i)=>i);
  function find(i) {
    while(parent[i]!==i) i=parent[i]=parent[parent[i]];
    return i;
  }
  for(let i=0;i<parts.length;i++){
    const box=parts[i].box.clone().expandByScalar(eps);
    for(let j=i+1;j<parts.length && parts[j].box.min.x<=box.max.x;j++){
      if(box.intersectsBox(parts[j].box)) parent[find(j)]=find(i);
    }
  }
  const components=new Map();
  parts.forEach(({name},i)=>{
    const k=find(i);
    if(!components.has(k)) components.set(k,[]);
    components.get(k).push(name);
  });
  for(const island of [...components.values()].sort((a,b)=>b.length-a.length).slice(1))
    errors.add('isolated '+island[0].replace(/_\d+$/,'')+' ('+island.length+')');
  return {triangles,meshes:parts.length,errors};
}

let failures=0, total=0;
const N=100;
for(const a of studies){
  if(process.argv[2]&&!process.argv.slice(2).includes(a.id)) continue;
  const found=new Map();
  let triangles=0, meshes=0, bad=0;
  for(let i=0;i<N;i++){
    const config=parameters(a,i);
    let root;
    try{
      root=createAsset(a.id,config);
      const result=inspect(root);
      triangles=Math.max(triangles,result.triangles);
      meshes=Math.max(meshes,result.meshes);
      if(result.errors.size) {
        bad++;
        for(const msg of result.errors) if(!found.has(msg))found.set(msg,i);
      }
    }catch(e){bad++;if(!found.has(e.message))found.set(e.message,i)}
    finally{if(root)disposeAsset(root)}
  }
  console.log(`${a.id}   ${N-bad}/${N}   max ${meshes} parts, ${triangles} triangles`);
  for(const [msg,i] of found)console.error('  '+a.id,'case',i,msg);
  failures+=bad;
  total+=N;
}
console.log(`${total-failures}/${total} passed, ${failures} failed`);
if(failures)process.exitCode=1;
