import * as T from 'three';

// One independent chart for each flat face. The same function addresses the
// bake receivers in Blender and the live batches, without touching grain UVs.
// Curved profiles, tiny cuts and glazing keep the real-time material.
export function daylightLayout(root, receivers=false) {
  const width=1024, charts=[], layers=[];
  const a=new T.Vector3(), b=a.clone(), c=a.clone(), d=a.clone();
  const ab=a.clone(),ac=a.clone();
  const triangleArea=(p,q,r)=>ab.subVectors(q,p).cross(ac.subVectors(r,p)).length()*.5;
  let hash=2166136261, area=0, covered=0;
  function digest(n) { hash=Math.imul(hash ^ n,16777619) }
  for(const mesh of root.children) {
    if(!mesh.isMesh || mesh.material.transparent) continue;
    const g=mesh.geometry,P=g.attributes.position,index=g.index.array;
    const uv=new Float32Array(2*P.count).fill(-1);
    const read=(v,i)=>v.fromBufferAttribute(P,index[i]);
    // Include identity + quantised world geometry to catch changes while
    // tolerating normal cross-engine arithmetic at submillimetre scale.
    digest(P.count);digest(index.length);
    for(const c of mesh.material.name)digest(c.charCodeAt(0));
    const hits=new Uint16Array(P.count);
    for(const n of index)hits[n]++;
    let count=0;
    for(let i=0;i<index.length;i+=3) {
      const v=index[i], w=index[i+1], x=index[i+2];
      read(a,i);read(b,i+1);read(c,i+2);
      const size=triangleArea(a,b,c);
      area+=size;
      if(!size)continue;
      const box=i+5<index.length && w===v+2 && x===v+1 && index[i+3]===w &&
        index[i+4]===v+3 && index[i+5]===x && hits[v]===1 && hits[v+3]===1;
      const flat=hits[v]===1&&hits[w]===1&&hits[x]===1;
      const panel=!box && flat && i+5<index.length && hits[index[i+3]]===1 &&
        hits[index[i+4]]===1 && hits[index[i+5]]===1 &&
        read(d,i+3).equals(a) && read(d,i+4).equals(c);
      if(box||panel) {
        read(d,i+(box?4:5));
        const other=box?triangleArea(b,d,c):triangleArea(a,c,d);
        area+=other;
        if(size+other>.0005 && other>0) {
          const dx=Math.max(a.distanceTo(b),c.distanceTo(d));
          const dy=box?Math.max(a.distanceTo(c),b.distanceTo(d)):Math.max(a.distanceTo(d),b.distanceTo(c));
          charts.push({uv,P,index,i,box,panel,dx,dy});
          covered+=size+other;count++;
        }
        i+=3;
      }else if(flat && size>.001) {
        charts.push({uv,P,index,i,dx:a.distanceTo(b),dy:a.distanceTo(c)});
        covered+=size;count++;
      }
    }
    if(count)layers.push({mesh,uv});
  }
  for(const r of charts) {
    r.w=Math.min(width-2,Math.max(2,Math.ceil(r.dx*13)));
    r.h=Math.max(2,Math.ceil(r.dy*13));
    if(r.h>r.w){[r.w,r.h]=[r.h,r.w];r.swap=true}
  }
  charts.sort((a,b)=>b.h-a.h||b.w-a.w);
  let x=0,y=0,row=0;
  for(const r of charts){
    if(x+r.w+2>width){y+=row;row=x=0}
    r.x=x+1;r.y=y+1;
    row=Math.max(row,r.h+2);
    x+=r.w+2;
  }
  const height=y+row, data=receivers?[]:null;
  for(const {P,index,i,box,panel,uv,x,y,w,h,swap} of charts){
    const corners=box?[0,1,2,1,3,2]:panel?[0,1,3,0,3,2]:[0,1,2];
    digest(x);digest(y);digest(w);digest(h);
    for(const [j,corner] of corners.entries()) {
      const k=index[i+j],u=swap?corner>>1:corner&1,v=swap?corner&1:corner>>1;
      const px=P.getX(k),py=P.getY(k),pz=P.getZ(k);
      digest(Math.round(px*1000));digest(Math.round(py*1000));digest(Math.round(pz*1000));
      // Sample pixel centres on all four borders, with a full guard band.
      uv[2*k]=(x+.5+u*(w-1))/width;
      uv[2*k+1]=(y+.5+v*(h-1))/height;
      if(data)data.push(px,py,pz,(x+u*w)/width,(y+v*h)/height);
    }
  }
  const meta={width,height,charts:charts.length,coverage:covered/area,signature:(hash>>>0).toString(16)};
  return {meta,layers,receivers:data?Float32Array.from(data):null};
}
