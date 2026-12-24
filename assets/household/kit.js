import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { surface } from './surfaces.js';

const Y = new T.Vector3(0,1,0);
export function random(seed) {
  let x=seed>>>0;
  return () => ((x=(Math.imul(1664525,x)+1013904223)>>>0)/4294967296);
}
export function kit(seed=1) {
  const root = new T.Group(), rand = random(seed), counts=new Map();
  const assert = (condition, message) => { if (!condition) throw new RangeError(message) };
  const namePart=(o,n,pos,rot,parent)=>{
    let i=counts.get(n)||0;
    counts.set(n,i+1);
    o.name = n + (i?'_'+i:'');
    if(pos)o.position.fromArray(pos);
    if(rot)o.rotation.set(...rot);
    (parent||root).add(o);
    return o;
  };
  function mesh(n,m,g,pos,rot,parent){
    if(!g.attributes.normal)g.computeVertexNormals();
    const o=new T.Mesh(g,typeof m==='string'?surface(m):m);
    o.castShadow=!o.material.transparent;
    o.receiveShadow=true;
    return namePart(o,n,pos,rot,parent);
  }
  function group(n,pos,rot,parent){return namePart(new T.Group(),n,pos,rot,parent)}
  function box(n,m,pos,dim,rot,parent,bevel=0) {
    assert(dim.length===3&&dim.every(d=>d>0&&Number.isFinite(d)),n+' size '+dim);
    const [w,h,d]=dim;
    const g=bevel>0 ? new RoundedBoxGeometry(w,h,d,1,Math.min(bevel,.45*Math.min(w,h,d))) : new T.BoxGeometry(w,h,d);
    const out=mesh(n,m,g,pos,rot,parent), kind=out.material.userData.pattern;
    // Project boards in real units. Each sawn piece gets its own grain origin.
    const axes=[0,1,2].sort((a,b)=>dim[b]-dim[a]),u=rand(),v=rand();
    if(kind && g.attributes.uv){
      const {position:P,normal:N,uv}=g.attributes, period=out.material.userData.period;
      for(let i=0;i<P.count;i++){
        const j=Math.abs(N.getX(i))>.55?0:Math.abs(N.getY(i))>.55?1:2;
        const a=axes[0]===j?axes[1]:axes[0];
        const b=3-j-a;
        uv.setXY(i,P.getComponent(i,a)/period+u,P.getComponent(i,b)/period+v);
      }
    }
    return out;
  }
  function cyl(n,m,pos,rt,rb,h,rot,parent,segments=24) {
    assert(rt>=0&&rb>=0&&(rt+rb)>0&&h>0,n+' invalid cylinder');
    return mesh(n,m,new T.CylinderGeometry(rt,rb,h,segments),pos,rot,parent);
  }
  function span(a,b,make) {
    const start = new T.Vector3(...a), delta=new T.Vector3(...b).sub(start);
    const o=make(start.addScaledVector(delta,.5).toArray(),delta.length());
    o.quaternion.setFromUnitVectors(Y,delta.normalize());
    return o;
  }
  return {root,rand,mesh,assert,box,cyl,group,
    beam:(n,m,a,b,w,d,parent)=>span(a,b,(pos,h)=>box(n,m,pos,[w,h,d],null,parent)),
    rod:(n,m,a,b,r,parent,segments=12)=>span(a,b,(pos,h)=>cyl(n,m,pos,r,r,h,null,parent,segments)),
    torus:(n,m,pos,r,t,rot,parent)=>mesh(n,m,new T.TorusGeometry(r,t,10,40),pos,rot,parent),
    ball:(n,m,pos,radii,parent)=>mesh(n,m,new T.SphereGeometry(1,24,14).scale(...radii),pos,null,parent),
    pipe:(n,m,points,r,parent,segments=24)=>mesh(n,m,new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),segments,r,8,false),null,null,parent),
    lathe:(n,m,pos,profile,parent,segments=40)=>mesh(n,m,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),segments),pos,null,parent)
  };
}
