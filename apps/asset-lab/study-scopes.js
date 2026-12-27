// Scope describes what the viewer can inspect. The sources for a fictional
// plot may come from a village without establishing a placement in it.
export const zborov = {id:'sk.zborov', name:'Zborov'};
export const kosice = {id:'sk.kosice.stare-mesto', name:'Košice · Staré Mesto'};
export const district = {id:'sk.bardejov-district', name:'Bardejov district'};
export const examples = {id:'examples', name:'Fictional studies'};
export const streetTypes = {id:'sk.zborov.street-types', name:'Zborov · Street types'};
export const landscapes = {id:'landscapes', name:'Landscape tests'};

// The place directory and the scene catalogue use the same study entries.
export const scopedStudies = [
  [zborov, 2026, 'Street atlas', 'Atlas ulíc', '60 surveyed buildings', 'street-atlas.html#map'],
  [zborov, 2026, 'Duklianska · Whole street', 'Celá ulica', '30 buildings · Walk both sides', 'production.html#duklianska'],
  [zborov, 2026, 'Duklianska · 26–30', 'Domy 26–30', 'Seven cameras · Live 3D & Cycles', 'duklianska.html'],
  [district, 2026, 'Street gables', 'Uličné štíty', 'Five variations · Regional examples', 'discovery.html#build/row'],
  [district, 2026, 'Residential plots', 'Obytné pozemky', 'Six example plots · No fixed address', 'discovery.html#build/property'],
  [examples, null, 'SNP · Gate to kitchen', 'Od brány do kuchyne', '20 fictional plots', 'street-atlas.html#walk/0'],
  [examples, 1950, 'Harvest yard', 'Dvor počas žatvy', 'Raking hay and feeding hens', 'life.html#1950'],
  [examples, 2026, 'Café terrace', 'Terasa kaviarne', 'Conversation and walking', 'life.html#2026']
].map(([scope,year,title,sk,detail,href]) => ({scope,year,title,sk,detail,href}));

export function studyRow({scope, year, title, sk, detail, href, group}) {
  const life = href.startsWith('life.html');
  const regional = scope.id === district.id;
  return {category:'scenes', scope, year, title, detail, href,
    symbol:life || regional ? 'yard' : 'street',
    group:group ?? (life ? 'Village life' : regional ? 'Construction & farmsteads' : 'Streets'),
    aliases:sk, photos:regional || scope.id === zborov.id || scope.id === kosice.id,
    cycles:regional || href.startsWith('square.html#') || href === 'duklianska.html' || href === 'street-atlas.html#map'};
}

export function itemScope(category, item) {
  if (category === 'landmarks') return zborov;
  if (category === 'scenes') return item.study ? examples : item.street ? streetTypes : landscapes;
}

export function scopeTitle(row) {
  return [row.scope.name, row.year, row.deep && row.group].filter(Boolean).join(' · ');
}
