import {rooms} from './studies.js';
import {pairs,villages,names} from './room-data.js';
const $=id=>document.getElementById(id);
let sk=new URLSearchParams(location.search).has('sk'),i=0;
const t=(en,sl)=>sk?sl:en;
const manifest=fetch('./cycles/index.json').then(r=>r.ok?r.json():[]).catch(()=>[]);
const photos=await fetch('./cycles/photographs.json').then(r=>r.json());
for(const [v,label] of villages.entries()){
  const a=document.createElement('a');
  a.textContent=label;a.href='#'+names[v*2];
  $('villages').append(a);
}
let latest;
function show(){
  const ticket=latest=Symbol();
  i=Math.max(0,names.indexOf(location.hash.slice(1)));
  const [number,en,sl,why,reason]=pairs[i],v=i>>1, id='H'+(v+1),key=names[i],ref=photos[number];
  const house=villages[v],source=number<39?'Frička':'Malcov';
  const title=t(en,sl),index='0'+(i+1);
  window.updateStudy({page:'rooms',title:house+' · '+title,id,room:rooms[i],source,sk,url:ref.url,active:'photos'});
  document.documentElement.lang=sk?'sk':'en';
  document.title=title+' · '+house+' · Zborov';
  $('lang').textContent=sk?'EN':'SK';
  for(const n of document.querySelectorAll('[data-sk]')){
    n.dataset.en??=n.textContent;
    n.textContent=t(n.dataset.en,n.dataset.sk);
  }
  $('villages').setAttribute('aria-label',t('House studies','Štúdie domov'));
  for(const [j,a] of [...$('villages').children].entries())a.setAttribute('aria-current',j===v?'true':'false');
  $('villages').children[v].scrollIntoView({block:'nearest',inline:'nearest'});
  $('kicker').textContent=id+'   /   '+house+'   /   '+t('Household ','Domácnosť ')+(i%2?'II':'I');
  $('title').textContent=title;
  $('prev').setAttribute('aria-label',t('Previous room','Predošlá izba'));
  $('next').setAttribute('aria-label',t('Next room','Ďalšia izba'));
  $('fraction').textContent=index.slice(-2)+' / 12';
  $('full').href=$('render').src='./cycles/'+key+'.jpg';
  $('render').alt=title+' · '+house+' · Blender Cycles';
  $('left').textContent='Cycles · '+house;
  $('lab').href='./#houses/'+id+'/cycles-'+key;
  $('lab').textContent=t('Compare 3D ↗','Porovnať 3D ↗');
  $('right').textContent=t('Museum','Skanzen')+' · '+source;
  $('photo').href=ref.src;
  $('source').href=ref.url;
  $('source').textContent='BK-0'+number+' ↗';
  $('waiting').textContent=t('Open photograph ↗','Otvoriť fotografiu ↗');
  // Request the hosted preview first. No third-party pixels enter our release.
  const img=new Image();
  img.id='museum';img.referrerPolicy='no-referrer';img.alt=source+' · BK-0'+number;
  img.onload=()=>{if(ticket===latest){img.hidden=false;$('waiting').hidden=true}};
  img.onerror=()=>{if(ticket===latest&&img.src!==ref.src)img.src=ref.src};
  img.hidden=true;$('waiting').hidden=false;
  $('museum').replaceWith(img);
  img.src=ref.src.replace('upload.wikimedia.org/wikipedia/commons/','thumb.wikimedia.org/wikipedia/commons/thumb/')+'/960px-'+ref.src.split('/').pop();
  $('basis').textContent=v===0?t('Frička house study','Štúdia domu z Fričky'):t('Regional comparison','Porovnanie s regiónom');
  $('notes').textContent=t(why,reason);
  $('walk').hidden=true;
  manifest.then(rows=>{
    const r=rows.find(row=>row.name===key)?.recipe;
    if(ticket!==latest||!r)return;
    $('walk').href='./#houses/'+id+'/walk/'+btoa(JSON.stringify(r));
    $('walk').textContent=t('Walk through','Vstúpiť')+'  →';
    $('walk').hidden=false;
    $('left').textContent+=' · '+r.items.length+t(' pieces',' kusov');
  });
  $('context').textContent=t('These are proposed furnishings. The photographs show museum displays in Bardejovské Kúpele in July 2010. Only the Frička views refer to the same house type and village. Camera positions are approximate.',
    'Zariadenie je návrhom. Fotografie zachytávajú expozíciu v Bardejovských Kúpeľoch v júli 2010. Len zábery z Fričky sú z rovnakej obce a rovnakého typu domu. Polohy kamery sú približné.');
  $('credit').textContent=t('Photo','Foto')+' '+ref.dt;
  $('refs').textContent=t('Source register ↗','Zoznam prameňov ↗');
  $('refs').href='https://github.com/bodikp/zborov/blob/main/research/'+(sk?'sk/':'')+'interiors/skanzen.md';
}
function turn(n){location.hash=names[(i+n+names.length)%names.length]}
$('prev').onclick=()=>turn(-1);
$('next').onclick=()=>turn(1);
$('lang').onclick=()=>{sk=!sk;history.replaceState(null,'',location.pathname+(sk?'?sk':'')+location.hash);show()};
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowLeft')turn(-1);
  if(e.key==='ArrowRight')turn(1);
});
window.addEventListener('hashchange',show);
show();
