import * as T from 'three';
import {gardenTree} from '../../assets/vegetation/study-tree.js';
import {gardenShrub} from '../../assets/vegetation/garden.js';
import {fence} from '../../assets/scenes/exterior.js';

const absIndex=(x,z,n)=>Math.abs(Math.trunc(x*31+z*187))%n;
const {hypot,sin,cos,atan2,min,max}=Math;

export function margins(t,plan,center,height){
  for(const [x,z,h] of plan.shrubs??[]){
    const d=hypot(center[0]-x,center[1]-z);
    if(d>46)continue;
    const form=['bank','loose','spread','screen'][absIndex(x,z,4)];
    gardenShrub(t.at(x,height(x,z)-.09,z,x*6+z),x+'/'+z,form,
      {width:min(1.9,h*1.25),depth:min(1.45,h),height:h,compact:true});
  }
  for(const f of plan.fences){
    const [a,b]=f.points;
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,d=hypot(center[0]-x,center[1]-z);
    if(d>92)continue;
    const w=hypot(a[0]-b[0],a[1]-b[1]),wall=t.at(x,0,z,atan2(a[1]-b[1],b[0]-a[0]));
    const grade=k=>{const [u,,v]=wall.point(k,0,0);return height(u,v)};
    fence(wall,w,{pattern:['slat','wire','picket','arch'][f.style],height:1.16+f.style*.08,grade,color:[0x574735,0x535340,0x725239,0x49493f][f.style]});
    if(d<42&&w>1.8&&f.inset){
      gardenShrub(wall.at(0,grade(0)-.12,f.inset),f.id+f.points[0],['loose','bank','screen','round'][f.style],
        {width:min(w-.2,1.8),depth:1,height:[1.38,.65,1.62,.88][f.style],compact:true});
    }
  }
}

export function canopy(scene,trees,center,height,overview){
  const root=new T.Object3D(),count=trees.length;
  const clumps=overview?1:16;
  const leaf=new T.InstancedMesh(new T.IcosahedronGeometry(1,overview?0:1),
    new T.MeshStandardMaterial({flatShading:true}),count*clumps);
  const trunks=new T.InstancedMesh(new T.CylinderGeometry(.09,.15,1,6),
    new T.MeshStandardMaterial({color:0x625042}),count);
  const specimens=new Map();
  let n=0;
  for(const [x,z,h] of trees){
    const y=height(x,z);
    if(!overview&&hypot(x-center[0],z-center[1])<60){
      const id=h>8?absIndex(x,z,2)*2:absIndex(x,z,3);
      if(!specimens.has(id))specimens.set(id,gardenTree(['lime','apple','oak'][id],id,0,0,1));
      const specimen=specimens.get(id).clone();
      specimen.scale.multiplyScalar(h);specimen.rotation.y=x*16+z;
      specimen.position.set(x,y-.1,z);scene.add(specimen);continue;
    }
    root.scale.set(h*.10,h*.68,h*.10);root.position.set(x,y+.31*h,z);root.updateMatrix();
    trunks.setMatrixAt(n,root.matrix);
    for(let i=0;i<clumps;i++){
      const a=i*2.4+x*13+z,offset=i&&h*(.14+.064*cos(a*7));
      root.position.set(x+offset*sin(a),y+h*(i?.6+.13*sin(i*31+x):.68),z+offset*cos(a));
      root.scale.set(h*(i?.136:.21),h*(i?.17:.28),h*(i?.14:.2));root.updateMatrix();
      leaf.setMatrixAt(n*clumps+i,root.matrix);
      leaf.setColorAt(n*clumps+i,new T.Color().setHSL(.225+.028*cos(z),.38,.26+.047*sin(a)+.04*cos(x)));
    }
    n++;
  }
  leaf.count=n*clumps;trunks.count=n;
  leaf.castShadow=leaf.receiveShadow=trunks.castShadow=trunks.receiveShadow=true;
  scene.add(leaf,trunks);
}
