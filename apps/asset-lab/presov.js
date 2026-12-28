import {entranceShadows} from './entrance-shadows.js';
import {contactShadows} from './contact-shadows.js';
import {shots as gallery} from './presov-views.js';
import {streetViews,plan} from './presov-plan.js';
const shots={...gallery,...streetViews};
import {distance,stops,walkAt} from './presov-walk.js';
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
  const model=compose();
  // Restrict the close shadow frustum to the entrance inspections.
  // Ordinary orbits, walks, overviews and reflections retain the wide map.
  const thresholds=[{centre:[-5.27,2.4,17.9],radius:17},{centre:[47.7,2.4,-12.87],radius:21},
    {centre:[-7.81,2.8,-68.23],radius:18}];
  const focus=entranceShadows(thresholds);
  model.shadowFocus=eye=>!walking&&focus(eye);
  for(const probe of model.reflections)probe.radius=probe.mesh.parent.userData.assetId==='landmark.sk.presov.palac'?24:38;
  const shop=model.parts['Street fronts'].children.find(o=>o.name.endsWith(' · glass'));
  if(shop){
    model.reflections.push({mesh:shop,eye:[54,3.1,12],size:128,intensity:1.02,radius:32});
  }
  return model;
}

function notice(text){
  $('status').textContent=text;
  $('status').hidden=!text;
}
function failed(){
  live?.dispose();live=null;
  $('walk').disabled=$('explore').disabled=true;
  if(walking){pause();location.hash='overview'}
  if(shots[key]?.way){location.hash='overview';return}
  mode(false);
  notice('3D unavailable. Try a browser with WebGL 2.');
}
async function mode(show){
  exploring=show;
  $('render').setAttribute('aria-pressed',!show);
  $('explore').setAttribute('aria-pressed',show&&!walking);
  $('walk').setAttribute('aria-pressed',walking);
  $('journey').hidden=!walking;
  $('gesture').textContent=walking?'Drag to look around · Use the slider to move':'Drag to orbit · Pinch or scroll to zoom';
  $('model').setAttribute('aria-label',walking?'Street walk, drag to look around':'Drag to orbit Hlavná');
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
      live??=urbanView($('model'),$('layers'),failed,{compose:streetModel,centre:[0,8,0],sunVector:[156,184,144],sky:true,postprocess:contactShadows});
      notice('');
    }catch(error){console.error(error);failed();return}
  }
  if($('afternoon').checked)live.daylight(true);
  if(walking)position();
  else live.show(shots[key]);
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
  if(walking||shots[key]?.way||!matches(key))location.hash=keys.find(matches);
  else updateList();
};
function select(){
  const id=location.hash.slice(1);
  pause();
  const wasWalking=walking;
  walking=id==='walk'&&!$('walk').disabled;
  $('reference').hidden=walking;
  if(walking){
    key=key&&!shots[key].way?key:'overview';
    position();
    $('render').disabled=missing;
    $('metrics').hidden=true;
    for(const b of buttons.values())b.setAttribute('aria-pressed',false);
    for(const a of $('addresses').children)a.classList.remove('here');
    mode(true);
    return;
  }

  key=Object.hasOwn(shots,id)?id:keys[0];
  if(wasWalking)mode(!stillMode&&!$('explore').disabled);
  stillMode=false;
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
  if(walking){
    const stop=n>0?stops.find(s=>s.at>m+.1):stops.findLast(s=>s.at<m-.1);
    seek(stop?.at??(n>0?0:distance));
    return;
  }
  const list=shots[key].way?Object.keys(streetViews).sort():keys.filter(matches);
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
  b.onclick=()=>{if(k===key&&!walking)select();else location.hash=k};
  $('views').append(b);
}
$('back').onclick=()=>step(-1);
$('next').onclick=()=>step(1);
let walking=false,stillMode=false,m=0,pan=0,tilt=0,frame=0,drag;
const slider=$('metres'),canvas=$('model'),play=$('play');
// Round up to a whole slider step so End reaches the final stop.
slider.max=Math.ceil(distance*10)/10;
for(const s of stops)$('station').add(new Option(s.name,s.at));
function position(){
  const view=walkAt(m,pan,tilt);
  live?.stand(view);
  showPosition('walk',view);
  const stop=stops.findLast(s=>s.at<=m+.05);
  $('station').value=String(stop.at);
  $('title').textContent=stop.name;
  $('number').textContent='Hlavná · '+(stops.indexOf(stop)+1)+' / '+stops.length;
  slider.value=m===distance?slider.max:m;
  $('readout').textContent=Math.round(m)+' / '+Math.round(distance)+' m';
}
function pause(){
  cancelAnimationFrame(frame);
  frame=0;
  play.textContent='Play';
}
function seek(value){
  pause();
  m=Math.max(0,Math.min(distance,value));
  pan=tilt=0;
  position();
}
play.onclick=()=>{
  if(frame){pause();return}
  if(m>=distance-.05)seek(0);
  play.textContent='Pause';
  let last=performance.now();
  function advance(now){
    // Limit travel per frame on slow devices and after a suspended tab.
    const elapsed=Math.min(.24,Math.max(0,now-last)/1000);
    m=Math.min(distance,m+elapsed*Number($('pace').value));
    last=now;
    position();
    if(m===distance)pause();
    else frame=requestAnimationFrame(advance);
  }
  frame=requestAnimationFrame(advance);
};
$('station').onchange=e=>seek(Number(e.target.value));
slider.oninput=()=>seek(slider.valueAsNumber);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
canvas.addEventListener('pointerdown',e=>{
  if(!walking||!e.isPrimary)return;
  pause();
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,pan,tilt};
});
canvas.addEventListener('pointermove',e=>{
  if(!walking||!drag||!canvas.hasPointerCapture(e.pointerId))return;
  pan=drag.pan+(drag.x-e.clientX)*2.4/canvas.clientWidth;
  tilt=Math.max(-1.4,Math.min(1.4,drag.tilt+(e.clientY-drag.y)*1.7/canvas.clientHeight));
  position();
});
canvas.addEventListener('lostpointercapture',()=>{drag=null});
$('reset').onclick=()=>{if(walking)seek(m);else live?.show(shots[key])};
$('afternoon').onchange=()=>live?.daylight($('afternoon').checked);
$('render').onclick=()=>{if(walking){stillMode=true;location.hash=key}else mode(false)};
$('explore').onclick=()=>{if(walking)location.hash=key;else mode(true)};
$('walk').onclick=()=>{if(walking)seek(0);else location.hash='walk'};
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
