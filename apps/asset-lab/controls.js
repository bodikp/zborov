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
  const keys = new Set(),
    stick = new T.Vector2(),
    delta = new T.Vector3();
  let mode = 'orbit',
    layout = null,
    pointer,
    yaw = 0,
    pitch = 0,
    lift = 0;
  function spin(on = false) {
    orbit.autoRotate = on;
    $('rotate').setAttribute('aria-pressed', String(on));
    redraw();
  }
  function set(next, ground = null) {
    spin();
    keys.clear();
    stick.set(0, 0);
    lift = 0;
    pointer = null;
    mode = next;
    layout = ground;
    orbit.enabled = mode === 'orbit';
    $('stage').classList.toggle('free', !orbit.enabled);
    $('joystick').hidden = orbit.enabled;
    $('altitude').hidden = next !== 'fly';
    orbit.maxPolarAngle = ground ? 1.54 : Math.PI * 0.95;
    if (!orbit.enabled) {
      const euler = new T.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
      yaw = euler.y;
      pitch = mode === 'walk' && !layout?.step && !layout?.plot && !layout?.definition?.study ? -0.055 : euler.x;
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
    const dx =
      Number(keys.has('KeyD') || keys.has('ArrowRight')) -
      Number(keys.has('KeyA') || keys.has('ArrowLeft')) +
      stick.x;
    const dz =
      Number(keys.has('KeyS') || keys.has('ArrowDown')) -
      Number(keys.has('KeyW') || keys.has('ArrowUp')) +
      stick.y;
    const dy = lift + Number(keys.has('KeyE')) - Number(keys.has('KeyQ'));
    const speed =
      (mode === 'walk' ? 3.5 : Math.max(6, layout.definition.length * 0.034)) *
      (keys.has('ShiftLeft') ? 3 : 1);
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    delta.set(dx, 0, dz).clampLength(0, 1);
    if (mode === 'fly') delta.applyQuaternion(camera.quaternion);
    else delta.applyAxisAngle(up, yaw);
    delta.y += dy;
    const p = camera.position;
    if (layout?.step) {
      layout.step(p, delta, dt * speed * .54);
      return dx !== 0 || dz !== 0;
    }
    p.addScaledVector(delta, dt * speed);
    p.x = T.MathUtils.clamp(p.x, -layout.definition.width / 2, layout.definition.width / 2);
    p.z = T.MathUtils.clamp(p.z, -layout.definition.length / 2, layout.definition.length / 2);
    const y = layout.elevation(p.x, p.z);
    const floor = Math.max(y, layout.definition.id === 'river' ? 0 : -Infinity);
    p.y = mode === 'walk' ? floor + 1.65 : T.MathUtils.clamp(p.y, floor + 0.65, 1800);
    return dx !== 0 || dz !== 0 || dy !== 0;
  }
  const up = new T.Vector3(0, 1, 0);
  canvas.addEventListener('pointerdown', (e) => {
    pointer = e.isPrimary
      ? { id: e.pointerId, x: e.clientX, y: e.clientY, downX: e.clientX, downY: e.clientY }
      : null;
    if (!orbit.enabled) canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pointer || pointer.id !== e.pointerId || orbit.enabled) return;
    yaw -= (e.clientX - pointer.x) * 0.0043;
    pitch = T.MathUtils.clamp(pitch - (e.clientY - pointer.y) * 0.0043, -1.52, 1.52);
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    redraw();
  });
  canvas.addEventListener('pointerup', (e) => {
    if (
      pointer &&
      (orbit.enabled || layout?.step) &&
      e.button === 0 &&
      Math.hypot(e.clientX - pointer.downX, e.clientY - pointer.downY) < 4
    )
      pick(e);
    pointer = null;
  });
  canvas.addEventListener('pointercancel', () => {
    pointer = null;
  });
  const pad = $('joystick');
  function drive(e) {
    if (!pad.hasPointerCapture(e.pointerId)) return;
    const r = pad.getBoundingClientRect();
    stick
      .set(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2)
      .divideScalar(29)
      .clampLength(0, 1);
    pad.firstElementChild.style.transform =
      'translate(' + stick.x * 25 + 'px,' + stick.y * 25 + 'px)';
    redraw();
  }
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId);
    drive(e);
  };
  pad.onpointermove = drive;
  pad.onlostpointercapture = () => {
    stick.set(0, 0);
    pad.firstElementChild.style.transform = '';
  };
  Array.from($('altitude').children).forEach((b, i) => {
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      lift = i ? -1 : 1;
      redraw();
    };
    b.onlostpointercapture = () => {
      lift = 0;
    };
  });
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input,select')) return;
    if (orbit.enabled) {
      if (e.key === '+' || e.key === '=') zoom(0.8);
      if (e.key === '-') zoom(1.25);
      if (e.key === 'Home') $('reset').click();
    } else {
      if (e.code.startsWith('Arrow')) e.preventDefault();
      keys.add(e.code);
      redraw();
    }
  });
  document.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => {
    keys.clear();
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
