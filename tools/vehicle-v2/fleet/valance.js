import * as T from 'three';
import {deformSurface} from '../../../assets/vehicles/body-fit.js';
import {types} from '../../../assets/vehicles/types.js';

const smooth=t=>t<0?0:t>1?1:t*t*(3-2*t);

// Sample the fitted outer skin in the YZ plane. Keep the greatest forward
// intersection in each cell. Avoid sampling lights, wheels or plate mounts.
function pressing(car,L){
  const n=256,grid=new Float32Array(n*n);
  for(const m of car.children){
    if(!['enamel','steel','seals'].includes(m.material.name))continue;
    const {index,attributes:{position:p}}=m.geometry;
    const read=i=>{
      if(index)i=index.getX(i);
      return [p.getX(i),p.getY(i)*n,Math.abs(p.getZ(i))*n];
    };
    for(let i=0;i<(index?.count??p.count);i+=3){
      const [x,y,z]=read(i),[a,b,c]=read(i+1),[d,e,f]=read(i+2);
      if(Math.max(x,a,d)<L/2-.55)continue;
      const det=(b-y)*(f-z)-(c-z)*(e-y);
      if(Math.abs(det)<1e-7)continue;
      for(let j=Math.max(0,Math.ceil(Math.min(y,b,e)));j<=Math.min(n-1,Math.max(y,b,e));j++){
        for(let k=Math.ceil(Math.min(z,c,f));k<=Math.min(n-1,Math.max(z,c,f));k++){
          const u=((j-y)*(f-z)-(k-z)*(e-y))/det,v=((k-z)*(b-y)-(j-y)*(c-z))/det;
          if(u>=0&&v>=0&&u+v<=1)grid[j*n+k]=Math.max(grid[j*n+k],x+(a-x)*u+(d-x)*v);
        }
      }
    }
  }
  return (y,z)=>{
    const a=n*y,b=n*Math.abs(z),i=Math.floor(a),j=Math.floor(b);
    const row=k=>T.MathUtils.lerp(grid[k*n+j],grid[k*n+j+1],b-j);
    const x=T.MathUtils.lerp(row(i),row(i+1),a-i);
    if(!(x>L/2-.55))throw Error('Missing apron at '+[y,z,x]);
    return x;
  };
}

export function valance(car){
  const key=car.name,{L,W}=types[key];
  const [front,rear,plate]={
    fabia:[.064,.086,-.025],kodiaq:[.052,.047,-.043],
    sprinter:[.058,-.008,-.063],t5:[.043,-.021,.044]
  }[key];
  const adjust=deformSurface((x,y,z,out)=>{
    const end=smooth((Math.abs(x)-L/2+.59)/.37);
    const edge=smooth(Math.abs(z)/(W*.37));
    out.fill(0);
    out[1]=end*smooth((.69-y)/.32)*(x>0?front:rear)*(.25-.71*edge+.46*smooth((edge-.66)/.34));
  });
  for(const m of car.children){
    if(m.userData.joint?.startsWith('wheel:'))continue;
    const g=m.geometry;
    if(['plate','frame'].includes(m.material.name)){
      if(g.boundingBox.max.x>0)g.translate(0,plate,0);
    }else adjust(g);
    g.computeBoundingBox();
    g.computeBoundingSphere();
  }
  inserts(car);
}

export function inserts(car){
  const key=car.name,{L}=types[key];
  const skin=pressing(car,L);
  const batch=new Map();
  function patch(mat,n,m,fn){
    if(!batch.has(mat))batch.set(mat,[]);
    const buf=batch.get(mat);
    let prev;
    for(let j=0;j<=m;j++){
      const row=Array.from({length:n+1},(_,i)=>{
        const [y,z,h]=fn(i/n,j/m);
        return [Math.min(L/2,skin(y,z)+h),y,z];
      });
      if(j)for(let i=0;i<n;i++){
        const a=prev[i],b=prev[i+1],c=row[i+1],d=row[i];
        if(a[2]<b[2])buf.push(...a,...d,...c,...a,...c,...b);
        else buf.push(...a,...b,...c,...a,...c,...d);
      }
      prev=row;
    }
  }
  function opening(centre,width,base,height,radius,slats,lift=0,arch=0){
    const face=(u,v,h)=>{
      const inset=radius*(2*v-1)**6;
      return [base+height*v+lift*(u-.5)+arch*(2*u-1)**2,centre+(u-.5)*(width-2*inset),h];
    };
    const n=Math.ceil(width*55);
    patch('lower intake',n,16,(u,v)=>face(u,v,.004));
    for(const edge of [0,1]){
      const direction=edge?1:-1;
      patch('intake rim',n,3,(u,v)=>face(u,edge+direction*.009*v/height,.005+.008*v));
      patch('intake rim',3,16,(u,v)=>face(edge+direction*.009*u/width,v,.005+.008*u));
    }
    for(let j=1;j<=slats;j++){
      patch('intake vane',n,4,(u,v)=>face(.018+.964*u,j/(slats+1)+.009*(v-.5)/height,.008+.006*Math.sin(v*Math.PI)));
    }
  }
  if(key==='fabia'){
    opening(0,.441,.278,.104,.022,3);
    for(const s of [-1,1])opening(.461*s,.313,.332,.118,.037,2,.025*s);
  }else if(key==='kodiaq'){
    opening(0,1.604,.452,.145,.012,2,0,.073);
    patch('skid trim',80,6,(u,v)=>[.333+.076*v+.031*(2*u-1)**4,1.582*(u-.5),.018+.005*Math.sin(v*Math.PI)]);
    for(const s of [-1,1]){
      opening(.684*s,.222,.765,.062,.014,0,.032*s);
      patch('fog lens',14,4,(u,v)=>[.778+.032*v+.032*(u-.5),s*(.593+.178*u),.016]);
    }
  }else if(key==='sprinter'){
    for(const s of [-1,1])opening(.621*s,.406,.457,.114,.032,1,.06*s);
    opening(0,.863,.557,.048,.012,1);
  }else{
    opening(0,1.144,.593,.135,.021,2);
    for(const s of [-1,1]){
      for(const [mat,r,h] of [['intake rim',.067,.008],['fog lens',.037,.015]]){
        patch(mat,32,6,(u,v)=>[.479+r*v*Math.sin(2*Math.PI*u),s*.758+r*v*Math.cos(2*Math.PI*u),h+.004*v*v]);
      }
    }
  }
  for(const [name,positions] of batch){
    const [color,metalness,roughness]={
      'lower intake':[0x080a0b,.03,.77],'intake rim':[0x242728,.22,.42],
      'intake vane':[0x303334,.27,.51],'skid trim':[0xcacccd,.68,.32],
      'fog lens':[0xabb4ba,.54,.19]
    }[name];
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    const m=new T.Mesh(geometry,new T.MeshStandardMaterial({name,color,metalness,roughness,side:T.DoubleSide}));
    m.castShadow=m.receiveShadow=true;
    car.add(m);
  }
}
