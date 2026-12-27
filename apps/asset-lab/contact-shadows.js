// Short-range ambient occlusion for the two live views. Sample distances
// in view-space metres so a camera change does not alter the masonry scale.
// Render scene colour and depth together, before display tone mapping. No
// photo, annotations, picking buffers or exported coordinates pass through it.
import * as T from 'three';

export function contactShadows(renderer){
  const gl=renderer.getContext();
  if(!gl.getExtension('EXT_color_buffer_float'))return null;
  const samples=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES);
  const depth=new T.DepthTexture(1,1,T.UnsignedIntType);
  const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:depth,
    samples:samples.includes(4)?4:0,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  const size=new T.Vector2(),lens=new T.Matrix4();
  const material=new T.ShaderMaterial({
    uniforms:{surface:{value:target.texture},rangeMap:{value:depth},
      resolution:{value:size},inverseLens:{value:lens}},
    depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec2 screen;
      void main(){
        screen=uv;
        gl_Position=vec4(position.xy,0.,1.);
      }`,
    fragmentShader:`
      varying vec2 screen;
      uniform highp sampler2D surface, rangeMap;
      uniform mat4 inverseLens;
      uniform vec2 resolution;

      vec3 positionAt(vec2 p){
        float d=texture2D(rangeMap,p).x;
        vec4 v=inverseLens*vec4(p*2.-1.,d*2.-1.,1.);
        return v.xyz/v.w;
      }
      // Take the shorter derivative on silhouettes. A foreground pier
      // edge must not tilt the inferred normal of the wall behind it.
      vec3 tangentAt(vec3 p,vec2 delta){
        vec3 a=positionAt(screen+delta)-p,b=p-positionAt(screen-delta);
        return abs(a.z)<abs(b.z)?a:b;
      }
      float ambient(){
        if(texture2D(rangeMap,screen).x>=1.)return 1.;
        vec3 p=positionAt(screen);
        vec3 dx=tangentAt(p,vec2(1./resolution.x,0.));
        vec3 dy=tangentAt(p,vec2(0.,1./resolution.y));
        vec3 n=normalize(cross(dx,dy));
        float scale=-2.*inverseLens[1][1]*p.z/resolution.y;
        // One step of the 24-bit depth attachment, in metres. A distant
        // sloping plane becomes a staircase when this is close to a pixel.
        // Fade the effect before those steps become false vertical shadows.
        float quantum=2.*abs(inverseLens[2][3])*p.z*p.z/16777215.;
        float confidence=1.-smoothstep(.09,.46,quantum/scale);
        if(confidence<=0.)return 1.;
        float radius=min(.91/scale,54.);
        if(radius<1.5)return 1.;
        float angle=1.5707963*mod(gl_FragCoord.x+2.*gl_FragCoord.y,4.);
        vec2 stepDir=vec2(cos(angle),sin(angle));
        mat2 rotateStep=mat2(-.737369,.67549,-.67549,-.737369);
        float sum=0.;
        for(int i=0;i<32;i++){
          float f=(float(i)+.5)/32.;
          vec2 offset=floor(stepDir*(1.15+f*f*radius)+.5);
          stepDir=rotateStep*stepDir;
          vec2 q=screen+offset/resolution;
          if(any(lessThanEqual(q,vec2(0.)))||any(greaterThanEqual(q,vec2(1.))))continue;
          vec3 d=positionAt(q)-p;
          float dist=length(d);
          float h=max(0.,(dot(n,d)-.0028-quantum*.55)/max(dist,.0001)-.083);
          sum+=h*(1.-smoothstep(.23,1.16,dist));
        }
        return mix(1.,max(.29,exp(-3.18*sum/32.)),confidence);
      }
      void main(){
        vec4 src=texture2D(surface,screen);
        gl_FragColor=vec4(src.rgb*ambient(),src.a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const scene=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2),material);
  const planeCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  quad.frustumCulled=false;
  scene.add(quad);
  return {
    render(model,camera){
      renderer.getDrawingBufferSize(size);
      // Retain native antialiasing directly on very large displays
      // without reserving another multisampled half-float buffer.
      if(size.x*size.y>3000000){renderer.render(model,camera);return}
      lens.copy(camera.projectionMatrixInverse);
      target.setSize(size.x,size.y);
      renderer.setRenderTarget(target);
      try{renderer.render(model,camera)}finally{renderer.setRenderTarget(null)}
      renderer.render(scene,planeCamera);
    },
    dispose(){
      quad.geometry.dispose();
      material.dispose();
      target.dispose();
    }
  };
}
