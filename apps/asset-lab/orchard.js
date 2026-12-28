import * as T from 'three';
import { plotLayout } from './assets/scenes/plots.js';
import { plotEdges } from './assets/scenes/plot-edges.js';
import { forest } from './forest.js';
import { specimen, sizes } from './assets/vegetation/catalog.js';
import { shelterbelt } from './assets/scenes/woodland.js';
import { packCrown } from './assets/vegetation/crown.js';
import { blockSize, hierarchy } from './assets/vegetation/leaf-clusters.js';
import { createEarth } from './assets/scenes/orchard-earth.js';
import { createLife } from './assets/scenes/orchard-life.js';
import { createUnderstory } from './assets/ground/understory.js';
import { atmosphere, daylightSky } from './world.js';
import { canopy, previewCanopy } from './canopy.js';
import { planner } from './cluster-gpu.js';

export const supportsCanopy = (id) => id === 'orchard' || id === 'garden';

async function growAll(forms, cpu, signal, progress) {
  let worker;
  try {
    if (typeof Worker !== 'undefined')
      worker = new Worker(new URL('./orchard-worker.js', import.meta.url), { type: 'module' });
  } catch {
    /* Use the same generator in the foreground when workers are disabled. */
  }
  const abort = () => worker?.terminate();
  signal.addEventListener('abort', abort);
  const packets = new Map();
  try {
    for (const info of forms.values()) {
      signal.throwIfAborted();
      progress?.('Growing trees · ' + (packets.size + 1) + ' / ' + forms.size + ' forms');
      let packet;
      if (worker) {
        const stopped = () => worker.onmessage({ data: { error: 'Cancelled' } });
        signal.addEventListener('abort', stopped);
        try {
          packet = await new Promise((resolve, reject) => {
            worker.onerror = (e) => reject(Error(e.message || 'Worker unavailable'));
            worker.onmessage = ({ data }) =>
              data.error ? reject(Error(data.error)) : resolve(data.packet);
            worker.postMessage({ info, cpu });
          });
        } catch (e) {
          signal.throwIfAborted();
          worker.terminate();
          worker = null;
        } finally {
          signal.removeEventListener('abort', stopped);
        }
      }
      if (!packet) {
        await new Promise((r) => setTimeout(r));
        signal.throwIfAborted();
        packet = packCrown(info, cpu).packet;
      }
      packets.set(info.id, packet);
    }
    return packets;
  } finally {
    signal.removeEventListener('abort', abort);
    worker?.terminate();
  }
}

async function surfaces(forms, cpu, loadTexture) {
  const mats = new Map();
  async function map(kind, name) {
    const t = await loadTexture('./street/' + kind + '-' + name + '.webp');
    t.colorSpace = T.SRGBColorSpace;
    if (name === 'bark') t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  }
  await Promise.all(
    [...new Set([...forms.values()].map((f) => f.kind))].map(async (kind) => {
      const [bark, blade] = await Promise.all([map(kind, 'bark'), cpu ? null : map(kind, 'blade')]);
      mats.set(kind, {
        bark: new T.MeshStandardMaterial({
          vertexColors: true,
          map: bark,
          bumpMap: bark,
          bumpScale: kind === 'cherry' || kind === 'birch' ? 0.0026 : 0.007,
          roughness: 0.92,
        }),
        wood: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, color: 0xe7ddd6 }),
        fruit: new T.MeshStandardMaterial({
          vertexColors: true,
          roughness: kind === 'cherry' ? 0.29 : 0.5,
        }),
        blade,
      });
    }),
  );
  return mats;
}

function template(info, packet, mats, uniforms, cpu) {
  const { blocks } = packet;
  const solids = [];
  let crown;
  for (const part of packet.parts) {
    if (part.material === 'foliage') {
      crown = canopy(info.kind, blocks, part, mats.blade, uniforms);
      continue;
    }
    const g = new T.BufferGeometry();
    for (const [key, a] of Object.entries(part.attributes))
      g.setAttribute(key, new T.BufferAttribute(a.array, a.size, a.normalized));
    g.setIndex(new T.BufferAttribute(part.index, 1));
    g.boundingSphere = new T.Sphere(new T.Vector3().fromArray(part.sphere), part.sphere[3]);
    const mesh = new T.Mesh(g, mats[part.material]);
    mesh.name = part.name;
    mesh.castShadow = mesh.receiveShadow = true;
    solids.push(mesh);
  }
  if (cpu) crown = previewCanopy(info.kind, blocks, info.color);
  const sphere = new T.Sphere(new T.Vector3().fromArray(packet.sphere), packet.sphere[3]);
  return (tree, root) => {
    const group = new T.Group();
    group.name = info.id;
    group.position.set(tree.x, tree.y, tree.z);
    group.rotation.y = tree.turn;
    group.scale.setScalar(tree.scale);
    group.updateMatrix();
    for (const o of solids) group.add(o.clone());
    root.add(group);
    const layers = crown(group);
    return {
      ...tree,
      group,
      layers,
      sphere: sphere.clone().applyMatrix4(group.matrix),
      length: blocks.length,
      count: blocks.count,
      spheres: blocks.spheres,
      triangles: packet.meta.triangles,
    };
  };
}

export async function makeOrchard(
  def,
  scene,
  sun,
  {
    cpu = false,
    signal = new AbortController().signal,
    progress,
    notify,
    canvas,
    classic = false,
    streetTrees,
    streaming,
    loadTexture = (path) => new T.TextureLoader().loadAsync(path),
  } = {},
) {
  const layout = streetTrees ? {entries:streetTrees} : plotLayout(def);
  const forms = new Map();
  const ids = layout.entries.map((t) => {
    const info = specimen(t.kind, sizes[t.form], t.variant);
    forms.set(info.id, info);
    return info.id;
  });
  const [packets, materials] = classic
    ? [new Map(), null]
    : await Promise.all([growAll(forms, cpu, signal, progress), surfaces(forms, cpu, loadTexture)]);
  signal.throwIfAborted();
  progress?.('Planting the ground cover…');
  await new Promise((r) => setTimeout(r));
  signal.throwIfAborted();
  const uniforms = {
    focal: { value: 0 },
    reference: { value: 0 },
    windPower: { value: 0 },
    clock: { value: 0 },
    showDetail: { value: 0 },
  };
  const root = new T.Group();
  const templates = new Map();
  const baseline = classic ? await forest(layout, undefined, streaming) : null;
  if (signal.aborted) {
    baseline?.dispose();
    signal.throwIfAborted();
  }
  if (baseline) root.add(baseline.root);
  else
    for (const [id, info] of forms)
      templates.set(id, template(info, packets.get(id), materials.get(info.kind), uniforms, cpu));
  const plants = classic ? [] : layout.entries.map((t, i) => templates.get(ids[i])(t, root));
  templates.clear();
  packets.clear();
  // The survey supplies its own terrain, understory and light. Share the
  // identical foliage pipeline, including the reference cut and GPU planner.
  let field, sky, panorama, woodland;
  if (!streetTrees) {
    root.add(createEarth(layout, { cpu }));
    if (def.id === 'orchard') root.add(createLife(layout, { cpu }));
    root.add(plotEdges(layout, cpu));
    woodland = shelterbelt(root, layout, cpu);
    field = createUnderstory(layout, { cpu });
    root.add(field.root);
    panorama = cpu ? null : await daylightSky();
    sky = atmosphere(root, scene, sun, panorama);
  }
  const { nodes, parents, ranges } = hierarchy(plants);
  const plan = cpu || classic ? null : planner(nodes, notify);
  const matrix = new T.Matrix4(),
    frustum = new T.Frustum(),
    sphere = new T.Sphere();
  const source = plants.reduce(
    (s, t) => ({ leaves: s.leaves + t.count, triangles: s.triangles + t.triangles }),
    { leaves: 0, triangles: 0 },
  );
  const previous = new Uint8Array(nodes.length / 8).fill(255);

  function intersects(x, y, z, r) {
    sphere.center.set(x, y, z);
    sphere.radius = r;
    return frustum.intersectsSphere(sphere);
  }
  function update(camera, time, state) {
    woodland?.(camera);
    sky?.(camera, state);
    if (sky) scene.fog.density *= state.weather === 'mist' ? 2.25 : 2.7;
    field?.update(time, state.wind, state.grass);
    if (baseline) return baseline.update(camera, time, state);
    const focal = canvas.height * 0.5 * camera.projectionMatrix.elements[5] / (state.leafError ?? 1);
    const reference = state.mode === 'reference' && !cpu;
    uniforms.clock.value = time;
    uniforms.reference.value = Number(reference);
    uniforms.focal.value = focal;
    uniforms.showDetail.value = Number(state.debug);
    uniforms.windPower.value = state.wind;
    const levels = reference ? null : plan?.levels(camera.position, focal);
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    const total = Math.round(plants.length * state.density);
    let visible = 0,
      leaves = 0,
      blocks = 0,
      leafTris = 0,
      referenceTris = 0,
      changed = 0;
    const tiers = [0, 0, 0];
    for (let n = 0; n < plants.length; n++) {
      const t = plants[n];
      const { group, layers } = t;
      const { start, end } = ranges[n];
      group.visible = t.rank < total;
      if (cpu) {
        group.visible = group.visible && frustum.intersectsSphere(t.sphere);
        if (group.visible) visible++;
        continue;
      }
      if (!group.visible) {
        previous.fill(255, start, end);
        continue;
      }
      for (const l of layers) l.used = 0;
      const initial = blocks;
      for (let k = start; k < end; ) {
        const p = parents[nodes[k * 8 + 5]];
        k = p.end;
        if (!intersects(p.x, p.y, p.z, p.r)) {
          previous.fill(255, p.first, p.end);
          continue;
        }
        for (let i = p.first; i < p.end; i++) {
          const j = i * 8;
          if (!intersects(nodes[j], nodes[j + 1], nodes[j + 2], nodes[j + 3])) {
            previous[i] = 255;
            continue;
          }
          const tier = reference ? 2 : levels[i];
          if (previous[i] !== 255 && previous[i] !== tier) changed++;
          previous[i] = tier;
          const layer = layers[tier],
            base = (i - start) * blockSize;
          layer.ids.array[layer.used++] = base;
          blocks++;
          tiers[tier]++;
          leaves += Math.min(blockSize, t.count - base);
          leafTris += blockSize * layer.tris;
          referenceTris += blockSize * layers[2].tris;
        }
      }
      if (blocks !== initial) visible++;
      for (const l of layers) {
        l.mesh.geometry.instanceCount = l.used * blockSize;
        l.mesh.visible = l.mesh.castShadow || !!l.used;
        if (l.used) {
          l.ids.clearUpdateRanges();
          l.ids.addUpdateRange(0, l.used);
          l.ids.needsUpdate = true;
        }
      }
    }
    return {
      visible,
      total,
      high: visible,
      layers: 0,
      far: 0,
      changes: { levels: 0, views: 0, large: 0 },
      canopy: cpu
        ? null
        : {
            backend: reference ? 'Fixed' : plan.backend,
            leaves,
            blocks,
            tiers,
            leafTris,
            referenceTris,
            changed,
          },
    };
  }

  return {
    layout,
    root,
    field,
    source: classic ? null : source,
    trees: baseline ?? { pending: false },
    update,
    dispose() {
      root.removeFromParent();
      plan?.dispose();
      baseline?.dispose();
      field?.dispose();
      panorama?.dispose();
      const resources = new Set();
      root.traverse((o) => {
        if (!o.isMesh) return;
        if (o.isInstancedMesh) resources.add(o);
        for (const r of [
          o.geometry,
          o.material,
          o.material.userData.poses,
          o.material.map,
          o.material.bumpMap,
          o.customDepthMaterial,
        ])
          if (r) resources.add(r);
      });
      for (const o of resources) o.dispose();
    },
  };
}
