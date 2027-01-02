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
    for(const material of [obj.material].flat().filter(Boolean))
    for (const t of [...Object.values(material), material.userData?.poses])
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
   fps:times.length?1000*times.length/times.reduce((a,b)=>a+b,0):null,
   calls:renderer.info.render?.calls,triangles:renderer.info.render?.triangles,
   median:times[Math.floor(times.length/2)],tail:times[Math.floor(times.length*.95)],
   memory:{...renderer.info.memory},samples,issue:metrics.shaderIssue};
}

// Only consecutive motion frames measure playback. Exclude the first
// submission after a pause, stationary refinement and background tabs.
export function motionFrame(metrics,moving,now,hidden=false){
  if(moving&&!hidden&&metrics.motion&&now>metrics.lastMotion){
    metrics.frames.push(now-metrics.lastMotion);
    if(metrics.frames.length>600)metrics.frames.shift();
  }
  metrics.motion=!!moving&&!hidden;
  metrics.lastMotion=now;
}

// The same shot can arrive repeatedly from an orbit, replay or resize.
// A stationary submission after the last change can resume accumulation.
export function cameraMotion(){
  let view,lens;
  return camera=>{
    if(!view){
      view=camera.matrixWorld.clone();
      lens=camera.projectionMatrix.clone();
      return false;
    }
    const moved=!view.equals(camera.matrixWorld)||!lens.equals(camera.projectionMatrix);
    view.copy(camera.matrixWorld);
    lens.copy(camera.projectionMatrix);
    return moved;
  };
}

// One interval per submitted frame after warmup. The first timestamp is the baseline.
export function summarizeFrames(rows){
  if(!rows.length)return null
  const times=rows.map(r=>r.ms).sort((a,b)=>a-b)
  const durationMs=times.reduce((a,b)=>a+b,0)
  const percentile=p=>times[Math.ceil(times.length*p)-1]
  const peak=k=>rows.reduce((n,r)=>Math.max(n,r[k]),0)
  return {frames:rows.length,durationMs,fps:1000*rows.length/durationMs,
    p50:percentile(.50),p95:percentile(.95),p99:percentile(.99),max:times.at(-1),
    overMs:[33.3,50,100].map(ms=>times.filter(t=>t>ms).length),
    peakTriangles:peak('triangles'),peakCalls:peak('calls'),
    worstAtMs:rows.find(r=>r.ms===times.at(-1)).at}
}
