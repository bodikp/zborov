import { packCrown } from './assets/vegetation/crown.js';
self.onmessage = ({ data: { info, cpu } }) => {
  try {
    const { packet, transfer } = packCrown(info, cpu);
    self.postMessage({ packet }, transfer);
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
