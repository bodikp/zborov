import { random } from './catalog.js';

// Divide a block between two opposite headlands. Endpoints on each
// headland run in the same direction. Strips share boundaries even on
// a taper. The seed belongs to the block, independent of enumeration.
export function fieldStrips({ near, far, width, seed }) {
  const length = ([a,b]) => Math.hypot(b[0]-a[0],b[1]-a[1]);
  const at = ([a,b],t) => a.map((x,i) => x+(b[i]-x)*t);
  const span = (length(near)+length(far))/2;
  if (!(width>0 && span>0 && Number.isFinite(span/width))) throw RangeError('Invalid strip dimensions');
  const next = random(seed);
  const fields = [];
  let t=0;
  while (t<1) {
    let end = t+width*(.55+.9*next())/span;
    if ((1-end)*span<width*.56) end=1;
    const ring=[at(near,t),at(far,t),at(far,end),at(near,end)];
    fields.push({ring,tone:next(),strength:.58+.42*next()});
    t=end;
  }
  return fields;
}
