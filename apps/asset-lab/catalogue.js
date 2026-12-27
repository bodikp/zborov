import {zborov, kosice, examples, itemScope, studyRow, scopeTitle} from './study-scopes.js';
import {studies as life} from './assets/life/studies.js';
import {referenceRows,searchRows,studyIndex,tests} from './studies.js';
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
  ['landmarks','St Elisabeth Cathedral','Košice · Exterior and nave','square.html#south','yard','Landmarks','Dóm svätej Alžbety tower organ',2026],
  ['houses','Hlavná · Košice','Street fronts · Four templates','square.html#market','street',streets,'townhouse shops balcony palace',2026],
  ['materials','Street and cathedral','Košice · Four shared finishes','square.html#finishes','yard','Materials','glazed tile limestone granite patina',2026],
  ['materials','Photo Lab · Materials','Surfaces and assemblies','materials.html','photo','References'],
  ['houses','Village survey','Classes and examples','discovery.html','yard',farms,'Street View discovery evidence inventory'],
  ['houses','Regional houses','1955 and 2026 · Design evidence','houses.html','yard',farms,'templates shrubs Street View'],
  ['scenes','Regional houses','Village placements · 2026','production.html#regional-2026','yard',village,'catalogue',2026],
  ['scenes','Regional farmsteads','Village placements · 1955','production.html#regional-1955','yard',village,'catalogue',1955],
  ['houses','Photo Lab · Furnished rooms','12 interior comparisons','rooms.html','photo','References'],
  ['landmarks','Rákóczi manor & St Sophia','Circa 1910 · Courtyard study','heritage.html#rakoczi','yard','Landmarks','Rákociho kaštieľ Zboró estate',1910],
  ['landmarks','Timber belfry','Drevená zvonica · Duklianska','heritage.html#belfry','yard','Landmarks','cemetery shingles',2026],
  ['landmarks','St John of Nepomuk','Sv. Ján Nepomucký · Hlavná','heritage.html#nepomuk','yard','Landmarks','shrine bridge',2026],
  ['landmarks','Photo Lab','Landmark records · Camera editor','landmarks.html','photo','References','cameras editor'],
  ['landmarks','Makovica Castle','Zborovský hrad · ruins','world/?asset#castle','forest','Landmarks','castle 2026',2026],
  ['landmarks','Makovica Castle · 1955','Zborovský hrad · earlier ruin','world/?asset#castle-1955','forest','Landmarks','castle',1955],
  ['landmarks','Makovica Castle · 1680','Historical reconstruction','world/?asset#castle-1680','forest','Landmarks','castle',1680],
  ...Object.entries(subjects).map(([id,site])=>[
    'landmarks',site.name,'Approximate exterior · Village scene','production.html#'+id+'-1955','yard','Landmarks',id,1955,
  ]),
  ...landmarks.map(({id,label,title,year,kind})=>[
    'scenes', subjects[id]?.name || ({village:'Village overview','village-1955':'Village · 1955',
      castle:'Castle · 2026','castle-1955':'Castle · 1955','castle-1680':'Castle · 1680'}[id] || label),
    kind==='demo' ? 'Fictional placement' : title+' · '+year, 'world/?scene#'+id,
    kind==='castle'?'forest':kind==='demo'?'yard':'map', kind==='castle'?'Castle':kind==='demo'?'Integration tests':village,
    [id,'geometry production walk fly',kind==='demo'?'lab yard':''].join(' '),year,subjects[id]?.camera,id,
  ]),
].map(([category,title,detail,href,symbol,group,aliases,year,camera,locationId]) =>
  ({category,title,detail,href,symbol,group,aliases,year,locationId,photos:!!camera||group==='References'||href.startsWith('square.html'),
    cycles:href.startsWith('square.html#')&&category!=='materials',
    scope:href.startsWith('square.html') ? kosice : group==='Integration tests' ? examples :
      ['scenes','landmarks'].includes(category) ? zborov : undefined}));

function heading(parent, text) {
  const h=document.createElement('h3');
  h.textContent=text;
  parent.append(h);
}
export function library(registry, choose, openTest) {
  const rows = [...registry.flatMap(cat => cat.entries.map(item => ({
    category:cat.id, item, key:item.id,
    scope:itemScope(cat.id,item),
    title:({duklianska:'Duklianska · Sidewalk',snp:'SNP · Grass verges'}[item.id]||item.sk),
    detail:item.street?'Unplaced · '+item.en:item.en+
      (cat.id==='scenes' && !item.study ? ' · '+fmt(item.count) : ''),
    group:cat.id==='scenes'?sceneGroup(item):cat.label,
    aliases:[cat.label,item.sk,item.aliases,item.latin,item.building,...(item.sources||[]),...(item.when||[]),
      ...(item.variants?.flat()||[])].join(' '),
    year:item.year, phase:item.study?5:item.phase,
    photos:['trees','materials','houses'].includes(cat.id)||item.study||!!item.camera||item.street||item.sources?.some(s=>s.startsWith('BK-')),
  }))), ...links,
    ...Object.entries(life).map(([id,{title,year,aliases,action}])=>({
      category:'scenes', deep:true, scope:examples, group:'Village life', title, year, aliases, symbol:'yard',
      detail:year+' · '+action, href:'life.html#'+year+'/'+id,
    }))];
  const scope=$('scopeFilter');
  function populateScopes(id){
    const selected=scope.value;
    const scoped=rows.filter(r=>r.category===id && r.scope && !r.deep);
    const options=new Map(scoped.map(r=>[r.scope.id,r.scope.name]));
    scope.replaceChildren(new Option('All scopes / Všetky oblasti',''));
    for(const [key,name] of options)scope.add(new Option(name,key));
    if(options.has(selected))scope.value=selected;
    scope.hidden=!['scenes','landmarks'].includes(id)||options.size<2;
  }
  const filter=$('catalogFilter'), search=$('search'), list=$('list');
  let section,entry,limit=60,previous='',loaded=false,failed=false;
  studyIndex().then(data=>{
    for(const row of rows)row.baked=data.baked.includes(row.item?.id);
    rows.push(...(data.localStudies||[]).map(studyRow),...referenceRows(data,registry));
    if(section && data.localStudies?.length)populateFilters(section.id);
    loaded=true;
    if(section)draw(section,entry);
  }).catch(error=>{
    console.warn('Study index unavailable',error);
    failed=true;
    if(section)draw(section,entry);
  });
  search.onkeydown=e=>{
    if(e.key!=='Enter'||e.isComposing||e.repeat)return;
    // A test dialog focuses Run. Consume Enter before opening it so the
    // same keystroke cannot also start a measurement.
    e.preventDefault();
    list.querySelector('button[data-id]')?.click();
  };
  function populateFilters(id) {
    const scene=id==='scenes';
    const selected=filter.value;
    populateScopes(id);
    const add=(text,value=text)=>filter.add(new Option(text,value));
    filter.replaceChildren();
    add(scene?'All scenes':'All in category','');
    if(scene)for(const name of new Set(rows.filter(r=>r.category===id&&!r.deep).map(r=>r.group)))add(name);
    if(id==='landmarks'){
      add('Positioned cameras','cameras');
      add('Unplaced records','unplaced');
    }
    if(['materials','trees','houses','objects','landmarks','scenes'].includes(id))add('With photo references','photos');
    if(['objects','houses','scenes'].includes(id))add('Cycles comparisons','cycles');
    if(id==='houses'||id==='landmarks')add('Baked lighting','baked');
    if(id==='materials')for(const [i,name] of ['Paths & verges','Walls & foundations','Timber','Roofs','Working ground'].entries())
      add(name,'phase-'+i);
    if(scene)add('Assemblies','phase-5');
    if(scene||id==='landmarks')for(const year of new Set(rows.filter(r=>r.category===id && r.year).map(r=>String(r.year)).sort().reverse()))add(year);
    if(selected)filter.value=selected;
    filter.hidden=filter.length<2;
  }
  function reset(id) {
    scope.value='';
    filter.value='';
    populateFilters(id);
    search.value='';
    list.scrollTop=0;
  }
  function draw(current,selected) {
    section=current;entry=selected;
    const scene=section.id==='scenes', q=search.value.trim(), group=filter.value, area=scope.value;
    search.placeholder=group||area?'Search '+section.label.toLowerCase():'Search all collections';
    const request=[section.id,q,group,area].join('/');
    if(previous!==request){previous=request;limit=60}
    const results=searchRows(rows,section,q,group,area);
    const count=results.length,groups=new Map();
    for(const row of results.slice(0,limit)){
      const heading=row.scope ? scopeTitle(row) : row.group;
      if(!groups.has(heading))groups.set(heading,[]);
      groups.get(heading).push(row);
    }
    list.replaceChildren();
    for(const [name,items] of groups) {
      if (scene || q || group || area || groups.size>1)heading(list,name);
      for(const row of items) {
        const b=document.createElement('button');
        const production=row.locationId&&/production/i.test(q);
        let href=row.href;
        if(production)href='production.html#'+row.locationId;
        if(row.cycles&&row.comparison&&(group==='cycles'||/cycles/i.test(q)))href=row.comparison;
        b.dataset.id=row.item?.id || href;
        b.setAttribute('aria-pressed', String(row.item === entry));
        if (row.symbol) b.innerHTML='<span class="studyIcon">'+icon(row.symbol)+'</span>';
        else {
          const thumb=document.createElement('img');
          thumb.className=row.category==='scenes'?'landscape':'specimen';
          thumb.src=['people','animals'].includes(row.category) ? './assets/life/cast/'+row.item.id+'.png' : './'+(row.category==='trees'?'':row.category+'-')+row.item.id+'.png';
          thumb.alt='';
          b.append(thumb);
        }
        const span=document.createElement('span'), title=document.createElement('b'), detail=document.createElement('small');
        title.textContent=row.title;
        detail.textContent=production?'Production · '+row.year+' · Walk & fly':row.detail;
        span.append(title,detail); b.append(span);
        b.onclick=()=>{
          if(row.test==='local')return showStats();
          if(row.test&&href.startsWith('#'))return openTest(row.test);
          if(href){
            if(href.startsWith('#'))location.hash=href;
            else location.assign('./'+href);
          }else choose(row.category,row.item.id);
        };
        list.append(b);
      }
    }
    if(count>limit){
      const next=document.createElement('button');
      next.textContent='Show more · '+(count-limit)+' remaining';
      next.onclick=()=>{limit+=60;draw(section,entry)};
      list.append(next);
    }
    if (!count) {
      const p=document.createElement('p');
      p.className='empty'; p.textContent=(!loaded&&!failed)?'Searching…':'No matches. Try another name or clear the filter.';
      list.append(p);
    }
    $('inventory').textContent=count+(count===1?' entry':' entries')+(q?' · '+(group||area?section.label:'All collections'):'')+(failed?' · Limited index':'');
  }
  return {reset,draw};
}

export function showStats(){
  if ($('metrics').hidden)$('perf').click();
  $('bench').focus();
}
export function benchmarkPicker(ready,restoreLink) {
  const dialog=$('testPicker'), field=$('testSearch'), choices=$('testChoices');
  function draw(){
    choices.replaceChildren();
    let category;
    for (const [group,title,detail,key,alias] of groupedTests) {
      if (!matches([group,title,detail,key,alias].join(' '),field.value))continue;
      if (category!==group)heading(choices,category=group);
      const button=document.createElement('button'), sub=document.createElement('small');
      button.textContent=title; sub.textContent=detail; button.append(sub);
      button.onclick=()=>{
        dialog.close();
        if(key.includes('.html'))return location.assign('./'+key);
        if(key==='local'){
          restoreLink();
          return showStats();
        }
        history.replaceState(null,'','#'+key);
        ready(key==='canopy'?'canopy':key==='lod');
      };
      choices.append(button);
    }
    if(!category)choices.textContent='No matching tests.';
  }
  const groupedTests=[...new Set(tests.map(([group])=>group))].flatMap(group=>tests.filter(t=>t[0]===group));
  field.oninput=draw;
  $('dismissPicker').onclick=()=>dialog.close();
  dialog.onclose=()=>{if(location.hash==='#benchmarks')restoreLink()};
  $('suite').onclick=()=>{
    history.replaceState(null,'','#benchmarks');
    field.value=''; draw(); dialog.showModal(); field.focus();
  };
  return $('suite').onclick;
}
