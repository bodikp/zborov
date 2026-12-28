// Shared by the live viewer, catalogue and both studio exporters.
// Vertical FOV and roll in degrees, shift in image heights and shiftX in image widths. Survey yaw is radians.
export const pipeline = 'zborov/1';
const finite = a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite);
export function shot(source, frameAspect = 1363 / 936) {
  if (Array.isArray(source)) {
    const [eye, target, fov, roll, shift, aspect, span, yaw] = source;
    source = {eye, target, fov, roll, shift, aspect, span, yaw};
  }
  const {eye, target, fov, roll=0, shift=0, shiftX=0, span=0, yaw=0,
    aspect=source.width && source.height ? source.width / source.height : frameAspect} = source;
  if (!finite(eye) || !finite(target) || eye.every((x,i)=>x===target[i]) ||
      ![roll, shift, shiftX, span, yaw, aspect].every(Number.isFinite) || aspect<=0 || span<0 ||
      (!span && !(Number.isFinite(fov) && fov>0 && fov<180))) throw Error('Invalid camera');
  return {pipeline, eye, target, fov:span?0:fov, roll, shift, aspect, span, yaw, ...(shiftX?{shiftX}:{})};
}
export function applyView(camera, s, width, height) {
  const a = shot(s,width / height);
  if (!!a.span !== !!camera.isOrthographicCamera || !(width>0 && height>0))
    throw Error('Camera type or image size mismatch');
  camera.clearViewOffset();
  camera.up.set(0,1,0);
  if (a.span) {
    const u = a.span / 2, v = u * height / width;
    Object.assign(camera,{left:-u,right:u,top:v,bottom:-v});
    camera.up.set(-Math.sin(a.yaw),0,-Math.cos(a.yaw));
  } else {
    camera.aspect=width/height;
    camera.fov=a.fov;
  }
  if (a.shift || a.shiftX) camera.setViewOffset(width,height,-width*(a.shiftX||0),-height*a.shift,width,height);
  camera.position.fromArray(a.eye);
  camera.lookAt(...a.target);
  if(a.roll) camera.rotateZ(a.roll*Math.PI/180);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return camera;
}
export function displayProfile(renderer, T, exposure=1.04,transform=T.ACESFilmicToneMapping) {
  if (!renderer.isWebGLRenderer && !renderer.isWebGPURenderer) return renderer;
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=transform;
  renderer.toneMappingExposure=exposure;
  return renderer;
}
export function softwareGPU(context) {
  if (!context) return true;
  const ext=context.getExtension('WEBGL_debug_renderer_info');
  return !!ext && /swiftshader|llvmpipe|software|softpipe/i.test(context.getParameter(ext.UNMASKED_RENDERER_WEBGL));
}
