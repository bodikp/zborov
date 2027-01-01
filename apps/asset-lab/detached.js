import {layoutDetached} from './assets/architecture/detached-layout.js';
import {residentialFinishes} from './assets/materials/residential.js';
import {drawPlan} from './detached-plan.js';
import {add,dot,perp,sub,mag} from './assets/architecture/site-plan.js';

const $=id=>document.getElementById(id);
const url=new URL(location.href),sk=url.searchParams.get('lang')==='sk';
const tr=(en,slovak)=>sk?slovak:en;
if(sk){
 document.documentElement.lang='sk';
 for(const el of document.querySelectorAll('[data-sk]'))el.textContent=el.dataset.sk;
 document.title='Samostatný dom · Asset Lab';
 $('language').textContent='EN';$('language').lang='en';
 for(const [id,label] of Object.entries({prev:'Predchádzajúci',next:'Nasledujúci',example:'Pozemok',detail:'Podklady'}))
  $(id).setAttribute('aria-label',label);
}
const survey=url.searchParams.get('set')==='survey';
const all=await fetch(survey?'detached-survey.json':'detached.json').then(r=>r.json());
const collections={
 all:[tr('All properties','Všetky pozemky'),()=>true],
 bardejov:['Bardejov',r=>r.town==='bardejov'],
 'dlha-luka':['Dlhá Lúka',r=>r.town==='dlha-luka'],
 zborov:['Zborov',r=>r.town==='zborov'],
 extra:[tr('Additional sample','Nová vzorka'),r=>!r.original],
 blocked:[tr('Blocked','Bez riešenia'),r=>r.problem],
 yards:[tr('Fitted neighbours','Upravené susedné pozemky'),r=>r.adjusted],
 conflicts:[tr('Unresolved overlaps','Nevyriešené prekryvy'),r=>r.neighbours],
 access:[tr('Long approaches','Dlhé prístupy'),r=>r.gap||r.steps],
 roofs:[tr('Uncertain imagery','Nejasné podklady'),r=>r.state],
 wings:[tr('Roof wings','Krídla strechy'),r=>r.inputs.ridge?.[4]]
};
const filter=$('filter');
let rows;
function list(){
 rows=survey?all.filter(collections[filter.value][1]):all;
 $('example').replaceChildren();
 for(const r of rows)$('example').add(new Option(sk&&r.sk?r.sk:r.name,r.key));
}
if(survey){
 $('collection').textContent=tr('Examples','Príklady');
 $('collection').href=sk?'?lang=sk':'?';
 filter.hidden=false;
 filter.setAttribute('aria-label',tr('Filter survey','Filtrovať pozemky'));
 for(const [id,[label,test]] of Object.entries(collections)){
  const n=all.filter(test).length;
  if(n)filter.add(new Option(label+' · '+n,id));
 }
 filter.onchange=()=>{list();select()};
 const count=all.filter(r=>!r.problem).length;
 $('totals').textContent=count+' / '+all.length+tr(' layouts fit · 2025 aerial',' rozložení · ortofoto 2025');
}else $('collection').href='?set=survey'+(sk?'&lang=sk':'');
function notes(){
 const panel=$('notes');
 panel.replaceChildren();panel.hidden=true;
 if(edited||$('detail').value!=='full')return;
 const text=[];
 if(row.state==='absent')text.push(tr('No house visible in the 2025 flight.','Na snímke z roku 2025 dom nie je viditeľný.'));
 if(row.state==='incomplete')text.push(tr('Construction or an incomplete roof in 2025.','V roku 2025 stavba alebo neúplná strecha.'));
 if(row.state==='unclear')text.push(tr('Roof form uncertain.','Tvar strechy je neistý.'));
 if(row.gap)text.push(tr('Inferred gate to road','Odhad od brány k ceste')+' '+row.gap+' m.');
 if(row.steps)text.push(row.steps+tr(' steps. Verify the slope.',' schodov. Overte sklon.'));
 if(row.limits?.some(q=>q.reserved))text.push(tr('The route around the neighbouring lot needs street evidence.',
   'Prístup okolo susedného pozemku treba overiť z ulice.'));
 if(row.neighbours)text.push(tr('Unresolved overlap with','Nevyriešený prekryv s'));
 else if(row.adjusted)text.push(before()?tr('Previously overlapped','Pôvodný prekryv s'):tr('Fitted together with','Upravené spolu s'));
 if(!text.length)return;
 panel.hidden=false;panel.append(text.join(' '));
 for(const key of row.neighbours??row.adjusted??[]){
  const a=document.createElement('a');
  a.textContent=all.find(r=>r.key===key).name;
  const link=new URL(location.href);link.searchParams.delete('filter');link.hash=key;
  a.href=link;panel.append(a);
 }
}
const menu={
 wall:tr('Walls','Steny'),roof:tr('Roof','Strecha'),frame:tr('Frames','Rámy'),
 paving:tr('Paving','Dlažba'),plinth:tr('Plinth','Sokel'),ground:tr('Ground','Terén'),
 fence:tr('Fence','Plot'),tree:tr('Tree','Strom')
};
const forms={
 fence:{slat:['Slats','Lamely'],wire:['Wire','Pletivo'],picket:['Pickets','Latky'],arch:['Iron','Železo'],solid:['Wall','Múr']},
 tree:{apple:['Apple','Jabloň'],cherry:['Cherry','Čerešňa'],pear:['Pear','Hruška'],lime:['Lime','Lipa'],birch:['Birch','Breza'],oak:['Oak','Dub']}
};
let row,inputs,plan,mode='map',viewer,sequence=0,edited=false;
const scope=$('scope');
if(sk)scope.setAttribute('aria-label','Porovnať susedné pozemky');
const before=()=>!scope.hidden&&scope.value==='prior';
let nearby=[];
function context(){
 nearby=[];
 if(!row.frame||edited||$('detail').value!=='full'){scope.hidden=true;return}
 const {origin,right,road}=row.frame;
 const linked=new Set([...(row.adjusted??[]),...(row.neighbours??[])]);
 const distance=r=>mag(sub(r.frame.origin,origin));
 const close=all.filter(r=>r!==row&&r.town===row.town&&r.frame&&
  (linked.has(r.key)||r.frame.road===road&&distance(r)<42))
  .sort((a,b)=>Number(linked.has(b.key))-Number(linked.has(a.key))||distance(a)-distance(b));
 scope.hidden=!close.length;
 if(scope.value==='single')return;
 nearby=close.slice(0,Math.max(2,linked.size)).map(r=>{
  const axis=r.frame.right,delta=sub(r.frame.origin,origin);
  const local=([x,z])=>{
   const v=add(add(delta,axis,x),perp(axis),z);
   return [dot(v,right),dot(v,perp(right))];
  };
  return {plan:layoutDetached(r.inputs,before()?[]:r.limits),local};
 });
}
const picker=k=>$('choice-'+k);
const parameters=()=>Object.keys(menu).map(k=>[k,picker(k).value]).filter(([,v])=>v);
function appearance(){
 const base=$('detail').value==='full'?row.appearance:{};
 const look={...base,finishes:{...base?.finishes}};
 for(const [key,value] of parameters())(forms[key]?look:look.finishes)[key]=value;
 return look;
}
for(const [key,name] of Object.entries(menu)){
 const box=document.createElement('div'),label=document.createElement('label'),select=document.createElement('select');
 label.htmlFor=select.id="choice-"+key;label.textContent=name;
 select.add(new Option(tr('Default','Predvolené'),''));
 for(const [id,value] of Object.entries(forms[key]??residentialFinishes[key]))
  select.add(new Option(forms[key]?tr(...value):sk?value.sk:value.name,id));
 select.onchange=()=>{if(mode==='map')mode='orbit';show()};
 box.append(label,select);$('choices').append(box);
}
function summary(){
 $('summary').replaceChildren();
 if(!plan.ok)return;
 const {width,depth,pitch,entrance,garage}=plan;
 for(const [key,value] of [
  [tr('Front','Priečelie'),width.toFixed(1)+' m'],[tr('Depth','Hĺbka'),depth.toFixed(1)+' m'],
  [tr('Roof pitch','Sklon strechy'),pitch.toFixed(1)+'°'],[tr('Steps','Schody'),entrance.steps],
  [tr('Garage','Garáž'),garage?tr('Yes','Áno'):tr('No','Nie')]]){
  const item=document.createElement('span'),b=document.createElement('b');
  b.textContent=value;item.append(b,key);$('summary').append(item);
 }
}
function message(text){
 $('problem').hidden=false;$('problem').textContent=text;$('plan').hidden=$('view').hidden=true;
}
function updateUrl(){
 const link=new URL(location.href);
 link.hash=row.key;
 if(!scope.hidden&&scope.value!=='single')link.searchParams.set('scope',scope.value);
 else link.searchParams.delete('scope');
 if(survey&&filter.value!=='all')link.searchParams.set('filter',filter.value);
 else link.searchParams.delete('filter');
 for(const [k,v] of [['mode',mode],['inputs',$('detail').value],...Object.keys(menu).map(k=>[k,picker(k).value])]){
  if(v&&v!=='full'&&v!=='map')link.searchParams.set(k,v);else link.searchParams.delete(k);
 }
 history.replaceState(null,'',link);
 link.searchParams.set('lang',sk?'en':'sk');
 $('language').href=link;
}
async function show(){
 const n=++sequence;
 updateUrl();
 notes();
 for(const k of ['map','orbit','street','above'])$(k).setAttribute('aria-pressed',String(k===mode));
 $('problem').hidden=true;
 $('output').textContent=JSON.stringify({plan,appearance:appearance()},null,2);
 picker('fence').disabled=!plan.fence;picker('tree').disabled=!plan.tree;
 $('caption').textContent=$('size').textContent='';
 if(!plan.ok){
  const issue=plan.problem==='json'?tr('Check JSON syntax.','Skontrolujte zápis JSON.'):
   plan.problem==='profile'?tr('Roof and height inputs disagree.','Výška a strecha si odporujú.'):
   plan.problem==='access'?tr('No clear walk to this road segment.','K tomuto úseku cesty chýba voľný priechod.'):
   plan.problem==='site'?tr('The house conflicts with the plot or a neighbour.','Dom zasahuje za hranicu alebo do susednej stavby.'):
   plan.problem==='boundary'?tr('The inferred frontage crosses the road.','Odhadnutá hranica pozemku pretína cestu.'):
   plan.problem==='footprint'?tr('Check the footprint depth and street wall.','Skontrolujte hĺbku domu a priečelie.'):
   tr('The supplied constraints do not fit.','Zadané obmedzenia nie sú zlučiteľné.');
  message(issue+'\n'+plan.fields.join(' · '));
  return;
 }
 $('plan').hidden=mode!=='map';$('view').hidden=mode==='map';
 $('size').textContent=tr('Height ','Výška ')+plan.height.toFixed(2)+' m';
 if(mode==='map'){
  $('caption').textContent=tr('Road below · Dashed edges are inferred','Cesta je dole · Čiarkované okraje sú odhad');
  if(nearby.length)$('caption').textContent=tr('Selected house in green · Inferred boundaries','Vybraný dom je zelený · Odhadované hranice');
  drawPlan($('plan'),plan,tr,nearby,row.frame?.centreline);return;
 }
 $('caption').textContent=tr('Preparing 3D…','Príprava 3D…');
 try{
  const {propertyView}=await import('./detached-view.js');
  if(n!==sequence)return;
  viewer??=propertyView($('view'));
  viewer.update(plan,appearance(),mode);
  $('caption').textContent=mode==='above'?tr('Overhead · Street below','Pohľad zhora · Cesta je dole'):
    tr('Drag to orbit · Pinch to zoom','Otáčajte ťahom · Priblížte prstami');
 }catch(err){
  message(tr('3D unavailable. Select Plan.','3D nie je k dispozícii. Vyberte Pôdorys.'));
  console.error(err);
 }
}
function solve(invalid=false){
 context();
 const limits=!edited&&$('detail').value==='full'&&!before()?row.limits:undefined;
 plan=invalid?{ok:false,problem:'json',fields:['JSON']}:layoutDetached(inputs,limits);
 const real=row.town&&!edited&&$('detail').value!=='none';
 $('basis').textContent=edited?tr('Local edits · preview only','Lokálne úpravy · iba náhľad'):
  real?({bardejov:'Bardejov','dlha-luka':'Dlhá Lúka',zborov:'Zborov'})[row.town]+' · '+row.inputs.id:tr('Fictional study','Modelový príklad');
 $('limits').textContent=real?tr(
  'OpenStreetMap footprint. Street widths, grade and roof profiles are estimates. Boundaries, entrances and planting are inferred.',
  'Obrys budovy je z OpenStreetMap. Šírka cesty, sklon a tvar strechy sú odhady. Hranice, vstupy a výsadba sú odvodené.'):
  tr('Missing dimensions are inferred. Editing this study has no effect on a town.','Chýbajúce rozmery sú odvodené. Úpravy nemenia obec.');
 $('source').hidden=!real;
 if(real)$('source').href='https://github.com/bodikp/zborov/tree/main/places/sk/localities/'+row.town;
 if(real&&row.sheet&&$('detail').value==='full'){
  const sheet=row.sheet==='village'?'Zborov':'BARDEJOV '+row.sheet;
  $('limits').textContent='MP-167 · '+sheet+tr(
   ' · 2025 orthophoto and OpenStreetMap. Roof planes and surface cover are interpretations. Gate positions, boundaries, materials and heights remain estimates.',
   ' · Ortofoto 2025 a OpenStreetMap. Strešné roviny a povrchy sú odvodené. Polohy brán, hranice, materiály a výšky sú odhady.');
 }
 if(real&&row.street&&$('detail').value==='full'){
  $('limits').textContent=tr(
   'SV-023 · Same map, with the existing street study’s pale hip roof, three front windows and side entry. The exact side, door position, heights and yard remain estimates.',
   'SV-023 · Rovnaká mapa so svetlou valbovou strechou, tromi čelnými oknami a bočným vstupom podľa štúdie ulice. Strana domu, poloha dverí, výšky a dvor sú odhady.');
  $('source').href='https://github.com/bodikp/zborov/blob/main/packages/world/duklianska.js';
 }
 summary();show();
}
function select(){
 row=rows.find(r=>r.key===$('example').value);
 const kind=$('detail').value;
 const full=row.inputs;
 const subset=kind==='street'?['footprint','width','depth','road','roadWidth']:kind==='outline'?['footprint','width','depth']:[];
 const sources=Object.fromEntries(Object.entries(full.sources??{}).filter(([k])=>subset.includes(k)));
 inputs=kind==='full'?full:{...Object.fromEntries(Object.entries(full).filter(([k])=>k==='id'||subset.includes(k))),sources};
 $('json').value=JSON.stringify(inputs,null,2);
 edited=false;solve();
}
function init(){
 const u=new URL(location.href);
 if(survey)filter.value=[...filter.options].find(o=>o.value===u.searchParams.get('filter'))?.value??'all';
 list();
 $('example').value=rows.find(r=>r.key===u.hash.slice(1))?.key??rows[0].key;
 const read=(el,v)=>el.value=Array.from(el.options).some(o=>o.value===v)?v:el.options[0].value;
 read($('detail'),u.searchParams.get('inputs'));
 read(scope,u.searchParams.get('scope'));
 mode=['orbit','street','above'].includes(u.searchParams.get('mode'))?u.searchParams.get('mode'):'map';
 for(const key of Object.keys(menu))read(picker(key),u.searchParams.get(key));
 select();
}
for(const key of ['map','street','orbit','above'])$(key).onclick=()=>{mode=key;show()};
$('apply').onclick=()=>{
 edited=true;
 try{inputs=JSON.parse($('json').value)}
 catch{solve(true);return}
 // A removed or changed observation cannot inherit the original citation.
 if(inputs?.sources&&typeof inputs.sources==='object'&&!Array.isArray(inputs.sources))
  for(const [k,v] of Object.entries(inputs.sources)){
   if(!Object.hasOwn(inputs,k)||row.inputs.sources?.[k]===v&&JSON.stringify(inputs[k])!==JSON.stringify(row.inputs[k]))
    delete inputs.sources[k];
  }
 $('json').value=JSON.stringify(inputs,null,2);
 solve();
};
$('reset').onclick=()=>{
 for(const k of Object.keys(menu))picker(k).value='';
 $('detail').value='full';select();
};
$('example').onchange=$('detail').onchange=select;
scope.onchange=()=>{mode='map';solve()};
for(const [id,delta] of [['prev',-1],['next',1]])$(id).onclick=()=>{
 $('example').selectedIndex=($('example').selectedIndex+delta+rows.length)%rows.length;
 select();
};
new ResizeObserver(()=>{
 if(!plan?.ok)return;
 if(mode==='map')drawPlan($('plan'),plan,tr,nearby,row.frame?.centreline);else viewer?.resize();
}).observe($('frame'));
window.addEventListener('hashchange',init);
init();
