import { $, compact, fmt, pairs } from './ui.js';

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
export function stats(scene, renderer) {
  let last = 0,
    report = 0,
    samples = [],
    start = 0,
    sweep = [],
    load = 0,
    peak = 0,
    caption = '';
  function resets(duration) {
    stop();
    load = duration;
    last = 0;
    report = 0;
    samples = [];
    $('result').hidden = true;
  }
  function stop() {
    start = 0;
    sweep = [];
    $('bench').lastChild.textContent = 'Run 10 s benchmark';
  }
  function run(name) {
    start = performance.now();
    caption = name;
    peak = 0;
    sweep = [];
    last = 0;
    $('result').hidden = true;
  }
  function summary(data) {
    if (!data.length) return null;
    const sorted = data.slice().sort((a, b) => a - b);
    return {
      fps: ((1000 * data.length) / data.reduce((a, b) => a + b)).toFixed(1),
      p95: sorted[Math.ceil(sorted.length * 0.95) - 1].toFixed(1),
    };
  }
  function tick(time, { counts, blades, loadInfo }) {
    if ($('metrics').hidden) {
      last = 0;
      return;
    }
    const dt = time - last;
    if (last && dt > 0) {
      samples.push(dt);
      if (samples.length > 100) samples.shift();
      if (start) sweep.push(dt);
    }
    last = time;
    const { calls, triangles } = renderer.info.render;
    if (start) peak = Math.max(peak, triangles);
    if (time - report < 320) return;
    report = time;
    const live = summary(samples);
    $('fps').textContent = live?.fps ?? '—';
    $('p95').textContent = live ? 'p95 ' + live.p95 + ' ms' : 'Sampling…';
    const rows = [
      ['Draw calls', fmt(calls)],
      ['Triangles', compact(triangles)],
      ['Buffers + maps', '~' + estimate(scene) + ' MiB'],
      ['First frame', Math.round(load) + ' ms'],
    ];
    if (counts?.canopy) {
      const c = counts.canopy;
      rows.push(
        ['3D trees', fmt(counts.high) + ' / ' + fmt(counts.total)],
        ['Leaves in view', fmt(c.leaves)],
        ['64-leaf blocks', fmt(c.blocks)],
        ['Block selection', c.backend],
        ['Leaf triangles', compact(c.leafTris)],
        ['At full detail', compact(c.referenceTris)],
      );
    } else if (counts)
      rows.push(
        ['Visible / planted', fmt(counts.visible) + ' / ' + fmt(counts.total)],
        ['Mesh · slices · far', [counts.high, counts.layers, counts.far].map(fmt).join(' · ')],
      );
    if (counts?.stream)
      rows.push(['Tree preparation', counts.stream.mode + (counts.waiting ? ' · waiting' : '')]);
    if (loadInfo) rows.push(loadInfo);
    if (blades != null) rows.push(['Grass blades', fmt(blades)]);
    pairs('counters', rows);
    const canvas = renderer.domElement;
    $('resolution').textContent =
      canvas.width +
      ' × ' +
      canvas.height +
      ' px · ' +
      (renderer.cpu ? 'CPU preview' : 'WebGL 2') +
      ' · estimated memory';
    if (start) {
      const elapsed = (performance.now() - start) / 1000;
      $('bench').lastChild.textContent =
        'Stop test · ' + Math.max(0, 10 - elapsed).toFixed(1) + ' s';
      if (elapsed >= 10 && sweep.length) {
        const result = summary(sweep);
        $('result').hidden = false;
        $('result').textContent =
          caption +
          ' · ' +
          result.fps +
          ' FPS · p95 ' +
          result.p95 +
          ' ms · ' +
          compact(peak) +
          ' peak triangles · ' +
          sweep.length +
          ' frames';
        stop();
      }
    }
  }
  return {
    tick,
    run,
    stop,
    resets,
    get active() {
      return !!start;
    },
    get elapsed() {
      return (performance.now() - start) * 0.001;
    },
  };
}
