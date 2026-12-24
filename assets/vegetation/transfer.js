// A tree is built once. Only owned, typed arrays cross the thread boundary.
// Preserve its bounds so installing it never has to walk every leaf again.
import {
  Box3,
  Sphere,
  Vector3,
  BufferAttribute,
  InstancedBufferAttribute,
  BufferGeometry,
  InstancedMesh,
  Group,
  Mesh,
  MeshBasicMaterial,
} from 'three';
import { buildTree } from './growth.js';
import { createMaterials, restoreMaterials } from './materials.js';

const bounds = (b) => [...b.min.toArray(), ...b.max.toArray()];
const sphere = (s) => [...s.center.toArray(), s.radius];
const boxFrom = (a) => new Box3(new Vector3().fromArray(a), new Vector3().fromArray(a, 3));
const sphereFrom = (a) => new Sphere(new Vector3().fromArray(a), a[3]);

export function packTree(info, geometryOnly = false) {
  // Sizes and forms of one species share the same full-resolution maps.
  // Use distinct material slots to preserve the part names during packing.
  const mats = geometryOnly
    ? Object.fromEntries(
        ['bark', 'wood', 'foliage', 'fruit'].map((k) => [k, new MeshBasicMaterial()]),
      )
    : createMaterials(info.kind);
  const { root, leaves, bounds: box } = buildTree(info.kind, info.size, mats, info.variant);
  leaves.computeBoundingSphere();
  const transfer = new Set();
  const use = (data) => {
    transfer.add(data.buffer);
    return data;
  };
  function pixels(mat) {
    if (!mat.map) return null;
    const { data, width, height } = mat.map.image;
    return { data: use(data), width, height };
  }
  const parts = root.children.map((mesh) => {
    const g = mesh.geometry,
      attributes = {};
    for (const [name, attr] of Object.entries(g.attributes)) {
      attributes[name] = { array: use(attr.array), size: attr.itemSize };
    }
    return {
      name: mesh.name,
      material: Object.keys(mats).find((k) => mats[k] === mesh.material),
      attributes,
      index: use(g.index.array),
      box: bounds(g.boundingBox),
      sphere: sphere(g.boundingSphere),
    };
  });
  const packet = {
    id: info.id,
    meta: root.userData,
    bounds: bounds(box),
    parts,
    matrices: use(leaves.instanceMatrix.array),
    colors: use(leaves.instanceColor.array),
    box: bounds(leaves.boundingBox),
    sphere: sphere(leaves.boundingSphere),
    maps: geometryOnly
      ? null
      : { bark: pixels(mats.bark), wood: pixels(mats.wood), foliage: pixels(mats.foliage) },
  };
  return { packet, transfer: [...transfer] };
}

export function unpackTree(info, packet) {
  if (info.id !== packet.id) throw new Error('Tree packet does not match the specimen');
  const materials = restoreMaterials(info.kind, packet.maps);
  const root = new Group();
  root.name = info.id;
  root.userData = packet.meta;
  let leaves;
  for (const part of packet.parts) {
    const g = new BufferGeometry();
    for (const [name, a] of Object.entries(part.attributes)) {
      g.setAttribute(name, new BufferAttribute(a.array, a.size));
    }
    g.setIndex(new BufferAttribute(part.index, 1));
    g.boundingBox = boxFrom(part.box);
    g.boundingSphere = sphereFrom(part.sphere);
    let mesh;
    if (part.material === 'foliage') {
      mesh = leaves = new InstancedMesh(g, materials.foliage, 0);
      leaves.instanceMatrix = new InstancedBufferAttribute(packet.matrices, 16);
      leaves.instanceColor = new InstancedBufferAttribute(packet.colors, 3);
      leaves.count = leaves.instanceMatrix.count;
      leaves.boundingBox = boxFrom(packet.box);
      leaves.boundingSphere = sphereFrom(packet.sphere);
    } else mesh = new Mesh(g, materials[part.material]);
    mesh.name = part.name;
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
  }
  return { tree: { root, leaves, info, bounds: boxFrom(packet.bounds) }, materials };
}
