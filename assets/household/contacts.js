import * as T from 'three';

// Movable furnishings are separate from the shell. Pair the baked indirect
// light with small live contact shadows where each foot meets its support.
// Only the interactive view needs these. Cycles traces the objects directly.
let material;
function softShadow(){
  if(material)return material;
  const n=64,pixels=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const r2=((x+.5)/n-.5)**2+((y+.5)/n-.5)**2;
    pixels.set([255,255,255,Math.round(170*Math.max(0,1-4*r2)**2)],4*(y*n+x));
  }
  const map=new T.DataTexture(pixels,n,n);
  map.magFilter=map.minFilter=T.LinearFilter;
  map.needsUpdate=true;
  material=new T.MeshBasicMaterial({color:0x2b180e,map,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,opacity:.76});
  return material;
}
export function contacts(items){
  const pos=[],uv=[],idx=[];
  function spot(x,y,z,rx,rz){
    const k=pos.length/3;
    pos.push(x-rx,y,z-rz,x-rx,y,z+rz,x+rx,y,z+rz,x+rx,y,z-rz);
    uv.push(0,0,0,1,1,1,1,0);
    idx.push(k,k+1,k+2,k,k+2,k+3);
  }
  for(const item of items){
    const {wall,ceiling}=item.userData.attachment??{};
    if(wall!==undefined||ceiling!==undefined||['04','06'].includes(item.userData.asset))continue;
    const b=new T.Box3().setFromObject(item,true),c=b.getCenter(new T.Vector3());
    const d=b.getSize(new T.Vector3()), surface=b.min.y+.001;
    const onTable=!!item.userData.support;
    spot(c.x,surface,c.z,d.x*(onTable?.69:.8),d.z*(onTable?.69:.92));
    if(onTable)continue;
    item.traverse(o=>{
      if(!o.isMesh)return;
      const part=new T.Box3().setFromObject(o,true);
      if(part.min.y>surface+.006)return;
      const size=part.getSize(new T.Vector3()),center=part.getCenter(new T.Vector3());
      if(Math.max(size.x,size.z)>.38)return;
      spot(center.x,surface,center.z,.085+size.x,.085+size.z);
    });
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);
  const m=new T.Mesh(g,softShadow());
  m.name='Furniture contacts';
  return m;
}
