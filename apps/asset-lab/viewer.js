import { cameras, plantingStudies } from './assets/scenes/viewpoints.js';
import {present,displaySize,daylightPreset,selectedProfile} from './rendering.js';
import {eyeHeight} from './renderer/navigation.js';
import './study.js';
import {sources} from './assets/household/evidence.js';
import {cast,readCast,castPath} from './assets/life/cast.js';
import {library, monuments, benchmarkPicker, showStats} from './catalogue.js';
import {itemScope,scopeTitle} from './study-scopes.js';
import {photoLink, rememberVisit} from './locations.js';
import comparisons from './material-photos.js';
import { farmStudies, farmViews, bays, bayView } from './assets/scenes/farm-plots.js';
import {createRenderer,studioLights} from './renderer/runtime.js';
import {softwareGPU} from './renderer/shot.js';
import * as T from 'three';
import { species, sizes, variants, trees, specimen } from './assets/vegetation/catalog.js';
import { grasses, covers, buildPatch } from './assets/ground/index.js';
import { streetStudies } from './assets/scenes/streets.js';
import { scenes } from './assets/scenes/landscapes.js';
import { collections, workshop, deepLink } from './workshop.js';
import { materials, materialControls, materialPatch, readRecipe, recipe,
  surfaceFrame, surfaceLight, surfaceFacts } from './materials.js';
import { navigation } from './controls.js';
import { treeModel } from './detail.js';
import { specimenLoader } from './tree-stream.js';
import { makeWorld } from './world.js';
import { makeOrchard, supportsCanopy } from './orchard.js';
import { orchardWalk } from './assets/scenes/plots.js';
import { inspection } from './inspect.js';
import { macroLens } from './macro.js';
import { showPhoto } from './photos.js';
import { softwareRenderer } from './software.js';
import { stats, estimate } from './stats.js';
import { sampleMs } from './measurements.js';
import { benchmark } from './benchmark.js';
import { $, pairs, press, segments, fmt, compact, toast, fullscreen } from './ui.js';

const app = $('app'),
  stage = $('stage'),
  canvas = $('scene'),
  narrow = matchMedia('(max-width:980px),(max-height:590px)');
const v = (...args) => new T.Vector3(...args);
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(32, 1, 0.01, 100);
const {sky,sun,rim}=studioLights(T);
const floor = new T.Mesh(
  new T.PlaneGeometry(240, 240),
  new T.ShadowMaterial({ color: 0x2e381d, opacity: 0.24, transparent: true, depthWrite: false }),
);
floor.userData.overlay = true;
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
const shadeCanvas = document.createElement('canvas');
shadeCanvas.width = shadeCanvas.height = 128;
const g = shadeCanvas.getContext('2d'),
  gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64);
for (const [r, a] of [
  [0, 0.8],
  [0.16, 0.48],
  [0.31, 0.22],
  [0.7, 0.06],
  [1, 0],
])
  gradient.addColorStop(r, 'rgba(43,43,22,' + a + ')');
g.fillStyle = gradient;
g.fillRect(0, 0, 128, 128);
const contact = new T.Mesh(
  new T.PlaneGeometry(),
  new T.MeshBasicMaterial({
    map: new T.CanvasTexture(shadeCanvas),
    transparent: true,
    depthWrite: false,
  }),
);
contact.userData.overlay = true;
contact.rotation.x = -Math.PI / 2;
contact.position.y = 0.003;
scene.add(sky, sun, sun.target, rim, floor, contact);
const state = {
  hour: 15.5,
  density: 1,
  grass: 1,
  wind: 0.27,
  cut: 1,
  moisture: 0.5,
  weather: 'sun',
  quality: 'auto',
  mode: 'cluster',
  debug: false,
  light: 1,
  wide: false,
};
const context =
  canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  }) || canvas.getContext('webgl2', { alpha: true, antialias: false });
const renderer = context
  ? createRenderer(T,'lab',{canvas,context})
  : softwareRenderer(canvas, sun, state);
if (renderer?.cpu) Object.assign(renderer.shadowMap,{enabled:true,type:T.PCFShadowMap,autoUpdate:false});
const software = softwareGPU(context);
const lens = context && macroLens(renderer);
const meter = stats(scene, renderer);
const inspector = specimenLoader();
let frame = 0,
  last = 0,
  token = 0,
  loading = false,
  first = 0,
  model,
  patch,
  craft,
  world,
  focus,
  view = 'tree',
  section,
  entry;
let comparing = false,
  collapsed = false,
  size = 'medium',
  variant = 0,
  baseAngle = 0,
  baseRadius = 0;
let lastAsset = ['trees', 'oak'],
  lastScene = 'orchard',
  growing,
  dirty = true;

const nav = navigation(camera, invalidate, pick),
  orbit = nav.orbit;
const registry = [
  {
    id: 'trees',
    label: 'Trees',
    type: 'Tree',
    entries: Object.entries(species).map(([id, t]) => ({ id, ...t })),
    views: [
      ['tree', 'Tree', 'tree'],
      ['branch', 'Branch', 'branch'],
      ['leaf', 'Leaf', 'leaf'],
      ['bark', 'Bark', 'bark'],
    ],
  },
  {
    id: 'grasses',
    label: 'Grasses',
    type: 'Grass',
    entries: grasses,
    views: [
      ['patch', 'Plant', 'blade'],
      ['detail', 'Detail', 'search'],
    ],
  },
  {
    id: 'ground',
    label: 'Ground',
    type: 'Ground cover',
    entries: covers,
    views: [
      ['patch', 'Patch', 'blade'],
      ['detail', 'Detail', 'search'],
    ],
  },
  ...collections,
  materials,
  monuments,
  ...cast,
  {
    id: 'scenes',
    label: 'Scenes',
    type: 'Scene',
    entries: [...farmStudies, ...streetStudies, ...scenes],
    views: [
      ['orbit', 'Orbit', 'rotate'],
      ['walk', 'Walk'],
      ['fly', 'Fly'],
    ],
  },
];
const category = (id) => registry.find((cat) => cat.id === id);
const isWorld = () => section?.id === 'scenes',
  isTree = () => section?.id === 'trees';
const plot = () => isWorld() && supportsCanopy(entry.id) && (!suite.running || !!suite.phase?.mode);
const isMaterial = () => section === materials;
const sceneReferences = new Set(plantingStudies);
const hasSceneReference = () => isWorld() && sceneReferences.has(entry.id);
const hasPhoto = () => isTree() || isMaterial() || entry.study || hasSceneReference();
let referenceKind = 'ai';
function compareScene(kind) {
  referenceKind = kind;
  if (!comparing) compare(true);
  else updateLink();
}
function displayReference() {
  const scenePair = hasSceneReference();
  $('photoCredits').hidden = scenePair;
  $('sceneComparison').hidden = !scenePair;
  if (!scenePair) {
    $('referenceLabel').textContent = 'Photo Lab · General reference';
    if (isTree()) showPhoto(specimenNow(), view);
    else showPhoto(entry, view, null, comparisons[entry.id]);
    return;
  }
  const ai = referenceKind === 'ai';
  const label = ai ? 'AI reference' : 'Blender Cycles';
  $('referenceLabel').textContent = label + ' · Wide';
  segments('sceneComparison', [['ai','AI reference'],['cycles','Cycles']], referenceKind, compareScene);
  $('photo').src = './scene-references/' + entry.id + '-' + referenceKind + '.webp';
  $('photo').alt = entry.en + ' · ' + label + ' · Wide';
  $('photoName').textContent = entry.sk;
  $('caption').textContent = ai
    ? 'AI-generated visual target. Details may be invented. Not photographic evidence.'
    : 'Offline render of the Wide view. Lighting and shader effects can differ from live 3D.';
}
const looks = new Map();
const isCast = () => cast.includes(section);
const isCraft = () => isCast() || collections.includes(section) || section === monuments;
const specimenNow = () => specimen(entry.id, size, variant);
const label = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const specific = (name, keys, cb) =>
  segments(
    name,
    keys.map((k) => [k, label(k)]),
    name === 'sizes' ? size : variants[variant],
    cb,
  );
const extent = (s) =>
  s.width === 2000
    ? '2 × 2 km'
    : Math.max(s.width, s.length) + ' × ' + Math.min(s.width, s.length) + ' m';
const catalogue = library(registry, (type,id) => {
  const next = type === 'scenes' ? (supportsCanopy(id) ? 'walk' : 'orbit') : section.id === type ? view : null;
  const query = $('search').value;
  select(type, id, next);
  if (query) {
    $('search').value = query;
    renderList();
  }
},openTest);
function openTest(key){
  history.replaceState(null,'','#'+key);
  suite.ready(['canopy','profiles'].includes(key)?key:key==='lod');
}
function renderList() {
  catalogue.draw(section,entry);
}
function plotSettings() {
  $('canopyOptions').hidden = !plot();
  const physical = plot() && state.mode !== 'classic';
  $('quality').hidden = isCraft() || isMaterial() || !!renderer?.cpu || physical;
  $('lod').hidden = !(isWorld() || isTree()) || (physical && !!renderer?.cpu);
  $('legend').hidden = !state.debug;
  $('legend').textContent = physical
    ? 'Blue · coarse, gold · intermediate, teal · full blade'
    : isWorld()
      ? 'Teal and gold · near mesh, blue · slices, violet · distant crowns'
      : 'Teal · 3D foliage, gold · simplified foliage';
  if (!plot()) return;
  const choices = [
    ['classic', 'Classic'],
    ['cluster', renderer?.cpu ? '3D preview' : 'Cluster'],
  ];
  if (!renderer?.cpu) choices.push(['reference', 'Reference']);
  segments('canopyMode', choices, state.mode, changeCanopy);
  $('canopyNote').textContent =
    state.mode === 'classic'
      ? 'Original tree levels and crown images.'
      : renderer?.cpu
        ? 'Reduced, fixed foliage. Full rendering requires WebGL 2.'
        : state.mode === 'reference'
          ? 'Full leaf geometry at every distance. This can be slow.'
          : 'Every leaf stays attached. Shape detail changes smoothly with distance.';
  $('compareWalk').hidden = entry.id !== 'orchard' || !!renderer?.cpu;
}
function changeCanopy(mode) {
  if (mode === state.mode || suite.running) return;
  const reload = mode === 'classic' || state.mode === 'classic' || loading || !world;
  state.mode = mode;
  meter.stop();
  if (reload) {
    const pose = loading
      ? null
      : {
          eye: camera.position.clone(),
          target: orbit.target.clone(),
          rotation: camera.quaternion.clone(),
        };
    select('scenes', entry.id, view, true, pose, sceneShot);
  } else {
    plotSettings();
    updateLink();
    invalidate();
  }
}
function updateUI(switching) {
  const env = isWorld(),
    tree = isTree();
  stage.classList.toggle('craft', isCraft());
  const landmark = section === monuments;
  stage.classList.toggle('cast', isCast());
  $('castSettings').hidden = !isCast();
  $('castSettings').replaceChildren();
  stage.classList.toggle('landmark', landmark);
  $('landmarkPhotos').hidden = !landmark || !entry.camera;
  $('landmarkSettings').hidden = !landmark;
  if (landmark) {
    if(entry.camera)$('landmarkPhotos').href = './' + photoLink(entry.id,'assets');
    $('assetMap').href = './world/?plan#'+entry.id;
    $('assetScene').href = './world/?scene#'+entry.id;
  }
  stage.classList.toggle('materials', isMaterial());
  const action = isMaterial() ? 'Export maps' : 'Export GLB';
  $('download').setAttribute('aria-label', action);
  $('download').querySelector('span').textContent = action;
  $('download').title = isMaterial() ? 'Download PNG maps and recipe as ZIP' : isCraft() ? 'Export selected model as GLB' : tree ? 'Export full tree as GLB' : 'Export patch as GLB';
  stage.classList.toggle('world', env);
  $('assets').setAttribute('aria-pressed', String(!env));
  $('scenes').setAttribute('aria-pressed', String(env));
  $('libTitle').textContent = env ? 'Scene library' : 'Asset library';
  $('categories').hidden = env;
  press('categories', section.id);
  if (switching) catalogue.reset(section.id);
  renderList();
  if (!narrow.matches && !env)
    $('list').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' });
  $('treeSettings').hidden = !tree;
  $('craftSettings').hidden = !isCraft() || landmark || isCast();
  $('groundSettings').hidden = tree || isCraft() || isMaterial();
  $('materialSettings').hidden = !isMaterial();
  if (isMaterial()) materialControls(entry, view, () => {
    const pose = patch?.tile && !loading ? {eye:camera.position.clone(),target:orbit.target.clone()} : null;
    select('materials', entry.id, view, true, pose);
  }, key => {
    if (!loading) patch?.channel(key);
    lighting();
    updateLink();
  });
  $('plantSettings').hidden = env;
  $('worldSettings').hidden = !env;
  $('builtDetail').hidden = !isMaterial() || !entry.phase;
  $('studyOptions').hidden = !entry.study;
  if (entry.study) {
    $('bayChoice').value = '';
    $('farmOptions').hidden = !entry.year;
    $('bayOptions').hidden = !!entry.year;
    if (entry.year) {
      segments('farmYear', [['1910','1910'],['1950','1950']], String(entry.year), year => {
        if (loading || +year === entry.year) return;
        const pose = {eye:camera.position.clone(), target:orbit.target.clone(), rotation:camera.quaternion.clone()};
        select('scenes', 'farm-'+year, view, true, pose);
      });
      segments('farmPose', Object.keys(farmViews).map(k=>[k,k]), '', key => inspectStreet(farmViews[key]));
    }
  }
  $('sceneViews').hidden = !env || !!entry.study;
  if (!$('sceneViews').hidden) {
    const options = [['wide','Wide'],['walk','Eye level'],['close','Close']];
    if (entry.street) options.push(['reverse','Reverse']);
    segments('scenePose', options, sceneShot, key => {
      if (!world || loading || suite.running) return;
      sceneShot = key;
      setView('orbit');
    });
  }
  $('streetNote').hidden = !entry.street;
  if (entry.street) {
    $('streetPhoto').href = entry.reference;
    $('streetLite').hidden = !(renderer.cpu || (software && selectedProfile()!=='crisp'));
    $('streetLight').hidden = !$('streetLite').hidden;
    $('contactLight').checked = true;
  }
  $('download').hidden = env;
  const title = hasSceneReference() ? 'Compare Wide view with AI reference or Cycles' : 'Compare with photo';
  $('reference').title = title;
  $('reference').setAttribute('aria-label', title);
  $('reference').hidden = $('photoToggle').hidden = !hasPhoto();
  $('overview').hidden = !env;
  $('settingTitle').textContent = isCast() ? (entry.person ? 'Character' : 'Animation') : landmark ? 'Landmark' : isMaterial() ? 'Material' : isCraft() ? 'Study' : env ? 'Environment' : tree ? 'Specimen' : 'Vegetation';
  const scope=itemScope(section.id,entry);
  $('eyebrow').textContent = scope ? scopeTitle({scope,year:entry.year}) :
    section.type +
    '   /   ' +
    String(section.entries.indexOf(entry) + 1).padStart(2, '0') +
    ' of ' +
    section.entries.length;
  $('name').textContent = entry.sk;
  $('subtitle').innerHTML =
    entry.en + (isMaterial() ? ' · ' + entry.scale : '') +
    (entry.latin ? ' &nbsp;·&nbsp; <i>' + entry.latin + '</i>' : env ? ' · ' + extent(entry) : '');
  document.title = entry.sk + ' · Zborov Asset Lab';
  segments(
    'modes',
    section.views.map(([key, text, symbol]) => [
      key,
      key === 'leaf' && entry.conifer ? 'Needles' : text,
      symbol,
    ]),
    view,
    setView,
  );
  segments(
    'quality',
    [
      ['auto', 'Auto'],
      ['full', env ? 'Full nearest' : 'Full detail'],
    ],
    state.quality,
    (k) => {
      state.quality = k;
      press('quality', k);
      if (renderer) renderer.shadowMap.needsUpdate = true;
      invalidate();
    },
  );
  plotSettings();
  press('sizes', size);
  press('forms', variants[variant]);
  $('facts').replaceChildren();
  syncPanels();
}
function syncPanels() {
  app.classList.toggle('collapsed', collapsed);
  $('settings').hidden = collapsed || !$('metrics').hidden || comparing;
  $('openSettings').hidden = !collapsed || !$('metrics').hidden || comparing || narrow.matches;
  $('perf').setAttribute('aria-expanded', String(!$('metrics').hidden));
  $('reference').setAttribute('aria-expanded', String(comparing));
  stage.classList.toggle('comparing', comparing);
  stage.classList.toggle('scenePair', comparing && hasSceneReference());
  $('comparison').hidden = !comparing;
  $('scrim').hidden = !(
    app.classList.contains('libraryOpen') || app.classList.contains('settingsOpen')
  );
  resize();
}
function panelsOff() {
  app.classList.remove('libraryOpen', 'settingsOpen');
  if (narrow.matches) hideMetrics();
  syncPanels();
}
function hideMetrics() {
  meter.stop();
  $('metrics').hidden = true;
}
function updateStudy(){
  function settings(){
    if(comparing)compare(false);
    hideMetrics();
    panelsOff();
    $(narrow.matches?'tune':'openSettings').click();
  }
  window.updateStudy({
    page:'library',id:entry.id,category:section.id,title:entry.street?entry.sk+' · '+entry.en:entry.en,entry,year:entry.year,
    study:entry.study,view,views:section.views,comparing,active:comparing?(hasSceneReference()&&referenceKind==='cycles'?'render':'photos'):'model',
    compareScene:hasSceneReference()?compareScene:null,referenceKind,
    landscape:isWorld()&&!entry.study&&!entry.street,canopy:!renderer?.cpu,
    summary:()=>[...$('facts').querySelectorAll('.pair')].map(p=>p.firstElementChild.textContent+' '+p.lastElementChild.textContent).join(' · ')||entry.sk,
    live:renderer?.cpu?'Live 3D · Software':'Live 3D · WebGL 2',
    sources:(entry.sources||[]).map(key=>sources[key]).filter(Boolean),
    notes:()=>{settings();document.querySelector('#studyMode [data-value="notes"]')?.click()},
    settings,stats:showStats,plate:name=>craft?.showPlate?.(name),
    landmark:()=>section===monuments&&!loading?craft:null,
    benchmark:openTest,
    view3D:key=>{
      if(comparing)compare(false);
      if(key!==view)setView(key);
      panelsOff();
    },
    showPhoto:key=>{
      if(!comparing)compare(true);
      if(key!==view)setView(key);
    },
  });
}
function updateLink() {
  if (suite.running || suite.linked || $('testPicker').open) return;
  updateStudy();
  const id = isTree() ? specimenNow().id : section.id + '/' + entry.id;
  history.replaceState(
    null,
    '',
    '#' +
      id +
      '/' +
      view +
      (isWorld() && sceneShot !== 'wide' ? '/pose-' + sceneShot : '') +
      (isCast() ? castPath(entry,looks.get(entry.id)) : '') +
      (isMaterial() ? recipe(entry, view) : '') +
      (comparing ? (hasSceneReference() && referenceKind === 'cycles' ? '/compare-cycles' : '/compare') : plot() && state.mode !== 'cluster' ? '/' + state.mode : ''),
  );
  if (comparing) displayReference();
}
let returnView;
function compare(show) {
  if (!hasPhoto()) return;
  if(show&&!comparing&&!loading){
    returnView={entry,view,sceneShot,eye:camera.position.clone(),target:orbit.target.clone(),rotation:camera.quaternion.clone(),fov:camera.fov};
  }
  comparing = show;
  hideMetrics();
  panelsOff();
  if (show && hasSceneReference()) {
    sceneShot = 'wide';
    setView('orbit');
    return;
  }
  if(!show&&returnView?.entry===entry&&!loading){
    sceneShot = returnView.sceneShot;
    if (hasSceneReference()) press('scenePose', returnView.view === 'orbit' ? sceneShot : '');
    if(returnView.view!==view)setView(returnView.view);
    camera.position.copy(returnView.eye);
    camera.quaternion.copy(returnView.rotation);
    camera.fov=returnView.fov;
    orbit.target.copy(returnView.target);
    if(orbit.enabled)orbit.update();
    else if(world)nav.set(view,world.layout);
    dirty=false;
    resize(false);
  }
  if(!show)returnView=null;
  updateLink();
}
function facts() {
  if (isCast()) {
    pairs('facts', [['Height',entry.height.toFixed(2)+' m'],['Motion',entry.person?'CMU capture':'Hand animated']]);
  } else if (section === monuments && craft) {
    pairs('facts', [['Building',entry.building],['Photo Lab',entry.camera || 'No camera'],['Renderer',renderer.cpu?'Software':'WebGL 2']]);
  } else if (model) {
    const { count, height, triangles, fruitCount } = model.tree.root.userData;
    const rows = [
      ['Height', height.toFixed(2) + ' m'],
      [entry.conifer ? 'Needles' : 'Leaves', fmt(count)],
      ['Full triangles', compact(triangles)],
    ];
    if (fruitCount) rows.splice(2, 0, ['Fruit', fmt(fruitCount)]);
    pairs('facts', rows);
  } else if (world)
    pairs('facts', [
      ['Area', extent(entry)],
      ['Trees', fmt(entry.count * state.density)],
      ...(world.source && !renderer.cpu && state.density === 1
        ? [
            ['Leaves', fmt(world.source.leaves)],
            ['Tree triangles · full', compact(world.source.triangles)],
          ]
        : []),
    ]);
  else if (patch?.tile) surfaceFacts(patch, entry);
  else if (patch)
    pairs('facts', [
      ['Height', patch.height.toFixed(2) + ' m'],
      ['Blades', fmt(patch.count)],
    ]);
}
let sceneShot = 'wide';
async function select(type, id, next, keep = false, pose = null, shot = 'wide') {
  growing?.abort();
  returnView=null;
  growing = new AbortController();
  loading = true;
  canvas.setAttribute('aria-busy', 'true');
  inspector.cancel(type === 'trees' ? id : null);
  const pending = ++token,
    switching = section?.id !== type;
  section = category(type);
  entry = section.entries.find((x) => x.id === id) ?? section.entries[0];
  if (isCast() && !looks.has(entry.id)) looks.set(entry.id,readCast(entry));
  view = section.views.some(([k]) => k === next) ? next : section.views[0][0];
  sceneShot = isWorld() && !entry.study && view === 'orbit' &&
    (['walk','close'].includes(shot) || (entry.street && shot === 'reverse')) ? shot : 'wide';
  if (!hasPhoto()) comparing = false;
  if (comparing && hasSceneReference()) {
    sceneShot = 'wide';
    view = 'orbit';
  }
  if (isWorld()) lastScene = entry.id;
  else lastAsset = [type, entry.id];
  if (switching) {
    state.quality = 'auto';
    collapsed = false;
  }
  if (!keep) panelsOff();
  meter.stop();
  nav.spin();
  focus = null;
  first = performance.now();
  $('download').disabled = true;
  $('wait').hidden = false;
  $('waitText').textContent = entry.study ? 'Assembling '+entry.sk+'…' : entry.street ? 'Laying out ' + entry.sk + '…' : isMaterial() ? 'Preparing ' + entry.en.toLowerCase() + '…' : isCraft() ? 'Building ' + entry.sk + '…' : isWorld()
    ? 'Planting ' + fmt(entry.count) + ' trees…'
    : isTree()
      ? 'Growing ' + size + ' tree…'
      : 'Preparing patch…';
  updateUI(switching);
  updateLink();
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  if (pending !== token) return;
  try {
    model?.dispose();
    patch?.dispose();
    world?.dispose();
    lens?.release();
    craft?.dispose();
    model = patch = world = craft = null;
    scene.fog = null;
    if (isWorld()) {
      const streaming = { upload: renderer?.initTexture?.bind(renderer), signal: growing.signal };
      const nextWorld = plot()
        ? await makeOrchard(entry, scene, sun, {
            cpu: renderer?.cpu,
            signal: growing.signal,
            canvas,
            notify: invalidate,
            classic: state.mode === 'classic',
            streaming,
            progress: (message) => {
              if (pending === token) {
                $('waitText').textContent = message;
                if (suite.running) $('testStep').textContent = message;
              }
            },
          })
        : await makeWorld(entry, scene, sun, renderer?.cpu || ((entry.street || entry.study) && software && selectedProfile()!=='crisp'), undefined, streaming);
      if (pending !== token) {
        nextWorld.dispose();
        return;
      }
      world = nextWorld;
      scene.add(world.root);
    } else if (isTree()) {
      const info = specimenNow();
      const packet = await inspector.prepare(info);
      if (pending !== token) return;
      model = treeModel(info, packet);
      scene.add(model.visual);
    } else if (isMaterial()) {
      const nextPatch = await materialPatch(entry, view, growing.signal, software || renderer?.cpu);
      if (pending !== token) { nextPatch.dispose(); return }
      patch = nextPatch;
      scene.add(patch.root);
    } else if (isCast()) {
      const {loadCast} = await import('./cast-view.js');
      if (pending !== token) return;
      const subject = await loadCast({entry,scene,camera,nav,renderer,options:looks.get(entry.id),notify:invalidate,changed:updateLink});
      if (pending !== token) { subject.dispose(); return; }
      craft = subject;
      craft.mount($('castSettings'));
    } else if (section === monuments) {
      const {landmarkAsset} = await import('./landmark-asset.js');
      if (pending !== token) return;
      craft = landmarkAsset({entry,scene,camera,nav,renderer,notify:invalidate});
    } else if (isCraft()) {
      craft = workshop({
        entry, scene, camera, nav, renderer, sun, state, select, setView,
        closePanel: panelsOff,
        change(center) {
          meter.stop();
          lighting();
          if (center) frameCamera();
          invalidate();
        },
      });
    } else {
      patch = buildPatch(entry.id, {
        density: state.grass,
        cut: state.cut,
        moisture: state.moisture,
      });
      scene.add(patch.root);
    }
    loading = false;
    $('download').disabled = isWorld();
    facts();
    lighting();
    if (!renderer) {
      $('waitText').textContent = 'WebGL 2 is unavailable. Try a GPU-enabled browser.';
      return;
    }
    resize(false);
    setView(view);
    if (pose && patch?.tile) {
      camera.position.copy(pose.eye);
      orbit.target.copy(pose.target);
      orbit.update();
    }
    if (pose && world) {
      camera.position.copy(pose.eye);
      camera.quaternion.copy(pose.rotation);
      orbit.target.copy(pose.target);
      nav.set(view, world.layout);
    }
  } catch (e) {
    if (pending !== token) return;
    console.error(e);
    loading = false;
    $('waitText').textContent = 'Could not load this view. ' + e.message;
    if (suite.running) throw e;
  }
}

function lighting() {
  if (!renderer) return;
  floor.visible = !world;
  contact.visible = !world && !patch?.tile;
  floor.position.y = patch?.tile ? patch.bounds.min.y : 0;
  const detailed = world?.layout.plot;
  const h = model?.tree.bounds.max.y ?? (detailed ? 38 : world ? 22 : 1.5);
  const r = detailed
    ? entry.id === 'orchard'
      ? 55
      : 17
    : world
      ? entry.street ? 32 : 24
      : model
        ? model.tree.bounds.getSize(v()).length() * 0.59
        : patch?.tile ? 1 : 1.52;
  const resolution = software
    ? 512
    : Math.min(renderer.capabilities.maxTextureSize, detailed ? 4096 : entry.street || entry.study ? 2048 : 1536);
  if (sun.shadow.mapSize.x !== resolution) {
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
    sun.shadow.mapSize.set(resolution, resolution);
  }
  sky.color.set(detailed ? 0xc6ddff : 0xe6efff);
  sky.groundColor.set(detailed ? 0xb49a73 : 0xd6c5a2);
  if (craft) {
    floor.visible = !craft.walking && !craft.grounded;
    contact.visible = false;
    const r = craft.radius * .64;
    const aim = sun.target.position;
    if (craft.bounds) craft.bounds.getCenter(aim);
    if (craft.house) sun.position.set(-1, 1, .8).multiplyScalar(r * 2).add(aim);
    else sun.position.set(-1.4, 2.7, 1.9).multiplyScalar(r).add(aim);
    sun.color.set(0xfff1dc);
    sun.intensity = 2.62;
    sky.intensity = craft.walking ? 2.36 : 1.7;
    state.light = 1;
    rim.intensity = 1.18;
    Object.assign(sun.shadow.camera, {
      left: -r, right: r, top: r, bottom: -r, near: .001, far: r * 7,
    });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = r * .001;
    sun.shadow.bias = -.00011;
    craft.light?.({sun,sky,rim});
    renderer.shadowMap.needsUpdate = true;
    invalidate();
    return;
  }
  const aim = sun.target.position;
  if (world) {
    const a = ((state.hour - 6) * Math.PI) / 14;
    const strength = state.weather === 'sun' ? 1 : state.weather === 'cloud' ? 0.23 : 0.13;
    aim.set(entry.start[0], world.layout.elevation(entry.start[0], entry.start[2]), entry.start[2]);
    if (detailed || entry.street || entry.study) aim.set(0, 3, 0);
    sun.position
      .set(Math.cos(a), Math.max(0.11, Math.sin(a)), 0.47)
      .multiplyScalar(detailed ? 97 : 48)
      .add(aim);
    sun.color.set(0xffb064).lerp(new T.Color(0xfff3d6), Math.sin(a));
    sun.intensity = (1 + 2 * Math.sin(a)) * strength;
    rim.intensity = 0.25 * strength;
    sky.intensity = 1.56 + 0.51 * (1 - strength);
    if (detailed || entry.study) {
      sun.intensity *= 1.38;
      rim.intensity = 0.21 * strength;
      sky.intensity = 1.42 + 0.73 * (1 - strength);
    }
    if (suite.phase?.profile) {
      daylightPreset(sun, sky, suite.phase.light, (detailed ? 97 : 48) / 180);
      rim.intensity = 0;
    }
    state.light = 0.49 + 0.17 * Math.sin(a) + 0.53 * strength * Math.sin(a);
  } else if (patch?.tile) {
    aim.set(0,0,0);
    surfaceLight(sun, sky, rim);
  } else {
    aim.set(0, h * 0.44, 0);
    sun.position.set(-1.35, 2.44, 1.32).multiplyScalar(h).add(aim);
    sun.color.set(0xffefd0);
    sun.intensity = 3.05;
    rim.intensity = 1.13;
    sky.intensity = 1.55;
    contact.scale.setScalar(model ? model.tree.info.trunk * 16 + h * 0.085 : 2.26);
  }
  Object.assign(sun.shadow.camera, {
    left: -r,
    right: r,
    top: r,
    bottom: -r,
    near: 0.008,
    far: h * 6,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = h * 0.00064;
  sun.shadow.bias = detailed ? -0.000042 : -0.00014;
  renderer.shadowMap.needsUpdate = true;
  invalidate();
}

function resize(reframe = true) {
  if (!renderer) return;
  if (suite.running) {
    const pass = suite.phase;
    if (!pass || loading) return;
    const w = pass.profile || pass.device ? app.clientWidth : pass.width;
    const h = pass.profile || pass.device ? app.clientHeight : pass.height;
    const limit = renderer.cpu ? 405000 : software ? 540000 : 1800000;
    const ratio = pass.device
      ? Math.min(software ? 1 : 2, devicePixelRatio, Math.sqrt(limit / (w * h)))
      : 1;
    if (pass.profile) displaySize(renderer, w, h, pass.profile, software);
    else {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
    }
    camera.clearViewOffset();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    return;
  }
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  const budget = renderer.cpu
    ? world
      ? 405000
      : 980000
    : software
      ? entry?.street || entry?.study ? 360000 : 540000
      : world
        ? 1800000
        : 2700000;
  if (!renderer.cpu && !software) displaySize(renderer, w, h);
  else {
    renderer.setPixelRatio(Math.min(software ? 1 : 2, devicePixelRatio, Math.sqrt(budget / (w * h))));
    renderer.setSize(w, h, false);
  }
  camera.clearViewOffset();
  camera.aspect = w / h;
  const immersive = app.classList.contains('immersive');
  const left =
    !narrow.matches &&
    !immersive &&
    !comparing &&
    (!collapsed || !$('metrics').hidden) &&
    (!world || world.layout.plot || entry.study);
  const horizontal = left && !stage.classList.contains('free') && !isCraft() && !isMaterial() ? Math.min(124, w * 0.14) : 0;
  const vertical =
    world || immersive || isCraft() || isMaterial()
      ? 0
      : narrow.matches
        ? comparing
          ? -16
          : 7
        : view === 'tree' || view === 'patch'
          ? 18
          : 0;
  camera.setViewOffset(w, h, horizontal, -vertical, w, h);
  camera.updateProjectionMatrix();
  if (reframe && !loading && (model || patch || (craft && !craft.walking)) && !meter.active && dirty) frameCamera();
  invalidate();
}
function setView(next, custom) {
  if (isMaterial() && (loading || (view === 'blend') !== (next === 'blend'))) {
    select('materials', entry.id, next, true);
    return;
  }
  view = next;
  if (view !== 'orbit') sceneShot = 'wide';
  if (isWorld()) press('scenePose', view === 'orbit' ? sceneShot : '');
  dirty = true;
  meter.stop();
  nav.spin();
  if (!model || next !== 'leaf') lens?.release();
  press('modes', next);
  stage.classList.toggle('detail', !world && !['tree', 'patch'].includes(view));
  if (!world && !isCraft() && !isMaterial())
    scene.fog = ['branch', 'bark', 'leaf', 'detail'].includes(view)
      ? new T.Fog(0xf2f4ef, 1, 6)
      : null;
  $('instructions').textContent =
    world && next !== 'orbit'
      ? 'Drag to look · WASD to move · Shift to speed up' +
        (next === 'fly' ? ' · Q / E for height' : '')
      : 'Drag to orbit · Scroll to zoom · Right-drag to pan';
  if (custom) focus = custom;
  updateLink();
  if (loading || !renderer) return;
  if (craft) {
    craft.setup(view);
    lighting();
  }
  resize(false);
  frameCamera();
  if (renderer) renderer.shadowMap.needsUpdate = true;
}
function frameCamera() {
  if (loading || !renderer) return;
  if (craft) {
    craft.frame();
    invalidate();
    return;
  }
  const hasSide =
    !suite.running &&
    !narrow.matches &&
    !comparing &&
    !app.classList.contains('immersive') &&
    (!collapsed || !$('metrics').hidden) && !stage.classList.contains('free');
  camera.fov = world ? (entry.street ? (camera.aspect < .85 ? 76 : 60) : view === 'orbit' ? 51 : 64) : 32;
  const fy = 0.5 / Math.tan(T.MathUtils.degToRad(camera.fov * 0.5));
  const portrait = camera.aspect < 0.9;
  const cx = hasSide ? 0.66 : 0.84,
    cy = portrait ? 0.57 : comparing ? 0.64 : 0.72;
  if (world) {
    nav.set(view, world.layout);
    const [x, y, z, tx, ty, tz] = sceneShot === 'wide' ? entry.start : cameras(world.layout)[sceneShot];
    camera.position.set(x, y, z);
    orbit.target.set(tx, ty, tz);
    orbit.maxDistance = entry.length * 2 + 85;
    if (view === 'walk') {
      const zz = Math.min(z, entry.length * 0.3);
      const offset = entry.id === 'river' ? 7.5 : 0;
      const xx = world.layout.route(zz) + offset;
      camera.position.set(xx, world.layout.elevation(xx, zz) + eyeHeight, zz);
      orbit.target.set(world.layout.route(zz - 8) + offset, camera.position.y - 0.3, zz - 8);
      if (entry.street) {
        const [u, z, tx, tz] = entry.walk;
        const x = world.layout.route(z) + u;
        camera.position.set(x, world.layout.elevation(x,z)+eyeHeight,z);
        orbit.target.set(world.layout.route(tz)+tx, camera.position.y-1.14, tz);
      }
      if (entry.study) {
        const pose = entry.year ? farmViews.Gate : [0,1.65,4,0,1.5,0];
        camera.position.fromArray(pose);
        orbit.target.fromArray(pose,3);
      }
      if (world.layout.plot) {
        const p =
          entry.id === 'orchard' ? orchardWalk(world.layout, 0) : [0.68, 1.65, 9.48, 1.64, 0.74, 2];
        // Keep the near crates inside the narrower phone and tablet framing.
        if (!suite.running && entry.id === 'orchard' && camera.aspect < 1.5)
          p[3] += Math.min(1.84, (1.5 - camera.aspect) * 2.15);
        camera.position.fromArray(p);
        orbit.target.fromArray(p, 3);
      }
    }
    camera.lookAt(orbit.target);
    nav.set(view, world.layout);
    if (view === 'orbit') {
      // Uphill viewpoints can look above the horizontal. Permit the authored
      // angle without opening the entire terrain to below-ground orbits.
      const offset = camera.position.clone().sub(orbit.target);
      orbit.maxPolarAngle = Math.max(orbit.maxPolarAngle, new T.Spherical().setFromVector3(offset).phi);
      orbit.update();
    }
  } else if (patch?.tile) {
    nav.set('orbit');
    surfaceFrame(patch, view, camera, orbit);
  } else if (model || patch) {
    nav.set('orbit');
    const bounds = model ? model.tree.bounds : patch.bounds;
    const dim = bounds.getSize(v()),
      h = bounds.max.y;
    let look = bounds.getCenter(v()),
      dir = v(0.18, model ? 0.12 : 0.54, 1).normalize();
    const width = Math.max(dim.x, dim.z * 0.95);
    let distance =
      fy *
      Math.max((model ? dim.y : dim.y + 0.55 * width) / cy, width / (camera.aspect * cx)) *
      1.045;
    orbit.maxDistance = Math.max(12, h * 10, distance * 1.8);
    if (model && view === 'tree') look.y = h * 0.49;
    if (model && view === 'bark') {
      const trunk = model.tree.root.children[0];
      const y = Math.min(h * 0.14, 1.26);
      const ray = new T.Raycaster(v(0, y, h), v(0, 0, -1));
      const hit = ray.intersectObject(trunk, false)[0];
      look = hit?.point ?? v(0, y, model.tree.info.trunk);
      dir = v(0.12, 0.08, 1).normalize();
      distance =
        (fy * Math.min(0.71, model.tree.info.trunk * 2.8)) / Math.min(0.75, camera.aspect * cx);
    } else if (model && view !== 'tree') {
      focus ??= inspection(model.tree);
      look = focus.center;
      dir = focus.direction;
      const span =
        view === 'branch'
          ? Math.max(0.67, focus.length * 8.7)
          : focus.length * (entry.conifer ? 1.27 : 1.34);
      distance = (fy * span) / Math.min(portrait ? 0.66 : 0.78, camera.aspect * cx);
    } else if (patch && view === 'detail') {
      look = patch.focus;
      dir = v(0.26, 0.1, 1).normalize();
      distance = (fy * Math.max(0.148, patch.height * 0.4)) / Math.min(0.8, camera.aspect * cx);
    }
    orbit.target.copy(look);
    camera.position.copy(look).addScaledVector(dir, distance);
    orbit.update();
  }
  camera.updateProjectionMatrix();
  invalidate();
}
function overview() {
  if (!world) return;
  setView('orbit');
  orbit.target.set(0, world.layout.elevation(0, 0), 0);
  const t = Math.max(entry.width / camera.aspect, entry.length) * 1.22;
  camera.position.set(0.04 * t, t, 0.18 * t);
  orbit.update();
  dirty = false;
  invalidate();
}
function pick(e) {
  if ((!model && !craft) || loading) return;
  const rect = canvas.getBoundingClientRect(),
    point = new T.Vector2(
      ((e.clientX - rect.left) * 2) / rect.width - 1,
      1 - (2 * (e.clientY - rect.top)) / rect.height,
    );
  const ray = new T.Raycaster();
  ray.setFromCamera(point, camera);
  if (craft) return craft.pick(ray);
  const hit = ray.intersectObject(model.tree.leaves, false)[0];
  if (!hit) return;
  const chosen = inspection(model.tree, hit.instanceId);
  if (chosen.direction.dot(ray.ray.direction) > 0) chosen.direction.negate();
  chosen.direction.lerp(ray.ray.direction.negate(), 0.31).normalize();
  setView('leaf', chosen);
}
function invalidate() {
  if (!suite.running && !frame && renderer && !loading && !document.hidden)
    frame = requestAnimationFrame(render);
}
function render(time, measured = false, freezeGrass = false) {
  const began = performance.now();
  if (loading || !(model || patch || craft || world)) {
    frame = 0;
    return;
  }
  const elapsed = Math.max(0, (time - last) * 0.001);
  const dt = Math.min(0.066, elapsed);
  last = time;
  const moving = !measured && nav.move(dt);
  if (meter.active) {
    const a = baseAngle + Math.PI * 2 * Math.min(1, meter.elapsed / 10);
    camera.position.x = orbit.target.x + baseRadius * Math.sin(a);
    camera.position.z = orbit.target.z + baseRadius * Math.cos(a);
    camera.lookAt(orbit.target);
  }
  const distance = orbit.getDistance();
  camera.near = craft ? (craft.walking ? .025 : Math.max(.0004, distance * .002)) : world
    ? Math.max(0.055, (camera.position.y - 25) * 0.002)
    : Math.max(0.0017, distance * 0.007);
  camera.far = craft ? (distance + (craft.grounded ? 95 : 4 * craft.radius)) : world ? 6500 : distance + (model ? model.tree.bounds.max.y * 4 : 8);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  const seconds = time * 0.001;
  let counts, loadInfo;
  if (world) {
    state.wide = camera.position.y > 74;
    counts = world.update(camera, seconds, state, freezeGrass);
  } else {
    if (scene.fog) {
      scene.fog.near = distance + 0.14;
      scene.fog.far = scene.fog.near + (view === 'leaf' ? 2.35 : 5.6);
    }
    if (model) {
      const branchDepth = view === 'branch' && distance < 4 ? distance + 0.32 : 0;
      const detail = model.update(camera, state.quality, state.debug, branchDepth);
      loadInfo = [
        entry.conifer ? '3D shoots' : '3D leaves',
        fmt(detail) + ' / ' + fmt(model.tree.leaves.count),
      ];
    } else patch?.update(seconds, state.wind);
  }
  const submitted = performance.now();
  renderer.info.reset();
  if (world?.water) world.water.draw(renderer,scene,camera,[state.hour,state.weather,state.grass,state.density,world.volume?.userData.amount.value].join('/'));
  let output;
  if (craft) craft.draw(Math.min(.24,elapsed));
  else if (view === 'leaf' && !software) {
    scene.background = new T.Color(0xf1f4ee);
    lens.draw(scene, camera, distance);
    scene.background = null;
  } else output = present(renderer,scene,camera,!!world);
  // Only make the canvas visible once it contains the requested asset.
  // This also covers the first frame of each measured pass.
  if (first) {
    canvas.setAttribute('aria-busy', 'false');
    $('wait').hidden = true;
    if (!measured) meter.resets(performance.now() - first);
    first = 0;
  }
  if (measured) {
    const end = performance.now();
    return {
      post: output?.post,
      reduced: software,
      effective: suite.phase?.profile && [
        output?.post ? 'HDR + contact' : 'direct', 'MSAA ' + output?.samples,
        'shadow ' + (renderer.shadowMap.enabled ? sun.shadow.mapSize.x : 'off'),
        'exposure ' + renderer.toneMappingExposure,
      ].join(', '),
      update: submitted - began,
      submit: end - submitted,
      cpu: end - began,
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      visible: counts?.visible,
      canopy: counts?.canopy,
      mesh: counts?.high,
      stream: counts?.stream,
      waiting: counts?.waiting,
      promoted: counts?.promoted,
      changes: counts?.changes,
      grassUpdate: world?.field.stats.rebuilt,
      grassBands: world?.field.stats.bandChanges,
      slices: counts?.layers,
      far: counts?.far,
      blades: world?.field.stats.blades ?? patch?.count,
      detail: model?.high ?? counts?.detail,
    };
  }
  meter.tick(time, { counts, blades: world?.field.stats.blades ?? patch?.count, loadInfo });
  frame = 0;
  if (
    moving || craft?.playing ||
    !$('metrics').hidden ||
    world?.trees.pending ||
    ((world || (patch && (!patch.tile || (patch.count && $('materialMap').value === 'lit'))))
      && state.wind > 0 && !(software && (entry.street || entry.study || patch?.tile)))
  )
    invalidate();
}
async function download() {
  if (loading || (!model && !patch && !craft)) return;
  const tile = patch?.tile;
  const file = tile ? [tile.id,tile.partner,tile.seed,tile.n].filter(Boolean).join('-')+'.zip'
    : (craft ? craft.filename : model ? model.tree.info.id : entry.id) + '.glb';
  const ref = craft?.root ?? model?.tree.root ?? patch.root,
    seq = token;
  $('download').disabled = true;
  toast('Packing ' + file + '…');
  try {
    let data;
    if (tile) data = await (await import('./assets/materials/map-export.js')).packMaps(tile);
    else if (craft?.exportGLB) data = await craft.exportGLB();
    else {
      const { GLTFExporter } = await import('./vendor/exporters/GLTFExporter.js');
      data = await new GLTFExporter().parseAsync(ref, { binary: true, onlyVisible: false });
    }
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([data], { type: tile ? 'application/zip' : 'model/gltf-binary' }));
    a.href = url;
    a.download = file;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    toast(file + ' · ' + (data.byteLength / 1e6).toFixed(1) + ' MB');
  } catch (e) {
    console.error(e);
    toast(tile ? 'Map export failed. Try a smaller map size.' : 'GLB export failed. Try a smaller specimen.');
  } finally {
    if (seq === token) $('download').disabled = false;
  }
}

$('scopeFilter').onchange = $('catalogFilter').onchange = $('search').oninput = () => {renderList(); $('list').scrollTop = 0};
$('scenes').onclick = () => {
  if (!isWorld()) select('scenes', lastScene, supportsCanopy(lastScene) ? 'walk' : 'orbit');
  if (narrow.matches) $('browse').click();
};
$('assets').onclick = () => location.assign('./asset.html');
segments(
  'categories',
  registry.filter((s) => s.id !== 'scenes').map((s) => [s.id, s.label]),
  'trees',
  (type) => {
    if (section.id !== type) select(type, category(type).entries[0].id, null, true);
    else {catalogue.reset(section.id); renderList()}
  },
);
specific('sizes', sizes, (k) => {
  size = k;
  select('trees', entry.id, view, true);
});
specific('forms', variants, (k) => {
  variant = variants.indexOf(k);
  select('trees', entry.id, view, true);
});
segments(
  'weather',
  [
    ['sun', 'Sun'],
    ['cloud', 'Cloud'],
    ['mist', 'Mist'],
  ],
  state.weather,
  (k) => {
    state.weather = k;
    press('weather', k);
    lighting();
  },
);
if (renderer?.cpu) $('wind').value = '0';
for (const input of document.querySelectorAll('input[type=range]')) {
  if (input.closest('#materialSettings')) continue;
  const key = input.id,
    output = input.parentNode.querySelector('output');
  const set = () => {
    state[key] = input.valueAsNumber / (key === 'hour' ? 1 : 100);
    output.value =
      key === 'hour'
        ? Math.floor(state[key]) + ':' + (state[key] % 1 ? '30' : '00')
        : input.value + '%';
  };
  set();
  input.oninput = () => {
    set();
    if (key === 'hour') lighting();
    if (key === 'density') facts();
    if (world?.layout.plot && (key === 'density' || key === 'grass'))
      renderer.shadowMap.needsUpdate = true;
    invalidate();
  };
  input.onchange = () => {
    if (patch && key !== 'wind') select(section.id, entry.id, view, true);
  };
}
$('bench').onclick = () => {
  if (loading || !renderer) return;
  if (meter.active) {
    meter.stop();
    return;
  }
  setView(section.views[0][0]);
  const d = camera.position.clone().sub(orbit.target);
  baseAngle = Math.atan2(d.x, d.z);
  baseRadius = Math.hypot(d.x, d.z);
  meter.run(
    (model ? model.tree.info.id : entry.id) +
      ' · ' +
      (patch ? 'patch' : plot() ? state.mode : state.quality),
  );
  invalidate();
};
$('debug').onchange = () => {
  state.debug = $('debug').checked;
  $('legend').hidden = !state.debug;
  invalidate();
};
$('perf').onclick = () => {
  if (!$('metrics').hidden) {
    hideMetrics();
    panelsOff();
    return;
  }
  if (comparing) compare(false);
  panelsOff();
  $('metrics').hidden = false;
  if (narrow.matches) app.classList.add('settingsOpen');
  syncPanels();
  invalidate();
};
$('closeMetrics').onclick = () => {
  hideMetrics();
  panelsOff();
};
$('hideSettings').onclick = () => {
  if (!narrow.matches) collapsed = true;
  panelsOff();
};
$('openSettings').onclick = () => {
  collapsed = false;
  syncPanels();
};
$('browse').onclick = () => {
  panelsOff();
  app.classList.add('libraryOpen');
  syncPanels();
};
$('tune').onclick = () => {
  hideMetrics();
  collapsed = false;
  app.classList.add('settingsOpen');
  syncPanels();
};
$('dismiss').onclick = $('scrim').onclick = panelsOff;
$('download').onclick = download;
$('reference').onclick = () => compare(!comparing);
$('photoToggle').onclick = () => compare(true);
$('closePhoto').onclick = () => compare(false);
$('overview').onclick = overview;
const bayChoice = $('bayChoice');
bayChoice.add(new Option('All eight bays',''));
bays.forEach((bay,i) => {
  const roof = materials.entries.find(f=>f.id===bay[3]);
  bayChoice.add(new Option((i+1)+' · '+roof.en,String(i)));
});
bayChoice.onchange = () => inspectStreet(bayChoice.value === '' ? entry.start : bayView(+bayChoice.value));
$('builtDetail').onclick = async () => {
  const i = bays.findIndex(bay=>bay.includes(entry.id));
  comparing = false;
  await select('scenes','bays','orbit');
  if (entry.id !== 'bays') return;
  bayChoice.value = String(i);
  inspectStreet(bayView(i));
};
function inspectStreet(pose) {
  if (loading || !world || !(entry.street || entry.study) || suite.running) return;
  setView('orbit');
  camera.position.fromArray(pose);
  orbit.target.fromArray(pose,3);
  orbit.update();
  dirty = false;
  invalidate();
}
$('contactLight').onchange = e => {
  if (!world?.volume) return;
  world.volume.userData.amount.value = Number(e.target.checked);
  invalidate();
};
$('reset').onclick = () => {
  focus = null;
  sceneShot = 'wide';
  setView(isMaterial() ? view : section.views[0][0]);
};
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || app.classList.contains('immersive') || document.querySelector('dialog[open]')) return;
  if (comparing) compare(false);
  else {
    hideMetrics();
    panelsOff();
  }
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) invalidate();
  else meter.stop();
});
fullscreen(() => {
  panelsOff();
  resize();
});
narrow.addEventListener('change', () => {
  collapsed = false;
  app.classList.remove('libraryOpen');
  app.classList.toggle('settingsOpen', narrow.matches && !$('metrics').hidden);
  syncPanels();
});
orbit.addEventListener('start', () => {
  dirty = false;
  meter.stop();
});
canvas.addEventListener(
  'wheel',
  () => {
    dirty = false;
  },
  { passive: true },
);
if (renderer) {
  if (renderer.cpu) {
    $('perf').title = 'Performance · CPU preview';
  }
  renderer.info.autoReset = false;

  const resolution = software ? 512 : Math.min(renderer.capabilities.maxTextureSize, 1536);
  sun.shadow.mapSize.set(resolution, resolution);
  new ResizeObserver(() => resize()).observe(canvas);
  canvas.addEventListener('webglcontextrestored', () => {
    renderer.shadowMap.needsUpdate = true;
    invalidate();
  });
}
const suite = benchmark({
  plantingStudies,
  cpu: renderer?.cpu,
  supported: () => !!renderer,
  lost: () => context?.isContextLost() ?? false,
  mode: () =>
    renderer?.cpu
      ? 'CPU preview'
      : 'WebGL 2' +
        (software ? ' software' : '') +
        ' · AA ' +
        (context?.getContextAttributes()?.antialias ? 'on' : 'off'),
  link: updateLink,
  memory: () => estimate(scene),
  capture() {
    const original = {
      section: section.id,
      entry: entry.id,
      view,
      comparing,
      size,
      variant,
      lastAsset,
      lastScene,
      collapsed,
      state: { ...state },
    };
    ++token;
    growing?.abort();
    inspector.cancel();
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    meter.stop();
    hideMetrics();
    nav.spin();
    comparing = false;
    size = 'medium';
    variant = 0;
    Object.assign(state, {
      hour: 15.5,
      density: 1,
      grass: 1,
      wind: 0.27,
      cut: 1,
      moisture: 0.5,
      weather: 'sun',
      quality: 'auto',
      debug: false,
    });
    return original;
  },
  async prepare(task) {
    if (task.profile) state.wide = false;
    if (task.lock || task.mode) state.wind = 0;
    if (task.mode) state.mode = task.mode;
    if (task.device || task.reuse) {
      resize(false);
      frameCamera();
    } else await select(task.category, task.id, task.view, false, null, task.shot);
    if (task.profile && (!world || entry.id !== task.id)) throw Error('Study failed to load');
    world?.trees.startPass?.(task.lock);
    const target = orbit.target.clone(),
      offset = camera.position.clone().sub(target);
    const up = v(0, 1, 0);
    return {
      width: canvas.width,
      height: canvas.height,
      preparing: () => world?.trees.pending,
      render(t, u) {
        if (task.profile) t = u * sampleMs;
        else if (task.mode) {
          const [x, y, z, tx, ty, tz] = orchardWalk(world.layout, u);
          camera.position.set(x, y, z);
          camera.lookAt(tx, ty, tz);
          return render(t, true);
        }
        // The diagnostic holds at the closest approach for the final 1.2 s.
        const position = task.lock ? 0.94 * Math.min(1, u / 0.8) : u;
        camera.position
          .copy(offset)
          .applyAxisAngle(up, task.arc * (position - 0.5))
          .add(target);
        camera.lookAt(target);
        return render(t, true, task.lock === 'grass' && u > 0);
      },
    };
  },
  async restore(o) {
    size = o.size;
    variant = o.variant;
    comparing = o.comparing;
    Object.assign(state, o.state);
    await select(o.section, o.entry, o.view);
    if (!suite.running) {
      lastAsset = o.lastAsset;
      lastScene = o.lastScene;
      collapsed = o.collapsed;
      Object.assign(state, o.state);
      press('quality', state.quality);
      press('weather', state.weather);
      syncPanels();
      invalidate();
    }
  },
});
$('compareWalk').onclick = () => suite.ready('canopy');
const pickBenchmark = benchmarkPicker(suite.ready, updateLink);
rememberVisit(() => ({
  hash:location.hash, query:$('search').value, filter:$('catalogFilter').value, scope:$('scopeFilter').value,
  scroll:$('list').scrollTop, collapsed,
  eye:camera.position.toArray(), target:orbit.target.toArray(), rotation:camera.quaternion.toArray(), fov:camera.fov,
}));
async function route() {
  const saved = history.state?.lab;
  if (location.hash === '#benchmarks') {
    if (!section) select('trees','oak','tree');
    pickBenchmark();
    return;
  }
  if (location.hash === '#scenes') {
    select('scenes',lastScene,'walk');
    if(narrow.matches)$('browse').click();
    return;
  }
  const [id, a, b, ...recipe] = location.hash.slice(1).split('/');
  const subject = cast.find(f=>f.id===id)?.entries.find(e=>e.id===a);
  if (subject) looks.set(a,readCast(subject,recipe));
  if (id === 'materials' || id === 'scenes') {
    const cycles = id === 'scenes' && sceneReferences.has(a) && recipe.at(-1) === 'compare-cycles';
    referenceKind = cycles ? 'cycles' : 'ai';
    comparing = cycles || recipe.at(-1) === 'compare';
    if (comparing) recipe.pop();
  }
  if (id === 'materials') readRecipe(materials.entries.find(f => f.id === a), recipe);
  deepLink(id, recipe.join('/'));
  const mode = recipe.find(k => !k.startsWith('pose-'));
  if (['profiles', 'benchmark', 'lod', 'canopy'].includes(id)) openTest(id);
  if (id === 'scenes' && supportsCanopy(a))
    state.mode = mode === 'classic' || (mode === 'reference' && !renderer?.cpu) ? mode : 'cluster';
  const spec = trees.find((t) => t.id === id);
  if (spec) {
    size = spec.size;
    variant = spec.variant;
    comparing = b === 'compare';
    await select('trees', spec.kind, a);
  } else if (category(id) && b?.startsWith('cycles-')) {
    await select(id, a);
    if (entry.id === a && craft?.root) craft.showPlate?.(b.slice(7));
  } else if (category(id)) {
    if(id!=='materials'&&id!=='scenes')comparing=false;
    const shot = recipe.find(k => k.startsWith('pose-'))?.slice(5);
    await select(id, a, b, false, null, shot);
  } else await select('trees', 'oak', 'tree');
  if (saved?.hash===location.hash && !loading) {
    collapsed=saved.collapsed;
    syncPanels();
    $('search').value=saved.query;
    $('catalogFilter').value=saved.filter;
    $('scopeFilter').value=saved.scope||'';
    renderList();
    $('list').scrollTop=saved.scroll;
    dirty=false;
    camera.position.fromArray(saved.eye);
    camera.fov=saved.fov||camera.fov;camera.updateProjectionMatrix();
    camera.quaternion.fromArray(saved.rotation);
    orbit.target.fromArray(saved.target);
    if (orbit.enabled) orbit.update();
    else if (world) nav.set(view,world.layout);
    invalidate();
  }
}
window.addEventListener('hashchange', route);
route();
