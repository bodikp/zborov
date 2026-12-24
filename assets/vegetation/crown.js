import { packTree } from './transfer.js';
import { partitionLeaves } from './leaf-clusters.js';

// Retain only a single copy of every transform, arranged for vertex texture fetch.
export function packCrown(info, cpu = false) {
  const { packet } = packTree(info, true);
  packet.blocks = partitionLeaves(packet.matrices, packet.colors, packet.box);
  delete packet.matrices;
  delete packet.colors;
  const transfer = [packet.blocks.records.buffer, packet.blocks.spheres.buffer];
  if (cpu) packet.parts = packet.parts.filter((p) => p.material === 'bark');
  for (const part of packet.parts) {
    transfer.push(part.index.buffer);
    for (const [name, a] of Object.entries(part.attributes)) {
      if (!cpu && part.material !== 'foliage' && name === 'normal') {
        a.array = Int8Array.from(a.array, (v) => Math.round(127 * v));
        a.normalized = true;
      }
      transfer.push(a.array.buffer);
    }
  }
  return { packet, transfer };
}
