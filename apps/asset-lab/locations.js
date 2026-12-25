// Link only surveyed subjects. The 1910/1950 farm studies have no map position.
export const subjects = {
  sophia: { building:'50952090', camera:'R38', name:'St Sophia' },
  manor: { building:'50952056', camera:'S21', name:'Šerédy manor' },
  margaret: { building:'51103422', camera:'M02', name:'St Margaret' },
  chapel: { building:'51103425', camera:'LM-158', name:'St Anne' },
};
export const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[–—]/g, '-').replace(/\./g, '').trim();
export const matches = (text, query) => {
  const key = normalize(text);
  return normalize(query).split(/\s+/).every(word => key.includes(word));
};
export function photoLink(id, from, camera=subjects[id]?.camera) {
  return 'landmarks.html?subject='+id+'&from='+from+'#'+camera;
}

// A browser history entry belongs to one visit, even with several tabs open.
// Direct links always have a usable fallback when there is no visit to restore.
export function rememberVisit(read) {
  const save = () => history.replaceState({lab:read()}, '');
  document.addEventListener('click', event => {
    if (event.target.closest('a[href]') && !event.defaultPrevented) save();
  });
  window.addEventListener('pagehide', save);
}
