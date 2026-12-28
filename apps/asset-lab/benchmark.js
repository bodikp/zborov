import { profiles } from './rendering.js';
import { $, compact, fmt } from './ui.js';
import {
  cases,
  profileCases, plantingCases,
  equivalentProfiles,
  replays,
  canopyWalks,
  replayMs,
  liveSummary,
  warmupMs,
  sampleMs,
  summarize,
  percentile,
  report,
  copyReport,
} from './measurements.js';

function platform() {
  const ua = navigator.userAgent;
  const tablet = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const os = tablet
    ? 'iPad'
    : /iPhone/.test(ua)
      ? 'iPhone'
      : /Android/.test(ua)
        ? 'Android'
        : /Macintosh/.test(ua)
          ? 'Mac'
          : /Windows/.test(ua)
            ? 'Windows'
            : 'Other';
  const browser = ua.match(/(Edg(?:iOS)?|FxiOS|CriOS|Firefox|Chrome)\/(\d+)/);
  const name = browser
    ? browser[1] + ' ' + browser[2]
    : /Safari/.test(ua)
      ? 'Safari ' + (ua.match(/Version\/(\d+)/)?.[1] ?? '')
      : 'Browser';
  const version = ua.match(/(?:iPhone OS|CPU OS) (\d+_\d+)/)?.[1]?.replace('_', '.');
  return os + (version ? ' ' + version : '') + ' · ' + name;
}
const next = () => new Promise((r) => requestAnimationFrame(r));
function paintStats(samples) {
  const s = samples.at(-1);
  if (!s) return;
  const stats = liveSummary(samples);
  $('liveFps').textContent = stats.recentFPS.toFixed(1) + ' FPS';
  $('liveMax').textContent = 'Max ' + Math.round(stats.worst) + ' ms';
  $('liveMax').classList.toggle('slow', stats.worst > 50);
  $('liveDraw').textContent = compact(s.triangles) + ' tris · ' + s.calls + ' calls';
  const detail = [];
  if (s.visible != null) {
    if (s.canopy)
      detail.push(fmt(s.mesh) + ' trees', compact(s.canopy.leaves) + ' leaves', s.canopy.backend);
    else detail.push(fmt(s.mesh) + ' mesh', fmt(s.slices) + ' slices', fmt(s.far) + ' far');
    $('liveSwitches').textContent =
      'Switches · ' +
      fmt(stats.levels) +
      ' level · ' +
      fmt(stats.views) +
      ' view · ' +
      fmt(stats.grassBands) +
      ' grass';
    if (s.canopy)
      $('liveSwitches').textContent =
        'Leaf triangles · ' +
        ((100 * s.canopy.leafTris) / Math.max(1, s.canopy.referenceTris)).toFixed(1) +
        '% of full · ' +
        fmt(s.canopy.changed) +
        ' blocks changed this frame';
  } else if (s.blades == null) detail.push(fmt(s.detail) + ' detailed leaves / shoots');
  if (s.blades != null) detail.push(fmt(s.blades) + ' blades');
  if (s.waiting) detail.push('loading mesh');
  $('liveDetail').textContent = detail.join(' · ');
  $('liveSwitches').hidden = s.visible == null;
  $('liveStats').hidden = false;
}

export function benchmark(driver) {
  const app = $('app'),
    dialog = $('suiteDialog'),
    overlay = $('testOverlay');
  let running = false,
    stopped = '',
    phase = null,
    replay = false,
    openedByLink = false;
  let walk = false, profiling = false, passes = [], study = '';
  for (const name of profiles)
    $('profileChoice').add(new Option(name[0].toUpperCase() + name.slice(1), name));
  function mode(compare) {
    profiling = compare === 'profiles';
    replay = !profiling && compare;
    $('profileOptions').hidden = !profiling;
    $('profileSuite').hidden = profiling;
    $('suiteKind').textContent = 'Zborov · Rendering profiles';
    walk = compare === 'canopy';
    $('walkSuite').hidden = walk || !!driver.cpu;
    if (!profiling) $('suiteKind').textContent =
      'Zborov · ' + (walk ? 'Orchard walk' : replay ? 'Orchard LOD' : 'Device benchmark');
    $('otherSuite').textContent = replay
      ? 'Compare device performance →'
      : 'Compare LOD in the orchard →';
    $('passHeading').textContent = profiling ? 'Profile' : replay ? 'Pass' : 'Scene';
    $('p95Heading').textContent = walk ? 'p95 ms' : replay ? 'Level' : 'p95 ms';
    $('maxHeading').textContent = walk ? 'Tree swaps' : replay ? 'View' : 'Max ms';
    $('grassHeading').hidden = !replay || walk;
  }
  const close = () => {
    if (dialog.open) dialog.close();
    if (openedByLink) {
      openedByLink = false;
      driver.link();
    }
    $('suite').focus({ preventScroll: true });
  };
  function ready(compare = false) {
    if (running) return;
    mode(compare);
    openedByLink = true;
    $('suiteTitle').textContent = replay ? 'What makes the trees jump?' : 'Compare your devices';
    $('suiteIntro').textContent = replay
      ? 'Watch the same orchard path four times with wind off. A runs normally. B holds tree detail fixed, C holds the crown views fixed and D holds the grass fixed. Look for the pass where the distracting change disappears.'
      : 'One run tests two trees, a meadow and three landscapes. The valley runs again at this screen’s size. Keep the tab visible for about 40 seconds. Results stay on this device until you share them.';
    $('repeatSuite').textContent = replay ? 'Run LOD comparison' : 'Run benchmark';
    $('repeatSuite').disabled = (walk || profiling) && !!driver.cpu;
    if (profiling) {
      $('suiteTitle').textContent = 'Compare rendering profiles';
      $('suiteIntro').textContent = driver.cpu
        ? 'WebGL 2 is required to compare rendering profiles.'
        : 'Vegetation runs six eye-level orbits with wind off. Choose one profile for six passes or all three for 18. Each pass uses the visitor’s pixel budget at your current window size. Keep this tab visible.';
    }
    if (walk) {
      $('suiteTitle').textContent = 'Walk beneath the trees';
      $('suiteIntro').textContent = driver.cpu
        ? 'The 3D leaf comparison needs WebGL 2. Open the garden or orchard for a reduced CPU preview.'
        : 'Watch the same path through 50 fruit trees with wind off. Classic uses crown images. Cluster keeps every leaf and varies its shape detail. Reference draws full blades at all distances and may run slowly.';
      $('repeatSuite').textContent = 'Run all three passes';
    }
    $('suiteDetails').hidden =
      $('suiteTable').hidden =
      $('copySuite').hidden =
      $('suiteReport').hidden =
        true;
    $('suiteNote').textContent = '';
    if (!dialog.open) dialog.showModal();
    $('repeatSuite').focus({ preventScroll: true });
  }
  function stop(reason) {
    if (running && !stopped) stopped = reason;
  }
  function check() {
    if (stopped) throw new Error(stopped);
    if (driver.lost()) throw new Error('Rendering context lost');
    if (document.hidden) throw new Error('Tab was hidden');
  }
  function paintProgress(i, percent, caption) {
    $('testStep').textContent = caption;
    $('testBar').value = (i + percent) / passes.length;
  }
  function complete(device, rows, status) {
    $('suiteTitle').textContent =
      rows.length === passes.length
        ? replay
          ? 'LOD comparison complete'
          : 'Benchmark complete'
        : 'Benchmark stopped';
    $('suiteIntro').textContent =
      rows.length === passes.length
        ? replay
          ? 'Which pass looked smoothest? The table counts tree detail changes, crown view changes and grass tiles switching detail bands. Copy the report and include the pass letter in your message.'
          : 'Copy this report into the chat. It includes the device class, browser, frame times, resolution and scene counts.'
        : 'The run ended early. ' + status + '.';
    $('suiteTable').hidden = $('copySuite').hidden = $('suiteReport').hidden = !rows.length;
    $('suiteRows').replaceChildren();
    for (const row of rows) {
      const tr = document.createElement('tr');
      for (const value of [
        row.label + (profiling ? ' · ' + row.width + '×' + row.height : '') + (row.missedMesh ? ' *' : ''),
        row.fps.toFixed(1),
        ...(walk
          ? [row.p95.toFixed(1), fmt(row.levels + row.views)]
          : replay
            ? [fmt(row.levels), fmt(row.views), fmt(row.grassBands)]
            : [row.p95.toFixed(1), row.worst.toFixed(1)]),
      ]) {
        const td = document.createElement('td');
        td.textContent = value;
        tr.append(td);
      }
      $('suiteRows').append(tr);
    }
    $('suiteNote').textContent = rows.length
      ? driver.cpu
        ? 'CPU preview · WebGL 2 unavailable'
        : replay
          ? 'Each lock changes only one setting. Some switches happen behind other trees.'
          : 'Max shows the longest frame, including isolated pauses.'
      : '';
    if (rows.some((r) => r.missedMesh))
      $('suiteNote').textContent +=
        ' · * The full tree never appeared. Compare FPS only with runs that showed the same detail.';
    if (profiling && rows.length) {
      const shared = equivalentProfiles(rows);
      $('suiteNote').textContent = [study,
        ...shared.map(pair => pair + ' used identical settings.'),
        ...rows.filter(row => row.warning).map(row => row.label + ' · ' + row.warning),
      ].join(' · ');
      if (status === 'complete') $('suiteIntro').textContent =
        'Compare browser frame intervals. The report includes startup, median, stalls, memory and the effective settings for each pass.';
    }
    $('suiteReport').value = report(device, rows, status, replay, study);
    if (walk && rows.length === passes.length) {
      $('suiteTitle').textContent = 'Orchard walk complete';
      $('suiteIntro').textContent =
        'Look for changes in silhouette as you pass the apple tree. Tree swaps count changes of whole-tree detail or crown image. The report also counts smaller changes inside the canopy.';
      $('suiteNote').textContent =
        'Cluster submitted ' +
        (100 * rows[1].canopy.ratio).toFixed(1) +
        '% of full leaf triangles at the same camera positions.';
    }
    if (rows.some((r) => r.frames < 20))
      $('suiteNote').textContent +=
        ' · Some passes had fewer than 20 frames. Treat their percentiles as approximate.';
    $('suiteDetails').open = false;
    $('suiteDetails').hidden = !rows.length;
    $('repeatSuite').textContent = 'Run again';
    $('copySuite').textContent = 'Copy results';
    if (!dialog.open) dialog.showModal();
    $(rows.length ? 'copySuite' : 'repeatSuite').focus({ preventScroll: true });
  }
  async function run() {
    if (running) return;
    if (dialog.open) dialog.close();
    running = true;
    stopped = '';
    phase = null;
    const rows = [];
    const choice = $('profileChoice').value;
    study = profiling ? [$('profileScene'), $('profileLight')].map(s => s.selectedOptions[0].text).join(' · ') : '';
    const set = choice === 'all' ? profiles : [choice];
    const subject = $('profileScene').value;
    const light = $('profileLight').selectedIndex;
    passes = profiling
      ? subject === 'vegetation' ? plantingCases(driver.plantingStudies, light, set)
        : profileCases(subject, light, set)
      : walk ? canopyWalks : replay ? replays : cases;
    const initialDPR = devicePixelRatio;
    const duration = replay ? replayMs : sampleMs;
    const original = driver.capture();
    const dims = [app.clientWidth, app.clientHeight];
    const width = driver.cpu ? 640 : 1280,
      height = driver.cpu ? 360 : 720;
    const description = [
      platform(),
      driver.mode(),
      dims.join('x') + ' CSS px',
      'DPR ' + devicePixelRatio.toFixed(2),
    ];
    const revision = document.querySelector('meta[name=revision]')?.content;
    description.push(revision ? 'build ' + revision.slice(0, 9) : 'local build');
    let status = 'complete';
    app.classList.add('testing');
    document.querySelector('main').inert = true;
    overlay.hidden = false;
    $('liveStats').hidden = true;
    $('testLabel').textContent = 'Checking display timing';
    paintProgress(0, 0, 'Preparing');
    $('stopSuite').focus({ preventScroll: true });
    try {
      if (!driver.supported()) throw new Error('No renderer available');
      const idle = [];
      let start = await next(),
        last = start;
      do {
        const now = await next();
        check();
        if (now > last) idle.push(now - last);
        last = now;
      } while (last - start < 650 || idle.length < 2);
      description.push('idle rAF ' + (1000 / percentile(idle, 0.5)).toFixed(1) + ' Hz');
      for (const [index, task] of passes.entries()) {
        check();
        phase = { ...task, width, height };
        $('testLabel').textContent = index + 1 + ' / ' + passes.length + '   ' + task.label;
        $('liveStats').hidden = true;
        paintProgress(index, 0, 'Loading');
        await next();
        const t0 = performance.now();
        const path = await driver.prepare(phase);
        check();
        const warm = await next();
        path.render(warm, 0);
        const load = performance.now() - t0;
        paintProgress(index, 0.06, 'Warming up');
        let now = warm;
        // The fixed device baseline retains its original warm-up.
        while (now - warm < warmupMs || ((profiling || replay) && path.preparing() && now - warm < 9000)) {
          now = await next();
          check();
          path.render(now, 0);
        }
        paintProgress(index, 0.2, replay ? 'Orchard · wind off' : 'Measuring');
        const warmTime = now - warm;
        const samples = [];
        start = await next();
        last = start;
        let metrics = path.render(start, 0),
          stamp = 0;
        do {
          now = await next();
          check();
          if (app.clientWidth !== dims[0] || app.clientHeight !== dims[1] || initialDPR !== devicePixelRatio)
            throw new Error('Window size changed');
          if (now > last) samples.push({ ...metrics, interval: now - last });
          last = now;
          const u = Math.min(1, (now - start) / duration);
          if (now - stamp >= 250 || u === 1) {
            paintProgress(index, 0.2 + 0.8 * u, replay ? 'Orchard · wind off' : 'Measuring');
            paintStats(samples);
            stamp = now;
          }
          if (u === 1) break;
          metrics = path.render(now, u);
        } while (true);
        const row = {
          ...summarize(samples, task),
          label: task.label, scene: task.id,
          load, warm: warmTime,
          effective: metrics?.effective,
          warning: profiling ? [
            path.preparing() || samples.some(s => s.waiting) ? 'streaming during playback' : '',
            !metrics?.post ? 'direct output fallback' : '',
            metrics?.reduced ? 'software rendering' : '',
          ].filter(Boolean).join(', ') : '',
          reused: task.device || task.reuse,
          width: path.width,
          height: path.height,
          memory: driver.memory(),
        };
        rows.push(row);
        // Show a late hitch before the next scene replaces the overlay.
        await next();
        check();
      }
    } catch (e) {
      status = e.message || 'Interrupted';
    } finally {
      running = false;
      phase = null;
      overlay.hidden = true;
      app.classList.remove('testing');
      document.querySelector('main').inert = false;
      complete(description.join(' · '), rows, status);
      await driver.restore(original);
    }
  }
  $('stopSuite').onclick = () => stop('Cancelled');
  $('otherSuite').onclick = () => {
    history.replaceState(null, '', replay ? '#benchmark' : '#lod');
    ready(!replay);
  };
  $('profileSuite').onclick = () => {
    history.replaceState(null, '', '#profiles');
    ready('profiles');
  };
  $('walkSuite').onclick = () => {
    history.replaceState(null, '', '#canopy');
    ready('canopy');
  };
  $('repeatSuite').onclick = run;
  $('closeSuite').onclick = close;
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  $('copySuite').onclick = async () => {
    const report = $('suiteReport');
    if (await copyReport(report, $('suiteDetails'), navigator.clipboard)) {
      $('copySuite').textContent = 'Copied ✓';
    } else {
      $('suiteNote').textContent = 'The report is selected. Use Copy to put it on the clipboard.';
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop('Tab was hidden');
  });
  document.addEventListener(
    'keydown',
    (e) => {
      if (running && e.key === 'Escape') stop('Cancelled');
      if ((running || dialog.open) && e.key !== 'Tab') e.stopImmediatePropagation();
    },
    true,
  );
  return {
    ready,
    get running() {
      return running;
    },
    get phase() {
      return phase;
    },
    get linked() {
      return openedByLink;
    },
  };
}
