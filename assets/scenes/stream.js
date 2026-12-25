import * as T from 'three';

// One reflected view of the local reach. The plane follows the representative
// water level, while the actual mesh follows grade. Use its projected coordinates
// for sampling and clip geometry below the plane from the reflection.
export function streamReflection(root,level){
  const mesh=root.getObjectByName('Street · water');
  if(!mesh)return;
  const mirror=new T.PerspectiveCamera(),normal=new T.Vector3(0,1,0);
  const plane=new T.Plane(normal,-level),clip=new T.Vector4(),q=new T.Vector4();
  const viewProjection=new T.Matrix4(),project=new T.Matrix4(),last=new T.Matrix4();
  const frame=new T.WebGLRenderTarget(512,320,{depthBuffer:true});
  let prev='';
  const m=mesh.material;
  m.onBeforeCompile=shader=>{
    shader.uniforms.mirrorColor={value:frame.texture};
    shader.uniforms.project={value:project};
    shader.vertexShader='varying vec2 vBank; varying vec4 vReflection; uniform mat4 project;\n'+
      shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        vBank=uv;vReflection=project*modelMatrix*vec4(transformed,1.);`);
    shader.fragmentShader=`
      varying vec2 vBank;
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
      vec2 p=vec2(5.54*vBank.x,vBank.y);
      float a=wave(p*vec2(5.,14.)),b=wave(p*vec2(13.,23.)+a),c=wave(p*vec2(19.,46.)-a);
      vec2 r=vec2(.009*a+.007*c,.055*a+.033*b+.018*c);
      float edge=smoothstep(.0,.22,min(vBank.x,1.-vBank.x));
      vec2 uv=vReflection.xy/vReflection.w*.5+.5+r*(.6+.4*edge);
      float f=1.-abs(dot(normalize(vViewPosition),normal));
      float reflection=.079+.91*pow(clamp(f+a*.11+b*.08,0.,1.),2.65);
      vec3 reflected=texture2D(mirrorColor,clamp(uv,.001,.999)).rgb;
      vec3 gravel=mix(vec3(.105,.096,.06),vec3(.036,.065,.053),edge);
      gravel*=.83+.24*wave(3.*p)+.45*b;
      outgoingLight=mix(gravel,reflected,reflection);
      outgoingLight+=vec3(.17,.19,.2)*smoothstep(.53,.85,a+b)*edge;
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'kamenec-reflection-v1';
  return {
    draw(renderer,scene,camera,skyKey){
      camera.updateMatrixWorld();
      viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      if(prev===skyKey&&last.equals(viewProjection))return;
      if(camera.position.y<=level+.02)return;
      const pos=camera.position.clone();
      pos.y=2*level-pos.y;
      mirror.position.copy(pos);
      mirror.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(normal);
      mirror.lookAt(pos.add(camera.getWorldDirection(new T.Vector3()).reflect(normal)));
      mirror.updateMatrixWorld();
      const P=mirror.projectionMatrix.copy(camera.projectionMatrix),e=P.elements;
      project.multiplyMatrices(P,mirror.matrixWorldInverse);
      const eyePlane=plane.clone().applyMatrix4(mirror.matrixWorldInverse);
      clip.set(...eyePlane.normal.toArray(),eyePlane.constant);
      q.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
      clip.multiplyScalar(2/clip.dot(q));
      e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w;
      mirror.projectionMatrixInverse.copy(P).invert();
      const target=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate;
      try{
        mesh.visible=false;
        renderer.shadowMap.autoUpdate=false;
        renderer.setRenderTarget(frame);
        renderer.render(scene,mirror);
        last.copy(viewProjection);prev=skyKey;
      }finally{
        renderer.setRenderTarget(target);
        renderer.shadowMap.autoUpdate=auto;
        mesh.visible=true;
      }
    },
    dispose:()=>frame.dispose(),
  };
}
