import * as T from 'three';
import {streamSurface} from './stream.js';

// One reflected view of the local reach. The plane follows the representative
// water level, while the actual mesh follows grade. Use its projected coordinates
// for sampling and clip geometry below the plane from the reflection.
export function streamReflection(mesh,level=0,width=5.54){
  const mirror=new T.PerspectiveCamera(),normal=new T.Vector3(0,1,0);
  const plane=new T.Plane(normal,-level),clip=new T.Vector4(),q=new T.Vector4();
  const viewProjection=new T.Matrix4(),project=new T.Matrix4(),last=new T.Matrix4();
  const frame=new T.WebGLRenderTarget(640,400,{depthBuffer:true,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  let prev,valid=false;
  const m=mesh.material;
  const base=streamSurface(m).onBeforeCompile;
  const strength={value:0},surface={value:level};
  m.onBeforeCompile=shader=>{
    base(shader);
    shader.uniforms.channelWidth={value:width};
    shader.uniforms.mirrorStrength=strength;
    shader.uniforms.mirrorLevel=surface;
    shader.uniforms.mirrorColor={value:frame.texture};
    shader.uniforms.project={value:project};
    shader.vertexShader='varying vec4 vReflection; varying float waterY; uniform mat4 project;\n'+
      shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        vec4 waterWorld=modelMatrix*vec4(transformed,1.);
        waterY=waterWorld.y;vReflection=project*waterWorld;`);
    shader.fragmentShader=`
      uniform float channelWidth;
      uniform float mirrorStrength;
      uniform float mirrorLevel;
      varying float waterY;
      varying vec4 vReflection;
      uniform sampler2D mirrorColor;
      float waveHash(vec2 p){
        vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float wave(vec2 p){
        vec2 i=floor(p),r=fract(p);
        r=r*r*(3.-2.*r);
        return mix(mix(waveHash(i),waveHash(i+vec2(1,0)),r.x),
          mix(waveHash(i+vec2(0,1)),waveHash(i+vec2(1)),r.x),r.y)-.5;
      }
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      // A long river can change grade within a single view. Keep the
      // fallback shading outside the reflected reach and at the crop edge.
      float weight=mirrorStrength*(1.-smoothstep(.12,.65,abs(waterY-mirrorLevel)))
        *(1.-smoothstep(32.,65.,length(vViewPosition)));
      if(weight>0. && vReflection.w>.001){
        vec2 p=vec2(channelWidth*vBank.x,vBank.y);
        float a=wave(p*vec2(2.,5.)),b=wave(p*vec2(5.,10.)+a),c=wave(p*vec2(11.,18.)-a);
        vec2 r=vec2(.004*a+.002*c,.019*a+.009*b+.004*c);
        float edge=smoothstep(.0,.22,min(vBank.x,1.-vBank.x));
        vec2 uv=vReflection.xy/vReflection.w*.5+.5+r*(.6+.4*edge);
        float f=1.-abs(dot(normalize(vViewPosition),normal));
        float reflection=.065+.81*pow(clamp(f+a*.05+b*.035,0.,1.),2.65);
        vec3 reflected=textureLod(mirrorColor,clamp(uv,.001,.999),1.15).rgb;
        vec3 gravel=mix(vec3(.105,.096,.06),vec3(.036,.065,.053),edge);
        gravel*=.83+.24*wave(3.*p)+.45*b;
        vec2 border=min(uv,1.-uv);
        weight*=smoothstep(.0,.035,min(border.x,border.y));
        vec3 water=mix(gravel,reflected,reflection);
        water+=vec3(.047,.055,.06)*smoothstep(.46,.90,a+b)*edge;
        outgoingLight=mix(outgoingLight,water,weight);
      }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'stream-reflection-v2';
  m.needsUpdate=true;
  return {
    disable(){strength.value=0;},
    draw(renderer,scene,camera,skyKey,localLevel=level,amount=1){
      strength.value=0;
      if(!mesh.visible||!Number.isFinite(localLevel)||camera.position.y<=localLevel+.02||amount<=0)return;
      camera.updateMatrixWorld();
      viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      if(valid&&prev===skyKey&&last.equals(viewProjection)&&surface.value===localLevel){
        strength.value=amount;
        return;
      }
      valid=false;
      plane.constant=-localLevel;
      const pos=camera.position.clone();
      pos.y=2*localLevel-pos.y;
      mirror.position.copy(pos);
      mirror.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(normal);
      mirror.lookAt(pos.add(camera.getWorldDirection(new T.Vector3()).reflect(normal)));
      mirror.updateMatrixWorld();
      const P=mirror.projectionMatrix.copy(camera.projectionMatrix),e=P.elements;
      // Keep a border around the viewport for rays displaced by ripples.
      // Scale both clip rows, including any off-axis lens shift.
      for(const i of [0,1,4,5,8,9,12,13])e[i]*=.82;
      project.multiplyMatrices(P,mirror.matrixWorldInverse);
      const eyePlane=plane.clone().applyMatrix4(mirror.matrixWorldInverse);
      clip.set(...eyePlane.normal.toArray(),eyePlane.constant);
      q.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
      clip.multiplyScalar(2/clip.dot(q));
      e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w;
      mirror.projectionMatrixInverse.copy(P).invert();
      const target=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate;
      const face=renderer.getActiveCubeFace?.(),mip=renderer.getActiveMipmapLevel?.();
      const update=renderer.shadowMap.needsUpdate;
      try{
        mesh.visible=false;
        renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;
        renderer.setRenderTarget(frame);
        renderer.render(scene,mirror);
        last.copy(viewProjection);prev=skyKey;valid=true;
        surface.value=localLevel;strength.value=amount;
      }finally{
        renderer.setRenderTarget(target,face,mip);
        renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=update;
        mesh.visible=true;
      }
    },
    dispose(){strength.value=0;frame.dispose();streamSurface(m);m.needsUpdate=true;},
  };
}
