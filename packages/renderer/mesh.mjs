// Typed views may refer to a range of a shared backing buffer.
export function bytes(a) {
  if (!ArrayBuffer.isView(a)) throw TypeError('Expected a typed mesh stream');
  return Buffer.from(a.buffer,a.byteOffset,a.byteLength);
}
export function meshStreams(g,mode) {
  const {position, normal, uv, color}=g.attributes;
  if (!position || position.itemSize!==3 || !uv || uv.itemSize!==2 || uv.count!==position.count)
    throw Error('Invalid position or UV stream');
  const n=position.count;
  const p=[position.array,uv.array];
  if (mode==='quad') {
    if (n%4 || !color || color.itemSize!==3 || color.count!==n) throw Error('Invalid quad colors');
    p.push(color.array);
  } else if (mode==='indexed') {
    if (!normal || normal.itemSize!==3 || normal.count!==n || !g.index || g.index.count%3)
      throw Error('Invalid indexed mesh');
    p.splice(1,0,normal.array);
    p.push(Uint32Array.from(g.index.array));
  } else throw Error('Unknown mesh layout');
  for(const v of p) if(!(v instanceof Float32Array || v instanceof Uint32Array))
    throw Error('Mesh data must be float32 or uint32');
  return p.map(bytes);
}
