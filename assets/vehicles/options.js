import * as T from 'three';
import {types} from './types.js';
const woods=['Seasoned','Walnut','Honey','Charcoal','Ochre','Oxide'];
const colors=['Original','Pine','Ivory','Oxblood','Slate','Baltic'];
export function finishes(key){
  const timber=['market','gig','carriage','timber'].includes(types[key]?.type)||['wagon','handcart'].includes(key);
  const swatches=timber?[0x996338,0x55321c,0xc18b42,0x42372e,0xa17127,0x834323]:
    [types[key]?.color??({roadster:0x153737,c734:0x125599,s1203:0xad251b}[key]??0xb7201d),0x204c43,0xece1c6,0x842622,0x48535c,0x28547d];
  // The Victoria retains painted ash in the original finish.
  if(key==='carriage')swatches[0]=types.carriage.color;
  return swatches.map((hex,i)=>({name:key==='carriage'&&!i?'Original':(timber?woods:colors)[i],hex}));
}
const parkedBlades=new WeakMap();
export function equipment(body){
  const key=body.name,actions=new Map(),materials=new Set(),lights=new Map();
  const add=(label,fn)=>{
    if(!actions.has(label))actions.set(label,[]);
    actions.get(label).push(fn);
  };
  for(const mesh of body.children){
    if(!mesh.material)continue;
    materials.add(mesh.material);
    const [label,axis,v,x,y,z,fold]=(mesh.userData.joint??'').split(':');
    if(!axis||label==='wheel')continue;
    const pivot=new T.Vector3(+x,+y,+z);
    // Save the parked strip once. Every seek starts from the same geometry.
    const strip=axis==='screen'?mesh.geometry.attributes.position:null;
    if(strip&&!parkedBlades.has(strip))parkedBlades.set(strip,strip.array.slice());
    const parked=strip&&parkedBlades.get(strip);
    add(label,t=>{
      if(axis==='visible'){mesh.visible=t>.5;return}
      if(axis==='slide'){mesh.position.set(+v*t,0,+z*.127*Math.min(1,t*6));return}
      if(axis==='screen'){
        // Inclined Octavia windscreen. The hinge axis follows the local normal.
        const normal=new T.Vector3(.445,.832,.447*.158*z/(.862*.862)).normalize();
        mesh.quaternion.setFromAxisAngle(normal,+v*t);
        // The glass curves more sharply along the sweep than across the
        // parked blade. Pitch the arm at its pin and bow the strip between
        // its ends. Both deflections fade out at the park position.
        const tangent=new T.Vector3(0,0,-1).applyQuaternion(mesh.quaternion);
        const hinge=tangent.cross(normal).normalize();
        const lift=(.047-(z>0?.012:.006)*t*t)*(1-Math.exp(-4*t));
        mesh.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(hinge,lift));
        const local=normal.applyQuaternion(mesh.quaternion.clone().invert());
        for(let i=0;i<strip.count;i++){
          const k=3*i;
          const u=T.MathUtils.clamp((pivot.z-parked[k+2])/.624,0,1);
          const bow=.013*t*4*u*(1-u);
          strip.setXYZ(i,parked[k]+bow*local.x,parked[k+1]+bow*local.y,parked[k+2]+bow*local.z);
        }
        strip.needsUpdate=true;
      }else mesh.rotation[axis]=+v*t;
      mesh.position.copy(pivot).applyEuler(mesh.rotation).negate().add(pivot);
      if(fold)mesh.position.x+=Number(fold)*(Math.cos(mesh.rotation.y)-1);
    });
  }
  const paint=[];
  for(const m of materials){
    if(['enamel','ash','ivory','tyres'].includes(m.name))paint.push([m,m.color.clone(),m.roughness]);
    const light=({'headlamp lens':['Headlights',0xffe2aa],indicator:['Indicators',0xff7700],'stop light':['Brake lights',0xff1800]})[m.name];
    if(light){lights.set(light[0],m);add(light[0],t=>m.emissive.setHex(light[1]).multiplyScalar(t*1.5))}
  }
  function set(label,t){for(const fn of actions.get(label)??[])fn(t)}
  const factory={};
  for(const m of materials){
    if(m.name==='upholstery')factory.trim='#'+m.color.getHexString();
    if(m.name==='enamel')factory.paint='#'+m.color.getHexString();
  }
  const colour=s=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s);
  function finish(i=0,dirt=0,custom={}){
    for(const m of materials)if(m.name==='upholstery')
      m.color.set(colour(custom.trim)?custom.trim:factory.trim);
    const pal=finishes(key),tone=new T.Color(pal[i]?.hex??pal[0].hex);
    for(const [m,orig,rough] of paint){
      m.color.copy(orig);
      if(i&&['enamel','ash'].includes(m.name))m.color.copy(tone).multiplyScalar(m.name==='ash'?orig.r/.32:1);
      if(m.name==='enamel'&&colour(custom.paint))m.color.set(custom.paint);
      if(i&&m.name==='ivory')m.color.setHex([0,0xe2d7b8,0x5c7876,0xf6dec0,0xc4c6bd,0xe8e4d4][i]);
      m.color.lerp(new T.Color(0x967654),dirt*.32);
      m.roughness=rough+(.92-rough)*dirt;
    }
  }
  set('Load',0);
  return {actions:[...actions.keys()],set,finish,factory};
}

// A registered photograph can freeze existing controls at a known pose.
// Keep these apart from construction parameters and normal garage settings.
export function setVehiclePose(root,actions){
  if(!actions)return;
  const kit=equipment(root);
  for(const [label,t] of Object.entries(actions)){
    if(!kit.actions.includes(label)||!Number.isFinite(t)||t<0||t>1)
      throw Error('Invalid vehicle pose for '+label);
    kit.set(label,t);
  }
  root.updateMatrixWorld(true);
}
