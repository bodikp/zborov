// A reduced view of the same lit geometry reflected across one floor.
// Do not reflect props below the surface or draw the receiver into itself.
import * as T from 'three';
import {contactShadows} from './contact-shadows.js';

export function reflectView(camera,mirror,y){
  camera.updateMatrixWorld();
  mirror.copy(camera,false);
  const forward=camera.getWorldDirection(new T.Vector3());
  forward.y*=-1;
  mirror.position.y=2*y-camera.position.y;
  mirror.up.set(0,1,0).applyQuaternion(camera.quaternion);
  mirror.up.y*=-1;
  mirror.lookAt(forward.add(mirror.position));
  mirror.updateMatrixWorld();

  // Replace the near plane in clip space. Use the actual projection
  // inverse so shifted, rolled views retain their original framing.
  const cut=new T.Plane(new T.Vector3(0,1,0),-y-.002).applyMatrix4(mirror.matrixWorldInverse);
  const clip=new T.Vector4(...cut.normal,cut.constant);
  const far=new T.Vector4(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(mirror.projectionMatrixInverse);
  const length=clip.dot(far);
  if(length<.001)return false;
  clip.multiplyScalar(2/length);
  const p=mirror.projectionMatrix.elements;
  p[2]=clip.x-p[3];p[6]=clip.y-p[7];p[10]=clip.z-p[11];p[14]=clip.w-p[15];
  mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
  return true;
}

function finish(material,uniforms){
  const before=material.onBeforeCompile,cacheKey=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>cacheKey+'-floor-reflection';
  material.onBeforeCompile=function(shader,renderer){
    before.call(this,shader,renderer);
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='varying vec4 floorPosition;\nuniform mat4 reflectedView;\n'+shader.vertexShader
      .replace('#include <project_vertex>',`
        #include <project_vertex>
        floorPosition=reflectedView * modelMatrix * vec4(transformed,1.);
      `);
    shader.fragmentShader='varying vec4 floorPosition;\nuniform sampler2D floorLight;\nuniform float reflectionSize;\n'+shader.fragmentShader
      .replace('#include <aomap_fragment>',`
        #include <aomap_fragment>
        if(reflectionSize>0. && floorPosition.w>0.){
          vec2 at=.5+.5*floorPosition.xy/floorPosition.w;
          float cosine=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
          float f=.04+.96*pow(1.-cosine,5.);
          float width=reflectionSize*roughnessFactor*roughnessFactor*(.13+.37*cosine);
          float level=max(0.,log2(max(1.,width)));
          vec2 uv=at+(normal.xy-nonPerturbedNormal.xy)*.38;
          vec3 incoming=textureLod(floorLight,uv,level).rgb;
          vec2 rim=smoothstep(vec2(0.),vec2(.045),min(at,1.-at));
          // The mirror describes the central part of the glossy lobe.
          // Keep the broader environment response on rougher surfaces.
          float coverage=rim.x*rim.y*(1.-smoothstep(.15,.59,roughnessFactor));
          reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,
            incoming*f*(1.-.83*roughnessFactor),coverage);
        }
      `);
  };
  material.needsUpdate=true;
}

export function cathedralDisplay(renderer){
  const shadows=contactShadows(renderer);
  if(!shadows)return null;
  const mirror=new T.PerspectiveCamera(),size=new T.Vector2();
  const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,
    minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true});
  const uniforms={floorLight:{value:target.texture},reflectedView:{value:new T.Matrix4()},reflectionSize:{value:0}};
  let floor;
  function capture(scene,camera){
    uniforms.reflectionSize.value=0;
    if(!floor){
      floor=scene.getObjectByName('St Elisabeth · diagonalFlags');
      if(!floor)return;
      finish(floor.material,uniforms);
    }
    const {x,y,z}=camera.position;
    if(!floor.visible||!floor.parent.visible||x<16||x>74||y<.095||y>24||Math.abs(z+9.5)>15.6)return;
    if(!reflectView(camera,mirror,.055))return;
    renderer.getDrawingBufferSize(size);
    const scale=Math.min(.6,512/Math.max(size.x,size.y));
    target.setSize(Math.max(1,Math.round(size.x*scale)),Math.max(1,Math.round(size.y*scale)));
    uniforms.reflectedView.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    const prior=renderer.getRenderTarget(),shadow=renderer.shadowMap.needsUpdate;
    floor.visible=false;
    try{
      renderer.setRenderTarget(target);
      renderer.render(scene,mirror);
    }finally{
      floor.visible=true;
      renderer.shadowMap.needsUpdate=shadow;
      renderer.setRenderTarget(prior);
    }
    uniforms.reflectionSize.value=target.height;
  }
  return {
    capture,
    render(scene,camera){capture(scene,camera);shadows.render(scene,camera)},
    dispose(){target.dispose();shadows.dispose()}
  };
}
