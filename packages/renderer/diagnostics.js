// Count unique buffers and uncompressed maps. Driver allocations, the screen,
// render targets and program caches are deliberately excluded.
export function estimate(scene) {
  const seen = new Set();
  let bytes = 0;
  function count(a) {
    if (!a || seen.has(a)) return;
    seen.add(a);
    bytes += a.array?.byteLength ?? 0;
  }
  scene.traverse((obj) => {
    if (!obj.geometry) return;
    count(obj.geometry.index);
    Object.values(obj.geometry.attributes).forEach(count);
    count(obj.instanceMatrix);
    count(obj.instanceColor);
    for (const t of [...Object.values(obj.material), obj.material.userData.poses])
      if (t?.isTexture && !seen.has(t)) {
        seen.add(t);
        bytes +=
          (t.image?.data?.byteLength ?? (t.image?.width || 0) * (t.image?.height || 0) * 4) *
          (t.generateMipmaps ? 4 / 3 : 1);
      }
  });
  return Math.ceil(bytes / 1048576);
}

export function frameStats(renderer,metrics,samples){
 const times=metrics.frames.slice().sort((a,b)=>a-b);
 const {width,height}=renderer.domElement;
 return {buffer:[width,height],software:metrics.software,frames:times.length,
   median:times[Math.floor(times.length/2)],tail:times[Math.floor(times.length*.95)],
   memory:{...renderer.info.memory},samples,issue:metrics.shaderIssue};
}
