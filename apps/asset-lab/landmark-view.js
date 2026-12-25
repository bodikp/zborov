import * as T from 'three';
import {softwareRenderer} from './software.js';
import {finishes} from './landmark-materials.js';
import {grounds} from './landmark-grounds.js';
import {closedDoors} from '../../packages/world/landmarkFinish.js';
import {landmarks,frames} from '../../packages/world/heritage.js';
import {at,angle,k} from '../../packages/world/atlas.js';
import {bearing,gridPoint} from './landmark-camera.js';
import {applyView,shot} from '../../packages/renderer/shot.js';

// Camera positions are in the exterior painter frame. Only horizontal distances
// use the survey scale. Pitch looks up, roll is clockwise in the image.
export function place(camera,index,pose,aspect){
  const [u,v,h,a]=frames[index], [X,Z]=at(u,v);
  const [x,y,z,yaw,pitch,fov,shift=0,roll=0]=pose;
  const rad=T.MathUtils.degToRad;
  const eye=new T.Vector3(x/Math.sqrt(k),y,z/Math.sqrt(k))
    .applyAxisAngle(new T.Vector3(0,1,0),a+angle).add(new T.Vector3(X,h,Z));
  const target=new T.Vector3(0,0,-8)
    .applyEuler(new T.Euler(rad(pitch),a+angle-rad(yaw),0,'YXZ')).add(eye);
  const view=shot({eye:eye.toArray(),target:target.toArray(),roll,shift,fov,aspect});
  applyView(camera,view,aspect,1);
  return view;
}

export const defaultClosed=r=>!r.interior||r.id.startsWith('R')&&!['R28','R39'].includes(r.id);

// Export both the survey station and a camera ready for the shared renderer.
export function cameraRecord(source,row,kind){
  const i=Number(source.site==='sophia'),[x,y,z,yaw]=row.pose;
  const [u,v]=gridPoint(i,x,z);
  const camera=place(new T.PerspectiveCamera(),i,row.pose,row.aspect);
  // Trigonometric functions can differ in the last digit across JS engines.
  for(const key of ['eye','target'])camera[key]=camera[key].map(n=>+n.toFixed(7));
  return {...row,closed:row.closed??defaultClosed(source),site:source.site,kind,source:source.source,camera,
    grid:{epsg:8353,east:+(u-255840).toFixed(5),north:+(-1167770-v).toFixed(5),
      heightAboveSite:y,bearing:+bearing(i,yaw).toFixed(5)}};
}

export function study(canvas,redraw){
  const context=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.055,450);
  const groups=[new T.Group(),new T.Group()];
  landmarks({},groups,[],true,true);
  const materials=finishes(!context,redraw);
  groups.forEach(materials.apply);
  const setting=grounds();
  scene.add(setting.root);
  const panels=groups.map((g,i)=>closedDoors(frames[i],i===1));
  scene.add(...panels);
  const hemi=new T.HemisphereLight(0xf5faff,0xd3d1c5,2.4);
  const sun=new T.DirectionalLight(0xfffbf0,1.55);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:120});
  sun.shadow.bias=-.00018;
  sun.shadow.normalBias=.025;
  const lamp=new T.PointLight(0xffe3c0,0,16,1.7);
  scene.add(...groups,sun,sun.target,hemi,lamp);
  // Warm practical lights on both sides of the nave and inside the manor hall.
  const lights=groups.map((g,i)=>{
    const [u,v,h,a]=frames[i],[X,Z]=at(u,v);
    const zList=i?[5.85,1.02,-3.81,-8.64]:[-4.75,-.8];
    const set=[];
    for(const side of [-1,1])for(const z of zList){
      const light=new T.PointLight(0xffd392,i?2.25:5.2,i?5.4:8,1.65);
      const p=i?[side*3.1,4.33,z]:[z,3.25,5.23+side*1.78];
      light.position.set(p[0]/Math.sqrt(k),p[1],p[2]/Math.sqrt(k))
        .applyAxisAngle(new T.Vector3(0,1,0),a+angle).add(new T.Vector3(X,h,Z));
      scene.add(light);
      set.push(light);
    }
    return set;
  });
  const ground=new T.Mesh(new T.PlaneGeometry(290,290),new T.MeshStandardMaterial({
    color:0x64802e,...materials.library.get('turf')
  }));
  const uv=ground.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*290/1.2,uv.getY(i)*290/1.2);
  ground.rotation.x=-Math.PI/2;
  ground.receiveShadow=true;
  const grassSeed={value:new T.Vector3()};
  ground.material.onBeforeCompile=s=>{
    s.uniforms.site=grassSeed;
    s.vertexShader='varying vec2 yard;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nyard=position.xy;');
    s.fragmentShader='varying vec2 yard; uniform vec3 site;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=mat2(site.x,site.y,site.y,-site.x)*yard*1.028085;
      float fleck=fract(52.982*fract(dot(floor(yard*72.),vec2(.06711,.005837))));
      float patchiness=sin(yard.x*.71+sin(yard.y*1.2))*cos(yard.y*1.33+sin(yard.x*.12));
      float grass=.56+.21*fleck+.15*patchiness+.10*sin(yard.x*.37+yard.y*.55);
      float dist=site.z<.5?max(abs(p.x)-9.,abs(p.y)-9.):max(abs(p.x)-7.9,abs(p.y+2.88)-10.52);
      if(site.z<.5){
        dist=min(dist,max(abs(p.x+3.45)-5.55,abs(p.y-10.7)-1.7));
        dist=min(dist,max(abs(p.x+9.9)-1.14,abs(p.y-5.23)-1.75));
      }else dist=min(dist,max(abs(p.x)-9.45,abs(p.y-10.7)-3.2));
      float path=site.z<.5?min(abs(p.y-5.23)+step(-9.,p.x)*8.,abs(p.x+17.2)+.52):abs(p.x)+step(p.y,12.)*8.;
      float paving=min(dist+.68,path)+.11*(fleck-.5)+.038*patchiness;
      float stone=.69+.26*fleck+.05*patchiness;
      float edge=smoothstep(.02,.85,max(dist,0.));
      vec2 block=p*vec2(5.,9.);
      block.x+=.5*mod(floor(block.y),2.);
      float joint=min(abs(fract(block.x)-.5),abs(fract(block.y)-.5));
      float paved=1.-.22*(1.-smoothstep(.01,.085,joint))*(1.-smoothstep(.11,.9,fwidth(block.x)));
      vec3 surface=mix(vec3(.53,.49,.42),vec3(.25,.205,.18)*paved,smoothstep(1.,4.,dist));
      diffuseColor.rgb=mix(surface*stone,diffuseColor.rgb*grass,smoothstep(1.31,1.52,paving));
      diffuseColor.rgb*=.48+.52*edge;`);
  };
  scene.add(ground);
  const daylight=scene.background=new T.Color(0xe7eff1);
  const renderer=context ? new T.WebGLRenderer({canvas,context}) : softwareRenderer(canvas,sun,{wind:0});
  if(context){
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFShadowMap;
  }else{
    canvas.style.background='#e7eff1';
    ground.visible=false;
  }
  const finish=context ? contactPass(renderer) : () => renderer.render(scene,camera);
  const draw=(index,pose,aspect,inside,width=900,closed=!inside,withGrounds=false,useBake=true)=>{
    const [u,v,h,a]=frames[index], [X,Z]=at(u,v);
    panels.forEach((g,i)=>g.visible=closed&&i===index);
    groups.forEach((g,i)=>g.visible=i===index);
    grassSeed.value.set(Math.cos(a+angle),Math.sin(a+angle),index);
    ground.position.set(X,h-.02,Z);
    sun.target.position.set(X,h+10,Z);
    sun.position.set(-26,40,16).applyAxisAngle(new T.Vector3(0,1,0),a+angle).add(sun.target.position);
    setting.show(index,withGrounds&&!inside&&!!context);
    scene.background=inside?daylight:materials.sky||daylight;
    scene.backgroundIntensity=1.1;
    const baked=materials.lighting(index,useBake);
    materials.room.value=inside?1:0;
    sun.intensity=inside?0:baked?.66:1.28;
    sun.castShadow=!inside;
    lights.forEach((set,i)=>set.forEach(light=>light.visible=inside&&i===index&&!baked));
    lamp.intensity=inside&&!baked?2.6:0;
    hemi.intensity=inside?(baked?1.19:index?1.38:1.88):2.45;
    place(camera,index,pose,aspect);
    lamp.position.copy(camera.position);
    lamp.position.y+=1.65;
    renderer.setSize(width,Math.round(width/aspect),false);
    finish(scene,camera,width,Math.round(width/aspect),inside,index);
  };

  draw.cpu=!!renderer.cpu;
  draw.baked=i=>materials.pages.has(i);
  draw.pick=(index,x,y)=>{
    const ray=new T.Raycaster();
    ray.setFromCamera({x:2*x-1,y:1-2*y},camera);
    const objects=panels[index].visible?[groups[index],panels[index]]:[groups[index]];
    const [hit]=ray.intersectObjects(objects,true);
    if(!hit)return null;
    const [u,v,h,a]=frames[index], [X,Z]=at(u,v);
    const local=hit.point.sub(new T.Vector3(X,h,Z))
      .applyAxisAngle(new T.Vector3(0,1,0),-a-angle);
    return [local.x*Math.sqrt(k),local.y,local.z*Math.sqrt(k)].map(n=>+n.toFixed(4));
  };
  return draw;
}

// Short-range screen-space contact shading for the comparison stage. Rebuild
// view positions using the shifted projection, including at portrait crops.
function contactPass(renderer){
  const target=new T.WebGLRenderTarget(1,1,{samples:4});
  target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
  const scene=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const uniforms={
    rgb:{value:target.texture},depth:{value:target.depthTexture},unproject:{value:null},
    radius:{value:0},focal:{value:0},screen:{value:new T.Vector2()},overcast:{value:0}
  };
  const material=new T.ShaderMaterial({
    depthWrite:false,depthTest:false,uniforms,
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 st;
      uniform mat4 unproject;
      uniform sampler2D depth,rgb;
      uniform float radius,focal,overcast;
      uniform vec2 screen;
      vec3 pointAt(vec2 p){
        vec4 v=unproject*vec4(vec3(p,texture2D(depth,p).r)*2.-1.,1.);
        return v.xyz/v.w;
      }
      void main(){
        vec3 color=texture2D(rgb,st).rgb;
        vec3 p=pointAt(st);
        vec3 n=normalize(cross(dFdx(p),dFdy(p)));
        float ao=0.;
        if(p.z > -170.){
          float pixels=clamp(radius*focal/(-p.z),5.,110.);
          float angle=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))*6.283;
          for(int i=0;i<18;i++){
            angle+=2.399963;
            float d=(float(i)+.6)/18.;
            vec2 q=st+vec2(sin(angle),cos(angle))*(1.1+d*d*pixels)/screen;
            vec3 delta=pointAt(q)-p;
            float l=length(delta);
            float falloff=1.-smoothstep(radius*.22,radius*1.55,l);
            ao+=max(0.,dot(n,delta)/max(.001,l)-.075)*falloff;
          }
          color*=clamp(1.-ao*.16,.32,1.);
        }else{
          // Both references were taken under diffuse cloud cover. Retain
          // the panorama's moving highlights in metal and glazing.
          color=mix(color,vec3(.87,.909,.926)+.038*st.y,overcast);
        }
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  });
  scene.add(new T.Mesh(new T.PlaneGeometry(2,2),material));
  return (world,camera,width,height,inside,index)=>{
    target.setSize(width,height);
    renderer.setRenderTarget(target);
    renderer.render(world,camera);
    renderer.setRenderTarget(null);
    uniforms.unproject.value=camera.projectionMatrixInverse;
    uniforms.radius.value=inside?.85:1.75;
    uniforms.overcast.value=index?.925:.72;
    uniforms.focal.value=height*.5*camera.projectionMatrix.elements[5];
    uniforms.screen.value.set(width,height);
    renderer.render(scene,ortho);
  };
}
