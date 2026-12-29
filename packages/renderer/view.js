// A world supplies its content, lights, camera and simulation. The same view
// handles motion, still accumulation, presentation and fallback in any host.
import * as T from 'three';
import {createRenderer} from './runtime.js';
import {applyView, softwareGPU} from './shot.js';
import {displaySize, profiles, selectedProfile} from './display.js';
import {resolve} from './resolve.js';
import {frameStats,motionFrame} from './diagnostics.js';

export function worldView({
  canvas, scene = new T.Scene(), camera = new T.PerspectiveCamera(),
  exposure = 1.06, full = false, search = globalThis.location?.search,
  small = Math.min(innerWidth, innerHeight) < 620,
} = {}) {
  const renderer = createRenderer(T, 'immersive', canvas ? {canvas} : {}, exposure);
  const lite = new URLSearchParams(search).get('lite') === '1';
  const software = lite || (!full && softwareGPU(renderer.getContext()));
  const settings = {
    lite, software, profile: selectedProfile(search), original: false, post: !software,
    contact: !software, cascade: !software, detail: !software, woodland: !software,
    reflections: !software, sky: true, bounce: true, still: !software, force: false,
  };
  const metrics = {software, frames: [], state: settings};
  renderer.info.autoReset = false;
  renderer.debug.onShaderError = (gl, program, vs, fs) => {
    const problem = [gl.getProgramInfoLog(program), gl.getShaderInfoLog(vs),
      gl.getShaderInfoLog(fs)].filter(Boolean).join(' ');
    console.error('Material compilation failed', problem);
    metrics.shaderIssue = problem.slice(0, 420);
  };
  const basicMaterials = new WeakMap();
  const pipeline = resolve(renderer, scene, camera, small || software, software, settings);
  settings.supported = pipeline.supported;

  function resize(width, height, shift = 0, shiftX = 0) {
    if (!width || !height) return;
    displaySize(renderer, width, height, settings.profile, software);
    camera.clearViewOffset();
    camera.aspect = width / height;
    if (shift || shiftX) camera.setViewOffset(width, height, -width * shiftX, -height * shift, width, height);
    camera.updateProjectionMatrix();
  }
  function quality(key, value) {
    if (key === 'profile') {
      if (!profiles.includes(value)) throw Error('Unknown display profile ' + value);
      try { localStorage.setItem('makovica.display', value); } catch {}
    }
    if (key === 'still') settings.force = value;
    settings[key] = value;
    if (software && key === 'cascade') renderer.shadowMap.enabled = value;
    if (software && key === 'contact') settings.post = value;
  }
  // A software view may request simpler materials for selected objects.
  // Preserve the same display, exposure and post-processing path and leave
  // the full materials intact for subsequent passes, including on errors.
  function submit(resume, basicSurface) {
    if (!software || !basicSurface) return pipeline.draw(resume);
    const changes = [];
    try {
      scene.traverseVisible(object => {
        const material = object.material;
        if (!material?.isMeshStandardMaterial) return;
        const surface = basicSurface(object, material);
        if (!surface) return;
        let simple = basicMaterials.get(material);
        if (!simple) {
          const {side, transparent, opacity, alphaTest, depthWrite, emissive, emissiveIntensity} = material;
          simple = new T.MeshLambertMaterial({map:surface.map, vertexColors:surface.vertexColors,
            side, transparent, opacity, alphaTest, depthWrite, emissive, emissiveIntensity});
          basicMaterials.set(material, simple);
        }
        simple.color.copy(material.color).multiplyScalar(surface.gain ?? 1);
        changes.push([object, material]);
        object.material = simple;
      });
      return pipeline.draw(resume);
    } finally {
      for (const [object, material] of changes) object.material = material;
    }
  }
  function draw({resume = false, moving = false, goal = exposure, snap = false,
    elapsed = 0, before, alternate, basicSurface} = {}) {
    if (full || software || snap || Math.abs(exposure - goal) < .001) exposure = goal;
    else exposure += (goal - exposure) * (1 - Math.exp(-Math.min(.12, Math.max(.012, elapsed)) * 6));
    const adapting = exposure !== goal;
    motionFrame(metrics,moving,performance.now(),document.hidden);
    settings.moving = !!moving || adapting;
    renderer.toneMappingExposure = exposure;
    renderer.info.reset();
    before?.(scene, camera);
    const refining = alternate?.(camera) ? false : submit(resume, basicSurface);
    return {adapting, refining};
  }
  return {
    renderer, scene, camera, settings, metrics, pipeline, small: small || software,
    quality, resize, draw,
    pose: shot => applyView(camera, shot, camera.aspect, 1),
    stats: () => frameStats(renderer, metrics, pipeline.samples),
    dispose() { pipeline.dispose(); renderer.dispose(); },
  };
}
