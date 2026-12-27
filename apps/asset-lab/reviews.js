import {species} from './assets/vegetation/catalog.js';

const repo = 'https://github.com/bodikp/zborov/blob/main/';
const form = document.querySelector('#filters');
const totals = document.querySelector('#totals');
const results = document.querySelector('#results');
const params = new URLSearchParams(location.search);
const language = document.querySelector('#lang');
let sk = params.get('lang') === 'sk';
const tr = (en, slovak) => sk ? slovak : en;
const slovak = {
  Activities:'Činnosti', Animals:'Zvieratá', Buildings:'Budovy', Components:'Stavebné prvky',
  Infrastructure:'Infraštruktúra', Landmarks:'Pamiatky', Materials:'Materiály', Objects:'Predmety',
  People:'Ľudia', Vegetation:'Vegetácia', Examples:'Príklady', Slovakia:'Slovensko',
  'Bardejov district':'Okres Bardejov', shared:'spoločné', undated:'bez dátumu', base:'základ',
  'Pecking grain':'Zobanie zrna', 'Raking hay':'Hrabanie sena', 'Table conversation':'Rozhovor pri stole',
  'Bay horse':'Hnedák', Beagle:'Bígl', 'Dairy cow':'Dojnica', Hens:'Sliepky',
  'Household houses':'Domy', 'Regional building families':'Regionálne stavby',
  'Residential property':'Obytná usadlosť', 'Street gable':'Uličný štít',
  'Townhouse fronts':'Priečelia meštianskych domov', 'Building parts':'Stavebné prvky',
  'Bridge spans':'Mosty', Gateway:'Brána', 'St Elisabeth':'Dóm sv. Alžbety',
  'Kamenec footbridge':'Lávka cez Kamenec', 'Rákóczi manor':'Rákociho kaštieľ',
  'Šerédy manor':'Šerédyho kaštieľ', 'St Anne’s Chapel':'Kaplnka sv. Anny',
  'St John of Nepomuk':'Sv. Ján Nepomucký', 'St Margaret':'Kostol sv. Margity',
  'St Sophia':'Kostol sv. Žofie', 'Timber belfry':'Drevená zvonica',
  'Residential finishes':'Povrchy domov', 'Civic finishes':'Mestské povrchy',
  'Household surfaces':'Materiály domácnosti', 'Surface tiles':'Povrchy',
  'Architectural finishes':'Architektonické povrchy', 'Household objects':'Predmety domácnosti',
  Adults:'Dospelí', Child:'Dieťa', Man:'Muž', Woman:'Žena',
  'Garden planting':'Záhradná výsadba', 'Ground cover':'Pôdny kryt',
  ...Object.fromEntries(Object.values(species).map(s => [s.en,s.sk])),
};
const label = key => sk ? slovak[key] ?? key : key;
const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const axes = () => [tr('Accuracy','Presnosť'),tr('Realism','Realizmus'),tr('Coverage','Pokrytie')];
function el(parent, tag, text, cls) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (cls) node.className = cls;
  parent.append(node);
  return node;
}
const link = (parent, text, url) => { el(parent,'a',text).href = url; };
const complete = output => output.accuracy != null && output.realism != null;

function details(cell, a, renderers) {
  const links = el(cell,'div',null,'links');
  el(links,'strong',a.id+'@'+a.version);
  const path = repo+a.dir+'/';
  link(links,tr('Review','Hodnotenie')+'',path+'review.md');
  link(links,tr('Brief','Zadanie')+'',path+'brief.md');
  link(links,tr('Evidence','Pramene')+'',path+'evidence.json');
  if (a.revision) link(links,tr('Reviewed build','Hodnotená verzia')+' '+a.revision,
    'https://github.com/bodikp/zborov/commit/'+encodeURIComponent(a.revision));
  if (a.presets.length) {
    const list = el(cell,'div',null,'links');
    el(list,'b',tr('Presets','Varianty'));
    for (const id of a.presets) link(list,id,'./#'+encodeURIComponent(id)+'/tree');
  }
  if (!a.cameras.length) return;
  const table = el(cell,'table');
  el(table,'caption',tr('Camera scores · accuracy then realism','Skóre kamier · presnosť a realizmus'));
  const head = el(el(table,'thead'),'tr');
  const titles = [tr('Camera','Kamera'),tr('Photo ID','ID fotografie')];
  for (const renderer of renderers) titles.push({webgl:'WebGL',cycles:'Cycles'}[renderer] ?? renderer);
  for (const title of titles) el(head,'th',title).scope = 'col';
  const body = el(table,'tbody');
  for (const {id,source,url,outputs} of a.cameras) {
    const row = el(body,'tr');
    if (url) link(el(row,'td'),id,url);
    else el(row,'td',id);
    el(row,'td',source);
    for (const renderer of renderers) {
      const result = outputs.find(o => o.renderer === renderer);
      el(row,'td',result ? [result.accuracy ?? '—',result.realism ?? '—'].join(' · ') : '—');
    }
  }
}

function group(kind, assets, renderers) {
  el(results,'h2',label(kind)+' · '+assets.length);
  const table = el(results,'table',null,'overview');
  table.setAttribute('aria-label',label(kind));
  const header = el(table,'thead');
  const head = el(header,'tr'), subhead = el(header,'tr');
  const labels = [tr('Asset','Objekt'),tr('Location','Miesto'),tr('Era','Obdobie'),tr('Photos','Fotografie')];
  labels.forEach((text,i) => {
    const th = el(head,'th',text,['asset','place'][i]);
    th.rowSpan = 2;
    th.scope = 'col';
    if (i===3) el(th,'small',tr('Assigned · matched · scored','Priradené · zhodné · hodnotené'));
  });
  const target = tr('Target','Cieľ');
  for (const axis of axes()) {
    const th = el(head,'th',axis,'axis');
    th.colSpan = 2;
    th.scope = 'colgroup';
    el(subhead,'th',tr('Score','Skóre')).scope = 'col';
    el(subhead,'th',target,'target').scope = 'col';
  }
  for (const a of assets) {
    const body = el(table,'tbody'), row = el(body,'tr');
    const button = el(el(row,'td',null,'asset'),'button');
    const name = el(button,'span',label(a.title));
    if (a.cameras.length) el(name,'small',tr('Cameras','Kamery')+' · '+a.cameras.length);
    if (a.presets.length) el(name,'small',tr('Presets','Varianty')+' · '+a.presets.length);
    [label(a.location),label(a.era),a.photos.join(' · ')].forEach((value,i) => {
      el(row,'td',value,i===0?'place':'').dataset.label = labels[i+1];
    });
    a.levels.forEach((value,i) => {
      const td = el(row,'td',null,'value');
      td.dataset.label = axes()[i];
      const gap = value == null ? '' : ['met','near','far'][Math.max(0,a.goals[i]-value)];
      el(td,'span',value ?? '—','score '+gap);
      el(row,'td',a.goals[i],'target').dataset.label = target;
    });
    const more = el(body,'tr');
    more.id = a.id+'@'+a.version;
    more.hidden = params.get('open') !== more.id;
    const cell = el(more,'td',null,'extra');
    cell.colSpan = 10;
    button.setAttribute('aria-controls',more.id);
    button.setAttribute('aria-expanded',String(!more.hidden));
    if (!more.hidden) details(cell,a,renderers);
    button.onclick = () => {
      if (more.hidden) params.set('open',more.id);
      else params.delete('open');
      render();
      document.getElementById(more.id).previousElementSibling.querySelector('button').focus({preventScroll:true});
    };
  }
}

let data;
function render() {
  const {q,kind,location:place,status} = Object.fromEntries(new FormData(form));
  for (const [key,value] of Object.entries({q,kind,location:place,status,lang:sk?'sk':''})) {
    if (value) params.set(key,value);
    else params.delete(key);
  }
  history.replaceState(null,'',location.pathname+(params.size?'?'+params:''));
  const shown = data.assets.filter(a => {
    if (kind && a.kind!==kind || place && a.location!==place) return false;
    if (status==='met' && !a.met || status==='below' && (a.met || a.levels.includes(null)) ||
        status==='open' && !a.levels.includes(null) || status==='matched' && !a.cameras.length) return false;
    const terms = [a.id+'@'+a.version,a.title,slovak[a.title],a.era,a.location,...a.presets,
      ...a.cameras.flatMap(c=>[c.id,c.source])];
    return normalize(terms.join(' ')).includes(normalize(q.trim()));
  });
  const cameras = shown.flatMap(a=>a.cameras);
  totals.replaceChildren();
  results.replaceChildren();
  for (const [title,value] of [
    [tr('Asset versions','Verzie objektov'),shown.length],
    [tr('All targets met','Všetky ciele splnené'),shown.filter(a=>a.met).length],
    [tr('Matched cameras scored','Hodnotené kamery'),cameras.filter(c=>c.outputs.some(complete)).length+' / '+cameras.length],
  ]) {
    const item = el(totals,'span',title+'  ');
    el(item,'b',value);
  }
  for (const [kind,assets] of Object.entries(Object.groupBy(shown,a=>a.kind))) group(kind,assets,data.renderers);
  if (!shown.length) el(results,'p',tr('No matches. Try clearing the filters.','Nenašli sa žiadne výsledky. Skúste zrušiť filtre.'));
}
function configure() {
  document.documentElement.lang = sk?'sk':'en';
  language.textContent = sk?'EN':'SK';
  for (const node of document.querySelectorAll('[data-sk]')) {
    node.dataset.en ??= node.textContent;
    node.textContent = tr(node.dataset.en,node.dataset.sk);
  }
  document.title = document.querySelector('h1').textContent+' · Zborov Lab';
  const q = form.elements.q;
  q.value = params.get('q') ?? '';
  q.placeholder = tr('Asset, preset or camera ID','Objekt, variant alebo ID kamery');
  q.setAttribute('aria-label',q.placeholder);
  function options(key, title, values) {
    const select = form.elements[key];
    select.setAttribute('aria-label',title);
    select.replaceChildren(new Option(title,''));
    for (const [value,text] of values) select.add(new Option(text,value));
    select.value = params.get(key) ?? '';
    if (select.selectedIndex<0) select.selectedIndex=0;
  }
  const unique = key => [...new Set(data.assets.map(a=>a[key]))].sort().map(s=>[s,label(s)]);
  options('kind',tr('All kinds','Všetky druhy'),unique('kind'));
  options('location',tr('All locations','Všetky miesta'),unique('location'));
  options('status',tr('All results','Všetky výsledky'),[
    ['matched',tr('Matched cameras','Priradené kamery')],['met',tr('All targets met','Ciele splnené')],
    ['below',tr('Below target','Pod cieľom')],['open',tr('Incomplete','Neúplné')],
  ]);
  render();
}
try {
  data = await (await fetch('./reviews.json')).json();
  configure();
  language.onclick = () => {sk=!sk; configure();};
  form.oninput = render;
  form.onsubmit = event => event.preventDefault();
  form.onreset = event => {
    event.preventDefault();
    for (const key of ['open','q','kind','location','status']) params.delete(key);
    configure();
  };
} catch (error) {
  totals.textContent = tr('Could not load reviews. Reload this page.','Hodnotenia sa nenačítali. Obnovte stránku.');
  console.error(error);
}
