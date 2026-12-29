import {compareAsset} from './asset-comparison.js';
import {comparisonLink} from './asset-views.js';
import {el,link,button} from './element.js';

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search),sk=params.get('lang')==='sk';
const tr=(en,s)=>sk?s:en;
document.documentElement.lang=tr('en','sk');
$('heading').textContent=tr('World photos','Snímky sveta');
$('lang').textContent=tr('SK','EN');
$('lang').onclick=()=>{
  const url=new URL(location);
  url.searchParams.set('lang',tr('sk','en'));
  location.href=url;
};
for(const [id,en,s] of [['world','World and year','Svet a rok'],['camera','Photo','Fotografia'],
  ['prev','Previous photo','Predošlá fotografia'],['next','Next photo','Ďalšia fotografia']])
  $(id).setAttribute('aria-label',tr(en,s));

const kind={
  world:tr('World fit','Kalibrácia vo svete'),
  landmark:tr('Landmark camera','Kamera pamiatky'),
  estimate:tr('Approximate position','Približná poloha')
};
const status=$('status'),root=document.createElement('div');
let engine,comparison,current;
const light=$('daylight');
light.setAttribute('aria-label',tr('Render lighting','Osvetlenie modelu'));
light.add(new Option(tr('Morning','Ráno'),'morning'));
light.add(new Option(tr('Afternoon','Popoludní'),'afternoon'));
light.onchange=async()=>{
  params.set('light',light.value);
  history.replaceState(null,'','?'+params+location.hash);
  if(engine)(await engine).daylight(light.value==='afternoon');
};

// One renderer per visit. Move the same canvas when switching references.
async function mountWorld(render,row,world){
  render.append(root);
  engine??=import('./'+world.module).then(m=>m.mount(root,()=>{
    status.textContent=tr('WebGL lost · Reload the page','Výpadok WebGL · Obnovte stránku');
  },world.era)).then(view=>{
    view.daylight(light.value==='afternoon');
    return view;
  });
  const view=await engine;
  if(current===row)view.stand(row.shot);
}

// The schematic uses the actual local X,Z axes. A world may be rotated
// away from true north. Include the controls for single-station surveys.
function plan(rows,row){
  const host=$('plan');
  host.replaceChildren();
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 180 112');
  svg.setAttribute('aria-label',tr('Station plan · local axes','Plán stanovíšť · miestne osi'));
  host.append(svg);
  function add(tag,attrs){
    const n=document.createElementNS(svg.namespaceURI,tag);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    svg.append(n);
    return n;
  }
  const controls=[...row.view.points??[],...row.view.checks??[]];
  const all=[...rows.map(r=>r.shot.eye),...controls];
  const bounds=i=>[Math.min(...all.map(p=>p[i])),Math.max(...all.map(p=>p[i]))];
  const [l,r]=bounds(0),[t,b]=bounds(2);
  const scale=Math.min(154/Math.max(r-l,1),86/Math.max(b-t,1));
  const at=([x,,z])=>({cx:90+scale*(x-(l+r)/2),cy:56+scale*(z-(t+b)/2)});
  for(const p of controls)add('circle',{...at(p),r:2,fill:'#bc803a'});
  for(const c of rows)if(c!==row){
    const dot=add('circle',{...at(c.shot.eye),r:3,fill:'#678573'});
    dot.onclick=()=>location.hash=c.key;
    const title=document.createElementNS(svg.namespaceURI,'title');
    title.textContent=c.camera;dot.append(title);
  }
  const {eye,target}=row.shot;
  const {cx,cy}=at(eye);
  const angle=Math.atan2(target[0]-eye[0],eye[2]-target[2])*180/Math.PI;
  add('path',{d:'M0 0l-6 -14 6 3 6 -3z',fill:'#ad441d',transform:'translate('+cx+' '+cy+') rotate('+angle+')'});
  add('circle',{cx,cy,r:4.5,fill:'#ad441d'});
}

function details({rows,excluded},row){
  plan(rows,row);
  const facts=$('facts'),scope=$('scope');
  facts.replaceChildren();scope.replaceChildren();
  el(facts,'strong',[kind[row.kind],row.date].filter(Boolean).join(' · '));
  const {eye,target,fov}=row.shot;
  const yaw=(Math.atan2(target[0]-eye[0],eye[2]-target[2])*180/Math.PI+360)%360;
  el(facts,'div','XYZ · '+eye.map(n=>n.toFixed(1)).join(', ')+' m');
  el(facts,'div',tr('Local yaw','Miestny azimut')+' '+yaw.toFixed(1)+'° · '+tr('Vertical FOV','Zorný uhol')+' '+fov.toFixed(1)+'°');
  if(row.asset)link(facts,tr('Compare isolated asset','Porovnať samostatný objekt')+' ↗',comparisonLink(row.asset,row.camera,sk));
  const stat=(s,m)=>s+' ('+m.count+') · '+m.mean.toFixed(1)+' px / '+m.percent.toFixed(2)+'%';
  if(row.fit){
    el(scope,'strong',stat(tr('Mean fit','Priemer kalibrácie'),row.fit));
    el(scope,'div',row.check?stat(tr('Held out','Kontrolné body'),row.check):tr('No held-out marks','Bez kontrolných bodov'));
  }
  if(row.kind==='landmark')el(scope,'p',tr('Transferred from the asset. Check grade, occlusion and neighbours separately.',
    'Prenesené z objektu. Samostatne posúďte terén, zakrytie a susedné budovy.'));
  if(row.kind==='estimate')el(scope,'p',tr('Panorama position and heading only. Open the source to check the street.',
    'Iba poloha a smer panorámy. Porovnajte ulicu so zdrojom.'));
  if(row.doorCheck)el(scope,'p',tr('Check the door position against the source. The visitor keeps entrances accessible.',
    'Skontrolujte polohu dverí na snímke. Vo svete sú vstupy prístupné.'));
  if(row.graded)el(scope,'p',tr('The camera follows the landmark datum. Footings follow the terrain.',
    'Kamera sleduje výšku pamiatky. Základy kopírujú terén.'));
  if(typeof row.mask==='string'&&!sk)el(scope,'p',row.mask);
  const omitted=excluded.filter(r=>r.reason==='interior').length;
  if(omitted)el(scope,'p',tr('Interior views available only on the asset','Interiéry iba pri objekte')+' · '+omitted);
}

async function start(){
  const all=await fetch('world-photos.json').then(r=>r.json());
  const world=all.find(w=>w.key===params.get('world'))??all.find(w=>w.rows.length)??all[0];
  const {rows}=world;
  for(const w of all)$('world').add(new Option(w.name+' · '+w.era+' ('+w.rows.length+')',w.key));
  $('world').value=world.key;
  $('world').onchange=()=>{
    params.set('world',$('world').value);
    location.href=location.pathname+'?'+params;
  };
  if(!rows.length){
    $('cameras').hidden=true;
    $('viewer').classList.add('empty');
    status.textContent=tr('No registered photos for this era yet.','Pre toto obdobie ešte nie sú priradené fotografie.');
    return;
  }
  light.hidden=false;
  light.value=['morning','afternoon'].includes(params.get('light'))?params.get('light'):
    world.module==='compare-zborov.js'?'afternoon':'morning';
  const list=$('camera');
  for(const [i,r] of rows.entries()){
    const name=[r.label?tr(r.label.en,r.label.sk):r.placement,r.camera].filter(Boolean).join(' · ');
    list.add(new Option((i+1)+' / '+rows.length+' · '+name+(r.kind==='estimate'?' ≈':''),r.key));
  }
  list.onchange=()=>location.hash=list.value;
  for(const [name,d] of [['prev',-1],['next',1]]){
    $(name).disabled=rows.length===1;
    $(name).onclick=()=>location.hash=rows[(list.selectedIndex+d+rows.length)%rows.length].key;
  }
  function show(){
    const key=location.hash.slice(1);
    current=rows.find(r=>r.key===key)??rows[0];
    if(key!==current.key){
      params.set('world',world.key);
      history.replaceState(null,'','?'+params+'#'+current.key);
    }
    list.value=current.key;
    comparison?.dispose(true);
    details(world,current);
    comparison=compareAsset({stage:$('stage'),row:current,c:current,el,link,button,tr,message:status,
      mountWorld:(render,row)=>mountWorld(render,row,world)});
  }
  window.addEventListener('hashchange',show);
  show();
}
start().catch(error=>{
  console.error(error);
  status.textContent=tr('Camera list unavailable','Zoznam kamier nie je dostupný');
});
