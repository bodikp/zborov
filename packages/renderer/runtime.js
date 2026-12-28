import {displayProfile} from './shot.js';

// Preserve each existing target's creation flags, including Three's defaults.
const profiles = {
  lab: {alpha:true, antialias:true},
  comparison: {alpha:true, antialias:true},
  outdoor: {antialias:true},
  meshlets: {antialias:true},
  survey: {antialias:true},
  immersive: {alpha:false, antialias:false, powerPreference:'high-performance',preserveDrawingBuffer:false}
};
export function createRenderer(T, profile, target={}, exposure) {
  if (!Object.hasOwn(profiles,profile)) throw Error('Unknown render profile '+profile);
  const Backend=profile==='meshlets'?T.WebGPURenderer:T.WebGLRenderer;
  const renderer=new Backend({...profiles[profile],...target});
  displayProfile(renderer,T,exposure??({survey:.97,immersive:1.03,outdoor:1.06,meshlets:1})[profile]??1.04);
  if(profile==='lab') Object.assign(renderer.shadowMap,{enabled:true,type:T.PCFShadowMap,autoUpdate:false});
  if(profile==='comparison') renderer.shadowMap.enabled=true;
  return renderer;
}

export function studioLights(T, shot) {
  const sky=new T.HemisphereLight(0xe6efff,0xd6c5a2,shot?(shot==='studio'?1.7:2.36):1.57);
  const sun=new T.DirectionalLight(shot?0xfff1dc:0xfff0d5,shot?2.62:3.1);
  const rim=new T.DirectionalLight(0xfff1cb,shot?1.18:1.05);
  rim.position.set(2,3,-4);
  sun.castShadow=true;
  return {sky,sun,rim};
}
