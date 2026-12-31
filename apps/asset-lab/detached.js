import {layoutDetached} from './assets/architecture/detached-layout.js';
import {residentialFinishes} from './assets/materials/residential.js';
import {drawPlan} from './detached-plan.js';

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
const rows=await fetch('detached.json').then(r=>r.json());
for(const r of rows)$('example').add(new Option(sk&&r.sk?r.sk:r.name,r.key));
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
 for(const k of ['map','orbit','street'])$(k).setAttribute('aria-pressed',String(k===mode));
 $('problem').hidden=true;
 $('output').textContent=JSON.stringify({plan,appearance:appearance()},null,2);
 picker('fence').disabled=!plan.fence;picker('tree').disabled=!plan.tree;
 $('caption').textContent=$('size').textContent='';
 if(!plan.ok){
  const issue=plan.problem==='json'?tr('Check JSON syntax.','Skontrolujte zápis JSON.'):
   plan.problem==='profile'?tr('Roof and height inputs disagree.','Výška a strecha si odporujú.'):
   tr('The supplied constraints do not fit.','Zadané obmedzenia nie sú zlučiteľné.');
  message(issue+'\n'+plan.fields.join(' · '));
  return;
 }
 $('plan').hidden=mode!=='map';$('view').hidden=mode==='map';
 $('size').textContent=tr('Height ','Výška ')+plan.height.toFixed(2)+' m';
 if(mode==='map'){
  $('caption').textContent=tr('Road below · Dashed edges are inferred','Cesta je dole · Čiarkované okraje sú odhad');
  drawPlan($('plan'),plan,tr);return;
 }
 $('caption').textContent=tr('Preparing 3D…','Príprava 3D…');
 try{
  const {propertyView}=await import('./detached-view.js');
  if(n!==sequence)return;
  viewer??=propertyView($('view'));
  viewer.update(plan,appearance(),mode);
  $('caption').textContent=tr('Drag to orbit · Pinch to zoom','Otáčajte ťahom · Priblížte prstami');
 }catch(err){
  message(tr('3D unavailable. Select Plan.','3D nie je k dispozícii. Vyberte Pôdorys.'));
  console.error(err);
 }
}
function solve(invalid=false){
 plan=invalid?{ok:false,problem:'json',fields:['JSON']}:layoutDetached(inputs);
 const real=row.town&&!edited&&$('detail').value!=='none';
 $('basis').textContent=edited?tr('Local edits · preview only','Lokálne úpravy · iba náhľad'):
  real?({bardejov:'Bardejov','dlha-luka':'Dlhá Lúka',zborov:'Zborov'})[row.town]+' · '+row.inputs.id:tr('Fictional study','Modelový príklad');
 $('limits').textContent=real?tr(
  'OpenStreetMap footprint. Street widths, grade and roof profiles are estimates. Boundaries, entrances and planting are inferred.',
  'Obrys budovy je z OpenStreetMap. Šírka cesty, sklon a tvar strechy sú odhady. Hranice, vstupy a výsadba sú odvodené.'):
  tr('Missing dimensions are inferred. Editing this study has no effect on a town.','Chýbajúce rozmery sú odvodené. Úpravy nemenia obec.');
 $('source').hidden=!real;
 if(real)$('source').href='https://github.com/bodikp/zborov/tree/main/places/sk/localities/'+row.town;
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
 $('example').value=rows.find(r=>r.key===u.hash.slice(1))?.key??rows[0].key;
 const read=(el,v)=>el.value=Array.from(el.options).some(o=>o.value===v)?v:el.options[0].value;
 read($('detail'),u.searchParams.get('inputs'));
 mode=['orbit','street'].includes(u.searchParams.get('mode'))?u.searchParams.get('mode'):'map';
 for(const key of Object.keys(menu))read(picker(key),u.searchParams.get(key));
 select();
}
for(const key of ['map','street','orbit'])$(key).onclick=()=>{mode=key;show()};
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
for(const [id,delta] of [['prev',-1],['next',1]])$(id).onclick=()=>{
 $('example').selectedIndex=($('example').selectedIndex+delta+rows.length)%rows.length;
 select();
};
new ResizeObserver(()=>{
 if(!plan?.ok)return;
 if(mode==='map')drawPlan($('plan'),plan,tr);else viewer?.resize();
}).observe($('frame'));
window.addEventListener('hashchange',init);
init();
