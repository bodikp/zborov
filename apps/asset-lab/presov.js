import {presovView,presovScene} from '../../packages/world/presov-view.js';
import {shots as gallery} from './presov-views.js';
import {streetViews,plan} from './presov-plan.js';
const shots={...gallery,...streetViews};
const registered=window.parent!==window&&new URLSearchParams(location.search).get('embedded')==='registered';
if(registered)document.documentElement.classList.add('registered');
import {compose} from './assets/scenes/presov.js';

const $=id=>document.getElementById(id), keys=Object.keys(gallery);
const showPosition=plan($('plan'),shots);
for(const id of Object.keys(streetViews).sort()){
  const a=document.createElement('a');
  a.href='#'+id;a.textContent=id.slice(6);a.setAttribute('aria-label',streetViews[id].title);
  $('addresses').append(a);
}
document.querySelector('.frontagePlan').addEventListener('click',event=>{
  if(event.target.closest('a'))document.querySelector('.window').scrollIntoView({block:'start'});
});
const buttons=new Map();
let live,loading,exploring=false,key,missing=false;

function streetModel(){
  return presovScene(compose());
}

function notice(text){
  $('status').textContent=text;
  $('status').hidden=!text;
}
function failed(){
  live?.dispose();live=null;
  $('explore').disabled=true;
  if(shots[key]?.way){location.hash='overview';return}
  mode(false);
  notice('3D unavailable. Try a browser with WebGL 2.');
}
async function mode(show){
  exploring=show;
  $('render').setAttribute('aria-pressed',!show);
  $('explore').setAttribute('aria-pressed',show);
  $('model').hidden=$('liveTools').hidden=!show;
  $('still').hidden=show;
  notice('');
  compare();
  if(!show)return;
  if(!live){
    notice('Preparing the street…');
    try{
      loading??=import('./urban-view.js');
      const {urbanView}=await loading;
      if(!exploring)return;
      live??=urbanView($('model'),$('layers'),failed,{...presovView,compose:streetModel});
      notice('');
    }catch(error){console.error(error);failed();return}
  }
  if($('afternoon').checked)live.daylight(true);
  live.show(shots[key]);
}
function matches(k){
  const f=$('filter').value;
  if(f==='all')return true;
  if(f==='fit')return !!shots[k].fit;
  if(k==='passage')return f==='mikulas'||f==='trojica';
  return shots[k].title===shots[f].title;
}
function updateList(){
  for(const [k,b] of buttons){
    b.hidden=!matches(k);
    b.setAttribute('aria-pressed',k===key);
  }
  const list=$('views'),b=buttons.get(key);
  if(list.scrollHeight>list.clientHeight&&b){
    const offset=b.offsetTop;
    if(offset<list.scrollTop||offset+b.offsetHeight>list.scrollTop+list.clientHeight)
      list.scrollTop=Math.max(0,offset-list.clientHeight/2);
  }
}
$('filter').onchange=()=>{
  if(shots[key]?.way||!matches(key))location.hash=keys.find(matches);
  else updateList();
};
function select(){
  const id=location.hash.slice(1);
  if(id==='walk'){
    location.replace('https://zborov.bodikp.chatgpt.site/presov-visit.html');
    return;
  }
  key=Object.hasOwn(shots,id)?id:keys[0];
  const v=shots[key];
  if(!matches(key))$('filter').value='all';
  updateList();
  showPosition(key,v);
  $('render').disabled=missing||!!v.way;
  for(const a of $('addresses').children)a.classList.toggle('here',a.hash==='#'+key);
  $('reference').textContent=v.fit?'Source photograph':'Related photograph';
  $('metrics').hidden=!v.fit;
  $('metrics').textContent=v.fit?
    'Average projection error is '+v.fit.error.toFixed(1)+'% of image width on fitted points and '+
    v.fit.check.toFixed(1)+'% on points held back for checking. '+v.fit.mask:'';
  compare();
  $('title').textContent=v.title;
  $('number').textContent=v.label;
  $('reference').href='photos.html?town=presov#PO-WM-'+v.ref;
  if(v.way){
    $('reference').href='https://www.openstreetmap.org/way/'+v.way;
    $('reference').textContent='Street line on OpenStreetMap';
    if($('explore').disabled){notice('This frontage needs WebGL 2.');return}
    mode(true);
    return;
  }
  $('still').alt=v.title+' · '+v.label;
  if(!$('render').disabled)$('still').src='presov/'+key+'.jpg';
  if(exploring)live?.show(v);
}
// Load a credited external preview only on request. Keep a slow response
// for a previous view from replacing a newer image or covering the 3D canvas.
let inventory,request=0;
async function compare(){
  const seq=++request,view=shots[key];
  $('comparison').hidden=$('wipe').hidden=true;
  $('comparison').replaceChildren();
  $('photoState').textContent='';
  $('photoTools').hidden=exploring||!view?.fit;
  if($('photoTools').hidden||!$('compare').checked)return;
  $('photoState').textContent='Loading photograph…';
  try{
    inventory??=fetch('places/presov.json').then(r=>r.json());
    const photo=(await inventory).rows.find(row=>row.id==='PO-WM-'+view.ref);
    if(seq!==request)return;
    if(!photo?.thumbnailUrl||!/^(CC0 |CC BY(?:-SA)? |Public domain$)/.test(photo.license))
      throw Error('Unavailable');
    const image=new Image();
    image.alt=photo.title;
    const crop=view.fit.cropY;
    if(crop){
      image.style.position='absolute';
      image.style.height=(100*crop.scale)+'%';
      image.style.top=(-100*crop.top)+'%';
    }
    image.referrerPolicy='no-referrer';
    image.src=photo.thumbnailUrl;
    try{await image.decode()}
    catch(error){
      if(seq!==request||!photo.thumbnailUrl.startsWith('https://thumb.wikimedia.org/'))throw error;
      image.src=photo.thumbnailUrl.replace('thumb.wikimedia.org','upload.wikimedia.org');
      await image.decode();
    }
    if(seq!==request)return;
    $('comparison').append(image);
    $('comparison').hidden=$('wipe').hidden=false;
    $('credit').href=photo.sourceUrl;
    $('credit').textContent=[photo.credit,photo.date,photo.license].filter(Boolean).join(' · ');
    $('photoState').textContent='';
  }catch{
    if(seq!==request)return;
    inventory=null;
    $('photoState').textContent='Preview unavailable. Open the source photograph below.';
  }
}
$('compare').onchange=compare;
$('split').oninput=()=>$('comparison').style.setProperty('--split',$('split').value+'%');

function step(n){
  const list=shots[key].way?Object.keys(streetViews).sort():keys.filter(matches);
  location.hash=list[(list.indexOf(key)+list.length+n)%list.length];
}
for(const [i,k] of keys.entries()){
  const v=shots[k],b=document.createElement('button');
  const img=new Image(),number=document.createElement('small'),text=document.createElement('span');
  img.alt='';img.onerror=()=>img.remove();if(!registered)img.src='presov/'+k+'.jpg';
  number.textContent=String(i+1).padStart(2,'0');
  const name=document.createElement('strong');name.textContent=v.title;
  text.append(name,v.label);
  b.append(number,img,text);buttons.set(k,b);
  b.onclick=()=>{if(k===key)select();else location.hash=k};
  $('views').append(b);
}
$('back').onclick=()=>step(-1);
$('next').onclick=()=>step(1);
$('reset').onclick=()=>live?.show(shots[key]);
$('afternoon').onchange=()=>live?.daylight($('afternoon').checked);
$('render').onclick=()=>mode(false);
$('explore').onclick=()=>mode(true);
$('still').onerror=()=>{
  missing=true;
  $('render').disabled=true;
  if(!$('explore').disabled)mode(true);
  else notice('This study needs WebGL 2 or the rendered views.');
};
window.addEventListener('hashchange',select);
// The library's explicit comparison action requests the credited photo.
if(new URLSearchParams(location.search).get('embedded')==='asset')$('compare').checked=true;
mode(false);select();
