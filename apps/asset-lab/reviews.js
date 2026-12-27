import {catalogue} from './packages/catalogue/usage.js';
import {explorer} from './explorer.js';
import {species} from './assets/vegetation/catalog.js';

const repo = 'https://github.com/bodikp/zborov/blob/main/';
const form = document.querySelector('#filters');
const compact = matchMedia('(max-width:980px)');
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
  'Building parts':'Stavebné prvky',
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
  const [assigned,matched,scored] = a.photos;
  if (compact.matches && a.kind==='Buildings') el(cell,'p',label(a.location)+' · '+label(a.era),'photoCounts');
  if (compact.matches) el(cell,'p',tr(
    `Photos · ${assigned} assigned · ${matched} matched · ${scored} scored`,
    `Fotografie · priradené ${assigned} · s kamerou ${matched} · hodnotené ${scored}`
  ),'photoCounts');
  const links = el(cell,'div',null,'links');
  el(links,'strong',a.id);
  if (a.lab) {
    const study = ['Components','Infrastructure'].includes(a.kind) || a.lab.startsWith('square.html') || a.lab.startsWith('discovery.html');
    link(links,study ? tr('Open study','Otvoriť štúdiu') : tr('Open model','Otvoriť model'),'./'+a.lab);
  }
  if (a.key && a.key!==a.id) el(links,'span',tr('Builder key','Kľúč modelu')+' · '+a.key);
  if (a.variants?.length) el(links,'span',tr('Presets','Varianty')+' · '+a.variants.join(', '));
  const path = repo+a.dir+'/';
  if(!a.missing?.includes('review.md')) link(links,tr('Review','Hodnotenie'),path+'review.md');
  if(!a.missing?.includes('brief.md')) link(links,tr('Brief','Zadanie'),path+'brief.md');
  if(!a.missing?.includes('evidence.json')) link(links,tr('Evidence','Pramene'),path+'evidence.json');
  if (a.revision) link(links,tr('Reviewed build','Hodnotená verzia')+' '+a.revision,
    'https://github.com/bodikp/zborov/commit/'+encodeURIComponent(a.revision));
  if (a.presets.length) {
    const list = el(cell,'div',null,'links');
    el(list,'b',tr('Presets','Varianty'));
    for (const id of a.presets) link(list,id,'./#'+encodeURIComponent(id)+'/tree');
  }
  catalogueUI.inspect(cell,a);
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
  if (compact.matches) labels.length = 1;
  labels.forEach((text,i) => {
    const th = el(head,'th',text,['asset','place'][i]);
    th.rowSpan = 2;
    th.scope = 'col';
    if (i===3) el(th,'small',tr('Assigned · matched · scored','Priradené · zhodné · hodnotené'));
  });
  for (const text of [tr('Score','Skóre'),tr('Target','Cieľ')]) {
    const th = el(head,'th',text,'axis');
    th.colSpan = 3;
    th.scope = 'colgroup';
    axes().forEach((axis,i) => {
      const cell = el(subhead,'th',null,i===0?'start':'');
      cell.scope = 'col';
      if (compact.matches) el(cell,'abbr',sk ? ['Pr','R','Po'][i] : axis[0]).title = axis;
      else cell.textContent = axis;
    });
  }
  for (const a of assets) {
    const body = el(table,'tbody'), row = el(body,'tr');
    const button = el(el(row,'td',null,'asset'),'button');
    const name = el(button,'span',sk && a.sk ? a.sk : label(a.title));
    const meta = [label(a.era),label(a.location)];
    if (a.cameras.length) meta.push(tr('Cameras','Kamery')+' '+a.cameras.length);
    if (a.presets.length) meta.push(tr('Presets','Varianty')+' '+a.presets.length);
    if (a.kind==='Buildings') el(name,'small',a.id);
    else if (compact.matches) el(name,'small',meta.join(' · '));
    else if (meta.length>2) el(name,'small',meta.slice(2).join(' · '));
    if (!compact.matches) {
      el(row,'td',label(a.location),'place');
      el(row,'td',label(a.era));
      el(row,'td',a.photos.join(' · '));
    }
    a.levels.forEach((value,i) => {
      const td = el(row,'td',null,i===0?'start':'');
      const gap = value == null || a.goals[i]==null ? '' : ['met','near','far'][Math.max(0,a.goals[i]-value)];
      el(td,'span',value ?? '—','score '+gap);
    });
    a.goals.forEach((value,i) => el(row,'td',value ?? '—',i===0?'target start':'target'));
    const more = el(body,'tr');
    more.id = a.id;
    more.hidden = params.get('open') !== more.id;
    const cell = el(more,'td',null,'extra');
    cell.colSpan = row.cells.length;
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

let data,catalogueUI;
function render() {
  catalogueUI.clear();
  const {q,kind,location:place,status} = Object.fromEntries(new FormData(form));
  for (const [key,value] of Object.entries({q,kind,location:place,status,lang:sk?'sk':''})) {
    if (value) params.set(key,value);
    else params.delete(key);
  }
  history.replaceState(null,'',location.pathname+(params.size?'?'+params:''));
  const search=normalize(q.trim());
  const exact=data.assets.find(a=>[a.id,...(a.aliases??[])].some(id=>normalize(id)===search));
  const shown = data.assets.filter(a => {
    if(exact && exact!==a)return false;
    if (kind && a.kind!==kind || place && a.location!==place) return false;
    if (status==='met' && !a.met || status==='below' && (a.met || a.levels.includes(null)) ||
        status==='open' && !a.levels.includes(null) || status==='matched' && !a.cameras.length) return false;
    const terms = [a.id,...(a.aliases??[]),a.key,a.title,a.sk,slovak[a.title],a.era,a.location,...a.presets,...(a.variants??[]),
      ...a.cameras.flatMap(c=>[c.id,c.source]),...catalogueUI.inputs.get(a.id)];
    return normalize(terms.join(' ')).includes(search);
  });
  const cameras = shown.flatMap(a=>a.cameras);
  totals.replaceChildren();
  results.replaceChildren();
  const found=catalogueUI.lookup(results,q.trim());
  for (const [title,value] of [
    [tr('Assets','Prvky'),shown.length],
    [tr('Goals met','Ciele splnené'),shown.filter(a=>a.met).length],
    [tr('Cameras scored','Hodnotené kamery'),!cameras.length ? null : cameras.filter(c=>c.outputs.some(complete)).length+' / '+cameras.length],
  ]) {
    if (value==null) continue;
    const item = el(totals,'span',title+'  ');
    el(item,'b',value);
  }
  for (const [kind,assets] of Object.entries(Object.groupBy(shown,a=>a.kind))) group(kind,assets,data.renderers);
  if (!shown.length && !found) el(results,'p',tr('No matches. Try clearing the filters.','Nenašli sa žiadne výsledky. Skúste zrušiť filtre.'));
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
  q.placeholder = compact.matches ? tr('Asset, preset or ID','Objekt, predvoľba alebo ID') : tr('Asset, preset, camera or building ID','Objekt, predvoľba, kamera alebo ID budovy');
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
  options('kind',tr('Kind','Druh'),unique('kind'));
  options('location',tr('Location','Miesto'),unique('location'));
  options('status',tr('Results','Výsledky'),[
    ['matched',tr('Matched cameras','Priradené kamery')],['met',tr('All targets met','Ciele splnené')],
    ['below',tr('Below target','Pod cieľom')],['open',tr('Incomplete','Neúplné')],
  ]);
  render();
}
try {
  const [models,regional]=await Promise.all(['catalogue','regional'].map(async id=>{
    const r=await fetch('./'+id+'.json');
    if(!r.ok)throw Error(id+' '+r.status);
    return r.json();
  }));
  data=models.index;
  const api=catalogue(models,regional);
  catalogueUI=explorer(api,data.assets,{tr,el,link,repo});
  const target=params.get('open')??params.get('asset');
  if(target){
    const found=data.assets.find(a=>a.id===target||a.aliases?.includes(target));
    if(found){
      params.set('open',found.id);
      if(!params.has('q'))params.set('q',found.id);
    }else if(!params.has('q'))params.set('q',target.split('@')[0]);
    params.delete('asset');
  }
  configure();
  language.onclick = () => {sk=!sk; configure();};
  compact.addEventListener('change',render);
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
