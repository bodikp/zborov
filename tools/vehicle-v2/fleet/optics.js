import * as T from 'three';
import {nets} from './nets.js';

// Control points in tenths of a millimetre. The front and rear corner
// assemblies are fixed to the wings and reflected across the centreline.
export function optics(body){
  const batch=new Map();
  function mat(name,color,roughness,metalness){
    const m=new T.MeshStandardMaterial({name,color,roughness,metalness,side:T.DoubleSide});
    batch.set(m,[]);
    return m;
  }
  const gasket=mat('optic gasket',0x111419,.39,.17);
  const silver=mat('specular cup',0xdddddd,.113,.91);
  const lamp=mat('headlamp lens',0xb2b5b7,.14,.69);
  const cover=mat('lamp cover',0xb1cad3,.046,.24);
  Object.assign(cover,{transparent:true,opacity:.24,depthWrite:false});
  const red=mat('stop light',0xbd0c13,.134,.31);
  const ruby=mat('ribbed acrylic',0x720107,.21,.42);
  const signal=mat('indicator',0xd88d40,.177,.48);
  const crystal=mat('clear optic',0xbab5b2,.16,.58);
  for(const side of [-1,1])for(const end of [1,2]){
    const rear=end===2;
    const net=nets[body.name+end].map(row=>row.map(([x,y,z])=>new T.Vector3(x,y,z*side).multiplyScalar(.0001)));
    const pos=(u,v)=>{
      const x=Math.min(15,Math.floor(16*u)),y=Math.min(5,Math.floor(6*v));
      const row=j=>net[j][x].clone().lerp(net[j][x+1],16*u-x);
      return row(y).lerp(row(y+1),6*v-y);
    };
    function point(u,v,h){
      const p=pos(u,v);
      const a=(rear?-1:1)*Math.max(0,Math.min(1,(u-.12)/.92));
      const k=Math.abs(a)*1.36;
      return p.addScaledVector(new T.Vector3((rear?-1:1)*Math.cos(k),.08,side*Math.sin(k)),h);
    }
    function patch(m,n,k,fn){
      const buf=batch.get(m);
      let prev;
      for(let j=0;j<=k;j++){
        const row=Array.from({length:n+1},(_,i)=>fn(i/n,j/k).toArray());
        if(j)for(let i=0;i<n;i++){
          const a=prev[i],b=prev[i+1],c=row[i+1],d=row[i];
          if(side>0)buf.push(...a,...d,...c,...c,...b,...a);
          else buf.push(...a,...b,...c,...c,...d,...a);
        }
        prev=row;
      }
    }
    // Return into the pressed metal. Keep a narrow seal around the cover.
    for(const j of [0,1]){
      patch(gasket,32,3,(u,v)=>point(u,j,-.045+.059*v));
      patch(gasket,18,3,(v,u)=>point(j,v,-.045+.059*u));
      patch(gasket,32,2,(u,v)=>point(u,j+(1-2*j)*.026*v,.014));
    }
    if(!rear){
      patch(gasket,32,12,(u,v)=>point(u,v,.002));
      for(const [cx,rx] of [[.25,.19],[.643,.173]]){
        patch(silver,36,10,(u,v)=>{
          const a=u*2*Math.PI,r=v*.96;
          return point(cx+rx*r*Math.cos(a),.49+.356*r*Math.sin(a),.005+.01*r*r+.001*Math.cos(12*a));
        });
        patch(lamp,24,5,(u,v)=>point(cx+.041*v*Math.cos(u*6.283),.49+.081*v*Math.sin(u*6.283),.016-.005*v));
      }
      patch(signal,5,10,(u,v)=>point(.865+.037*u,.24+.53*v,.012));
      patch(crystal,32,2,(u,v)=>point(.04+.91*u,.835+.053*v,.014));
      patch(cover,32,18,(u,v)=>point(u,v,.018+.007*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)));
    }else{
      patch(red,32,18,(u,v)=>point(u,v,.016));
      for(const h of [.14,.51,.77]){
        patch(ruby,28,4,(u,v)=>point(.033+.931*u,h+.024*v,.017+.002*Math.sin(Math.PI*v)));
      }
      const tall=body.name==='sprinter';
      patch(crystal,48,8,(u,v)=>point(.028+(body.name==='fabia'?.55:.911)*u,(tall?.28:.208)+(tall?.358:.178)*v,.019+.001*Math.cos(48*Math.PI*u)));
    }
  }
  for(const [material,positions] of batch){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,material);
    mesh.receiveShadow=mesh.castShadow=true;
    body.add(mesh);
  }
}

// Attach rigid plates after the shell fit. Sample the swept width so the
// corners sit outside the metal even on a curved or asymmetric door.
export function plates(body,coach=false){
  body.updateMatrixWorld(true);
  const skin=body.children.filter(m=>['enamel','seals','steel'].includes(m.material.name));
  for(const m of skin)m.geometry.computeBoundingSphere();
  const hatch=skin.find(m=>m.userData.joint?.startsWith('Hatch:')).userData.joint;
  const [nose,tail]={fabia:[coach?.533:.555,.796],kodiaq:[coach?.713:.669,.906],sprinter:[.55,.834],t5:[coach?.427:.623,.944]}[body.name];
  for(const s of [-1,1]){
    const back=s<0,y=back?tail:nose,z=back&&body.name==='sprinter'?-.426:0;
    const width=back&&body.name==='t5'?.37:.52;
    const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(-s,0,0));
    let x=0;
    for(const u of [-1,0,1])for(const v of [-1,0,1]){
      ray.ray.origin.set(s*5,y+v*.05,z+u*width/2);
      const hit=ray.intersectObjects(skin,false)[0];
      if(hit)x=Math.max(x,s*hit.point.x);
    }
    if(x<1.5)throw Error('Missing plate support');
    for(const face of [false,true]){
      const g=new T.BoxGeometry(face?.005:.028,face?.11:.133,width+(face?0:.022));
      g.translate(s*(x+(face?.018:.001)),y,z);
      const m=new T.Mesh(g,new T.MeshStandardMaterial({name:face?'plate':'frame',color:face?0xd9d9d4:0x171a1f,roughness:.32}));
      if(back)m.userData.joint=hatch;
      body.add(m);
    }
  }
}
