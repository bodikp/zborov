// Same route and simulation settings for every device. Only the last pass
// uses the viewer's normal drawing buffer budget and the device aspect ratio.
export const cases = [
  { label: 'Oak canopy', id: 'oak', category: 'trees', view: 'tree', arc: 1.86 },
  { label: 'Cherry leaf', id: 'cherry', category: 'trees', view: 'leaf', arc: 0.39 },
  { label: 'Meadow in wind', id: 'meadow', category: 'ground', view: 'patch', arc: 1.62 },
  {
    label: 'Orchard · 50 trees',
    id: 'orchard',
    category: 'scenes',
    view: 'orbit',
    arc: 0.43,
    expectMesh: true,
  },
  {
    label: 'Forest · 5,000 trees',
    id: 'forest',
    category: 'scenes',
    view: 'orbit',
    arc: 0.31,
    expectMesh: true,
  },
  { label: 'Valley · 50,000 trees', id: 'valley', category: 'scenes', view: 'orbit', arc: 0.88 },
  {
    label: 'Valley · device size',
    id: 'valley',
    category: 'scenes',
    view: 'orbit',
    arc: 0.88,
    device: true,
  },
];
export const warmupMs = 850,
  sampleMs = 3600;
export const replayMs = 6000;
export const canopyWalks = ['classic', 'cluster', 'reference'].map((mode, i) => ({
  ...cases[3],
  view: 'walk',
  mode,
  label: ['A · Classic', 'B · Cluster', 'C · Reference'][i],
  reuse: i === 2,
  expectMesh: i !== 0,
}));
export function profileCases(id, light, profiles) {
  return profiles.map((profile, i) => ({
    id, category: 'scenes', view: 'orbit', arc: 0.83, profile, light,
    mode: 'cluster', reuse: i > 0, label: profile[0].toUpperCase() + profile.slice(1),
  }));
}
export function plantingCases(ids, light, profiles) {
  return ids.flatMap(id => profileCases(id, light, profiles).map(task => ({
    ...task, shot: 'walk', arc: .22, label: id + ' · ' + task.label,
  })));
}
export function equivalentProfiles(rows) {
  const seen = new Map(), matches = [];
  for (const row of rows) {
    const key = [row.scene, row.width, row.height, row.effective].join('/');
    if (seen.has(key)) matches.push(seen.get(key) + ' and ' + row.label);
    else seen.set(key, row.label);
  }
  return matches;
}
export const replays = [
  ['A · Automatic', 'auto'],
  ['B · Tree levels fixed', 'levels'],
  ['C · Crown views fixed', 'views'],
  ['D · Grass fixed', 'grass'],
].map(([label, lock], i) => ({
  ...cases[3],
  label,
  lock,
  expectMesh: lock !== 'levels',
  reuse: i > 0,
}));

// Only used at HUD refresh and pass end. Include the whole interval of a
// hitch even if it lasted longer than the half-second rolling FPS window.
export function liveSummary(samples) {
  let elapsed = 0,
    recent = 0,
    worst = 0,
    levels = 0,
    views = 0,
    large = 0,
    grassUpdates = 0,
    grassBands = 0,
    peakBladeDelta = 0,
    peakLarge = 0;
  for (let i = samples.length - 1; i >= 0; i--) {
    const s = samples[i];
    if (elapsed < 500) {
      elapsed += s.interval;
      recent++;
    }
    worst = Math.max(worst, s.interval);
    if (s.changes) {
      levels += s.changes.levels;
      views += s.changes.views;
      large += s.changes.large;
      peakLarge = Math.max(peakLarge, s.changes.large);
    }
    if (s.grassUpdate) grassUpdates++;
    grassBands += s.grassBands ?? 0;
    if (i && s.blades != null)
      peakBladeDelta = Math.max(peakBladeDelta, Math.abs(s.blades - samples[i - 1].blades));
  }
  return {
    recentFPS: elapsed ? (1000 * recent) / elapsed : null,
    worst,
    levels,
    views,
    large,
    peakLarge,
    grassUpdates,
    grassBands,
    peakBladeDelta,
  };
}
export function percentile(values, fraction) {
  if (!values.length) return null;
  return values.slice().sort((a, b) => a - b)[Math.max(0, Math.ceil(fraction * values.length) - 1)];
}
export function summarize(samples, task = {}) {
  if (!samples.length) throw Error('No complete frames');
  const intervals = samples.map((s) => s.interval);
  const elapsed = intervals.reduce((a, b) => a + b, 0);
  const p = (key, q) =>
    percentile(
      samples.map((s) => s[key]),
      q,
    );
  const peak = (key) => samples.reduce((m, s) => Math.max(m, s[key] ?? 0), 0);
  const slowest = samples.reduce((a, b) => (a.interval >= b.interval ? a : b));
  const stream = samples.findLast((s) => s.stream)?.stream;
  const startOf = (frame) =>
    elapsed - samples.slice(samples.indexOf(frame)).reduce((n, s) => n + s.interval, 0);
  const firstMesh = samples.find((s) => s.mesh);
  return {
    ...liveSummary(samples),
    missedMesh: !!task.expectMesh && !firstMesh,
    firstMeshMs: firstMesh ? startOf(firstMesh) : null,
    worstAt: startOf(slowest),
    worstUpdate: slowest.update,
    worstDraw: slowest.submit,
    maxCPU: peak('cpu'),
    meshFrames: samples.filter((s) => s.mesh).length,
    waiting: samples.filter((s) => s.waiting).length,
    promoted: [...new Set(samples.map((s) => s.promoted).filter(Boolean))],
    stream,
    frames: samples.length,
    elapsed,
    fps: (1000 * samples.length) / elapsed,
    p50: percentile(intervals, 0.5),
    p95: percentile(intervals, 0.95),
    p99: percentile(intervals, 0.99),
    slow: intervals.filter((v) => v > 50).length,
    update: p('update', 0.5),
    submit: p('submit', 0.5),
    cpu95: p('cpu', 0.95),
    calls: peak('calls'),
    triangles: peak('triangles'),
    visible: peak('visible'),
    blades: peak('blades'),
    mesh: peak('mesh'),
    slices: peak('slices'),
    far: peak('far'),
    detail: peak('detail'),
    canopy: samples.some((s) => s.canopy)
      ? {
          leaves: Math.max(...samples.map((s) => s.canopy?.leaves ?? 0)),
          blocks: Math.max(...samples.map((s) => s.canopy?.blocks ?? 0)),
          changed: samples.reduce((n, s) => n + (s.canopy?.changed ?? 0), 0),
          backend: [...new Set(samples.map((s) => s.canopy?.backend).filter(Boolean))].join('/'),
          ratio:
            samples.reduce((n, s) => n + (s.canopy?.leafTris ?? 0), 0) /
            Math.max(
              1,
              samples.reduce((n, s) => n + (s.canopy?.referenceTris ?? 0), 0),
            ),
        }
      : null,
  };
}
export function report(device, rows, status, replay = false, study = '') {
  const f = (n) => n.toFixed(1);
  const walk = replay === 'canopy';
  return [
    'Zborov Asset Lab v2 · ' +
      (study ? 'rendering profiles 1' : walk ? 'orchard walk 1' : replay ? 'orchard LOD comparison 1' : 'benchmark 2') +
      ' · ' +
      status,
    device,
    study
      ? study + ' · fixed orbit, wind off, no simulation · ' + sampleMs + ' ms playback. Browser intervals include stalls.'
      : walk
      ? '50 trees, fixed grass, no wind, clear 15:30. Same 6 s path. Leaf triangle percentage uses full blades for the same visible blocks at each sampled pose.'
      : replay
        ? 'Orchard, 50 trees, grass 100%, no wind, clear 15:30. Same 4.8 s orbit + 1.2 s hold. Each lock is independent.'
        : 'Auto LOD, trees/grass 100%, wind 27%, clear 15:30. ' +
          warmupMs +
          ' ms warm-up + ' +
          sampleMs +
          ' ms measured per pass.',
    'Times in ms. CPU = update + render submission, not GPU execution. Counts are peaks. Memory estimates exclude render targets and driver overhead.',
    'Switches count trees inside the camera view on consecutive frames. Large means estimated height ≥10% of the view. Grass counts cover the streamed area. Events may be occluded.',
    ...rows.map((r) =>
      [
        r.label + ' ' + r.width + 'x' + r.height,
        f(r.fps) + ' FPS',
        r.frames + ' frames in ' + Math.round(r.elapsed),
        'frame p50/p95/p99/max ' +
          [r.p50, r.p95, r.p99, r.worst].map(f).join('/') +
          ' at ' +
          Math.round(r.worstAt),
        '>50ms ' + r.slow,
        'CPU p50 update/draw ' + f(r.update) + '/' + f(r.submit) + ' p95 total ' + f(r.cpu95),
        'worst-frame CPU update/draw ' +
          f(r.worstUpdate) +
          '/' +
          f(r.worstDraw) +
          ' peak CPU ' +
          f(r.maxCPU),
        'first ' + (r.reused ? 'reused' : Math.round(r.load)),
        r.effective,
        study ? 'warm-up ' + Math.round(r.warm) : '',
        r.warning,
        r.calls + ' calls',
        r.triangles + ' tris',
        r.canopy
          ? r.canopy.leaves +
            ' leaves · ' +
            r.canopy.blocks +
            ' blocks · ' +
            r.canopy.backend +
            ' · ' +
            r.canopy.changed +
            ' block detail changes · ' +
            f(100 * r.canopy.ratio) +
            '% of full leaf triangles'
          : '',
        '~' + r.memory + ' MiB',
        r.visible
          ? 'visible ' +
            r.visible +
            ' (mesh/slices/far ' +
            [r.mesh, r.slices, r.far].join('/') +
            ')'
          : '',
        r.missedMesh ? 'MISSED 3D TREE' : '',
        r.stream
          ? [
              'tree ' + r.stream.mode,
              r.stream.pending
                ? 'pending ' + r.stream.pending
                : 'prepared ' + (r.stream.form ?? 'none'),
              'build/install/max map upload ' +
                [r.stream.buildMs, r.stream.installMs, r.stream.uploadMs].map(f).join('/'),
              'promoted ' + (r.promoted.join(',') || 'none'),
              'mesh frames ' +
                r.meshFrames +
                (r.firstMeshMs == null ? '' : ' from ' + Math.round(r.firstMeshMs)),
              'waiting ' + r.waiting,
            ].join(' · ')
          : '',
        r.visible
          ? 'tree switches level/view ' +
            r.levels +
            '/' +
            r.views +
            ' · large ' +
            r.large +
            ' (peak/frame ' +
            r.peakLarge +
            ')'
          : '',
        r.grassUpdates || r.grassBands || (r.visible && r.blades)
          ? 'grass updates/band switches ' +
            r.grassUpdates +
            '/' +
            r.grassBands +
            ' · max blade count change ' +
            r.peakBladeDelta
          : '',
        r.blades ? r.blades + ' blades' : '',
        r.detail ? r.detail + ' detailed leaf/shoot instances' : '',
      ]
        .filter(Boolean)
        .join(' | '),
    ),
  ].join('\n');
}

// Invoke writeText synchronously within the user gesture (required by Safari).
// If clipboard access is unavailable, expose and select the exact same report.
export async function copyReport(textarea, details, clipboard) {
  try {
    await clipboard.writeText(textarea.value);
    return true;
  } catch {
    details.open = true;
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    return false;
  }
}
