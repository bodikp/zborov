// The adapter exposes only visitor controls and numeric walk stations. Keep
// evidence, judgments and the full scene graph out of the published bundle.
import {fileURLToPath} from 'node:url';
import {records, resolveWorld} from './reconstruction.mjs';

export function visitorPlan(place, base) {
  const eras = [];
  const walks = [];
  let start, fallback;
  for (const [key, {record}] of records('world', base)) {
    if (record.place !== place) continue;
    const {era, defaults, scenes, routes} = resolveWorld(key, base);
    const year = Number(era);
    if (!Number.isInteger(year) || defaults.year !== year || !/^[a-z][\w-]*$/.test(defaults.button))
      throw Error('Invalid visitor controls for ' + key);
    if (eras.some(e=>e.year===year || e.button===defaults.button))
      throw Error('Duplicate visitor era or button for ' + key);
    const destinations = new Map(scenes.map(s=>[s.id,s]));
    for (const route of routes) {
      const scene = destinations.get(route.scene);
      if (!scene) throw Error(key+' missing route scene '+route.scene);
      if (route.id !== 'river-walk') continue;
      const path = scene.views.find(v=>v.id===route.id)?.path;
      if (!Array.isArray(path) || path.length < 2 || !path.every(p=>
        Array.isArray(p) && p.length===2 && p.every(Number.isFinite)))
        throw Error('Invalid walking stations for ' + key);
      if (era !== scene.version || !route.stops.every(stop=>scene.instances.some(i=>i.id===stop)))
        throw Error('Invalid walk stops or era for ' + key);
      const id = scene.lab.href.split('#')[1];
      if (!id || !/^[a-z0-9-]+$/.test(id)) throw Error('Invalid Lab walk for ' + key);
      const {en, sk} = scene.lab.title;
      walks.push({year, id, source:route.entry, title:en+' / '+sk, label:en, path});
    }
    eras.push({year,button:defaults.button,village:routes.some(r=>r.id==='village')});
    if (defaults.landing) {
      if (start || !routes.some(r=>r.entry===defaults.landing)) throw Error('Invalid landing for '+key);
      start = {year,place:defaults.landing};
    }
    if (defaults.fallback) {
      if (fallback !== undefined) throw Error('Duplicate fallback for '+place);
      fallback = year;
    }
  }
  if (!eras.length) throw Error('No visitor world for '+place);
  if (!start || fallback === undefined) throw Error('Missing visitor defaults for '+place);
  return {eras, start, fallback, walks};
}

if (process.argv[1]===fileURLToPath(import.meta.url))
  console.log(JSON.stringify(visitorPlan(process.argv[2])));
