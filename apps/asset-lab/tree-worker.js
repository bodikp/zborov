import { packTree } from './assets/vegetation/transfer.js';

self.onmessage = ({ data: info }) => {
  try {
    const start = performance.now();
    const { packet, transfer } = packTree(info, info.geometryOnly);
    self.postMessage({ packet, buildMs: performance.now() - start }, transfer);
  } catch (e) {
    self.postMessage({ error: String(e) });
  }
};
