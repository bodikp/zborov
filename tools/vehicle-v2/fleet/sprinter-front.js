import * as T from 'three';
import {deformSurface} from '../../../assets/vehicles/body-fit.js';

const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

// The moulded bumper and its recesses are defined in the same final metre
// coordinates as the steering sweep. The donor apron stays behind the skin.
export function sprinterFront(car){
  const tuck=deformSurface((x,y,z,out)=>{
    out.fill(0);
    const a=smooth((x-2.36)/.31)*smooth((.737-y)/.089);
    out[0]=-.119*a;
    out[1]=.139*a*smooth((.465-y)/.225);
    out[2]=-.072*a*z;
  });
  for(const m of [...car.children]){
    const g=m.geometry,name=m.material.name;
    if(['lower intake','intake rim','intake vane'].includes(name)){
      car.remove(m);
      continue;
    }
    if(g.boundingBox.max.x<2.36||m.userData.joint)continue;
    if(['enamel','steel','seals','upholstery'].includes(name))tuck(g);
    if(name==='plate'||name==='frame')g.translate(.006,-.028,0);
    if(name==='chrome'){
      m.material=m.material.clone();
      // The star and its circular rim remain polished.
      const positions=g.attributes.position,colors=[];
      const shade=new T.Color(0x45494c);
      for(let i=0;i<positions.count;i++){
        const mark=Math.abs(positions.getZ(i))<.11&&positions.getY(i)>.692;
        colors.push(...(mark?[1,1,1]:shade.toArray()));
      }
      m.material.color.setHex(0xffffff);
      m.material.vertexColors=true;
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    }
    if(name==='lamp cover')Object.assign(m.material,{opacity:.12,roughness:.09});
    if(name==='clear optic'||name==='specular cup'){
      m.material.color.setHex(0xfafaff);
      m.material.metalness=name==='specular cup'?.72:.21;
    }
    g.computeBoundingBox();
    g.computeBoundingSphere();
  }

  const parts=new Map();
  function patch(name,n,m,at){
    if(!parts.has(name))parts.set(name,[]);
    const data=parts.get(name);
    let last;
    for(let j=0;j<=m;j++){
      const row=Array.from({length:n+1},(_,i)=>at(i/n,j/m));
      if(j)for(let i=0;i<n;i++){
        const a=last[i],b=last[i+1],c=row[i+1],d=row[i];
        data.push(...a,...d,...c,...a,...c,...b);
      }
      last=row;
    }
  }
  const top=z=>.65+.052*smooth((Math.abs(z)-.4)/.36);
  const bottom=z=>.314+.026*smooth(Math.abs(z)/.88);
  // Two rounded side wells, a narrow cooling slot and a flat plate land.
  const distance=(y,z)=>{
    const a=Math.abs(z);
    const h=y-.471-.085*(a-.591);
    const x=Math.abs(a-.587-.34*h)-.163;
    const d=Math.abs(h)-.034;
    return Math.hypot(Math.max(0,x),Math.max(0,d))+Math.min(0,Math.max(x,d))-.034;
  };
  const face=(z,y,offset=0)=>{
    const a=Math.abs(z),t=(y-bottom(z))/(top(z)-bottom(z));
    const turn=Math.max(0,(a-.67)/.22);
    const roll=.059*(1-smooth(t/.28))+.019*smooth((t-.91)/.09);
    const well=.043*(1-smooth((distance(y,z)+.009)/.024));
    const line=.004*Math.exp(-(((y-.559)/.005)**2));
    return [2.946-.115*a*a-.047*turn**2-roll-well-line+offset,y,z];
  };
  patch('bumper polymer',248,64,(u,v)=>{
    const z=1.78*(u-.5);
    return face(z,mix(bottom(z),top(z),v));
  });
  for(const k of [0,1])patch('bumper polymer',100,6,(u,v)=>{
    const z=1.78*(u-.5);
    const [x,y]=face(z,k?top(z):bottom(z));
    return [x-.093*v,y+(k?.011:.021)*v,z];
  });
  for(const s of [-1,1]){
    const wing=(u,v)=>{
      const y=mix(bottom(.89),top(.89),v);
      const [x]=face(.89,y);
      const end=1.945+Math.sqrt(.476**2-(y-.36)**2);
      return [mix(x,end,.285*u+.715*u*u),y,s*(.89+(.119-.028*(1-smooth(v/.22)))*(1-(1-u)**3))];
    };
    patch('bumper polymer',50,64,wing);
    for(const k of [0,1])patch('bumper polymer',50,5,(u,v)=>{
      const [x,y,z]=wing(u,k);
      return [x-.093*v*(1-u),y+(k?.011:.021)*v,z-s*.092*v];
    });
    const recess=(u,v,h)=>{
      const t=(v-.5)*.115;
      const a=.587+.34*t+(u-.5)*(.373-.038*(2*v-1)**6);
      return face(s*a,.471+t+.085*(a-.591),h);
    };
    patch('lower intake',38,16,(u,v)=>recess(u,v,.002));
    for(const k of [0,1]){
      patch('intake rim',38,3,(u,v)=>recess(u,k+(1-2*k)*v*.085,.004+.004*v));
      patch('intake rim',4,16,(u,v)=>recess(k+(1-2*k)*u*.028,v,.004+.004*u));
    }
    patch('intake vane',32,4,(u,v)=>recess(.055+.89*u,.41+.1*v,.005+.013*v));
  }
  for(const k of [0,1]){
    patch('lower intake',60,6,(u,v)=>face((u-.5)*(.968-.042*k-.013*(2*v-1)**4),.555+.043*k+.027*v,.003));
    patch('intake vane',60,4,(u,v)=>face((u-.5)*(.939-.042*k),.55+.043*k+.008*v,.007+.006*Math.sin(Math.PI*v)));
  }
  const colors={'bumper polymer':0x74777a,'intake vane':0x373a3b,'intake rim':0x4a4c4c,'lower intake':0x191c1d};
  for(const [name,data] of parts){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(data,3));
    g.computeVertexNormals();
    g.computeBoundingBox();
    g.computeBoundingSphere();
    const m=new T.Mesh(g,new T.MeshStandardMaterial({name,color:colors[name],roughness:.49,metalness:.09,side:T.DoubleSide}));
    m.castShadow=m.receiveShadow=true;
    car.add(m);
  }
}
