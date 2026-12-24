import { $ } from './ui.js';
import {
  cases,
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
export function benchmark(driver) {
  const app = $('app'),
    dialog = $('suiteDialog'),
    overlay = $('testOverlay');
  let running = false,
    stopped = '',
    phase = null,
    openedByLink = false;
  const close = () => {
    if (dialog.open) dialog.close();
    if (openedByLink) {
      openedByLink = false;
      driver.link();
    }
    $('suite').focus({ preventScroll: true });
  };
  function ready() {
    openedByLink = true;
    $('suiteTitle').textContent = 'Compare your devices';
    $('suiteIntro').textContent =
      'One run tests two trees, a meadow and three landscapes. The valley runs again at this screen’s size. Keep the tab visible for about 40 seconds. Results stay on this device until you share them.';
    $('repeatSuite').textContent = 'Run benchmark';
    $('suiteDetails').hidden =
      $('suiteTable').hidden =
      $('copySuite').hidden =
      $('suiteReport').hidden =
        true;
    $('suiteNote').textContent = '';
    if (!dialog.open) dialog.showModal();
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
    $('testBar').value = (i + percent) / cases.length;
  }
  function complete(device, rows, status) {
    $('suiteTitle').textContent =
      rows.length === cases.length ? 'Benchmark complete' : 'Benchmark stopped';
    $('suiteIntro').textContent =
      rows.length === cases.length
        ? 'Copy this report into the chat. It includes the device class, browser, frame times, resolution and scene counts.'
        : 'The run ended early. ' + status + '.';
    $('suiteTable').hidden = $('copySuite').hidden = $('suiteReport').hidden = !rows.length;
    $('suiteRows').replaceChildren();
    for (const row of rows) {
      const tr = document.createElement('tr');
      for (const value of [row.label, row.fps.toFixed(1), row.p95.toFixed(1)]) {
        const td = document.createElement('td');
        td.textContent = value;
        tr.append(td);
      }
      $('suiteRows').append(tr);
    }
    $('suiteNote').textContent = rows.length
      ? driver.cpu
        ? 'CPU preview · WebGL 2 unavailable'
        : 'Higher FPS and lower p95 frame times are better.'
      : '';
    $('suiteReport').value = report(device, rows, status);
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
    if (revision) description.push('build ' + revision.slice(0, 9));
    let status = 'complete';
    app.classList.add('testing');
    document.querySelector('main').inert = true;
    overlay.hidden = false;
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
      for (const [index, task] of cases.entries()) {
        check();
        phase = { ...task, width, height };
        $('testLabel').textContent = index + 1 + ' / ' + cases.length + '   ' + task.label;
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
        while (now - warm < warmupMs) {
          now = await next();
          check();
          path.render(now, 0);
        }
        const samples = [];
        start = await next();
        last = start;
        let metrics = path.render(start, 0),
          stamp = 0;
        do {
          now = await next();
          check();
          if (app.clientWidth !== dims[0] || app.clientHeight !== dims[1])
            throw new Error('Window size changed');
          if (now > last) samples.push({ ...metrics, interval: now - last });
          last = now;
          const u = Math.min(1, (now - start) / sampleMs);
          if (now - stamp > 250) {
            paintProgress(index, 0.2 + 0.8 * u, 'Measuring');
            stamp = now;
          }
          if (u === 1) break;
          metrics = path.render(now, u);
        } while (true);
        const row = {
          ...summarize(samples),
          label: task.label,
          load,
          reused: task.device,
          width: path.width,
          height: path.height,
          memory: driver.memory(),
        };
        rows.push(row);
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
  $('suite').onclick = $('repeatSuite').onclick = run;
  $('closeSuite').onclick = close;
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  $('copySuite').onclick = async () => {
    const report = $('suiteReport');
    if (await copyReport(report, $('suiteDetails'), navigator.clipboard)) {
      $('copySuite').textContent = 'Copied ✓';
      $('suiteNote').textContent = 'Paste the report into this chat.';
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
