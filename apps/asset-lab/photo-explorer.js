import {$, icon, fmt} from './ui.js';

const names = {
  village:'Village', landmarks:'Landmarks', castle:'Castle', interiors:'Interiors & museums',
  materials:'Materials', trees:'Tree references', municipal:'Municipal albums',
  freemap:'Freemap', panoramax:'Panoramax', streetview:'Street View'
};
const featured = [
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
  const year = date.match(/^(?:[A-Za-z]{3} |Summer )?(\d{4})(?:-\d\d-\d\d|–\d{4})?$/)?.[1];
  if (!year) return date ? 'Approximate or contextual' : 'Undated';
  if (+year < 1919) return 'Before 1919';
  if (+year < 1990) return '1919–1989';
  if (+year < 2010) return '1990–2009';
  if (+year < 2020) return '2010–2019';
  return year;
}

const filters = {
  collection:r=>names[r.collection] || r.collection,
  source:r=>r.source, era:r=>era(r.date), license:r=>r.license || 'Unverified',
  tag:r=>r.tags || [], geo:r=>r.location ? 'With coordinates' : 'Without coordinates'
};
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
  if (large && r.imageUrl) choices.unshift(r.imageUrl);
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
  const terms = normalize($('query').value).trim().split(/\s+/).filter(Boolean);
  const active = Object.entries(filters).filter(([key]) => {
    const selected = Boolean($(key).value);
    $(key).classList.toggle('active',selected);
    return selected;
  });
  results = rows.filter(r => (!$('preview').checked || canShow(r)) &&
    terms.every(term=>r.searchText.includes(term)) &&
    active.every(([key,get])=>[get(r)].flat().includes($(key).value)));
  $('count').textContent = results.length ?
    fmt(results.length)+' of '+fmt(rows.length)+' records' : 'No matches. Try fewer filters or reset.';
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
  for (const tag of r.tags || []) {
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
  if (item && results.includes(item)) openRecord(item);
}
function init(data) {
  rows = data.sort((a,b)=>rank(a)-rank(b));
  for (const r of rows) {
    for (const id of [r.id,...r.aliases || []]) byId.set(id,r);
    r.searchText=normalize([r.id,r.title,r.credit,r.source,r.notes,r.date,r.license,filters.collection(r),
      ...(r.aliases||[]),...(r.tags||[]),...(r.references||[]).map(x=>x.label)].join(' '));
  }
  for (const [key,get] of Object.entries(filters)) {
    for (const value of [...new Set(rows.flatMap(get))].sort((a,b)=>a.localeCompare(b,'en')))
      $(key).add(new Option(value,value));
  }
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
fetch('images.json').then(response=>{
  if (!response.ok) throw Error('Inventory returned '+response.status);
  return response.json();
}).then(init).catch(error=>{
  console.error(error);
  $('count').textContent='Could not load the inventory. Reload the page or open Full JSON.';
});
