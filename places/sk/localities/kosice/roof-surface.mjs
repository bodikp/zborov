// Sample the built exterior at DMP cell centres. The input is an array of
// local [x,z] pairs in metres. Keep geodesy and raw survey data in GDAL.
import {readFileSync} from 'node:fs';
import {Group} from 'three';
import {construction} from '../../../../assets/architecture/batch.js';
import {buildStElisabethCathedral} from '../../../../assets/architecture/ke-elisabeth.js';
import {buildStMichaelChapel,michaelId} from '../../../../assets/architecture/ke-michael.js';
import {cathedralId} from '../../../../assets/architecture/ke-elisabeth-parts.js';

// Unrotated, metre-wide buckets keep the work linear in surface area.
// Centring each ray in the measured cell avoids inventing sub-cell returns.
export function roofSurface(points,subject=cathedralId){
  const build=new Map([[cathedralId,buildStElisabethCathedral],[michaelId,buildStMichaelChapel]]).get(subject);
  if(!build)throw Error('No roof sampler for '+subject);
  return sampleRoof(points,build,subject+'.exterior.');
}

export function sampleRoof(points,build,prefix){
  const buckets=new Map(),hits=points.map(()=>null);
  for(const [i,[x,z]] of points.entries()){
    const key=Math.floor(x)+','+Math.floor(z);
    if(!buckets.has(key))buckets.set(key,[]);
    buckets.get(key).push(i);
  }
  const batch=construction();
  build(batch);
  const model=batch.finish(new Group());
  for(const {geometry:g,material} of model.children){
    const p=g.attributes.position.array,indices=g.index.array,parts=g.userData.parts;
    for(let r=0;r<parts.length;r++){
      const {id,first}=parts[r];
      if(!id.startsWith(prefix))continue;
      const end=parts[r+1]?.first*3||indices.length;
      for(let j=3*first;j<end;j+=3){
        const a=indices[j]*3,b=indices[j+1]*3,c=indices[j+2]*3;
        const x=p[a],z=p[a+2],dx=p[b]-x,dz=p[b+2]-z,ex=p[c]-x,ez=p[c+2]-z;
        const det=dx*ez-dz*ex;
        if(Math.abs(det)<1e-9)continue;
        for(let u=Math.floor(x+Math.min(0,dx,ex));u<=x+Math.max(0,dx,ex);u++)
          for(let v=Math.floor(z+Math.min(0,dz,ez));v<=z+Math.max(0,dz,ez);v++){
            const candidates=buckets.get(u+','+v);
            if(!candidates)continue;
            for(const i of candidates){
              const X=points[i][0]-x,Z=points[i][1]-z;
              const s=(X*ez-Z*ex)/det,t=(Z*dx-X*dz)/det;
              if(s<0||t<0||s+t>1)continue;
              const y=p[a+1]*(1-s-t)+p[b+1]*s+p[c+1]*t;
              if(y>(hits[i]?.y??-Infinity))hits[i]={id,y};
            }
          }
      }
    }
    g.dispose();material.dispose();
  }
  return hits;
}
if(import.meta.main)console.log(JSON.stringify(roofSurface(JSON.parse(readFileSync(0,'utf8')),process.argv[2])));
