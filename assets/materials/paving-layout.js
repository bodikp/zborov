// Set out a single course at the threshold. Use the horizontal plan so
// changes of grade, bends and clipped triangles cannot rotate the joints.
export function pavingLayout([x,,z],[right,,far]){
  const w=Math.hypot(right-x,far-z);
  if(!(w>0))throw RangeError('Missing paving baseline');
  const dx=(right-x)/w,dz=(far-z)/w;
  return ([u,,v])=>[(u-x)*dx+(v-z)*dz,(u-x)*dz-(v-z)*dx];
}
