import { $, segments, pairs, fmt } from './ui.js';
import { finishes, getFinish, span } from './assets/materials/catalog.js';
import { buildSurface } from './assets/materials/mesh.js';

export const materials = {
  id: 'materials', label: 'Materials', type: 'Material', entries: finishes,
  views: [['sample', 'Sample'], ['detail', 'Detail'], ['top', 'Top'], ['blend', 'Blend']],
};
const defaults = { seed: 17, wear: 65, wet: 0, width: 600, n: 1024 };
const seeds = [17, 53, 129];
const resolutions = [512, 1024, 2048];
const channels = ['lit','color','normal','roughness','ao','height','roots','edge'];
let settings, owner, neighbor, channel, low;
function reset() {
  settings = {...defaults};
  owner = neighbor = null;
  channel = 'lit';
  low = false;
}
reset();

export function readRecipe(entry, parts) {
  reset();
  if (!entry || !parts.length) return;
  const [side, width, seed, wear, wet, n, display, light] = parts;
  if (finishes.some(f => f.id === side && f.id !== entry.id && side !== 'kerb')) {
    owner = entry.id;
    neighbor = side;
  }
  if (seeds.includes(+seed)) settings.seed = +seed;
  if (resolutions.includes(+n)) settings.n = +n;
  for (const [key, value] of Object.entries({width, wear, wet})) {
    if (Number.isInteger(+value) && +value >= (key === 'width' ? 150 : 0)
      && +value <= (key === 'width' ? 1050 : 100)) settings[key] = +value;
  }
  if (channels.includes(display)) channel = display;
  low = light === 'low';
}
function partner(f) { return f.id === owner ? neighbor : f.neighbor }
export function recipe(f, view) {
  const side = view === 'blend' ? partner(f) : '-';
  const {width,seed,wear,wet,n} = settings;
  if (!low && channel === 'lit' && (side === '-' || side === f.neighbor)
    && Object.keys(defaults).every(k => settings[k] === defaults[k])) return '';
  return '/' + [side,width,seed,wear,wet,n,channel,low?'low':'day'].join('/');
}

export function materialControls(f, view, rebuild, refresh) {
  const blend = view === 'blend';
  $('mixControls').hidden = !blend;
  $('stripWidth').hidden = f.id === 'kerb';
  $('edgeChannel').disabled = !blend;
  if (!blend && channel === 'edge') channel = 'lit';
  const side = $('materialSide');
  side.replaceChildren(...finishes.filter(b => b !== f && b.id !== 'kerb')
    .map(b => new Option(b.en, b.id)));
  side.value = partner(f);
  side.onchange = () => { owner = f.id; neighbor = side.value; rebuild() };
  $('materialMap').value = channel;
  $('materialMap').onchange = e => { channel = e.target.value; refresh(channel) };
  segments('materialSeed', seeds.map((s,i) => [String(s), 'ABC'[i]]), String(settings.seed),
    s => { settings.seed = +s; rebuild() });
  segments('mapSize', resolutions.map((n,i) => [String(n), ['512','1K','2K'][i]]), String(settings.n),
    n => { settings.n = +n; rebuild() });
  const lightControls = () => segments('materialSun', [['day','Daylight'],['low','Low sun']],
    low ? 'low':'day', key => { low = key === 'low'; lightControls(); refresh(channel) });
  lightControls();
  for (const input of $('materialSettings').querySelectorAll('input')) {
    const key = input.dataset.key;
    input.value = settings[key];
    input.oninput = () => {
      input.parentNode.querySelector('output').value = key === 'width'
        ? (input.valueAsNumber/1000).toFixed(2)+' m' : input.value+'%';
    };
    input.oninput();
    input.onchange = () => { settings[key] = input.valueAsNumber; rebuild() };
  }
}
export function surfaceFacts(patch, f) {
  const {n, id, partner} = patch.tile;
  pairs('facts', [
    ['Sample', id === 'kerb' && !partner ? '15 × 120 cm' : '1.2 × 1.2 m'],
    ['Feature', f.scale],
    ['Texel', (span/n).toFixed(2)+' mm'],
    ...(patch.count ? [['Blades', fmt(patch.count)]] : []),
  ]);
}
export function surfaceLight(sun, sky, rim) {
  sun.position.set(-2, low ? .56 : 2.36, 1.4);
  sun.color.set(low ? 0xffd6a0 : 0xfff1db);
  sun.intensity = low ? 4.3 : 2.8;
  sky.intensity = low ? 1.03 : 1.53;
  rim.intensity = low ? .35 : .72;
}

function generate(id, options, signal) {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const worker = new Worker(new URL('./surface-worker.js',import.meta.url), {type:'module'});
    function done(tile, err) {
      worker.terminate();
      signal.removeEventListener('abort', abort);
      if (err) reject(err);
      else resolve(tile);
    }
    const abort = () => done(null, signal.reason);
    signal.addEventListener('abort', abort, {once:true});
    worker.onmessage = ({data}) => done(data.tile, data.error && Error(data.error));
    worker.onerror = e => done(null, Error(e.message || 'Material worker unavailable'));
    worker.postMessage({id, options});
  });
}
export async function materialPatch(f, view, signal, cpu) {
  const {n, seed, wear, wet, width} = settings;
  const options = {n, seed, wear: wear/100, wet: wet/100, width: f.id === 'kerb' ? .125 : width/span,
    partner: view === 'blend' ? partner(f) : null};
  let tile;
  try { tile = await generate(f.id, options, signal) }
  catch (error) {
    signal.throwIfAborted();
    // Browsers without module workers still get identical maps.
    const {makeTile} = await import('./assets/materials/tile.js');
    signal.throwIfAborted();
    tile = makeTile(f.id, options);
  }
  signal.throwIfAborted();
  const patch = buildSurface(tile, {cpu});
  patch.channel(channel);
  return patch;
}
export function surfaceFrame(patch, view, camera, orbit) {
  const top = view === 'top', detail = view === 'detail';
  const {id} = patch.tile;
  const phase = getFinish(id).phase;
  const upright = phase === 1 || phase === 2;
  const y = channel === 'lit' && patch.count ? Math.min(.18, patch.height * .26) : 0;
  orbit.maxDistance = 15;
  orbit.maxPolarAngle = 1.52;
  orbit.target.set(detail && id === 'track' ? .22 : 0, y, 0);
  const d = detail ? (id === 'kerb' ? .28 : .51)
    : top ? Math.max(3.23, 2.56/camera.aspect)
    : Math.max(3.26, 3.45/camera.aspect);
  // Face wall and timber samples almost square-on for comparison with façades.
  camera.position.set(...(top ? [0,1,.0001] : upright ? [.008,1,.19] : detail ? [.28,.52,1] : [.38,.97,1]))
    .setLength(d).add(orbit.target);
  orbit.update();
}
