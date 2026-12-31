// Scope describes what the viewer can inspect. The sources for a fictional
// plot may come from a village without establishing a placement in it.
export const zborov = {id:'sk.zborov', name:'Zborov'};
export const kosice = {id:'sk.kosice.stare-mesto', name:'Košice · Staré Mesto'};
export const district = {id:'sk.bardejov-district', name:'Bardejov district'};
export const examples = {id:'examples', name:'Fictional studies'};
export const streetTypes = {id:'sk.zborov.street-types', name:'Zborov · Street types'};
export const landscapes = {id:'landscapes', name:'Landscape tests'};

export const placeScopes = new Map([
  ['zborov', zborov], ['kosice', kosice], ['bardejov', district], ['examples', examples],
]);

export function studyRow({scope, year, title, sk, detail, href, group}) {
  const life = href.startsWith('life.html');
  const regional = scope.id === district.id;
  const gallery = regional && href.startsWith('discovery.html#build/');
  return {category:'scenes', scope, year, title, detail, href,
    symbol:life || regional ? 'yard' : 'street',
    group:group ?? (life ? 'Village life' : regional ? 'Construction & farmsteads' : 'Streets'),
    aliases:sk, photos:gallery || scope.id === zborov.id || scope.id === kosice.id,
    cycles:gallery || href.startsWith('square.html#') || href === 'duklianska.html' || href === 'street-atlas.html#map'};
}

export function itemScope(category, item) {
  if (category === 'landmarks') return zborov;
  if (category === 'scenes') return item.study ? examples : item.street ? streetTypes : landscapes;
}

export function scopeTitle(row) {
  return [row.scope.name, row.year, row.deep && row.group].filter(Boolean).join(' · ');
}
