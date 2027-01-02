import {walkingFronts} from '../../assets/scenes/presov.js';
import {BufferAttribute} from 'three';
import samples from '../../places/sk/localities/presov/worlds/2026/ground.json' with {type:'json'};

// Five-metre DMR observations in the rotated street frame. Smooth over
// adjacent cells because the ground model interpolates under roofs and
// tree cover. Keep the basin level and blend back to grade at the apron.
const c=Math.cos(24*Math.PI/180),s=Math.sin(24*Math.PI/180);
const clamp=(v,m=1)=>Math.max(0,Math.min(m,v));
const grid=samples.map((row,j)=>row.map((_,i)=>{
  let h=0;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)
    h+=samples[clamp(j+a,40)][clamp(i+b,24)]*(a?1:2)*(b?1:2);
  return h/1600;
}));
function surface(x,z){
  const u=clamp((x*c-z*s+56)/5,24),v=clamp((x*s+z*c+80)/5,40);
  const i=Math.min(23,Math.floor(u)),j=Math.min(39,Math.floor(v));
  const row=k=>grid[k][i]*(1+i-u)+grid[k][i+1]*(u-i);
  return row(j)*(1+j-v)+row(j+1)*(v-j);
}
const pool=surface(49.7,86.61);
export function grade(x,z){
  const t=clamp((Math.hypot(x-49.7,z-86.61)-6)/6);
  return pool+(surface(x,z)-pool)*t;
}

// Long kerbs and asphalt strips otherwise bridge low points in a straight
// chord. Split long edges in plan before applying the height field.
function subdivide(g){
  const p=g.attributes.position.array,indices=g.index.array,extra=[],faces=[];
  const point=(i,k)=>i<p.length/3?p[i*3+k]:extra[i-p.length/3][k];
  function triangle(a,b,d){
    const length=(i,j)=>(point(i,0)-point(j,0))**2+(point(i,2)-point(j,2))**2;
    const ab=length(a,b),bd=length(b,d),da=length(d,a);
    if(Math.max(ab,bd,da)<=2.25){faces.push(a,b,d);return}
    if(bd>ab&&bd>=da)[a,b,d]=[b,d,a];
    else if(da>ab)[a,b,d]=[d,a,b];
    const mid=p.length/3+extra.length;
    extra.push([(point(a,0)+point(b,0))/2,0,(point(a,2)+point(b,2))/2,a,b]);
    triangle(a,mid,d);triangle(mid,b,d);
  }
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],d=indices[i+2];
    const size=Math.max(Math.abs(p[3*a]-p[3*b]),Math.abs(p[3*a]-p[3*d]),Math.abs(p[3*a+2]-p[3*b+2]),Math.abs(p[3*a+2]-p[3*d+2]));
    if(size>100){
      // The walk index already used the inner slab. Only the upward face
      // of the outer 315 × 395 m slab should back the draped pavement.
      // Flattening both boxes (including their undersides) causes z-fighting.
      const area2=(p[3*b+2]-p[3*a+2])*(p[3*d]-p[3*a])-
        (p[3*b]-p[3*a])*(p[3*d+2]-p[3*a+2]);
      if(area2>120*200+1)faces.push(a,b,d);
    }else if(size>1&&Math.min(p[3*a+1],p[3*b+1],p[3*d+1])<.25)triangle(a,b,d);
    else faces.push(a,b,d);
  }
  if(!extra.length){g.setIndex(faces);return}
  for(const [name,attr] of Object.entries(g.attributes)){
    const n=attr.itemSize,arr=new attr.array.constructor(attr.array.length+n*extra.length);
    arr.set(attr.array);
    let at=attr.array.length;
    for(const [,,,a,b] of extra)for(let k=0;k<n;k++)arr[at++]=(arr[a*n+k]+arr[b*n+k])/2;
    g.setAttribute(name,new BufferAttribute(arr,n,attr.normalized));
  }
  g.setIndex(faces);
}

// The landmark datum stays level above the graded plinth. Reuse it for
// both the masonry and the eye/controls transferred from the flat study.
export function landmarkDatum(asset){
  const station=asset?.endsWith('mikulas')?[0,0]:asset?.endsWith('palac')?[48,-12]:[0,-50];
  return grade(...station);
}

export function drape(model){
  // Keep roof lines and tracery of individual landmarks horizontal. Ease
  // their plinths into the paving. Original photo studies stay unchanged.
  const levels=new Map(walkingFronts.map(({id,line:[[x,z],[u,v]]})=>[id,grade((x+u)/2,(z+v)/2)]));
  // Keep display cases on stepped datum lines along the park slope.
  // Interpolate in the piers, below the skirting and above the shop heads.
  const shops=new Map();
  for(const {id,line:[[x,z],[u,v]],shops:n} of walkingFronts){
    if(!['po-75','po-73'].includes(id))continue;
    const dx=u-x,dz=v-z;
    const heights=Array.from({length:n},(_,i)=>grade(x+dx*(i+.5)/n,z+dz*(i+.5)/n));
    shops.set(id,(a,b)=>{
      const station=n*((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz);
      const i=Math.round(station);
      if(i<=0||i>=n)return heights[i<=0?0:n-1];
      return heights[i-1]+(heights[i]-heights[i-1])*clamp(.5+5*(station-i));
    });
  }
  for(const [name,part] of Object.entries(model.parts)){
    if(name==='Trees'){
      for(const tree of part.children)tree.position.y+=grade(tree.position.x,tree.position.z);
      continue;
    }
    const fixed=part.userData.assetId;
    const base=landmarkDatum(fixed);
    for(const mesh of part.children){
      const g=mesh.geometry;
      if(!g?.index)continue;
      if(name==='Hlavná')subdivide(g);
      const p=g.attributes.position.array;
      const runs=name==='Street fronts'?(g.userData.parts??[]):[];
      let run=0,shop,level=fixed?base:undefined;
      for(let i=0;i<p.length;i+=3){
        if(run<runs.length&&g.index.array[runs[run].first*3]*3===i)
          {const id=runs[run++].id;level=levels.get(id);shop=shops.get(id)}
        const x=p[i],y=p[i+1],z=p[i+2];
        if(shop){
          const local=shop(x,z);
          p[i+1]+=local+(grade(x,z)-local)*clamp(1-y/.38)+(level-local)*clamp((y-3.4)/1.38);
          continue;
        }
        const t=level===undefined?0:clamp((y-.2)/3);
        p[i+1]+=t*(level??0)+(1-t)*grade(x,z);
      }
      if(name==='Hlavná'){
        // Keep the horizon plane below the lowest surveyed pavement.
        const a=g.index.array;
        for(let j=0;j<a.length;j+=3){
          const i=a[j]*3,k=a[j+1]*3,l=a[j+2]*3;
          if(Math.max(Math.abs(p[i]-p[k]),Math.abs(p[i]-p[l]),Math.abs(p[i+2]-p[k+2]),Math.abs(p[i+2]-p[l+2]))>100)
            p[i+1]=p[k+1]=p[l+1]=-6;
        }
      }
      g.computeVertexNormals();g.computeBoundingSphere();
    }
  }
  for(const {eye} of model.reflections)eye[1]+=grade(eye[0],eye[2]);
  return model;
}
