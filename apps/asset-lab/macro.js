import {
  DepthTexture,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
} from 'three';

// A small lens blur behind the focus plane. Use the real depth buffer and
// reject foreground samples to avoid smearing the leaf edge into the bokeh.
export function macroLens(renderer) {
  const viewport = new Vector2();
  const target = new WebGLRenderTarget(1, 1, { samples: 4, depthTexture: new DepthTexture(1, 1) });
  const screen = new Scene(),
    ortho = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    colorMap: { value: target.texture },
    depthMap: { value: target.depthTexture },
    pixel: { value: new Vector2() },
    zNear: { value: 0 },
    zFar: { value: 0 },
    focal: { value: 0 },
  };
  const material = new ShaderMaterial({
    uniforms,
    depthWrite: false,
    depthTest: false,
    vertexShader: `
      varying vec2 tex;
      void main() { tex=uv; gl_Position=vec4(position.xy,0.0,1.0); }`,
    fragmentShader: `
      #include <packing>
      uniform sampler2D colorMap, depthMap;
      uniform vec2 pixel;
      uniform float zNear,zFar,focal;
      varying vec2 tex;
      float behind(vec2 p) {
        float z=texture2D(depthMap,p).x;
        float meters=-perspectiveDepthToViewZ(z,zNear,zFar);
        return smoothstep(0.055,0.59,(meters-focal)/focal);
      }
      void main() {
        float blur=behind(tex);
        vec4 sum=texture2D(colorMap,tex);
        float total=1.0;
        if(blur>0.02) {
          vec2 v=vec2(1.0,0.0);
          for(int i=0;i<18;i++) {
            v=mat2(-0.7374,0.6755,-0.6755,-0.7374)*v;
            vec2 p=tex + pixel*v*sqrt(float(i)+0.7)*blur;
            float weight=smoothstep(0.0,0.42,behind(p));
            sum+=texture2D(colorMap,p)*weight;
            total+=weight;
          }
        }
        gl_FragColor=sum/total;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  screen.add(new Mesh(new PlaneGeometry(2, 2), material));
  return {
    draw(scene, camera, distance) {
      renderer.getDrawingBufferSize(viewport);
      target.setSize(viewport.x, viewport.y);
      uniforms.pixel.value.set(viewport.y / viewport.x / 465, 1 / 465);
      uniforms.zNear.value = camera.near;
      uniforms.zFar.value = camera.far;
      uniforms.focal.value = distance;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(screen, ortho);
    },
    release() {
      target.dispose();
    },
  };
}
