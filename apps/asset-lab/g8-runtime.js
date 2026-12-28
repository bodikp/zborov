import {sunSky,present} from './rendering.js';
import * as T from 'three';
import {gunzipSync} from './vendor/libs/fflate.module.js';
import {clusters,PageCache,panel,stride} from './assets/scenes/g8-clusters.js';
import {makeOrchard} from './orchard.js';
import {createRenderer} from './renderer/runtime.js';
import {applyView,softwareGPU} from './renderer/shot.js';

async function binary(name){
  const r=await fetch('./g8/'+name);
  if(!r.ok)throw Error(name+' · '+r.status);
  return r.arrayBuffer();
}
async function materialSet(meta,occlusion,cpu,textureDir){
  const mats={},loader=new T.TextureLoader();
  async function texture(file,color=false){
    const t=await loader.loadAsync(textureDir+file);
    if(color)t.colorSpace=T.SRGBColorSpace;
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
    return t;
  }
  await Promise.all(Object.entries(meta).map(async ([key,s])=>{
    const m=mats[key]=new T.MeshStandardMaterial({
      vertexColors:true,side:T.DoubleSide,flatShading:true,roughness:s.mapped?1:.81,
      metalness:s.metalness||0,envMapIntensity:key==='glass'?1.1:.38
    });
    if(s.mapped&&cpu){
      // The canvas rasterizer reads a single texel. Prefilter high-frequency
      // gravel and grass to keep them from sparkling on the walk.
      const map=m.map=await texture(key+'-rgb.webp',true);
      const n={grass:64,lawn:64,road:80,grit:64,paint:64,concrete:96,pavers:128,wall:256}[key];
      if(n){
        const tile=document.createElement('canvas');
        tile.width=tile.height=n;
        const ctx=tile.getContext('2d');
        ctx.imageSmoothingQuality='high';
        ctx.drawImage(map.image,0,0,n,n);
        map.image=tile;
      }
    }else if(s.mapped){
      [m.map,m.normalMap,m.roughnessMap]=await Promise.all([
        texture(key+'-rgb.webp',true),texture(key+'-normal.webp'),texture(key+'-ormh.webp')]);
      m.aoMap=m.roughnessMap;
    }
    if(s.cutout){m.map=await texture('spray.png',true);m.alphaTest=.42}
    if(['grass','lawn','pavers','grit','concrete','road','paint','leaf'].includes(key)){
      m.customProgramCacheKey=()=> 'g8-ground';
      m.onBeforeCompile=shader=>{
        shader.uniforms.skyAccess={value:occlusion};
        shader.vertexShader='varying vec2 bakedUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nbakedUV=position.xz/192.+.5;');
        shader.fragmentShader='varying vec2 bakedUV; uniform sampler2D skyAccess;\n'+
          shader.fragmentShader.replace('#include <aomap_fragment>',`
            #include <aomap_fragment>
            vec2 edge=min(bakedUV,1.-bakedUV);
            float amount=smoothstep(.0,.05,min(edge.x,edge.y));
            float ao=mix(1.,texture2D(skyAccess,bakedUV).r,amount);
            reflectedLight.indirectDiffuse*=ao;
            reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.09,.064,.033)*(1.-ao);
          `);
      };
    }
  }));
  return mats;
}

export function surroundings(data,groups,materials){
  const root=new T.Group();
  for(const {key,count,offset} of groups){
    const g=new T.BufferGeometry();
    const vertex=new T.InterleavedBuffer(data.subarray(offset,offset+panel*count),stride);
    for(const [name,n,o] of [['position',3,0],['uv',2,3],['color',3,5]])
      g.setAttribute(name,new T.InterleavedBufferAttribute(vertex,n,o));
    const ids=new Uint32Array(count*6);
    for(let j=0;j<count;j++){
      const i=j*4;ids.set([i,i+1,i+2,i,i+2,i+3],6*j);
    }
    g.setIndex(new T.BufferAttribute(ids,1));
    const mesh=new T.Mesh(g,materials[key]);
    mesh.name=key;
    mesh.castShadow=['wall','sheet','oak','plain','wood','spray','metal'].includes(key);
    mesh.receiveShadow=key!=='distant';
    root.add(mesh);
  }
  return root;
}

export async function createStreet(canvas,spec,progress,notify){
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
    ||canvas.getContext('webgl2',{alpha:true,antialias:false});
  const slow=softwareGPU(context);
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(50,1.6,.08,2300);
  scene.fog=new T.FogExp2(0xc3d2dc,.00235);
  const {sun}=sunSky(scene,{color:0xfff3dd,strength:4.9,sky:0xe2edff,ground:0xd6be9a,fill:1.34});
  const renderer=context?createRenderer(T,'lab',{canvas,context})
    :(await import('./g8-software.js')).canvasStreet(canvas,sun);
  renderer.setSize(slow?640:1152,slow?400:720,false);
  sun.position.set(85,102,41);
  sun.target.position.set(4,2,5);

  const span=88;
  Object.assign(sun.shadow.camera,{near:1,far:290,left:-span,right:span,top:span,bottom:-span});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.setScalar(slow||innerWidth<700?2048:4096);
  sun.shadow.normalBias=.038;sun.shadow.bias=-.00009;sun.shadow.radius=1.5;

  const textureDir=spec.textureDir??'./g8/';
  const [buffer,sky,trees]=await Promise.all([
    binary('street.bin').then(b=>gunzipSync(new Uint8Array(b))),
    new T.TextureLoader().loadAsync(textureDir+'sky.jpg'),
    makeOrchard({id:'duklianska-g8'},scene,sun,{streetTrees:spec.entries,canvas,progress,notify})
  ]);
  sky.colorSpace=T.SRGBColorSpace;sky.mapping=T.EquirectangularReflectionMapping;
  scene.background=scene.environment=sky;
  scene.backgroundIntensity=1.28;scene.environmentIntensity=1.1;
  const data=new Float32Array(buffer.buffer,buffer.byteOffset,spec.offset);
  const tex=new T.DataTexture(buffer.subarray(spec.offset*4),768,768,T.RGBAFormat);
  tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
  const materials=await materialSet(spec.meta,tex,renderer.cpu,textureDir);
  const cut=clusters(data.subarray(0,spec.length),spec.pages,materials);
  const cache=new PageCache(async i=>{
    const page=spec.pages[i],a=new Float32Array(await binary(page.name));
    if(a.length!==2*panel*page.length||!a.every(Number.isFinite))throw Error('Invalid page '+i);
    return a;
  },16,6,notify);
  scene.add(surroundings(data,spec.groups,materials),cut.root,trees.root);

  // Cache a single stable shadow pass containing ALL patches and canopies.
  // Never make shadows depend on the camera frustum or network residency.
  applyView(camera,spec.views[0],16,10);
  cut.update(camera,{all:true,coarse:true,focal:600});
  trees.update(camera,0,{mode:'cluster',density:1,wind:0});
  if(renderer.cpu)renderer.prepare(scene);
  else{
    const shadowPass=new T.WebGLRenderTarget(2,2);
    renderer.shadowMap.needsUpdate=true;
    renderer.setRenderTarget(shadowPass);
    present(renderer,scene,camera);
    renderer.setRenderTarget(null);shadowPass.dispose();
  }
  function draw(view,{pixels,full,debug,width,height=Math.round(width/1.6)},now){
    if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false);
    applyView(camera,view,width,height);
    const focal=height*.5*camera.projectionMatrix.elements[5];
    const mesh=cut.update(camera,{focal,pixels,debug,full,cache,now});
    const {canopy}=trees.update(camera,0,{mode:full?'reference':'cluster',debug,density:1,wind:0,leafError:pixels});
    if(renderer.cpu)renderer.select(camera,focal/pixels,full,debug);
    present(renderer,scene,camera);
    const sent=mesh.triangles+canopy.leafTris,reference=mesh.total+canopy.referenceTris;
    return {mesh,canopy,sent,reference,resident:cache.items.size,failed:cache.failed.size,
      bytes:cache.bytes,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};
  }
  return {draw,slow,cache,cpu:!!renderer.cpu,dispose(){trees.dispose();renderer.dispose?.()}};
}
