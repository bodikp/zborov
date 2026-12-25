import { axes, dragPreference, eyeHeight, flightSpeed, lookGestures, motionPad,
  panScale, runSpeed, turnLens, walkSpeed } from './renderer/navigation.js';
import * as T from 'three';
import { OrbitControls } from './vendor/controls/OrbitControls.js';
import { $ } from './ui.js';

export function navigation(camera, redraw, pick) {
  const canvas = $('scene'),
    orbit = new OrbitControls(camera, canvas);
  orbit.minDistance = 0.028;
  orbit.maxPolarAngle = Math.PI * 0.95;
  orbit.zoomToCursor = true;
  orbit.autoRotateSpeed = 0.78;
  orbit.enableDamping = false;
  const dragScene = dragPreference($('grabView'), $('turnView'));
  const look = new T.Euler(0,0,0,'YXZ');
  let keys = {};
  const stick = new T.Vector2(),
    delta = new T.Vector3();
  let mode = 'orbit',
    layout = null,
    pointer,
    boost = false,
    lift = 0;
  function spin(on = false) {
    orbit.autoRotate = on;
    $('rotate').setAttribute('aria-pressed', String(on));
    redraw();
  }
  function set(next, ground = null) {
    spin();
    keys = {};
    stick.set(0, 0);
    lift = 0;
    pointer = null;
    gestures.reset();
    mode = next;
    layout = ground;
    orbit.enabled = mode === 'orbit';
    $('stage').classList.toggle('free', !orbit.enabled);
    $('joystick').hidden = $('movement').hidden = orbit.enabled;
    $('altitude').hidden = next !== 'fly';
    orbit.maxPolarAngle = ground ? 1.54 : Math.PI * 0.95;
    if (!orbit.enabled) {
      look.setFromQuaternion(camera.quaternion, 'YXZ');
      if (mode === 'walk' && !layout?.step && !layout?.plot && !layout?.definition?.study) look.x = -0.055;
      camera.rotation.order = 'YXZ';
    }
    redraw();
  }
  function zoom(k) {
    const length = T.MathUtils.clamp(orbit.getDistance() * k, orbit.minDistance, orbit.maxDistance);
    camera.position.sub(orbit.target).setLength(length).add(orbit.target);
    orbit.update();
    redraw();
  }
  function move(dt) {
    if (orbit.enabled) {
      orbit.update(dt);
      return orbit.autoRotate;
    }
    const {x,z,y} = axes(keys,stick,lift);
    const fast = boost || keys.ShiftLeft || keys.ShiftRight;
    const p = camera.position;
    const speed = mode === 'walk' ? (fast ? runSpeed : walkSpeed)
      : flightSpeed(p.y - layout.elevation(p.x,p.z),fast);
    camera.quaternion.setFromEuler(look);
    delta.set(x, 0, z);
    if (mode === 'fly') {
      delta.applyQuaternion(camera.quaternion);
      delta.y += y;
    } else delta.applyAxisAngle(up, look.y);
    delta.clampLength(0,1);
    translate(delta,dt*speed);
    return !!(x || z || (mode==='fly' && y));
  }
  function translate(direction,distance) {
    const p=camera.position;
    if (layout?.step) return layout.step(p,direction,distance);
    if(!distance||direction.lengthSq()===0)return;
    p.addScaledVector(direction,distance);
    p.x = T.MathUtils.clamp(p.x, -layout.definition.width / 2, layout.definition.width / 2);
    p.z = T.MathUtils.clamp(p.z, -layout.definition.length / 2, layout.definition.length / 2);
    const y = layout.elevation(p.x, p.z);
    const floor = Math.max(y, layout.definition.id === 'river' ? 0 : -Infinity);
    p.y = mode === 'walk' ? floor + eyeHeight : T.MathUtils.clamp(p.y, floor + 0.65, 1800);
  }
  const up = new T.Vector3(0, 1, 0);
  const gestures=lookGestures(canvas,{
    enabled:()=>!orbit.enabled,dragScene,interrupt(){},move(){},request:redraw,
    turn:(x,y)=>turnLens(camera,look,x,y),
    pan(x,y,pixels){
      if(mode==='walk')translate(delta.set(-x,0,-y).applyAxisAngle(up,look.y),4/pixels);
      else {
        const p=camera.position;
        const scale=panScale(camera,p.y-layout.elevation(p.x,p.z),pixels);
        translate(delta.set(-x,y,0).applyQuaternion(camera.quaternion),scale);
      }
    },
    pinch(){},
    dolly(x,y,factor){
      const box=canvas.getBoundingClientRect(),p=camera.position;
      camera.updateMatrixWorld();
      delta.set(2*(x-box.left)/box.width-1,1-2*(y-box.top)/box.height,.5)
        .unproject(camera).sub(p).normalize();
      const walking=mode==='walk';
      if(walking)delta.setY(0).normalize();
      const depth=walking?8.62:p.y-layout.elevation(p.x,p.z)+7;
      const distance=depth*(1-1/T.MathUtils.clamp(factor,.65,1.6));
      if(distance<0)delta.negate();
      translate(delta,Math.min(walking?1.9:67,Math.abs(distance)));
    },
    tap(e){if(layout?.step)pick(e)},
  });
  canvas.addEventListener('pointerdown',e=>{
    pointer=orbit.enabled && e.isPrimary ? {x:e.clientX,y:e.clientY,id:e.pointerId}:null;
  });
  canvas.addEventListener('pointerup',e=>{
    if(pointer?.id===e.pointerId && e.button===0 && Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<4)pick(e);
    pointer=null;
  });
  canvas.addEventListener('pointercancel',()=>{pointer=null});
  motionPad($('joystick'),...$('altitude').children,{
    stick(x,y){stick.set(x,y);redraw()},
    lift(v){lift=v;redraw()},
  });
  $('boost').onclick=()=>{
    boost=!boost;
    $('boost').setAttribute('aria-pressed',String(boost));
  };
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey || document.querySelector('dialog[open]') || e.target.matches('input,select,textarea')) return;
    if (orbit.enabled) {
      if (e.key === '+' || e.key === '=') zoom(0.8);
      if (e.key === '-') zoom(1.25);
      if (e.key === 'Home') $('reset').click();
    } else {
      if(e.code==='Space' && e.target.matches('button:focus-visible'))return;
      if (e.code.startsWith('Arrow') || e.code==='Space') e.preventDefault();
      keys[e.code]=true;
      redraw();
    }
  });
  document.addEventListener('keyup', (e) => delete keys[e.code]);
  window.addEventListener('blur', () => {
    keys = {};
    gestures.reset();
    stick.set(0, 0);
    lift = 0;
  });
  orbit.addEventListener('change', redraw);
  orbit.addEventListener('start', () => spin());
  $('rotate').onclick = () => spin(!orbit.autoRotate);
  $('plus').onclick = () => zoom(0.72);
  $('minus').onclick = () => zoom(1 / 0.72);
  return { orbit, set, spin, move };
}
