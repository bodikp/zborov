import {shots} from './presov-views.js';
import {compose} from './assets/scenes/presov.js';

const $=id=>document.getElementById(id), keys=Object.keys(shots);
const buttons=new Map();
let live,loading,exploring=false,key;

function notice(text){
  $('status').textContent=text;
  $('status').hidden=!text;
}
function failed(){
  live?.dispose();live=null;
  $('explore').disabled=true;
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
  if(!show)return;
  if(!live){
    notice('Preparing the street…');
    try{
      loading??=import('./urban-view.js');
      const {urbanView}=await loading;
      if(!exploring)return;
      live??=urbanView($('model'),$('layers'),failed,{compose,centre:[0,8,0],sky:true});
      notice('');
    }catch(error){console.error(error);failed();return}
  }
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
  if(!matches(key))location.hash=keys.find(matches);
  else updateList();
};
function select(){
  const id=location.hash.slice(1);
  key=Object.hasOwn(shots,id)?id:keys[0];
  const v=shots[key];
  if(!matches(key))$('filter').value='all';
  updateList();
  $('reference').textContent=v.fit?'Source photograph ↗':'Related photograph ↗';
  $('metrics').hidden=!v.fit;
  $('metrics').textContent=v.fit?
    'Average projection error is '+v.fit.error.toFixed(1)+'% of image width on fitted points and '+
    v.fit.check.toFixed(1)+'% on points held back for checking. '+v.fit.mask:'';
  $('title').textContent=v.title;
  $('number').textContent=v.label;
  $('reference').href='photos.html?town=presov#PO-WM-'+v.ref;
  $('still').alt=v.title+' · '+v.label;
  if(!$('render').disabled)$('still').src='presov/'+key+'.jpg';
  if(exploring)live?.show(v);
}
function step(n){
  const list=keys.filter(matches);
  location.hash=list[(list.indexOf(key)+list.length+n)%list.length];
}
for(const [i,k] of keys.entries()){
  const v=shots[k],b=document.createElement('button');
  const img=new Image(),number=document.createElement('small'),text=document.createElement('span');
  img.alt='';img.onerror=()=>img.remove();img.src='presov/'+k+'.jpg';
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
  $('render').disabled=true;
  if(!$('explore').disabled)mode(true);
  else notice('This study needs WebGL 2 or the rendered views.');
};
window.addEventListener('hashchange',select);
select();mode(false);
