// Set out a single course at the threshold. Use the horizontal plan so
// changes of grade, bends and clipped triangles cannot rotate the joints.
export function pavingLayout([x,,z],[right,,far]){
  const w=Math.hypot(right-x,far-z);
  if(!(w>0))throw RangeError('Missing paving baseline');
  const dx=(right-x)/w,dz=(far-z)/w;
  return ([u,,v])=>[(u-x)*dx+(v-z)*dz,(u-x)*dz-(v-z)*dx];
}

// Shade the existing paving courses. Each travelled strip is about
// 40 cm wide at half strength, at the same spacing on either side of a gate.
export function apronTone(offset,{drive,edge,lip}){
  const wheel=drive?Math.max(0,1-Math.abs(Math.abs(offset)-.79)/.42):0;
  return (edge?.73:.96)*(lip?.61:1)*(1-.23*wheel);
}
