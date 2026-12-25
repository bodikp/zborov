// Bundled from the visitor engine's staging tree, with repository data only.
import {init} from './engine.js';
import {homestead} from '../assets/scenes/homestead.js';
import {landmarks} from '../assets/scenes/landmarks.js';
import {dragPreference,motionPad} from '../renderer/navigation.js';

const $=id=>document.getElementById(id);
const cameras={manor:0,sophia:1,footbridge:2,square:3,village:3,'village-1955':3,
  bridge:4,margaret:5,chapel:6,valley:7,homestead:3};
const place=$('place'),panel=$('panel'),message=$('notice');
const press=(button,on)=>button.setAttribute('aria-pressed',String(on));
for(const p of landmarks)place.add(new Option(p.label+' · '+p.year,p.id));
let engine,current,timer,running=false;
function notice(text,keep=false){
  clearTimeout(timer);
  message.hidden=!text;message.textContent=text;
  if(!keep)timer=setTimeout(()=>message.hidden=true,3850);
}
function toggle(open){
  panel.classList.toggle('open',open);
  $('togglePanel').setAttribute('aria-expanded',String(open));
}
$('togglePanel').onclick=()=>toggle(!panel.classList.contains('open'));
document.addEventListener('keydown',event=>{if(event.key==='Escape')toggle(false)});
function walking(on){
  const active=engine.walk(on);
  if(on&&!active)notice('Move closer to the ground to start walking.');
  press($('walk'),active);press($('fly'),!active);$('altitude').hidden=active;
}
const storage=()=>'lab.camera.'+current.id;
function route(){
  current=landmarks.find(p=>p.id===location.hash.slice(1))||landmarks[0];
  const {id,title,year,kind}=current;
  place.value=id;
  $('context').textContent=kind==='demo'?'Fictional furnished yard · Integration study':title+' · '+year;
  $('geometry').href='./world/?scene#'+id;
  $('comparisonLink').hidden=!['sophia','homestead'].includes(id);
  $('comparisonLink').href='validation.html#'+id;
  if(!engine)return;
  if(running)engine.stopTest();
  engine.era(year);walking(false);
  if(kind==='castle')engine.look(0,true);
  else engine.village(cameras[id]);
  engine.inspectLayer(kind==='demo');
  try{$('restore').disabled=!localStorage.getItem(storage())}catch{$('restore').disabled=true}
}
async function start(){
  route();
  place.onchange=()=>location.hash=place.value;
  window.addEventListener('hashchange',route);
  $('stats').open=new URLSearchParams(location.search).has('test');
  const E=engine=await init({layer:homestead,dragScene:dragPreference($('grab'),$('turn')),aimSpot:$('aimSpot')});
  $('controls').disabled=$('joystick').hidden=false;
  $('quality').value=E.settings.profile;
  $('quality').onchange=()=>E.quality('profile',$('quality').value);
  $('light').onchange=()=>E.setLight($('light').selectedIndex);
  $('walk').onclick=()=>walking(true);
  $('fly').onclick=()=>walking(false);
  $('boost').onclick=e=>{
    const on=e.currentTarget.getAttribute('aria-pressed')!=='true';
    E.boost(on);press(e.currentTarget,on);
  };
  motionPad($('joystick'),$('rise'),$('sink'),E);
  $('reset').onclick=route;
  $('save').onclick=()=>{
    const c=E.camera,target=c.getWorldDirection(c.position.clone()).add(c.position);
    try{
      localStorage.setItem(storage(),JSON.stringify({eye:c.position.toArray(),target:target.toArray(),fov:c.fov,
        light:$('light').selectedIndex,profile:E.settings.profile}));
      $('restore').disabled=false;notice('Saved for this scene on this device.');
    }catch{notice('Local storage is unavailable.')}
  };
  $('restore').onclick=()=>{
    try{
      const v=JSON.parse(localStorage.getItem(storage()));
      walking(false);E.direct(v.eye,v.target,v.fov);
      $('light').selectedIndex=v.light;$('light').onchange();
      $('quality').value=v.profile;$('quality').onchange();
    }catch{notice('Save a view for this scene first.')}
  };
  $('runTest').onclick=()=>{
    if(running)return E.stopTest();
    history.replaceState(null,'','#castle-1680');route();
    running=true;$('runTest').textContent='Stop benchmark';$('report').textContent='Running · 1680';
    E.benchmark(result=>{
      running=false;$('runTest').textContent='Run castle route · 60 s';
      $('report').textContent=result?result.frames+' frames · median '+result.median.toFixed(1)+' ms · p95 '+result.p95.toFixed(1)+' ms · '+result.stalls+' stalls':'Cancelled';
    });
  };
  setInterval(()=>{
    if(!$('stats').open)return;
    const s=E.stats(),r=E.R.info.render;
    $('metricsText').textContent=(s.software?'Software GPU':'WebGL 2')+' · '+s.buffer.join(' × ')+
      ' · '+r.calls+' calls · '+r.triangles.toLocaleString()+' triangles · '+s.memory.textures+' textures · '+
      (s.frames?'median '+s.median.toFixed(1)+' ms · p95 '+s.tail.toFixed(1)+' ms':'idle');
  },750);
  window.addEventListener('travelmsg',e=>notice(e.detail));
  route();
  if(new URLSearchParams(location.search).get('camera')==='review'&&['sophia','homestead'].includes(current.id)){
    const id=current.id;
    const {view}=await fetch('validation/'+id+'.json').then(r=>r.json());
    if(id===current.id)E.direct(view.eye,view.target,view.fov);
  }
  notice(E.settings.software?'Software GPU · Reduced effects':'');
}
// A locked, same-origin review frame reuses the visitor view and profile.
// It has no navigation surface and never changes the user's free camera.
const fixed=window.parent!==window&&new URLSearchParams(location.search).has('fixed');
async function reference(){
  const id=location.hash.slice(1);
  if(!['sophia','homestead'].includes(id))throw Error('Unknown comparison');
  document.body.classList.add('lockedReview');
  const {view}=await fetch('validation/'+id+'.json').then(r=>r.json());
  const E=await init({layer:homestead,aimSpot:$('aimSpot')});
  E.era(2026);E.village(cameras[id]);E.inspectLayer(id==='homestead');
  E.direct(view.eye,view.target,view.fov);
  window.addEventListener('lightframe',()=>{
    parent.postMessage({comparison:id,profile:E.settings.profile},location.origin);
  },{once:true});
}
(fixed?reference():start()).catch(error=>{
  if(fixed)parent.postMessage({comparison:location.hash.slice(1),error:true},location.origin);
  console.error(error);
  notice('Live 3D unavailable. Open the map for survey evidence.',true);
  const a=document.createElement('a');a.href='world/';a.textContent=' Open map';message.append(a);
});
