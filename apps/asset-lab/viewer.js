import * as THREE from 'three';
import { OrbitControls } from './vendor/controls/OrbitControls.js';
import { buildTree, disposeTree } from './assets/vegetation/growth.js';
import { createMaterials } from './assets/vegetation/materials.js';
import { trees } from './assets/vegetation/catalog.js';
import { inspection } from './inspect.js';
import { closeFoliage } from './frustum.js';
import { macroLens } from './macro.js';
import { showPhoto } from './photos.js';

const $ = (id) => document.getElementById(id);
const canvas = $('scene'),
  stage = $('stage');
const v = (...values) => new THREE.Vector3(...values);
const number = new Intl.NumberFormat('en-US');
const waitForPaint = () =>
  new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
const refs = {
  oak: {
    small: 'https://catalog.boomkwekerij-debruyn.com/en/plantenboek/quercus-robur/',
    tree: 'https://www.rootsplants.co.uk/products/english-oak-tree-quercus-robur',
    leaf: 'https://wovenwood.co.uk/products/5ft-english-oak-tree-quercus-robur-9l-pot-2-years-old',
  },
  birch: {
    small: 'https://www.vdberk.sk/stromy/betula-pendula/',
    tree: 'https://www.sadko-plant.ru/catalog/index.html/nid/6880',
    leaf: 'https://www.flora-cs.com/foto/cz/143528/',
  },
  spruce: {
    small: 'https://dvorik.ua/ru/product/el-obyknovennaya-picea-abies-25-30-p9',
    tree: 'https://www.baumprojekt.de/artikel/baum-des-jahres-2017.html',
    leaf: 'https://treesplanet.blogspot.com/2016/05/picea-abies-norway-spruce.html',
  },
};
let pendingKind, pendingSize;
let tree,
  materials,
  currentView = 'tree',
  rotating = false,
  transition = null,
  requestId = 0,
  frame = 0,
  last = 0;
let slowFrame = false;
let renderer, controls, ground, contact, sun, focus, toastTimer, visible, lens;
const scene = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(31, 1, 0.02, 200);
const bg = new THREE.Color(0xf2f5f0);
const fog = new THREE.Fog(bg, 0.4, 3.8);
const init = trees.find((t) => t.id === location.hash.slice(1).split('/')[0]) ?? trees[1];
const startComparing = location.hash.split('/')[2] === 'compare';
const initialView = ['branch', 'leaf'].includes(location.hash.split('/')[1])
  ? location.hash.split('/')[1]
  : 'tree';
function toast(message) {
  $('toast').textContent = message;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($('toast').hidden = true), 3900);
}
function setup() {
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  if (!context) {
    canvas.hidden = true;
    $('fallback').hidden = false;
    $('tools').hidden = $('orbit').hidden = document.querySelector('.hint').hidden = true;
    document.querySelectorAll('[data-view]').forEach((b) => (b.disabled = true));
    return;
  }
  renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;
  lens = macroLens(renderer);
  controls = new OrbitControls(camera, canvas);
  controls.minDistance = 0.028;
  controls.maxPolarAngle = Math.PI * 0.95;
  controls.enableDamping = false;
  controls.zoomToCursor = true;
  controls.autoRotateSpeed = 0.79;
  controls.addEventListener('change', invalidate);
  controls.addEventListener('start', () => {
    transition = null;
    setRotation(false);
  });
  scene.add(new THREE.HemisphereLight(0xe6efff, 0xccbfa4, 1.37));
  sun = new THREE.DirectionalLight(0xffefd0, 3.14);
  sun.castShadow = true;
  const resolution = Math.min(renderer.capabilities.maxTextureSize, 2048);
  sun.shadow.mapSize.set(resolution, resolution);
  sun.shadow.bias = -0.00013;
  sun.shadow.radius = 1.6;
  scene.add(sun, sun.target);
  const rim = new THREE.DirectionalLight(0xfffccf, 1.13);
  rim.position.set(2, 3, -4);
  scene.add(rim);
  ground = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.ShadowMaterial({ color: 0x263524, opacity: 0.21, transparent: true, depthWrite: false }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const occlusion = document.createElement('canvas');
  occlusion.width = occlusion.height = 256;
  const ctx = occlusion.getContext('2d'),
    gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [r, a] of [
    [0, 0.73],
    [0.17, 0.47],
    [0.39, 0.18],
    [0.71, 0.06],
    [1, 0],
  ])
    gradient.addColorStop(r, 'rgba(38,39,21,' + a + ')');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  contact = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(occlusion),
      transparent: true,
      depthWrite: false,
    }),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.002;
  scene.add(contact);
  new ResizeObserver(resize).observe(canvas);
  canvas.addEventListener('webglcontextrestored', () => {
    renderer.shadowMap.needsUpdate = true;
    invalidate();
  });
  resize();
}

function resize() {
  const { clientWidth: w, clientHeight: h } = canvas;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(3500000 / (w * h))));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  if (tree) preset(currentView, false);
}
function lightTree() {
  const h = tree.bounds.max.y,
    r = tree.bounds.getSize(v()).length() * 0.54;
  sun.target.position.set(0, h * 0.44, 0);
  sun.position.set(-1.35, 2.44, 1.32).multiplyScalar(h).add(sun.target.position);
  Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.01, far: h * 6 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = h * 0.00059;
  renderer.shadowMap.needsUpdate = true;
  contact.scale.setScalar(tree.info.trunk * 17 + h * 0.075);
  controls.maxDistance = h * 7;
}
function invalidate() {
  if (!frame && tree) frame = requestAnimationFrame(render);
}
function render(time) {
  if (transition) {
    const { start, from, to, at, look } = transition;
    const u = slowFrame ? 1 : THREE.MathUtils.clamp((time - start) / 560, 0, 1);
    const t = 1 - (1 - u) ** 4;
    camera.position.lerpVectors(from, to, t);
    controls.target.lerpVectors(at, look, t);
    if (u === 1) transition = null;
  }
  if (transition && time - last > 100 && time - transition.start > 100) slowFrame = true;
  controls.update(Math.min(0.06, (time - last) / 1000));
  last = time;
  const distance = controls.getDistance();
  camera.near = Math.max(0.002, distance * 0.008);
  camera.far = distance + tree.bounds.max.y * 4;
  camera.updateProjectionMatrix();
  if (currentView !== 'tree') {
    fog.near = distance + 0.14;
    fog.far = fog.near + (currentView === 'leaf' ? 2.25 : 6.3);
  }
  const first = renderer.shadowMap.needsUpdate;
  const close = distance < tree.info.height && !renderer.shadowMap.needsUpdate;
  if (close) {
    camera.updateMatrixWorld();
    visible.update(camera);
    visible.mesh.visible = true;
    tree.leaves.visible = false;
  }
  if (currentView === 'leaf' && !transition) {
    scene.background = bg;
    lens.draw(scene, camera, distance);
    scene.background = null;
  } else renderer.render(scene, camera);
  tree.leaves.visible = true;
  visible.mesh.visible = false;
  frame = 0;
  if (first) {
    // Skip the camera flight when even a single full-detail frame is slow.
    const id = requestId;
    requestAnimationFrame((now) => {
      if (requestId === id) {
        slowFrame = now - time > 100;
        $('wait').hidden = true;
      }
    });
  }
  if (transition || rotating) invalidate();
}
function setRotation(on) {
  rotating = on;
  controls.autoRotate = on;
  $('orbit').setAttribute('aria-pressed', String(on));
  invalidate();
}
function pressed(field, value) {
  document
    .querySelectorAll('[data-' + field + ']')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset[field] === value)));
}
function preset(view, smooth = true, custom = null) {
  if (!tree) return;
  if (view !== 'leaf' && currentView === 'leaf') lens?.release();
  const { info, bounds } = tree;
  currentView = renderer ? view : 'tree';
  pressed('view', currentView);
  stage.classList.toggle('closeup', currentView !== 'tree');
  const source = refs[info.kind];
  if (!$('comparison').hidden)
    showPhoto(
      info,
      currentView,
      currentView === 'tree' ? (info.size === 'small' ? source.small : source.tree) : source.leaf,
    );
  $('reference').title = 'View ' + info.en.toLowerCase() + ' reference photograph';
  history.replaceState(
    null,
    '',
    '#' + info.id + '/' + currentView + ($('comparison').hidden ? '' : '/compare'),
  );
  if (!renderer) return;
  setRotation(false);

  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const portrait = matchMedia('(max-width:760px), (max-aspect-ratio:4/5)').matches;
  const fy = 0.5 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  let to, look;
  camera.clearViewOffset();
  scene.fog = view === 'tree' ? null : fog;
  if (view === 'tree') {
    const extent = bounds.getSize(v());
    look = bounds.getCenter(v());
    look.y = bounds.max.y * 0.5;
    const compare = !$('comparison').hidden;
    const y = portrait && !compare ? Math.min(0.35, 120 / h) : 0.06;
    const gap = portrait ? 0.105 : 0.115;
    const ww = compare ? 0.82 : portrait ? 0.84 : w <= 1040 ? 0.6 : 0.656;
    const centerX = compare ? 0.48 : portrait ? 0.5 : w <= 1040 ? 0.6 : 0.567;
    camera.setViewOffset(w, h, w * (0.5 - centerX), h * (gap - y) * 0.5, w, h);
    const width = Math.max(extent.x, extent.z * 0.94);
    const d = fy * Math.max(extent.y / (1 - y - gap), width / (ww * camera.aspect));
    to = v(0.187, 0.105, 1)
      .normalize()
      .multiplyScalar(d * 1.026)
      .add(look);
  } else {
    const { center, direction, length } = custom ?? focus;
    look = center;
    const span =
      view === 'branch'
        ? info.kind === 'birch'
          ? 0.84
          : 1.23
        : length * (info.kind === 'spruce' ? 1.22 : 1.39);
    const d = (fy * span) / Math.min(portrait ? 0.73 : 0.87, camera.aspect * (portrait ? 0.8 : 0.68));
    to = direction.clone().multiplyScalar(d).add(look);
    camera.setViewOffset(w, h, portrait ? 0 : -w * 0.038, portrait ? -h * 0.05 : 0, w, h);
  }
  if (smooth && !slowFrame && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    transition = {
      from: camera.position.clone(),
      at: controls.target.clone(),
      to,
      look,
      start: performance.now(),
    };
  } else {
    transition = null;
    camera.position.copy(to);
    controls.target.copy(look);
    controls.update();
  }
  invalidate();
}
async function select(kind, size, view) {
  const id = ++requestId;
  pendingKind = kind;
  pendingSize = size;
  $('wait').hidden = false;
  $('download').disabled = true;
  pressed('kind', kind);
  pressed('size', size);
  await waitForPaint();
  if (id !== requestId) return;
  try {
    if (tree) {
      if (visible) {
        visible.mesh.removeFromParent();
        visible.mesh.dispose();
      }
      disposeTree(tree);
      if (tree.info.kind !== kind) {
        for (const m of Object.values(materials)) {
          m.map?.dispose();
          m.dispose();
        }
        materials = null;
      }
    }
    materials ??= createMaterials(kind);
    tree = buildTree(kind, size, materials);
    focus = inspection(tree);
    const { sk, latin, count, triangles, height } = tree.root.userData;
    $('name').textContent = sk;
    $('latin').textContent = latin;
    $('height').textContent = height.toFixed(2) + ' m';
    $('count').textContent = number.format(count);
    $('unit').textContent = kind === 'spruce' ? 'Needles' : 'Leaves';
    $('faces').textContent =
      triangles > 1e6 ? (triangles / 1e6).toFixed(2) + ' M' : Math.round(triangles / 1000) + ' K';
    $('faces').title = number.format(triangles);
    $('macro').textContent = kind === 'spruce' ? 'Needles' : 'Leaf';
    if (renderer) {
      visible = closeFoliage(tree.leaves);
      scene.add(tree.root, visible.mesh);
      lightTree();
    } else {
      $('still').src = './' + (size === 'medium' ? kind : tree.info.id) + '.png';
      $('still').alt = sk + ' · ' + size + ' silhouette';
    }
    preset(view, false);
    $('download').disabled = false;
  } catch (error) {
    console.error(error);
    toast('Unable to build this tree. Reload to try again.');
    $('wait').hidden = true;
  } finally {
    if (!renderer) $('wait').hidden = true;
  }
}
function zoom(scale) {
  if (!renderer || !tree) return;
  transition = null;
  const d = controls.getDistance();
  const length = THREE.MathUtils.clamp(d * scale, controls.minDistance, controls.maxDistance);
  camera.position.sub(controls.target).setLength(length).add(controls.target);
  controls.update();
  invalidate();
}
async function exportGLB() {
  const specimen = tree;
  $('download').disabled = true;
  toast('Packing ' + specimen.info.id + '.glb…');
  try {
    const { GLTFExporter } = await import('./vendor/exporters/GLTFExporter.js');
    const data = await new GLTFExporter().parseAsync(specimen.root, { binary: true });
    const url = URL.createObjectURL(new Blob([data], { type: 'model/gltf-binary' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = specimen.info.id + '.glb';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    toast(a.download + ' · ' + (data.byteLength / 1e6).toFixed(1) + ' MB');
  } catch (error) {
    console.error(error);
    toast('GLB export failed. Try a smaller size.');
  } finally {
    $('download').disabled = false;
  }
}
function compare(enabled) {
  $('comparison').hidden = !enabled;
  $('reference').setAttribute('aria-expanded', String(enabled));
  stage.classList.toggle('comparing', enabled);
  $('close').tabIndex = enabled ? 0 : -1;
  $(enabled ? 'close' : 'reference').focus({ preventScroll: true });
  if (tree) preset(currentView, false);
}
$('reference').onclick = () => compare(true);
$('close').onclick = () => compare(false);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !$('comparison').hidden) compare(false);
});
setup();
let pointer;
canvas.addEventListener('pointerdown', (event) => {
  pointer = event.isPrimary ? [event.clientX, event.clientY] : null;
});
canvas.addEventListener('pointerup', (event) => {
  if (
    !tree ||
    !pointer ||
    Math.hypot(event.clientX - pointer[0], event.clientY - pointer[1]) > 4 ||
    event.button !== 0
  )
    return;
  pointer = null;
  const rect = canvas.getBoundingClientRect();
  const ndc = new THREE.Vector2(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    1 - ((event.clientY - rect.top) / rect.height) * 2,
  );
  const ray = new THREE.Raycaster();
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObject(tree.leaves, false)[0];
  if (!hit) return;
  const chosen = inspection(tree, hit.instanceId);
  if (chosen.direction.dot(ray.ray.direction) > 0) chosen.direction.negate();
  chosen.direction.lerp(ray.ray.direction.negate(), 0.31).normalize();
  preset('leaf', true, chosen);
});
$('orbit').onclick = () => setRotation(!rotating);
$('reset').onclick = () => preset('tree');
$('plus').onclick = () => zoom(0.72);
$('minus').onclick = () => zoom(1 / 0.72);
$('download').onclick = exportGLB;
document
  .querySelectorAll('[data-kind]')
  .forEach((b) => (b.onclick = () => select(b.dataset.kind, pendingSize ?? init.size, currentView)));
document
  .querySelectorAll('[data-size]')
  .forEach((b) => (b.onclick = () => select(pendingKind ?? init.kind, b.dataset.size, currentView)));
document.querySelectorAll('[data-view]').forEach((b) => (b.onclick = () => preset(b.dataset.view)));
canvas.addEventListener('keydown', (e) => {
  if (['+', '='].includes(e.key)) zoom(0.8);
  if (e.key === '-') zoom(1.25);
  if (e.key === 'Home') preset('tree');
});
if (startComparing) compare(true);
select(init.kind, init.size, initialView);
