import * as T from 'three';
import { random } from '../vegetation/geometry.js';
import { Strips, tint, point, windSurface } from '../ground/geometry.js';

// A fixed population in the narrow strip immediately beside each road.
// Density changes always keep the same prefix and no tuft changes with camera distance.
export function verge(root,layout,cpu) {
  const g=new Strips(),rng=random(layout.definition.seed+404);
  for(let i=0;i<13;i++){
    const a=rng(0,6.283),x=Math.cos(a),z=Math.sin(a),height=rng(.48,1.03),w=rng(.018,.046);
    const col=tint(0x858e52,rng(.56,1.15));
    const p=point(x*.19,0,z*.19),u=point(z*w,0,-x*w);
    const b=g.vertex(p.clone().add(u),tint(0x534421),0);
    g.vertex(p.clone().sub(u),tint(0x534421),0);
    const m=point(x*.29,height*.66,z*.29);
    g.vertex(m.clone().add(u),col,height);
    g.vertex(m.clone().sub(u),col,height);
    g.join(b,b+2);
    g.vertex(point(x*.53,height,z*.53),col.clone().multiplyScalar(1.26),height);
    g.face(b+2,b+3,b+4);
  }
  const wind=windSurface(),matrix=new T.Matrix4(),s=new T.Vector3();
  const limit=cpu?1800:19500;
  const mesh=new T.InstancedMesh(g.geometry(),wind.material,limit);
  mesh.name='Roadside tufts';mesh.receiveShadow=true;
  let n=0;
  for(let j=0;j<limit*2&&n<limit;j++){
    const k=j%2,bank=layout.definition.sides[k]==='bank';
    const z=rng(-36,38),d=bank&&j%6===0?rng(7,11.8):rng(.06,bank?3.6:2.65);
    const x=layout.route(z)+(k?1:-1)*(layout.halfRoad+d);
    const q=layout.sample(x,z);
    if(!q.cover)continue;
    const lawn=q.cover==='lawn';
    const size=(q.material==='lattice'?.044:lawn?.062:bank?.21:.13)*rng(.57,1.22);
    const width=lawn?.14:.18;
    mesh.setMatrixAt(n,matrix.makeRotationY(rng(0,6.28)).scale(s.set(width,size,width))
      .setPosition(x,q.height-.004,z));
    mesh.setColorAt(n,tint(bank?0xcbd8b1:0xe4dfcd,rng(.59,1.04)));
    n++;
  }
  mesh.count=n;root.add(mesh);
  return {
    update(t,state){
      wind.update(t,state.wind);
      mesh.count=Math.min(n,Math.round(n*state.grass));
      return mesh.count*13;
    },
    dispose(){mesh.removeFromParent();mesh.dispose();mesh.geometry.dispose();wind.dispose()},
  };
}
