// Diagnostic clay pass. Geometry, cameras and visibility come from the
// same job as Cycles. No reference images or baked-light inputs.
import * as T from 'three';
import {applyView} from '../packages/renderer/shot.js';

const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true});
const camera=new T.PerspectiveCamera(40,1,.025,400);
const scene=new T.Scene();
const normals=new T.MeshNormalMaterial({side:T.DoubleSide,flatShading:true});
const buffer=new T.WebGLRenderTarget(1,1,{
  depthTexture:new T.DepthTexture(1,1),minFilter:T.NearestFilter,magFilter:T.NearestFilter
});
// Reconstruct view-space positions from the actual shifted projection.
// Short-range occlusion separates adjoining surfaces without painting
// their silhouettes into the geometry or using any reference pixels.
const shade=new T.ShaderMaterial({
  uniforms:{
    normalMap:{value:buffer.texture},depthMap:{value:buffer.depthTexture},
    inverseLens:{value:camera.projectionMatrixInverse},pixel:{value:new T.Vector2()}
  },
  vertexShader:`varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 coord;
    uniform mat4 inverseLens;
    uniform sampler2D normalMap,depthMap;
    uniform vec2 pixel;
    vec3 point(vec2 uv,float depth){
      vec4 p=inverseLens*vec4(uv*2.-1.,depth*2.-1.,1.);
      return p.xyz/p.w;
    }
    void main(){
      float depth=texture2D(depthMap,coord).x;
      if(depth>=1.){gl_FragColor=vec4(.94,.94,.94,1.);return;}
      vec3 p=point(coord,depth);
      vec3 n=normalize(texture2D(normalMap,coord).xyz*2.-1.);
      vec2 d=vec2(.61,.79);
      float ao=0.;
      for(int i=0;i<24;++i){
        float f=(float(i)+.5)/24.;
        vec2 uv=coord+pixel*d*(2.+f*f*74.);
        vec3 v=point(uv,texture2D(depthMap,uv).x)-p;
        float distanceToSample=max(.0001,length(v));
        ao+=max(0.,dot(v,n)/distanceToSample-.055)/(1.+distanceToSample*6.);
        d=mat2(-.73737,-.67549,.67549,-.73737)*d;
      }
      float key=dot(n,normalize(vec3(-.52,.69,.46)));
      float light=(.49+.25*key+.095*n.z)*exp(-ao*.13);
      gl_FragColor=vec4(vec3(light),1.);
      #include <colorspace_fragment>
    }`
});
const quad=new T.Mesh(new T.PlaneGeometry(2,2),shade),screen=new T.OrthographicCamera(-1,1,1,-1,0,1);
quad.frustumCulled=false;

window.loadGeometry=parts=>{
  for(const {role,vertices,faces} of parts){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setIndex(faces);
    const mesh=new T.Mesh(g,normals);
    mesh.userData.role=role;
    scene.add(mesh);
  }
};
window.clayFrame=({camera:view,width,height,roles})=>{
  for(const m of scene.children)m.visible=roles.includes(m.userData.role);
  applyView(camera,view,width,height);
  renderer.setSize(width,height,false);
  buffer.setSize(width,height);
  shade.uniforms.pixel.value.set(1/width,1/height);
  renderer.setRenderTarget(buffer);
  renderer.render(scene,camera);
  renderer.setRenderTarget(null);
  renderer.render(quad,screen);
  const gl=renderer.getContext();
  if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('WebGL render failed');
  return renderer.domElement.toDataURL('image/png').split(',')[1];
};
