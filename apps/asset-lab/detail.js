import {thinLeaf} from './assets/vegetation/transmission.js';
import * as T from 'three';
import { buildTree, disposeTree } from './assets/vegetation/growth.js';
import { createMaterials } from './assets/vegetation/materials.js';
import { outline } from './assets/vegetation/geometry.js';
import { unpackTree } from './assets/vegetation/transfer.js';
import { closeFoliage } from './frustum.js';

// Keep the source untouched for GLB and picking. The light view shares
// positions and colours, but draws one cutout for each leaf or needle spray.
function cutout(info) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 192;
  const g = c.getContext('2d');
  g.fillStyle = 'white';
  if (info.conifer) {
    g.fillRect(62, 0, 5, 192);
    for (let i = 0; i < 46; i++) {
      const side = i % 2 ? 1 : -1,
        y = 5 + i * 4,
        x = 64 + side * (33 + 20 * Math.sin((2.8 * i) / 46));
      g.beginPath();
      g.moveTo(64, y);
      g.lineTo(x, Math.max(0, y - 35 + 6 * Math.cos(i * 7)));
      g.lineTo(64, y + 7);
      g.fill();
    }
  } else {
    g.beginPath();
    for (const side of [-1, 1]) {
      const pts = outline(info.kind, side);
      for (const [t, x] of side === 1 ? pts.reverse() : pts)
        g.lineTo(128 * (0.5 + (side * x) / 0.72), 192 * (1 - t));
    }
    g.fill();
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  const mat = new T.MeshLambertMaterial({
    map,
    color: info.color,
    alphaTest: 0.35,
    side: T.DoubleSide,
  });
  return mat;
}

export function treeModel(info, packet, sharedMaterials) {
  const prepared = packet ? unpackTree(info, packet) : null;
  const materials = prepared?.materials ?? sharedMaterials ?? createMaterials(info.kind);
  const tree = prepared?.tree ?? buildTree(info.kind, info.size, materials, info.variant);
  const { leaves, root } = tree,
    visual = new T.Group();
  const card = new T.PlaneGeometry(info.conifer ? 0.47 : 0.72, 1).translate(0, 0.5, 0.025);
  const mat = cutout(info);
  const eye = { value: new T.Vector3() },
    range = { value: 0 };
  mat.onBeforeCompile = (shader) => {
    thinLeaf(shader);
    Object.assign(shader.uniforms, { eye, range });
    shader.vertexShader =
      'uniform vec3 eye; uniform float range;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n if(distance(eye,instanceMatrix[3].xyz)<range) gl_Position=vec4(2.,2.,2.,1.);',
      );
  };
  const proxy = new T.InstancedMesh(card, mat, 0);
  proxy.count = leaves.count;
  proxy.userData.clipRadius = range;
  proxy.castShadow = proxy.receiveShadow = true;
  proxy.instanceColor = leaves.instanceColor;
  proxy.instanceMatrix = leaves.instanceMatrix;
  proxy.boundingSphere = leaves.boundingSphere?.clone() ?? null;
  const close = closeFoliage(leaves);
  visual.add(root, proxy, close.mesh);
  const local = new T.PerspectiveCamera(),
    inverse = new T.Matrix4(),
    p = new T.Vector3();
  let last = '',
    high = 0;
  function update(camera, quality, debug = false, focusDistance = 0) {
    visual.updateMatrixWorld();
    inverse.copy(visual.matrixWorld).invert();
    p.copy(camera.position).applyMatrix4(inverse);
    const dist = Math.hypot(p.x, p.z),
      all = quality === 'full';
    const near =
      focusDistance > 0 || (dist < info.radius * 1.68 + 0.88 && p.y < info.height * 1.38 + 0.65);
    leaves.visible = all && !near;
    proxy.visible = !all;
    close.mesh.visible = near;
    eye.value.copy(p);
    range.value = near ? Math.max(info.conifer ? 0.92 : 1.25, focusDistance) : 0;
    if (near) {
      local.projectionMatrix.copy(camera.projectionMatrix);
      local.matrixWorldInverse.multiplyMatrices(camera.matrixWorldInverse, visual.matrixWorld);
      close.update(local, all ? Infinity : range.value, p);
    }
    high = leaves.visible ? leaves.count : near ? close.mesh.count : 0;
    const key = [all, near, debug].join();
    if (key !== last) {
      mat.color.set(debug ? 0xf19c32 : info.color);
      materials.foliage.color.set(debug ? 0x52fffb : 0xffffff);
      if (debug) materials.foliage.emissive.set(0x0a777e);
      else materials.foliage.emissive.set(0);
      last = key;
    }
    return high;
  }
  return {
    tree,
    visual,
    proxy,
    maps: [materials.bark.map, materials.wood.map, materials.foliage.map, mat.map].filter(Boolean),
    update,
    get high() {
      return high;
    },
    dispose() {
      visual.removeFromParent();
      close.mesh.dispose();
      proxy.dispose();
      card.dispose();
      mat.map.dispose();
      mat.dispose();
      disposeTree(tree);
      if (materials === sharedMaterials) return;
      for (const m of Object.values(materials)) {
        m.map?.dispose();
        m.dispose();
      }
    },
  };
}
