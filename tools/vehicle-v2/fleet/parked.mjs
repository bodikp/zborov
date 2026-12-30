// Quick geometry-only cache for trial rasterization. Accept only the local
// parked GLB layout from raster.mjs. Never use this for final exports.
import {Group,Mesh,MeshBasicMaterial,BufferGeometry,BufferAttribute} from 'three';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
export function parked(folder,key){
  const bytes=readFileSync(folder+'/'+key+'-finish.glb');
  const end=20+bytes.readUInt32LE(12);
  const d=JSON.parse(bytes.toString('utf8',20,end));
  const car=new Group();
  car.name=key;
  for(const n of d.nodes){
    if(n.mesh===undefined)continue;
    assert.ok(!n.translation&&!n.rotation&&!n.scale&&!n.matrix);
    const [p]=d.meshes[n.mesh].primitives;
    const g=new BufferGeometry();
    for(const attr of ['POSITION','NORMAL','INDEX']){
      const id=attr==='INDEX'?p.indices:p.attributes[attr];
      if(id===undefined)continue;
      const a=d.accessors[id],v=d.bufferViews[a.bufferView];
      const Type={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType];
      const stride=a.type==='SCALAR'?1:3;
      assert.ok(!v.byteStride||v.byteStride===stride*Type.BYTES_PER_ELEMENT);
      const data=new Type(bytes.buffer,bytes.byteOffset+end+8+(v.byteOffset||0)+(a.byteOffset||0),a.count*stride);
      const buffer=new BufferAttribute(data.slice(),stride);
      if(attr==='INDEX')g.setIndex(buffer);
      else g.setAttribute(attr.toLowerCase(),buffer);
    }
    const m=new Mesh(g,new MeshBasicMaterial({name:d.materials[p.material].name}));
    m.userData=n.extras||{};
    car.add(m);
  }
  return car;
}
