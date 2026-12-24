// Same route and simulation settings for every device. Only the last pass
// uses the viewer's normal drawing buffer budget and the device aspect ratio.
export const cases = [
  { label: 'Oak canopy', id: 'oak', category: 'trees', view: 'tree', arc: 1.86 },
  { label: 'Cherry leaf', id: 'cherry', category: 'trees', view: 'leaf', arc: 0.39 },
  { label: 'Meadow in wind', id: 'meadow', category: 'ground', view: 'patch', arc: 1.62 },
  { label: 'Orchard · 50 trees', id: 'orchard', category: 'scenes', view: 'orbit', arc: 0.43 },
  { label: 'Forest · 5,000 trees', id: 'forest', category: 'scenes', view: 'orbit', arc: 0.31 },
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
export function percentile(values, fraction) {
  if (!values.length) return null;
  return values.slice().sort((a, b) => a - b)[Math.max(0, Math.ceil(fraction * values.length) - 1)];
}
export function summarize(samples) {
  if (!samples.length) throw Error('No complete frames');
  const intervals = samples.map((s) => s.interval);
  const elapsed = intervals.reduce((a, b) => a + b, 0);
  const p = (key, q) =>
    percentile(
      samples.map((s) => s[key]),
      q,
    );
  const peak = (key) => samples.reduce((m, s) => Math.max(m, s[key] ?? 0), 0);
  return {
    frames: samples.length,
    elapsed,
    fps: (1000 * samples.length) / elapsed,
    p50: percentile(intervals, 0.5),
    p95: percentile(intervals, 0.95),
    p99: percentile(intervals, 0.99),
    worst: peak('interval'),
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
  };
}
export function report(device, rows, status) {
  const f = (n) => n.toFixed(1);
  return [
    'Zborov Asset Lab v2 · benchmark 1 · ' + status,
    device,
    'Auto LOD, trees/grass 100%, wind 27%, clear 15:30. ' +
      warmupMs +
      ' ms warm-up + ' +
      sampleMs +
      ' ms measured per pass.',
    'Times in ms. CPU = update + render submission, not GPU execution. Counts are peaks. Memory estimates exclude render targets and driver overhead.',
    ...rows.map((r) =>
      [
        r.label + ' ' + r.width + 'x' + r.height,
        f(r.fps) + ' FPS',
        r.frames + ' frames in ' + Math.round(r.elapsed),
        'frame p50/p95/p99/max ' + [r.p50, r.p95, r.p99, r.worst].map(f).join('/'),
        '>50ms ' + r.slow,
        'CPU p50 update/draw ' + f(r.update) + '/' + f(r.submit) + ' p95 total ' + f(r.cpu95),
        'first ' + (r.reused ? 'reused' : Math.round(r.load)),
        r.calls + ' calls',
        r.triangles + ' tris',
        '~' + r.memory + ' MiB',
        r.visible
          ? 'visible ' +
            r.visible +
            ' (mesh/slices/far ' +
            [r.mesh, r.slices, r.far].join('/') +
            ')'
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
