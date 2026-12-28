// One viewer per selected asset. The CPU path uses the same triangles and
// pivots on browsers that cannot initialise WebGL 2.
import * as T from 'three';
import {streetLight,contactShadow} from './vehicle-light.js';
import {urbanSky} from './urban-sky.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {vehicle} from './assets/vehicles/transport.js';
import {equipment,finishes} from './assets/vehicles/options.js';
import {types} from './assets/vehicles/types.js';

function raster(canvas){
  const ctx=canvas.getContext('2d');
  const vp=new T.Matrix4(),matrix=new T.Matrix4();
  return (root,camera)=>{
    const {width:w,height:h}=canvas,im=ctx.createImageData(w,h);
    const data=im.data,depth=new Float32Array(w*h).fill(Infinity);
    camera.updateMatrixWorld();root.updateMatrixWorld();
    vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const p=new T.Vector3(),color=new T.Color();
    const meshes=[];
    root.traverseVisible(o=>{if(o.geometry)meshes.push(o)});
    // Draw glazing after the cabin. Keep the nearest transparent layer.
    meshes.sort((a,b)=>Number(a.material.transparent)-Number(b.material.transparent));
    const eye=camera.position.clone().normalize();
    meshes.forEach(mesh=>{
      if(!mesh.geometry)return;
      const g=mesh.geometry,m=mesh.material,pos=g.attributes.position,idx=g.index?.array;
      matrix.multiplyMatrices(vp,mesh.matrixWorld);
      const pts=new Float32Array(pos.count*3);
      for(let i=0;i<pos.count;i++){
        p.fromBufferAttribute(pos,i).applyMatrix4(matrix);
        pts[3*i]=(.5+p.x*.5)*w;pts[3*i+1]=(.5-p.y*.5)*h;pts[3*i+2]=p.z;
      }
      color.copy(m.color).add(m.emissive).convertLinearToSRGB();
      const rgb=color.toArray().map(v=>v*255);
      const tint=g.attributes.color,uv=g.attributes.uv,tex=m.map?.image;
      const alpha=m.transparent?m.opacity:1;
      const wrap=(x,n)=>Math.floor((x-Math.floor(x))*n);
      for(let j=0;j<(idx?.length??pos.count);j+=3){
        const ai=(idx?idx[j]:j),a=3*ai,b=3*(idx?idx[j+1]:j+1),c=3*(idx?idx[j+2]:j+2);
        const x=pts[a],y=pts[a+1],z=pts[a+2],u=pts[b]-x,v=pts[b+1]-y,s=pts[c]-x,t=pts[c+1]-y;
        const det=u*t-v*s;
        if(Math.abs(det)<.012||z>1||z< -1)continue;
        const x0=Math.max(0,Math.ceil(x+Math.min(0,u,s))),x1=Math.min(w-1,x+Math.max(0,u,s));
        const y0=Math.max(0,Math.ceil(y+Math.min(0,v,t))),y1=Math.min(h-1,y+Math.max(0,v,t));
        if(x0>x1||y0>y1)continue;
        p.fromBufferAttribute(g.attributes.normal,ai).transformDirection(mesh.matrixWorld);
        const k=m.emissive.getHex()?1.2:.61+.49*Math.abs(.27*p.x+.86*p.y+.42*p.z);
        const sky=2*eye.dot(p)*p.y-eye.y;
        const spec=(1-m.roughness)**3*(sky>0?53+45*Math.exp(-sky*12):9);
        const ia=a/3,ib=b/3,ic=c/3,tu=uv?.array;
        const textured=tu&&tex?.data;
        const tintAt=q=>!tint?1:.5+.16667*(tint.array[a+q]+tint.array[b+q]+tint.array[c+q]);
        const red=rgb[0]*k*tintAt(0),green=rgb[1]*k*tintAt(1),blue=rgb[2]*k*tintAt(2);
        for(let Y=y0;Y<=y1;Y++)for(let X=x0;X<=x1;X++){
          const l=((X-x)*t-(Y-y)*s)/det,r=((Y-y)*u-(X-x)*v)/det;
          if(l<0||r<0||l+r>1)continue;
          const d=z+l*(pts[b+2]-z)+r*(pts[c+2]-z),i=Y*w+X;
          if(d>=depth[i])continue;
          depth[i]=d;
          let film=1;
          if(textured){
            const U=tu[2*ia]*(1-l-r)+tu[2*ib]*l+tu[2*ic]*r;
            const V=tu[2*ia+1]*(1-l-r)+tu[2*ib+1]*l+tu[2*ic+1]*r;
            film=tex.data[4*(wrap(U,tex.width)+tex.width*wrap(V,tex.height))]/255;
          }
          const background=(1-alpha)*data[i*4+3]/255,total=alpha+background;
          data[i*4]=((red*film+spec)*alpha+background*data[i*4])/total;
          data[i*4+1]=((green*film+spec)*alpha+background*data[i*4+1])/total;
          data[i*4+2]=((blue*film+spec)*alpha+background*data[i*4+2])/total;
          data[i*4+3]=255*total;
        }
      }
    });
    ctx.putImageData(im,0,0);
  };
}
export function garage(stage,key,view,settings){
  const canvas=document.createElement('canvas');
  stage.replaceChildren(canvas);
  const root=vehicle(key,true),kit=equipment(root);
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:true});
  const renderer=gl?new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true}):null;
  const software=gl?null:raster(canvas);
  const camera=new T.PerspectiveCamera(35,1,.02,200);
  const orbit=new OrbitControls(camera,canvas);
  const scene=new T.Scene(),light=new T.DirectionalLight(0xffefd6,2.5);
  const fill=new T.HemisphereLight(0xf1faff,0xefdccb,1.84);
  light.position.set(4,8,6);scene.add(root,light,fill);
  const bounds=new T.Box3().setFromObject(root,true),size=bounds.getSize(new T.Vector3()),mid=bounds.getCenter(new T.Vector3());
  const axis=new T.Vector3(...({front:[1,0,0],rear:[-1,0,0],side:[0,0,1],top:[0,1,.001],details:[.83,.21,.71]}[view]??[1,.48,1.14])).normalize();
  let raf=0,closed=false;
  let ground;
  if(renderer){
    const reach=Math.max(size.x,size.y,size.z)*.78;
    light.position.set(5,10,7).multiplyScalar(Math.max(1,reach*.32));
    light.castShadow=true;light.shadow.mapSize.set(1536,1536);
    Object.assign(light.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach});
    light.shadow.camera.updateProjectionMatrix();light.shadow.normalBias=.004;
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    ground=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.24}));
    ground.rotation.x=-Math.PI/2;ground.position.y=-.002;ground.receiveShadow=true;
    scene.add(ground);
    contactShadow(root,key);
    streetLight().then(async sky=>{
      if(!sky&&!closed)sky=await urbanSky();
      if(closed){sky?.dispose();return}
      if(sky?.isDataTexture){
        fill.intensity=.55;
        light.intensity=1.7;
        ground.material.opacity=.19;
        renderer.toneMapping=T.NeutralToneMapping;
      }
      scene.environment=sky;scene.environmentIntensity=.79;render();
    });
  }
  function paint(){
    raf=0;
    if(renderer)renderer.render(scene,camera);else software(root,camera);
  }
  function render(){if(!closed&&!raf)raf=requestAnimationFrame(paint)}
  function apply(){
    kit.finish(settings.finish,settings.dirt);
    for(const action of kit.actions)kit.set(action,settings[action]?1:0);
    render();
  }
  function reset(){
    const a=camera.aspect,front=view==='front'||view==='rear';
    const width=front?size.z:view==='model'||view==='variants'||view==='interactions'?Math.hypot(size.z,size.x):size.x;
    const height=view==='top'?size.z:size.y;
    const d=Math.max(width/a,height)*1.85+(front?size.x:size.z)*.52;
    orbit.target.copy(mid);camera.position.copy(mid).addScaledVector(axis,d);
    if(view==='details'){
      orbit.target.x+=size.x*.31;orbit.target.y=mid.y*.65;
      camera.position.copy(orbit.target).addScaledVector(axis,d*.47);
    }
    if(view==='interior'){
      const spec=types[key],coach=['ro','rto','tr14','c734','crossway'].includes(key);
      orbit.target.set(size.x*.49,size.y*(coach?.61:.77),-.16*size.z);
      camera.position.copy(orbit.target);
      camera.position.x=coach?size.x*.31:(spec?.type==='van'?.14:-.036)*size.x;
      camera.position.y+=.04;
    }
    orbit.update();render();
  }
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(devicePixelRatio,gl?1.75:1.3);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    renderer?.setSize(canvas.width,canvas.height,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();reset();
  }
  const observer=new ResizeObserver(resize);observer.observe(stage);
  orbit.addEventListener('change',render);resize();apply();
  return {reset,apply,actions:kit.actions,software:!!software,dispose(){
    closed=true;observer.disconnect();cancelAnimationFrame(raf);orbit.dispose();
    root.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});
    ground?.geometry.dispose();ground?.material.dispose();light.shadow.dispose();scene.environment?.dispose();
    renderer?.dispose();renderer?.forceContextLoss();canvas.remove();
  }};
}
export function garagePanel(node,key,settings,actions,changed,tr){
  const add=(parent,tag,text)=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n};
  const box=add(node,'div','');box.className='garage';
  add(box,'strong',tr('Vehicle finish','Povrch vozidla'));
  const colors=add(box,'div','');colors.className='swatches';
  const pal=finishes(key);
  const name=add(box,'small',pal[settings.finish].name);
  pal.forEach(({hex,name:title},i)=>{
    const button=add(colors,'button','');
    button.title=title;button.setAttribute('aria-label',title);
    button.style.background='#'+hex.toString(16).padStart(6,'0');
    button.setAttribute('aria-pressed',settings.finish===i);
    button.onclick=()=>{
      settings.finish=i;name.textContent=title;
      [...colors.children].forEach((n,j)=>n.setAttribute('aria-pressed',i===j));changed();
    };
  });
  const label=add(box,'label',tr('Weathering','Opotrebenie'));
  const slider=add(label,'input','');Object.assign(slider,{type:'range',min:0,max:1,step:.05,value:settings.dirt});
  slider.oninput=()=>{settings.dirt=+slider.value;changed()};
  if(actions.length)add(box,'strong',tr('Interactions','Ovládanie'));
  const toggles=add(box,'div','');toggles.className='toggles';
  for(const action of actions){
    const button=add(toggles,'button',action);
    button.setAttribute('aria-pressed',!!settings[action]);
    button.onclick=()=>{
      settings[action]=!settings[action];button.setAttribute('aria-pressed',settings[action]);changed();
    };
  }
  const reset=add(box,'button',tr('Restore factory settings','Obnoviť nastavenia'));
  reset.onclick=()=>{
    for(const a of actions)settings[a]=false;
    settings.finish=settings.dirt=0;slider.value='0';
    for(const b of toggles.children)b.setAttribute('aria-pressed','false');
    colors.firstChild.click();
  };
}
