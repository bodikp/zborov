import * as T from 'three';
import { sizes, species, specimen } from './assets/vegetation/catalog.js';
import { treeModel } from './detail.js';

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
export async function forest(layout, textures) {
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
  const tint = [new T.Color(0xffb229), new T.Color(0x46ccff), new T.Color(0xd076ff)];
  for (const cell of layout.cells) {
    cell.sphere = new T.Sphere(
      new T.Vector3(cell.x, 0.5 * (cell.min + cell.max), cell.z),
      Math.hypot(34, 0.5 * (cell.max - cell.min) + 4),
    );
    for (const t of cell.trees) {
      const { tile, w, h } = meta.forms[specimen(t.kind, 'medium', t.variant).id];
      t.tile = tile;
      const forms = species[t.kind].forms;
      t.w = (t.scale * w * forms[t.form].radius) / forms[1].radius;
      t.h = (t.height * h) / forms[1].height;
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
    if (key === cacheKey && !pending) return counters;
    cacheKey = key;
    frustum.setFromProjectionMatrix(projection);
    candidates.length = 0;
    const total = Math.round(layout.entries.length * density);
    let closest,
      near = Infinity;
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
        candidates.push(t);
      }
    }
    // Hold a promotion for a short dwell so fast flight never queues a series
    // of expensive tree builds. Retain the current tree within a wider radius.
    const wanted =
      closest && (quality === 'full' || near < Math.max(4.8, closest.w * 1.12)) ? closest : null;
    if (wanted && active !== wanted) {
      if (wanted !== pending) {
        pending = wanted;
        arrived = time;
      }
      if (time - arrived > 0.22 || quality === 'full') {
        model?.dispose();
        active = wanted;
        pending = null;
        model = treeModel(specimen(active.kind, sizes[active.form], active.variant));
        model.visual.position.set(active.x, active.y, active.z);
        model.visual.scale.setScalar(active.scale);
        model.visual.rotation.y = active.turn;
        root.add(model.visual);
      }
    } else pending = null;
    if (model) {
      model.visual.visible =
        active.rank < total &&
        (wanted === active || active.distance < Math.max(5, active.w * 1.26)) &&
        candidates.includes(active);
      if (model.visual.visible) model.update(camera, quality, debug);
    }
    mesh.count = 0;
    ground.count = 0;
    let layers = 0,
      far = 0,
      high = 0;
    for (const t of candidates) {
      const { x, y, z, h, w, tile, turn, distance } = t;
      if (distance < 420) {
        const r = w * 1.23;
        matrix.set(r, 0, 0, x, t.slopeX * r, -t.slopeZ * r, 1, y + 0.055, 0, -r, 0, z, 0, 0, 0, 1);
        ground.setMatrixAt(ground.count++, matrix);
      }
      if (t === active && model.visual.visible) {
        high++;
        continue;
      }
      const dx = camera.position.x - x,
        dz = camera.position.z - z,
        dy = camera.position.y - y - 0.5 * h;
      const a = Math.atan2(dx, dz);
      const rot = Math.round((a - turn) / (Math.PI * 0.5)),
        side = Math.abs(rot) % 2;
      const above = dy > 0 && dy > distance * 0.72;
      const sliced = !above && distance < Math.max(20, h * 4) && layers < 128;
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
    };
    return counters;
  }
  const tilt = new T.Matrix4().makeRotationX(-Math.PI / 2),
    euler = new T.Euler();
  return {
    root,
    update,
    get pending() {
      return !!pending;
    },
    dispose() {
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
