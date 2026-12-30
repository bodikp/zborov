import {Mesh,MeshStandardMaterial,Raycaster,Vector3} from 'three';
import {panelBox} from './geometry.js';

// Rounded press line around a solid cargo panel. Coordinates are fractions
// of the opening. A radiused shoulder surrounds the shallow inner field.
function depth(u,v){
  const a=Math.abs(u-.5)-.384,b=Math.abs(v-.5)-.355;
  const d=Math.hypot(Math.max(0,a),Math.max(0,b))+Math.min(0,Math.max(a,b))-.063;
  return .009*Math.tanh(48*d)-.009-.009*Math.exp(-((d/.014)**2));
}

export function sideBlank(surface,paint,corners){
  const [a,b,c,d]=corners.map(p=>new Vector3(...p));
  surface(paint,52,72,(v,u)=>{
    const p=a.clone().lerp(b,u).lerp(d.clone().lerp(c,u),v);
    p.z+=Math.sign(p.z)*depth(u,v);
    return p.toArray();
  });
}

export function rearBlank(surface,paint,pane){
  for(const s of [-1,1]){
    surface(paint,64,64,(u,v)=>pane((s-1)/2+u,v,depth((u-.05)/.90,(v-.15)/.82)));
  }
}

// Fit rigid hardware after the broad shell fit so a straight extrusion
// does not inherit the correction field's local bends.
export function hardware(car){
  const name=car.name;
  if(name==='kodiaq')return;
  const skin=car.children.filter(m=>m.material.name==='enamel');
  car.updateMatrixWorld(true);
  const enamel=skin[0].material;
  const dark=new MeshStandardMaterial({name:'guide channel',color:0x222632,roughness:.45});
  const add=(g,m,joint)=>{
    const mesh=new Mesh(g,m);
    if(joint)mesh.userData.joint=joint;
    g.computeBoundingBox();
    g.computeBoundingSphere();
    car.add(mesh);
  };
  if(name==='fabia'){
    const frame=car.children.find(m=>m.material.name==='frame'&&m.userData.joint);
    const c=frame.geometry.boundingBox.getCenter(new Vector3());
    add(panelBox(.084,.127,.528,.014).translate(c.x+.048,c.y,0),dark,frame.userData.joint);
    return;
  }
  const cargo=name==='sprinter';
  const x=cargo?-1.89:-1.566,length=cargo?1.58:1.119;
  const y=cargo?1.153:1.134;
  for(const s of [-1,1]){
    const ray=new Raycaster(new Vector3(),new Vector3(0,0,-s));
    let reach=0;
    for(let j=0;j<=12;j++){
      ray.ray.origin.set(x+length*(j/12-.5),y,s*2);
      const hit=ray.intersectObjects(skin,false)[0];
      if(hit)reach=Math.max(reach,Math.abs(hit.point.z));
    }
    if(reach<.7)throw Error('Missing rail support');
    add(panelBox(length,.054,.059,.012).translate(x,y,s*(reach-.026)),enamel);
    add(panelBox(length-.036,.016,.006,.002).translate(x,y+.004,s*(reach+.004)),dark);
  }
}
