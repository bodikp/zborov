import { createMaterials } from './assets/vegetation/materials.js';
import { treeModel } from './detail.js';
import * as T from 'three';
import { sizes, specimen } from './assets/vegetation/catalog.js';
import { treeStream } from './tree-stream.js';
import { transitionTracker } from './transitions.js';

let atlasPromise;
function atlas() {
  if (!atlasPromise)
    atlasPromise = Promise.all([
      fetch('./atlas.json').then((r) => r.json()),
      new T.TextureLoader().loadAsync('./atlas.webp'),
    ]).catch((error) => {
      atlasPromise = null;
      throw error;
    });
  return atlasPromise;
}

// Frustum pruning is first per 32 m cell, then per crown. A single instance
// batch holds all species. A crown costs one quad at distance or four distinct
// depth slices nearer the eye. The closest tree can load its real skeleton.
export async function forest(layout, textures, streaming) {
  const stream = treeStream({ make: treeModel, ...streaming });
  const [meta, map] = textures ?? (await atlas());
  map.colorSpace = T.SRGBColorSpace;
  const root = new T.Group(),
    geometry = new T.PlaneGeometry(1, 1),
    max = layout.entries.length + 3 * 128;
  const tiles = new T.InstancedBufferAttribute(new Float32Array(max * 2), 2);
  geometry.setAttribute('corner', tiles);
  const mat = new T.MeshBasicMaterial({
    map,
    side: T.DoubleSide,
    alphaTest: 0.32,
    toneMapped: false,
  });
  const clock = { value: 0 },
    wind = { value: 0 };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { clock, wind });
    shader.vertexShader =
      'attribute vec2 corner; uniform float clock,wind;\n' +
      shader.vertexShader
        .replace(
          '#include <uv_vertex>',
          '#include <uv_vertex>\n vMapUv = corner + (.009+.982*uv)/vec2(' +
            meta.cols +
            '.0,' +
            meta.rows +
            '.0);',
        )
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n transformed.x += wind*.014*uv.y*uv.y*sin(1.8*clock+instanceMatrix[3].x*.94+instanceMatrix[3].z);',
        );
  };
  const mesh = new T.InstancedMesh(geometry, mat, max);
  mesh.userData.atlasInset = .009;
  mesh.userData.cols = meta.cols;
  mesh.userData.rows = meta.rows;
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  root.add(mesh);
  const shade = new T.MeshBasicMaterial({
    color: 0x18190b,
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  shade.onBeforeCompile = (s) => {
    s.fragmentShader =
      'varying vec2 vShadowUv;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        'diffuseColor.a*=1.0-smoothstep(.035,.5,length(vShadowUv-.5));\n#include <opaque_fragment>',
      );
    s.vertexShader =
      'varying vec2 vShadowUv;\n' +
      s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vShadowUv=uv;');
  };
  // The offline integrator casts real shadows. A radial shader contact
  // decal has no physical surface and must not become a rectangular plane.
  shade.userData.contactDecal = true;
  const ground = new T.InstancedMesh(new T.PlaneGeometry(1, 1), shade, layout.entries.length);
  ground.frustumCulled = false;
  ground.count = 0;
  root.add(ground);
  const matrix = new T.Matrix4(),
    p = new T.Vector3(),
    scale = new T.Vector3(),
    color = new T.Color();
  const sphere = new T.Sphere(),
    frustum = new T.Frustum(),
    projection = new T.Matrix4();
  let active,
    model,
    cacheKey = '',
    lastLight = -1,
    pending,
    arrived = 0;
  let counters = {};
  let tracker, fixedLevels, fixedViews;
  const tint = [new T.Color(0xffb229), new T.Color(0x46ccff), new T.Color(0xd076ff)];
  for (const cell of layout.cells) {
    cell.sphere = new T.Sphere(
      new T.Vector3(cell.x, 0.5 * (cell.min + cell.max), cell.z),
      Math.hypot(34, 0.5 * (cell.max - cell.min) + 4),
    );
    for (const t of cell.trees) {
      t.spec = specimen(t.kind, sizes[t.form], t.variant);
      const {tile,w,h} = meta.forms[t.spec.id];
      t.tile = tile;
      t.w = t.scale*w;
      t.h = t.scale*h;
      t.promoteAt = Math.max(4.8, t.w * 1.12);
      t.radius = Math.hypot(t.w, t.h) * 0.53;
      t.slopeX = (layout.elevation(t.x + 1, t.z) - layout.elevation(t.x - 1, t.z)) / 2;
      t.slopeZ = (layout.elevation(t.x, t.z + 1) - layout.elevation(t.x, t.z - 1)) / 2;
    }
  }
  function draw(tile, m, color) {
    const i = mesh.count++;
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, color);
    tiles.setXY(
      i,
      (tile % meta.cols) / meta.cols,
      1 - (1 + Math.floor(tile / meta.cols)) / meta.rows,
    );
  }
  const candidates = [];
  function update(camera, time, state) {
    const { density, quality, debug, light } = state;
    clock.value = time;
    wind.value = state.wind;
    if (lastLight !== light) {
      mat.color.setScalar(light);
      lastLight = light;
    }
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const key = projection.elements.join() + ' ' + [density, quality, debug].join();
    const stationary = key === cacheKey;
    if (stationary && !pending && !stream.busy) {
      if (counters.promoted || counters.changes)
        counters = { ...counters, promoted: null, waiting: false, changes: null };
      return counters;
    }
    cacheKey = key;
    frustum.setFromProjectionMatrix(projection);
    candidates.length = 0;
    const total = Math.round(layout.entries.length * density);
    let closest,
      near = Infinity,
      prefetch,
      bestRatio = 1.5;
    for (const cell of layout.cells) {
      if (!frustum.intersectsSphere(cell.sphere)) continue;
      for (const t of cell.trees) {
        if (t.rank >= total) continue;
        sphere.center.set(t.x, t.y + t.h * 0.5, t.z);
        sphere.radius = t.radius;
        if (!frustum.intersectsSphere(sphere)) continue;
        const d = sphere.center.distanceTo(camera.position);
        t.distance = d;
        if (d < near) {
          closest = t;
          near = d;
        }
        if (d < 36 && d < bestRatio * t.promoteAt) {
          bestRatio = d / t.promoteAt;
          prefetch = t;
        }
        candidates.push(t);
      }
    }
    // Start the closest approach to a detail threshold in the background.
    // Only the original nearest-tree distance and dwell authorize a swap.
    const wanted =
      !fixedLevels && closest && (quality === 'full' || near < closest.promoteAt) ? closest : null;
    if (wanted !== pending && wanted !== active) {
      pending = wanted;
      arrived = time;
    }
    if (!wanted || wanted === active) pending = null;
    const ready = !!pending && (time - arrived > 0.22 || quality === 'full');
    const target = wanted ?? prefetch;
    const same = target && model?.tree.info.id === target.spec.id;
    stream.prepare(same ? null : target?.spec, time, ready, stationary);
    let swapped = false;
    if (ready) {
      const next = same ? model : stream.take(pending.spec);
      if (next) {
        if (model !== next) {
          model?.dispose();
          model = next;
          root.add(model.visual);
        }
        active = pending;
        pending = null;
        model.visual.position.set(active.x, active.y, active.z);
        model.visual.scale.setScalar(active.scale);
        model.visual.rotation.y = active.turn;
        swapped = true;
      }
    }
    if (model) {
      model.visual.visible =
        !!active &&
        active.rank < total &&
        (wanted === active || active.distance < Math.max(5, active.w * 1.26)) &&
        candidates.includes(active);
      if (model.visual.visible) model.update(camera, quality, debug);
    }
    mesh.count = 0;
    ground.count = 0;
    tracker?.begin();
    const projected = camera.projectionMatrix.elements[5] * 0.5;
    let layers = 0,
      far = 0,
      high = 0;
    // Give the limited slice budget to the largest projected crowns.
    for(const t of candidates)t.screen=t.h*projected/Math.max(.1,t.distance);
    const eligible=candidates.filter(t=>t.screen>(t.sliced?.052:.066)&&
      camera.position.y-t.y-.5*t.h<=t.distance*.72&&!(t===active&&model.visual.visible));
    if(eligible.length>128)eligible.sort((a,b)=>b.screen-a.screen||a.rank-b.rank);
    const detailed=new Set(eligible.slice(0,128));
    for (const t of candidates) {
      const { x, y, z, h, w, tile, turn, distance } = t;
      if (distance < 420) {
        const r = w * 1.23;
        matrix.set(r, 0, 0, x, t.slopeX * r, -t.slopeZ * r, 1, y + 0.055, 0, -r, 0, z, 0, 0, 0, 1);
        ground.setMatrixAt(ground.count++, matrix);
      }
      if (t === active && model.visual.visible) {
        tracker?.tree(t.rank, 2, 0, (projected * h) / distance);
        high++;
        continue;
      }
      const dx = camera.position.x - x,
        dz = camera.position.z - z,
        dy = camera.position.y - y - 0.5 * h;
      const a = Math.atan2(dx, dz);
      const rot = Math.round((a - turn) / (Math.PI * 0.5));
      let view = dy > 0 && dy > distance * 0.72 ? 2 : Math.abs(rot) % 2;
      // Diagnostic locks are only used on the 50-tree orchard replay.
      if (fixedViews) view = fixedViews[t.rank] ??= view;
      const above = view === 2,
        side = view % 2;
      let sliced = !above && detailed.has(t);
      t.sliced = sliced;
      if (fixedLevels) sliced = fixedLevels[t.rank] ??= sliced;
      tracker?.tree(t.rank, sliced ? 1 : 0, view, (projected * h) / distance);
      color.setScalar(t.shade);
      if (debug) color.copy(tint[sliced ? 1 : 2]).multiplyScalar(3.6);
      if (sliced) {
        const theta = turn + side * Math.PI * 0.5;
        const cs = Math.cos(theta),
          sn = Math.sin(theta);
        for (let i = 0; i < 4; i++) {
          const offset = [-0.33, -0.157, 0, 0.239][i] * w;
          // Side image X runs towards positive local Z.
          matrix
            .makeRotationY(theta)
            .scale(scale.set(side ? -w : w, h, 1))
            .setPosition(x + sn * offset, y + h * 0.5, z + cs * offset);
          draw(tile + side * 5 + i + 1, matrix, color);
        }
        layers++;
      } else {
        if (above)
          matrix
            .makeRotationY(turn)
            .multiply(tilt)
            .scale(scale.set(w, w, 1));
        else {
          const pitch = Math.asin(T.MathUtils.clamp(dy / distance, -0.3, 0.9));
          matrix
            .makeRotationFromEuler(euler.set(-pitch * 0.68, a, 0, 'YXZ'))
            .scale(scale.set(w, h, 1));
        }
        matrix.setPosition(x, y + h * (above ? 0.66 : 0.5), z);
        draw(tile + (above ? 10 : side * 5), matrix, color);
        far++;
      }
    }
    for (const o of [mesh, ground]) {
      o.visible = o.count > 0;
      for (const attr of [o.instanceMatrix, o.instanceColor, o === mesh ? tiles : null]) {
        if (!attr || !o.count) continue;
        attr.clearUpdateRanges();
        attr.addUpdateRange(0, o.count * attr.itemSize);
        attr.needsUpdate = true;
      }
    }
    counters = {
      total,
      visible: candidates.length,
      high,
      layers,
      far,
      detail: high ? model.high : 0,
      stream: stream.diagnostic,
      waiting: ready && !swapped,
      promoted: swapped ? active.spec.id : null,
      changes: tracker?.result(),
    };
    return counters;
  }
  const tilt = new T.Matrix4().makeRotationX(-Math.PI / 2),
    euler = new T.Euler();
  return {
    root,
    update,
    startPass(lock) {
      cacheKey = '';
      active = pending = null;
      if (model) model.visual.visible = false;
      tracker = transitionTracker(layout.entries.length);
      fixedLevels = lock === 'levels' ? [] : null;
      fixedViews = lock === 'views' ? [] : null;
    },
    get pending() {
      return !!pending || stream.busy;
    },
    dispose() {
      stream.dispose();
      model?.dispose();
      root.removeFromParent();
      geometry.dispose();
      mesh.dispose();
      mat.dispose();
      ground.geometry.dispose();
      ground.dispose();
      shade.dispose();
    },
  };
}

// A bounded planting can keep the original tree models resident. Reuse the
// asset viewer's per-leaf cuts, including the actual conifer shoot geometry.
export async function residentStand(layout, signal) {
  const root = new T.Group(), plants = [], library = new Map();
  const frustum = new T.Frustum(), matrix = new T.Matrix4();
  function dispose() {
    root.removeFromParent();
    for (const {model} of plants) model.dispose();
    for (const materials of library.values()) for (const m of Object.values(materials)) {
      m.map?.dispose();
      m.dispose();
    }
    library.clear();
  }
  try {
    for (const t of layout.entries) {
      await new Promise(resolve => setTimeout(resolve));
      signal?.throwIfAborted();
      if (!library.has(t.kind)) library.set(t.kind,createMaterials(t.kind));
      const model = treeModel(specimen(t.kind, sizes[t.form], t.variant),null,library.get(t.kind));
      model.visual.position.set(t.x,t.y,t.z);
      model.visual.rotation.y=t.turn;
      model.visual.scale.setScalar(t.scale);
      root.add(model.visual);
      const sphere=model.tree.bounds.getBoundingSphere(new T.Sphere());
      model.visual.updateMatrix();
      sphere.applyMatrix4(model.visual.matrix);
      plants.push({model,sphere,rank:t.rank});
    }
  } catch(error) {
    dispose();
    throw error;
  }
  function update(camera,time,{density,quality,debug}) {
    const total=Math.round(plants.length*density);
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    let detail=0,visible=0;
    for(const {model,sphere,rank} of plants){
      model.visual.visible=rank<total;
      if(!model.visual.visible)continue;
      detail+=model.update(camera,quality,debug);
      if(frustum.intersectsSphere(sphere))visible++;
    }
    return {total,visible,high:visible,detail,layers:0,far:0};
  }
  return {root,update,dispose,pending:false};
}
