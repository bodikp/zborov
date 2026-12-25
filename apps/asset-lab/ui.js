const paths = {
  cube: 'M12 2 3 7v10l9 5 9-5V7L12 2Zm-9 5 9 5 9-5m-9 5v10M7.5 4.5l9 5',
  land: 'M2 19 9 6l4 7 3-5 6 11H2Zm6-10 2 1 1-1M17 2a1.8 1.8 0 1 0 .01 3.6A1.8 1.8 0 0 0 17 2',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  pulse: 'M2 12h5l3-9 4 18 3-9h5',
  full: 'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
  exit: 'M9 3v6H3M21 9h-6V3M15 21v-6h6M3 15h6v6',
  close: 'M6 6l12 12M6 18 18 6',
  list: 'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
  search: 'M10.5 3a7.5 7.5 0 1 0 .01 15 7.5 7.5 0 0 0-.01-15M16 16l5 5',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
  reset: 'M3 10a9 9 0 1 1 2 8M3 4v6h6',
  rotate: 'M15 15l-4 3 4 3M11 18c6 0 11-2.5 11-6S17 6 12 6 2 8.5 2 12c0 1.6 2 3.5 5 4.5',
  sliders:
    'M3 7h4m5 0h9M3 17h9m5 0h4M9 4.5a2.5 2.5 0 1 0 .01 5 2.5 2.5 0 0 0-.01-5M15 14.5a2.5 2.5 0 1 0 .01 5 2.5 2.5 0 0 0-.01-5',
  photo: 'M3 4h18v16H3zM3 17l5-5 3 3 4-4 6 6M8 7a1.3 1.3 0 1 0 .01 2.6A1.3 1.3 0 0 0 8 7',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15',
  up: 'M6 14l6-6 6 6',
  down: 'M6 10l6 6 6-6',
  tree: 'M12 21V10m0 5-3-3m3 1 3-4M7 17a4.5 4.5 0 0 1-2-8 7 7 0 0 1 14 0 4.5 4.5 0 0 1-2 8H7Z',
  leaf: 'M6 17C-1 5 16 7 20 3c0 12-3 18-14 14Zm-3 4L15 10',
  bark: 'M5 3l2 6-2 4 1 8M10 3l1 5-2 6 2 7M15 3l-1 7 2 3-1 8m4-18-1 6 2 4-1 8',
  branch: 'M4 21 19 4M7 17l10-1M11 13l-1-7m4 4 6-1M7 17l-3-5',
  blade: 'M3 21h18M8 21Q8 13 2 9q6 1 8 7 0-8-2-13 6 5 5 13 2-7 9-10-6 7-6 15',
  seeds: 'M5 21 4 11m8 10V3m6 18 1-10M8 5l4 4 4-4m-8 4 4 4 4-4M3 6l1 3 2-3M17 7l2 3 2-3',
  yard: 'M2 21h20M6 21V9m12 12V9M2 12l10-9 10 9M10 20v-6h4v6',
  grove: 'M7 21v-4H2L7 5l4 8m6 8v-5h-6l6-14 6 14h-6',
  street: 'M4 22 10 3m10 19L14 3m-2 3v3m0 4v5',
  river: 'M3 4q5-4 9 0t9 0M3 10q5-4 9 0t9 0M3 16q5-4 9 0t9 0M3 21q5-4 9 0t9 0',
  forest: 'M3 21V6h3v3h3V6h3v3h3V6h3v15H3Zm5 0v-6a2.5 2.5 0 1 1 5 0v6',
};
export const visitorURL='https://zborov.bodikp.chatgpt.site/';
for (const link of document.querySelectorAll('a.visitor'))link.href=visitorURL;
export const $ = (id) => document.getElementById(id);
export const icon = (type) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[type] + '"/></svg>';
for (const el of document.querySelectorAll('[data-icon]'))
  el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon));
export function segments(id, values, chosen, select) {
  const root = $(id);
  root.replaceChildren();
  for (const [key, label, symbol] of values) {
    const b = document.createElement('button');
    b.setAttribute('aria-pressed', String(chosen === key));
    b.dataset.value = key;
    if (symbol) b.innerHTML = icon(symbol);
    b.append(label);
    b.onclick = () => select(key);
    root.append(b);
  }
}
export function press(id, value) {
  for (const b of $(id).children) b.setAttribute('aria-pressed', String(b.dataset.value === value));
}
export function pairs(id, entries) {
  $(id).innerHTML = entries
    .map(([name, val]) => '<div class="pair"><span>' + name + '</span><b>' + val + '</b></div>')
    .join('');
}
export const fmt = (n) => Math.round(n).toLocaleString('en-US');
export const compact = (n) =>
  n >= 1e6 ? (n / 1e6).toFixed(2) + ' M' : n >= 1e4 ? Math.round(n / 1e3) + ' K' : fmt(n);
let timer;
export function toast(message) {
  $('toast').textContent = message;
  $('toast').hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => {
    $('toast').hidden = true;
  }, 4300);
}
export function fullscreen(onChange) {
  const app = $('app');
  let fallback = false;
  const native = () => document.fullscreenElement || document.webkitFullscreenElement;
  function refresh() {
    const on = !!native() || fallback;
    if (on === app.classList.contains('immersive')) return;
    app.classList.toggle('immersive', on);
    onChange(on);
    $(on ? 'leave' : 'full').focus({ preventScroll: true });
  }
  async function toggle() {
    if (native()) {
      try {
        await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } catch {
        toast('Press Esc to exit fullscreen.');
      }
    } else if (fallback) fallback = false;
    else {
      const start = app.requestFullscreen || app.webkitRequestFullscreen;
      try {
        if (!start || document.fullscreenEnabled === false) fallback = true;
        else await start.call(app);
      } catch {
        fallback = true;
      }
      if (fallback) toast('Expanded to fill this tab. Browser fullscreen is unavailable here.');
    }
    refresh();
  }
  for (const event of ['fullscreenchange', 'webkitfullscreenchange'])
    document.addEventListener(event, refresh);
  $('full').onclick = $('leave').onclick = toggle;
  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.metaKey || e.altKey || e.ctrlKey || e.target.matches('input[type=search]'))
      return;
    if (e.code === 'KeyF' || (e.key === 'Escape' && fallback)) {
      e.preventDefault();
      toggle();
    }
  });
}
