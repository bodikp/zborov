// Sky visibility at street level. A 25 × 33.3 cm sample grid follows the
// oblique avenue and both turns. Leave sunlight to the shadow camera.
import {DataTexture,RedFormat,LinearFilter,LinearMipmapLinearFilter,Float32BufferAttribute} from 'three';
import {terraces} from '../../places/sk/localities/kosice/hlavna-fronts.js';
import {wall} from '../architecture/stonework.js';
import {houses} from '../../places/sk/localities/kosice/fronts.js';
import {lawns,alzbetina,portalLamps,choirLamps,tramLamps} from '../../places/sk/localities/kosice/plan.js';
import plan from '../../worlds/sk/kosice/2026/placements.json' with {type:'json'};

const width=1408,height=4096;
const u=(x,z)=>4*(x-.35*z+105),v=z=>3*(z+870);

export function streetAmbient(park){
  const pixels=new Uint8Array(width*height).fill(255);
  // Distance to the nearest point on the footprint. Use the deepest
  // shade at joins so extra vertices never leave black spots on curves.
  function shade([x,z],[X,Z],radius,depth){
    const dx=X-x,dz=Z-z,length2=dx*dx+dz*dz||1;
    const pad=radius*4.25;
    const left=Math.max(0,Math.floor(Math.min(u(x,z),u(X,Z))-pad));
    const right=Math.min(width,Math.ceil(Math.max(u(x,z),u(X,Z))+pad));
    const top=Math.max(0,Math.floor(v(Math.min(z,Z)-radius)));
    const bottom=Math.min(height,Math.ceil(v(Math.max(z,Z)+radius)));
    for(let j=top;j<bottom;j++){
      const worldZ=(j+.5)/3-870,b=worldZ-z;
      for(let i=left;i<right;i++){
        const a=(i+.5)/4+.35*worldZ-105-x;
        const t=Math.max(0,Math.min(1,(a*dx+b*dz)/length2));
        const d2=((a-t*dx)**2+(b-t*dz)**2)/radius**2;
        if(d2>=1)continue;
        const k=j*width+i;
        pixels[k]=Math.min(pixels[k],255*(1-depth*(1-Math.sqrt(d2))**2));
      }
    }
  }
  function path(points,radius,depth,closed=true){
    for(let i=closed?0:1;i<points.length;i++)shade(points[i-1]??points.at(-1),points[i],radius,depth);
  }
  for(const line of [...houses,...plan.fronts,...plan.context].map(row=>row.line)
    .concat([alzbetina.north,alzbetina.south,plan.theatre])){
    path(line,10,.59,false);
    path(line,1.45,.94,false);
  }
  for(const outline of [...plan.beds.map(b=>b.outline),...Object.values(lawns),...plan.water])
    path(outline,1.15,.77);
  // Project sky occlusion under terrace edges from the same local frame
  // as the decks. The continuous platform at 22 has no seams between bays.
  for(const {address,line:[[x,z],[X,Z]]} of plan.fronts){
    if(!terraces[address])continue;
    const axis=wall(x,z,Math.atan2(Z-z,X-x));
    const edge=(a,b,c,d)=>path([[a,b],[c,b],[c,d],[a,d]].map(([u,v])=>{
      const [x,,z]=axis(u,0,v);
      return [x,z];
    }),.93,.92);
    if(address==='22')edge(.975,.914,12.665,4.206);
    else for(const [u,v] of terraces[address])edge(u-1.39,v-1.27,u+1.39,v+1.27);
  }
  for(const pt of [...plan.lamps,...portalLamps,...tramLamps,...choirLamps])shade(pt,pt,.92,.95);
  for(const {position:{x,z}} of park.children){
    shade([x,z],[x,z],5.2,.63);
    shade([x,z],[x,z],1.2,.96);
  }
  const map=new DataTexture(pixels,width,height,RedFormat);
  map.channel=1;
  map.magFilter=LinearFilter;
  map.minFilter=LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

export function groundShade(model){
  const map=streetAmbient(model.parts.Trees);
  for(const name of ['Square','Alžbetina · context','Hlavná','Hlavná · park']){
    for(const mesh of model.parts[name].children){
      if(!/ · (graniteSetts|paving|turf|asphalt)$/.test(mesh.name))continue;
      const p=mesh.geometry.attributes.position;
      const uv=new Float32BufferAttribute(new Float32Array(2*p.count),2);
      for(let i=0;i<p.count;i++)uv.setXY(i,u(p.getX(i),p.getZ(i))/width,v(p.getZ(i))/height);
      mesh.geometry.setAttribute('uv1',uv);
      mesh.material.aoMap=map;
      mesh.material.aoMapIntensity=1;
    }
  }
  return map;
}
