import {scatterTile} from '../materials/scatter-tile.js';
import {patchNoise} from '../ground/catalog.js';
import * as T from 'three';
import { makeTile } from '../materials/tile.js';
import { surfaceMaps } from '../materials/mesh.js';
import { random } from '../vegetation/geometry.js';
import { lerp } from './streets.js';

const shades={road:1,paint:1,kerb:.79,pavers:.77,slab:.93,'two-tone':.89,lawn:.78,
  bank:.83,grass:.77,concrete:.79,track:.95,grit:.79,shingle:.74,lattice:.83};

const tone=(id,x,z)=>(shades[id]||1)*(.79+.24*patchNoise(x,z,3.7,79)+.18*patchNoise(x,z,.71,44));
const rgb=(r,g=r,b=g)=>[r,g,b];

// One batch per finish. Vertices are sampled from the same stations on both
// sides of each seam. Faces include the vertical part of every dropped curb.
export async function streetSurface(root, layout, cpu, signal) {
  const {route, grade, edge, cross, bands, stops, definition:def} = layout;
  const half=def.half, river=def.id==='bend', local=def.id==='snp';
  const rng=random(def.seed+73);
  const batches=new Map();
  function stream(id){
    if(!batches.has(id))batches.set(id,{p:[],uv:[],c:[],i:[]});
    return batches.get(id);
  }
  function vert(buf,x,y,z,u,t,c) {
    buf.p.push(route(z)+x,y,z);buf.uv.push(u,t);buf.c.push(...c);
  }
  function strip(id,z0,z1,n,fn,sign=1){
    const b=stream(id),start=b.p.length/3;
    for(let i=0;i<=n;i++){
      for(const z of [z0,z1]) fn(b,z,i/n);
      if(!i)continue;
      const j=start+(i-1)*2;
      if(sign>0)b.i.push(j,j+1,j+2,j+2,j+1,j+3);
      else b.i.push(j,j+2,j+1,j+2,j+3,j+1);
    }
  }
  function road(x,z){return grade(z)-.018*Math.abs(x)}
  function pavement(start,end){
    const n=Math.max(1,Math.ceil((end-start)/(cpu?.44:.215)));
    strip('road',a,b,n,(buf,z,f)=>{
      const u=lerp(start,end,f),d=Math.abs(u),p=half-d;
      const wear=.19*(patchNoise(0,z,4.8,32)-.5);
      const tire=Math.min(Math.abs(d-half*.23+wear),Math.abs(d-half*.74+wear));
      const stain=.1*Math.exp(-14*tire*tire)+.24*Math.exp(-7*p);
      const mottled=.13*(patchNoise(u,z,1.22,52)-.5)+.15*(patchNoise(u,z,4.7,51)-.5);
      const c=(local?1.29:.91)*(1-stain+mottled);
      vert(buf,u,road(u,z),z,u/1.2,-z/1.2,rgb(c,c*1.008,c*1.024));
    });
  }
  function line(x){
    strip('paint',a,b,2,(buf,z,f)=>{
      const u=x+(f-.5)*.17;
      vert(buf,u,road(u,z),z,.5+(u-x)/1.2,-z/1.2,rgb(.96));
    });
  }
  function side(k){
    const s=k?1:-1,mid=(a+b)*.5;
    // Keep material ownership at the midpoint even on a drive threshold.
    const lot=layout.lotAt(k,mid),plan=bands(k,mid,lot);
    const row=z=>({sec:cross(k,z,lot),bands:lot?plan:bands(k,z)});
    const A=row(a),B=row(b);
    for(let i=0;i<plan.length-1;i++){
      const [x,id]=plan[i],w=plan[i+1][0]-x;
      const n=Math.min(14,Math.max(1,Math.ceil(w/(cpu?.7:.26))));
      strip(id,a,b,n,(buf,z,f)=>{
        const row=z===a?A:B,{sec}=row;
        const u=lerp(row.bands[i][0],row.bands[i+1][0],f);
        const y=id==='kerb'?edge(z)+sec.rise+sec.kerb*.014:sec.y(u);
        let U=id==='kerb'?.4375+f*.125:id==='track'?f:u/1.2;
        const rough=id==='grass'||id==='bank'||id==='lawn'||id==='hay';
        const moisture=patchNoise(s*u,z,1.48,52);
        const edgeDry=rough?Math.exp(-4*Math.min(u-x,Math.abs(row.bands[i+1][0]-u))):0;
        if(rough)U+=.32*moisture;
        const base=tone(id,s*u,z)*(rough?.82+.36*moisture:1);
        const ambient=1-.27*Math.exp(-9*(lot?Math.abs(u-lot.wall):9))
          -.28*Math.exp(-13*(u-half));
        const joint=id==='kerb'&&Math.abs(z-Math.round(z))<.012?.72:1;
        const c=base*ambient*joint;
        vert(buf,s*u,y,z,U,-z/1.2,rough?rgb(c*(.94+.34*edgeDry),c*(1.04-.15*edgeDry),c*.87):id==='two-tone'?rgb(c*.82,c*.91,c*.89):rgb(c));
      },s);
    }
    if(A.sec.kerb)strip('kerb',a,b,1,(buf,z,f)=>{
      const {rise,kerb}=z===a?A.sec:B.sec;
      vert(buf,s*half,edge(z)+f*(rise+kerb*.014),z,.45+f*.08,-z/1.2,rgb(.35+.36*f));
    },s);
    if(A.sec.bank){
      strip('water',a,b,14,(buf,z,f)=>{
        const u=(z===a?A:B).bands[3][0]-.49+5.54*f;
        const m=.53+.38*Math.sin(f*Math.PI);
        vert(buf,-u,edge(z)-1.99,z,f,-z,rgb(m,m,m));
      },-1);
    }
  }
  let a,b;
  const cuts=new Set(stops);
  for(let z=-91;z<92;z++)cuts.add(z);
  const ordered=[...cuts].sort((x,y)=>x-y);
  for(let j=1;j<ordered.length;j++){
    const lo=ordered[j-1],hi=ordered[j];
    const steps=Math.max(1,Math.ceil((hi-lo)/(cpu?.62:.29)));
    for(let k=0;k<steps;k++){
      a=lerp(lo,hi,k/steps); b=lerp(lo,hi,(k+1)/steps);
      if(local){pavement(-half,0);pavement(0,half)}
      else{
        const stripe=half-.235, dash=def.mark==='double'&&Math.floor((a+100)/3)%2===0;
        pavement(-half,-stripe-.085);line(-stripe);
        pavement(-stripe+.085,dash?-.345:-.085);
        if(dash){line(-.26);pavement(-.175,-.085)}
        line(0);pavement(.085,stripe-.085);line(stripe);pavement(stripe+.085,half);
      }
      side(0);side(1);
    }
  }
  // Short, branching cracks and cold repair seams are sparse events, never
  // repeated features in the base asphalt tile.
  for(let j=0;j<28;j++){
    const z=rng(-55,55),u=(j%2?1:-1)*rng(.55,half-.29);
    let offset=u;
    const steps=Math.floor(rng(8,36));
    for(let k=0;k<steps;k++){
      const last=offset;
      offset=Math.max(-half+.06,Math.min(half-.06,offset+rng(-.052,.052)));
      a=z+k*.127;b=a+.127;
      strip('seal',a,b,1,(buf,Z,f)=>{
        const x=(Z===a?last:offset)+(f-.5)*(.009+.006*Math.sin(Z*13));
        vert(buf,x,road(x,Z)+.001,Z,x,-Z,rgb(rng(.27,.53)));
      });
    }
  }
  for(const [id,buf] of batches){
    signal?.throwIfAborted();
    const g=new T.BufferGeometry();
    for(const [key,data,n] of [['position',buf.p,3],['uv',buf.uv,2],['color',buf.c,3]])
      g.setAttribute(key,new T.Float32BufferAttribute(data,n));
    g.setIndex(buf.i);g.computeVertexNormals();
    let mat;
    const params={vertexColors:true,roughness:1,side:T.DoubleSide};
    if(id==='water'){
      mat=new T.MeshPhongMaterial({color:0x596050,vertexColors:true,specular:0x656854,shininess:68});
      mat.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec2 vBank;\n'+shader.vertexShader.replace('#include <uv_vertex>',
          '#include <uv_vertex>\n vBank = uv;');
        shader.fragmentShader='varying vec2 vBank;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          float s=vBank.x, z=vBank.y;
          float ripple=.016*sin(z*29.+s*32.+sin(s*63.+z*18.)*3.7)
            +.021*sin(z*54.+s*19.+sin(s*102.-z*7.)*2.)+.013*sin(z*13.-s*124.+sin(z*25.));
          float bank=min(s,1.-s)+ripple+.033*sin(z*.63)+.038*sin(z*1.21);
          float fres=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
          vec3 reflection=mix(vec3(.055,.089,.049),vec3(.34,.375,.383),
            smoothstep(.17,.53,bank+fres*.07));
          outgoingLight=mix(outgoingLight*.63,reflection,clamp(.15+fres*.64+ripple,.1,.83));
          #include <opaque_fragment>`);
      };
    }else if(id==='seal'){
      mat=new T.MeshStandardMaterial({...params,color:0x6c6764,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-1});
    }else{
      const scatter=['grass','lawn','hay','bank','grit','road','track','gravel','shingle'].includes(id);
      const n=scatter?(cpu?128:256):cpu?256:['road','pavers','kerb','two-tone','paint','lattice','gravel'].includes(id)?512:256;
      const tile=makeTile(id,{n,wear:.73,seed:def.seed+id.length*801});
      const finish=scatter?scatterTile(tile,def.seed,id==='track'):tile;
      if(scatter)g.attributes.uv.array.forEach((v,i,uv)=>uv[i]=v*.25);
      const maps=surfaceMaps(finish);
      if(cpu){
        mat=new T.MeshLambertMaterial({map:maps.map,vertexColors:true,side:T.DoubleSide});
        mat.map.anisotropy=2;
        maps.normalMap.dispose();maps.aoMap.dispose();
      }else{
        mat=new T.MeshStandardMaterial({...params,...maps});
        mat.normalScale.setScalar(id==='road'||id==='paint'?.54:.83);
      }
      // Match the scatter mask to the physical UVs used to generate roots.
      if(id==='track'||id==='lattice')layout.masks.set(id,{n:finish.n,span:1.2*finish.n/n,cover:finish.cover});
      if(signal)await new Promise(resolve=>setTimeout(resolve,0));
    }
    const mesh=new T.Mesh(g,mat);
    mesh.name='Street · '+id;
    mesh.receiveShadow=true;
    root.add(mesh);
    batches.delete(id);
  }
}
