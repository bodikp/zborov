import {$, icon, fmt} from './ui.js';

const params = new URLSearchParams(location.search);
const tabs = [...document.querySelectorAll('.towns [data-town]')];
const requested = tabs.find(a => a.dataset.town === params.get('town'));
const byPrefix = tabs.find(a => a.dataset.prefix && location.hash.startsWith('#' + a.dataset.prefix));
const selected = requested?.dataset.kind === 'local' ? requested : byPrefix ?? requested ?? tabs[0];
const {town, kind, file:inventory} = selected.dataset;
const subjects = kind === 'subjects', district = kind === 'district';
const curated = kind !== 'survey';
const viewSets = new Map();
const membership = new Map();
selected.setAttribute('aria-current','page');
// Keep a small set of direct links. A growing directory uses a single chooser.
if (tabs.length > 3) {
  const choose = document.createElement('select');
  choose.setAttribute('aria-label','Photo inventory / Zbierka fotografií');
  for (const tab of tabs) choose.add(new Option(tab.textContent, tab.href, false, tab === selected));
  choose.onchange = () => location.assign(choose.value);
  selected.parentElement.replaceChildren(choose);
}
if (curated) {
  if (params.get('town')!==town) {
    params.set('town',town);
    history.replaceState(null,'','?'+params+location.hash);
  }
  $('downloadJSON').href=inventory;
  $('downloadJSON').download=inventory.split('/').at(-1);
  $('period').replaceChildren(new Option('All view sets',''));
  $('period').setAttribute('aria-label','View set');
}
if (kind === 'local') {
  document.title = selected.textContent + ' · Asset Lab';
  $('place').textContent = selected.textContent;
  $('summary').textContent = 'Selected references / Vybrané zdroje';
  $('buildLink').href = 'places.html#' + town;
  $('buildLink').textContent = 'Places / Miesta';
  $('surveyLink').hidden = true;
  for (const id of ['period','use','collection','geo','tag']) $(id).hidden = true;
}
if (district) {
  document.title='Bardejov district photos · Asset Lab';
  $('place').textContent='Bardejov district, Slovakia   /   Regional references';
  $('summary').textContent='Compare house shapes, finishes and street edges across villages. Dates describe the photographs. Choose a view set to study a feature.';
  $('buildLink').href='https://github.com/bodikp/zborov/blob/main/places/sk/districts/bardejov/evidence/bardejov-district/README.md';
  $('buildLink').textContent='Survey notes';
  $('surveyLink').href='bardejov-coverage.csv';
  $('surveyLink').download='bardejov-coverage.csv';
  $('surveyLink').textContent='Coverage CSV';
  $('collection').replaceChildren(new Option('All villages',''));
  $('collection').setAttribute('aria-label','Village');
}
if (subjects) {
  document.title='Košice photos · Asset Lab';
  $('place').textContent='Košice, Slovakia   /   Staré Mesto';
  $('summary').textContent='Historic views, street fronts and interiors. Thumbnail checks establish the subject only.';
  $('buildLink').href='places.html#'+town;
  $('buildLink').textContent='Town studies';
  $('surveyLink').href=selected.getAttribute('href')+'&subject=cathedral';
  $('surveyLink').textContent='Cathedral interiors';
  $('use').replaceChildren(new Option('All review stages',''));
  $('use').setAttribute('aria-label','Review stage');
  $('era').replaceChildren(new Option('All date groups',''));
  $('era').setAttribute('aria-label','Date group');
  $('collection').replaceChildren(new Option('All subjects',''));
  $('collection').setAttribute('aria-label','Subject');
}
const names = {
  village:'Village', landmarks:'Landmarks', castle:'Castle', interiors:'Interiors & museums',
  materials:'Materials', trees:'Tree references', municipal:'Municipal albums',
  freemap:'Freemap', panoramax:'Panoramax', streetview:'Street View'
};
const featured = district || kind === 'local' ? [] : subjects ? ['KE-WM-43591043','KE-FM-335233','KE-WM-198255029','KE-WM-48773863'] : [
  'FM-399821','PX-06','ZS-08','RK-01','FM-399822','ZS-14','PX-09','FM-25726',
  'WM-201170909','com01','FM-399829','ZS-09','FM-38715','PX-07','LM-MARG-04',
  'FM-193241','ZS-07','BK-002','FM-458146','TREE-oak-tree','ML-PAVERS','FM-399835'
];
const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
const byId = new Map();
const order = new Map(featured.map((id,i)=>[id,i]));
const canShow = r => Boolean(r.thumbnailUrl && /^(CC0 |CC BY(?:-SA)? |Public domain$)/.test(r.license));
const rank = r => order.get(r.id) ?? (canShow(r) ? 100 : 200);
const detail = $('detail');
let rows = [], results = [], shown = 0, current;

function era(date='') {
  // Publication captions and bounds such as "after 1969" are not exact years.
  const year = date.match(/^(?:[A-Za-z]{3} |Summer )?(\d{4})(?:-\d\d(?:-\d\d)?|–\d{4})?$/)?.[1];
  if (!year) return date ? 'Approximate or contextual' : 'Undated';
  if (+year < 1919) return 'Before 1919';
  if (+year < 1990) return '1919–1989';
  if (+year < 2010) return '1990–2009';
  if (+year < 2020) return '2010–2019';
  return year;
}

const surveyUse = {
  Form:'House form', Detail:'Street or building detail', Setting:'Landscape and setting',
  History:'Historical reference', Comparison:'Comparison only', Context:'Screened · other subjects',
  Index:'Gallery index', Unavailable:'Source unavailable', Excluded:'Outside this study', Pending:'Awaiting review', Thumbnail:'Thumbnail checked'
};
const periodName = y=>({1910:'1910s',1955:'1950s',2026:'Modern · 2026'})[y] ?? String(y);
const tagsFor = r=>[...new Set([...(r.tags || []), ...(r.review.tags || [])])];
const filters = {
  use:r=>surveyUse[r.review.use], period:r=>r.review.periods.map(periodName),
  collection:r=>kind === 'local' ? selected.textContent : names[r.collection] || r.collection,
  source:r=>r.source, era:r=>era(r.date), license:r=>r.license || 'Unverified',
  tag:tagsFor, geo:r=>r.location ? 'With coordinates' : 'Without coordinates'
};
if (curated) filters.period=r=>membership.get(r.id) || [];
if (subjects) {
  filters.collection=r=>r.tags.includes('interior') ?
    (r.tags.includes('cathedral')?'Cathedral interior':'Other interiors') : 'Other records';
  filters.era=r=>r.tags.find(t=>['2000+','historical','publication context','unresolved'].includes(t));
}
function node(tag, text, parent, cls) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (cls) el.className = cls;
  parent.append(el);
  return el;
}
function link(parent, label, href, cls) {
  const a = node('a',label,parent,cls);
  a.href = href;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}
function picture(box,r,large=false) {
  box.replaceChildren();
  const fallback = text => {
    const p = node('div',text,box,'placeholder');
    p.insertAdjacentHTML('afterbegin',icon(r.source==='Google Street View' ? 'map':'photo'));
  };
  if (!canShow(r)) {
    fallback(r.source + ' · ' + (r.source==='Google Street View' ? 'Open in Maps' : 'View at source'));
    return;
  }
  const img = node('img','',box);
  img.alt = large ? r.title : '';
  img.loading = large ? 'eager' : 'lazy';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  // A publisher can decline image embeds or change thumbnail hosts.
  const choices = [r.thumbnailUrl];
  if (r.thumbnailUrl.startsWith('https://thumb.wikimedia.org/'))
    choices.push(r.thumbnailUrl.replace('thumb.wikimedia.org','upload.wikimedia.org'));
  if (large && r.imageUrl) {
    const review = r.references?.find(ref=>ref.label==='Review size');
    choices.unshift(review?.url || r.imageUrl);
  }
  img.onerror = () => {
    if (choices.length) { img.src = choices.shift(); return; }
    img.remove();
    if (!box.childElementCount) fallback('Preview unavailable · ' + r.source);
  };
  img.src = choices.shift();
}
function card(r) {
  const el = node('button','',$('gallery'),'card');
  el.type = 'button';
  picture(node('span','',el,'frame'),r);
  const top = node('small','',el);
  node('span',r.id,top);
  node('span',r.date || 'Undated',top);
  node('strong',r.title,el);
  if (r.review.note && r.review.use!=='Comparison') node('span',r.review.note,el,'observation');
  node('span',[r.credit, r.source!==r.credit && r.source, r.license].filter(Boolean).join(' · '),el,'byline');
  el.onclick=()=>openRecord(r);
}
function append() {
  results.slice(shown,shown+48).forEach(card);
  shown = Math.min(shown+48,results.length);
  $('more').hidden = shown>=results.length;
  $('more').textContent = 'Show more · ' + fmt(results.length-shown) + ' remaining';
}
function search() {
  const query = $('query').value.trim();
  const exact = byId.get(query) || byId.get(query.toUpperCase());
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const active = Object.entries(filters).filter(([key]) => {
    const selected = Boolean($(key).value);
    $(key).classList.toggle('active',selected);
    return selected;
  });
  results = rows.filter(r => (!$('preview').checked || canShow(r)) &&
    (exact ? r===exact : terms.every(term=>r.searchText.includes(term))) &&
    active.every(([key,get])=>[get(r)].flat().includes($(key).value)));
  $('count').textContent = results.length ?
    fmt(results.length)+' of '+fmt(rows.length)+' records' : 'No matches. Try fewer filters or reset.';
  const set = $('period').value;
  if (curated) {
    const study = viewSets.get(set);
    if (study) results.sort((a,b)=>study.ids.indexOf(a.id)-study.ids.indexOf(b.id));
    $('setNote').textContent=study?.note || '';
    $('setNote').hidden=!set;
  }
  $('gallery').replaceChildren();
  shown = 0;
  append();
}
function openRecord(r) {
  current = results.indexOf(r);
  const total = results.length;
  $('position').textContent = fmt(current+1)+' / '+fmt(total);
  $('prev').disabled = current<=0;
  $('next').disabled = current>=total-1;
  $('code').textContent = filters.collection(r)+' / '+r.id;
  $('name').textContent = r.title;
  $('notes').textContent = r.notes || '';
  for (const id of ['metadata','links','related','keywords']) $(id).replaceChildren();
  picture($('stage'),r,true);
  const primary = r.source==='Google Street View' ? 'Open in Maps' : r.source==='Panoramax' ? 'Item record' : 'Open source';
  link($('links'),primary,r.sourceUrl,'pill');
  if (r.imageUrl && r.sourceUrl!==r.imageUrl) link($('links'),'Original image ↗',r.imageUrl);
  const field = (name,value) => {
    node('dt',name,$('metadata'));
    return node('dd',value,$('metadata'));
  };
  field('Date',r.date || 'Undated');
  if (kind !== 'local') field(subjects?'Review stage':'Survey use',filters.use(r));
  if (curated && filters.period(r).length) field('View sets',filters.period(r).join(' / '));
  if (r.review.periods.length) field('Model reference',filters.period(r).join(' · '));
  if (r.review.group) field('View group',r.review.group);
  if (r.review.note && r.review.note!==r.notes) field('Observation',r.review.note);
  if (r.review.use==='Unavailable') field('Access','The archive PDF was unavailable during review. No visual claims used.');
  field('Source',r.source);
  if (r.credit) field('Credit',r.credit);
  const cc = r.license?.match(/^CC (BY(?:-SA)?) (\d\.\d)(?: ([a-z]+))?$/);
  if (cc || r.license==='CC0 1.0') {
    const slug = cc ? ['licenses',cc[1].toLowerCase(),cc[2],cc[3]].filter(Boolean).join('/') : 'publicdomain/zero/1.0';
    link(field('Licence'),r.license,'https://creativecommons.org/'+slug+'/');
  } else field('Licence',r.license || 'Unverified · reference only');
  if (r.location) {
    const {kind,lat,lon,heading} = r.location;
    link(field(kind[0].toUpperCase()+kind.slice(1)),lat+', '+lon+' ↗',
      'https://www.openstreetmap.org/?mlat='+lat+'&mlon='+lon+'#map=18/'+lat+'/'+lon);
    if (heading!=null) field('Heading',heading+'°');
  }
  if (r.aliases) field('Also filed as',r.aliases.join(', '));
  if (r.photoLab) link($('related'),'Compare with the 3D model ↗',r.photoLab);
  if (r.cropOf) link($('related'),'Parent image · '+r.cropOf,'#'+r.cropOf);
  for (const ref of r.references || []) link($('related'),ref.label+' ↗',ref.url);
  for (const tag of tagsFor(r)) {
    const button=node('button',tag,$('keywords'));
    button.onclick=()=>{
      detail.close();
      $('filters').reset();
      $('tag').value=tag;
      $('filters').scrollIntoView();
    };
  }
  history.replaceState(null,'','#'+r.id);
  if (!detail.open) detail.showModal();
  detail.scrollTop = 0;
  document.querySelector('.sheet').scrollTop = 0;
}
function fromHash() {
  const item = byId.get(location.hash.slice(1));
  if (!item) return;
  if (!results.includes(item)) {
    $('filters').reset();
    search();
  }
  openRecord(item);
}
function init(data) {
  for (const set of data.sets || []) {
    viewSets.set(set.name,set);
    for (const id of set.ids) {
      if (!membership.has(id)) membership.set(id,[]);
      membership.get(id).push(set.name);
    }
  }
  rows = (curated?data.rows:data).sort((a,b)=>rank(a)-rank(b));
  for (const r of rows) {
    for (const id of [r.id,...r.aliases || []]) byId.set(id,r);
    r.searchText=normalize([r.id,r.title,r.credit,r.source,r.notes,r.date,r.license,filters.collection(r),
      r.review.note,r.review.group,...(r.aliases||[]),...tagsFor(r),...(r.references||[]).map(x=>x.label)].join(' '));
  }
  for (const [key,get] of Object.entries(filters)) {
    for (const value of [...new Set(rows.flatMap(get))].sort((a,b)=>a.localeCompare(b,'en')))
      $(key).add(new Option(value,value));
  }
  if (curated) {
    if (district && params.has('village')) $('collection').value=params.get('village');
    if (subjects && params.get('subject')==='cathedral') $('collection').value='Cathedral interior';
    if (viewSets.has(params.get('set'))) $('period').value=params.get('set');
    if (params.has('tag')) $('tag').value=params.get('tag');
  }
  const use = params.get('use');
  if (Object.hasOwn(surveyUse,use)) $('use').value=surveyUse[use];
  $('filters').onsubmit = e=>e.preventDefault();
  $('filters').oninput = search;
  $('preview').oninput = search;
  // A browser reset event runs before controls receive their default values.
  $('filters').onreset = ()=>requestAnimationFrame(search);
  $('more').onclick = append;
  $('size').oninput = e=>{
    const size=+e.target.value;
    $('gallery').style.setProperty('--size',size+'px');
    $('gallery').style.setProperty('--small',size>280?'100%':size<200?'29%':'44%');
  };
  $('prev').onclick = ()=>openRecord(results[current-1]);
  $('next').onclick = ()=>openRecord(results[current+1]);
  $('close').onclick = ()=>detail.close();
  detail.onkeydown = e=>{
    if (e.key==='ArrowLeft') $('prev').click();
    if (e.key==='ArrowRight') $('next').click();
  };
  detail.onclose = ()=>{
    history.replaceState(null,'',location.pathname+location.search);
    $('stage').replaceChildren();
  };
  addEventListener('hashchange',fromHash);
  search();
  fromHash();
}
fetch(inventory).then(response=>{
  if (!response.ok) throw Error('Inventory returned '+response.status);
  return response.json();
}).then(init).catch(error=>{
  console.error(error);
  $('count').textContent='Could not load the inventory. Reload the page or open Full JSON.';
});
