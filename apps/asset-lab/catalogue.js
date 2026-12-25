import {landmarks} from './assets/scenes/landmarks.js';
import {subjects, matches} from './locations.js';
import {$, icon, fmt} from './ui.js';

export const monuments = {
  id:'landmarks', label:'Landmarks', type:'Landmark',
  entries:landmarks.filter(l => subjects[l.id]).map(l => ({
    id:l.id, sk:l.title, en:subjects[l.id].name, year:l.year, ...subjects[l.id],
  })),
  views:[['orbit','Orbit','rotate']],
};
const village='Village', streets='Streets', farms='Construction & farmsteads';
const sceneGroup = item => item.study ? farms : item.street ? streets : 'Landscapes';
const links = [
  ['materials','Photo Lab · Materials','References · M1–M5','materials.html','photo','References'],
  ['houses','Photo Lab · Furnished rooms','12 interior comparisons','rooms.html','photo','References'],
  ['landmarks','Photo Lab','Landmark records · Camera editor','landmarks.html','photo','References','R38 S21 manor St Sophia cameras fitted estimated unplaced'],
  ['landmarks','Makovica Castle','Zborovský hrad · ruins','world/?asset#castle','forest','Landmarks','castle 2026',2026],
  ['landmarks','Makovica Castle · 1680','Historical reconstruction','world/?asset#castle-1680','forest','Landmarks','castle',1680],
  ['scenes','Zborov production','Visitor engine · Walk & fly','production.html#village','land',village,'production live 3D baseline'],
  ...landmarks.map(({id,label,title,year,kind})=>[
    'scenes', subjects[id]?.name || ({village:'Village overview','village-1955':'Village · 1955',
      castle:'Castle · 2026','castle-1680':'Castle · 1680'}[id] || label),
    kind==='demo' ? 'Fictional placement' : title+' · '+year, 'world/?scene#'+id,
    kind==='castle'?'forest':kind==='demo'?'yard':'map', kind==='castle'?'Castle':kind==='demo'?'Integration tests':village,
    [id,subjects[id]?.camera].join(' '),year,subjects[id]?.camera,
  ]),
  ['scenes','Street Atlas','Survey & façade studies','g7.html#map','street',streets,'G7 atlas ulíc',2026],
  ['scenes','Duklianska · 2026','30 houses · Walk both sides','production.html#duklianska','street',streets,'G13 meshlets WebGPU clusters',2026],
  ['scenes','Duklianska 26–30','Sidewalk & Cycles views','g8.html','street',streets,'G8 26 28 30',2026],
  ['scenes','SNP walk','Fictional street · 20 plots','g7.html#walk/0','yard',streets,'G6 G7'],
].map(([category,title,detail,href,symbol,group,aliases,year,camera]) =>
  ({category,title,detail,href,symbol,group,aliases,year,camera}));

function heading(parent, text) {
  const h=document.createElement('h3');
  h.textContent=text;
  parent.append(h);
}
export function library(registry, choose) {
  const rows = [...links, ...registry.flatMap(cat => cat.entries.map(item => ({
    category:cat.id, item, title:item.sk, detail:item.en +
      (cat.id==='scenes' && !item.street && !item.study ? ' · '+fmt(item.count) : ''),
    group:cat.id==='scenes'?sceneGroup(item):cat.label,
    aliases:[cat.label,item.id,item.latin,item.building,...(item.sources||[]),...(item.when||[])].join(' '),
    year:item.year, camera:item.camera, phase:item.phase,
    photos:['trees','materials'].includes(cat.id)||item.study||!!item.camera||
      (cat.id==='houses' && /^H[1-6]$/.test(item.id)),
  })))];
  const filter=$('catalogFilter'), search=$('search'), list=$('list');
  function reset(scene) {
    const values=scene?[village,streets,farms,'Landscapes','Castle','Integration tests']:['References'];
    filter.replaceChildren(new Option(scene?'All scenes':'All in category',''));
    for(const key of values)filter.add(new Option(key,key));
    filter.add(new Option('Registered cameras','cameras'));
    filter.add(new Option('With photo references','photos'));
    if(!scene)filter.add(new Option('Baked lighting','baked'));
    if(!scene) for(const [i,name] of ['Paths & verges','M1 · Walls & foundations','M2 · Timber','M3 · Roofs','M4 · Working ground'].entries())
      filter.add(new Option(name,'phase-'+i));
    if(scene)filter.add(new Option('M5 · Assemblies','phase-5'));
    if(scene) for(const year of [2026,1955,1950,1910,1680])filter.add(new Option(String(year),String(year)));
    search.value='';
    list.scrollTop=0;
  }
  function draw(section,entry) {
    const scene=section.id==='scenes', q=search.value.trim(), group=filter.value;
    const groups=new Map();
    let count=0;
    for(const row of rows) {
      if (!q && (row.category==='scenes')!==scene)continue;
      if (!scene && !q && !group && row.category!==section.id)continue;
      if (group && !(group===row.group || group===String(row.year) ||
        (group==='cameras' && row.camera) || (group==='baked' && row.category==='houses' && /^H[1-6]$/.test(row.item?.id)) ||
        (group==='phase-'+row.phase && row.category==='materials') || (group==='phase-5' && row.item?.study) ||
        (group==='photos' && (row.photos || row.camera || row.group==='References'))))continue;
      if (q && !matches([row.title,row.detail,row.aliases,row.group,row.year,row.camera,
        row.item?.study?'M5':row.phase && 'M'+row.phase,(row.camera||row.photos||row.group==='References') && 'Photo Lab'].filter(Boolean).join(' '),q))continue;
      if (!groups.has(row.group))groups.set(row.group,[]);
      groups.get(row.group).push(row);
      count++;
    }
    list.replaceChildren();
    // Prefer the active category when a name exists both in a scene and on an asset.
    const sorted = [...groups].sort(([a],[b])=>Number(b===section.label)-Number(a===section.label));
    for(const [name,items] of sorted) {
      if (scene || q || group || groups.size>1)heading(list,name);
      for(const row of items) {
        const b=document.createElement('button');
        b.dataset.id=row.item?.id || row.href;
        b.setAttribute('aria-pressed', String(row.item === entry));
        if (row.symbol) b.innerHTML='<span class="studyIcon">'+icon(row.symbol)+'</span>';
        else {
          const thumb=document.createElement('img');
          thumb.className=row.category==='scenes'?'landscape':'specimen';
          thumb.src='./'+(row.category==='trees'?'':row.category+'-')+row.item.id+'.png';
          thumb.alt='';
          b.append(thumb);
        }
        const span=document.createElement('span'), title=document.createElement('b'), detail=document.createElement('small');
        title.textContent=row.title;
        detail.textContent=row.detail;
        span.append(title,detail); b.append(span);
        b.onclick=()=>row.href ? location.assign('./'+row.href) : choose(row.category,row.item.id);
        list.append(b);
      }
    }
    if (!count) {
      const p=document.createElement('p');
      p.className='empty'; p.textContent='No matches. Try another name or clear the filter.';
      list.append(p);
    }
    $('inventory').textContent=count+(count===1?' entry':' entries')+(q?' · Search results':'');
  }
  return {reset,draw};
}

const tests=[
  ['Device','Device baseline','Seven passes across trees, grass and landscapes','benchmark'],
  ['Device','Current view','10-second test in Live stats','local'],
  ['Device','Zborov production','60-second castle route · Choose Run in Live stats','production.html?test=1#castle-1680','1680 visitor'],
  ['Vegetation','Orchard detail','Compare level of detail along four identical walks','lod'],
  ['Vegetation','Canopy walk','Compare Classic, Cluster and Reference','canopy'],
  ['Streets','Duklianska · G13','30 houses · Compare WebGL and WebGPU','production.html?test=1#duklianska','G13'],
  ['Streets','Duklianska 26–30','Open the scene and choose Benchmark walk','g8.html','G8'],
  ...[['fricka','Frička house','H1A'],['sophia','St Sophia','Žofia'],['duklianska','Duklianska 28','G8'],['homestead','Lab yard','Integration']].map(([id,title,alias])=>
    ['Render comparisons',title,'Second camera · Live 3D and Cycles','validation.html#'+id,alias]),
  ['Render comparisons','Street Atlas','Five fixed Cycles pairs','g7.html#plates','G7'],
  ['Render comparisons','Duklianska 26–30','Compare live clusters and a fixed Cycles view','g8.html#view=28&mode=split','G8'],
];
export function benchmarkPicker(ready,restoreLink) {
  const dialog=$('testPicker'), field=$('testSearch'), choices=$('testChoices');
  function draw(){
    choices.replaceChildren();
    let category;
    for (const [group,title,detail,key,alias] of tests) {
      if (!matches([group,title,detail,key,alias].join(' '),field.value))continue;
      if (category!==group)heading(choices,category=group);
      const button=document.createElement('button'), sub=document.createElement('small');
      button.textContent=title; sub.textContent=detail; button.append(sub);
      button.onclick=()=>{
        dialog.close();
        if(key.includes('.html'))return location.assign('./'+key);
        if(key==='local'){
          restoreLink();
          if ($('metrics').hidden)$('perf').click();
          $('bench').focus(); return;
        }
        history.replaceState(null,'','#'+key);
        ready(key==='canopy'?'canopy':key==='lod');
      };
      choices.append(button);
    }
    if(!category)choices.textContent='No matching tests.';
  }
  field.oninput=draw;
  $('dismissPicker').onclick=()=>dialog.close();
  dialog.onclose=()=>{if(location.hash==='#benchmarks')restoreLink()};
  $('suite').onclick=()=>{
    history.replaceState(null,'','#benchmarks');
    field.value=''; draw(); dialog.showModal(); field.focus();
  };
  return $('suite').onclick;
}
