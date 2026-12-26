// Bundled from the visitor engine's staging tree, with repository data only.
import {getViews,aimStreet,benchmark} from './streetTour.js';
import {walkPose,reviewPose,panorama,nearest,extent,pilot,entrancePose} from './streetRoute.js';
import {at} from './atlas.js';
import {H} from './land.js';
import {estates} from './valley.js';
import {reviewCamera} from './regional.js';
import {familyById} from '../../assets/architecture/catalog.js';
import {connectCamera,readCamera} from '../../assets/scenes/lab-camera.js';
import {init} from './engine.js';
import {homestead} from '../../assets/scenes/homestead.js';
import {wayside} from '../../assets/architecture/wayside.js';
import {landmarks} from '../../assets/scenes/landmarks.js';
import {dragPreference,motionPad} from '../renderer/navigation.js';

const $=id=>document.getElementById(id);
// These exterior studies use the village's historical shells. Keep them out
// of the 2026 camera register and its isolated daylight pages.
const studies=landmarks.filter(p=>['manor','sophia','margaret','chapel'].includes(p.id))
  .map(p=>({...p,id:p.id+'-1955',source:p.id,year:1955,label:p.label+' · Study',title:p.title+' · Approximate exterior'}));
const regional=[2026,1955].map(year=>({id:'regional-'+year,title:'Regional houses',label:'Regional houses',year,kind:'regional'}));
const monuments=wayside.map(p=>({...p,label:p.name,title:p.sk,kind:'wayside'}));
const scenes=[...landmarks,...studies,...regional,...monuments,{id:'duklianska',title:'G13 · Duklianska',label:'Duklianska · G13',year:2026}];
const cameras={duklianska:3,manor:0,sophia:1,footbridge:2,village:3,'village-1955':3,
  bridge:4,margaret:5,chapel:6,valley:7,homestead:3};
const place=$('place'),panel=$('panel'),message=$('notice');
const press=(button,on)=>button.setAttribute('aria-pressed',String(on));
for(const p of scenes)place.add(new Option(p.label+' · '+p.year,p.id));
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
let distance=20;
function pose(){
  if(!engine)return;
  const c=engine.camera,target=c.getWorldDirection(c.position.clone()).multiplyScalar(distance).add(c.position);
  return {eye:c.position.toArray(),target:target.toArray(),fov:c.fov,
    light:$('light').selectedIndex,profile:engine.settings.profile};
}
function restore(v){
  distance=Math.hypot(...v.eye.map((n,i)=>v.target[i]-n));
  walking(false);
  engine.direct(v.eye,v.target,v.fov);
  if(v.light!=null){$('light').selectedIndex=v.light;$('light').onchange()}
  if(v.profile){$('quality').value=v.profile;$('quality').onchange()}
}
function route(){
  current=scenes.find(p=>p.id===location.hash.slice(1))||landmarks[0];
  const {id,title,year,kind}=current;
  place.value=id;
  $('streetControls').hidden=id!=='duklianska';
  $('geometry').hidden=id==='duklianska';
  stopStreet();
  $('context').textContent=kind==='demo'?'Fictional furnished yard · Integration study':title+' · '+year;
  const sceneId=kind==='wayside'?'village':current.source?'village-1955':kind==='regional'?(year===1955?'village-1955':'village'):id;
  $('familyLink').hidden=kind!=='regional'&&kind!=='wayside';
  $('familyLink').textContent=kind==='wayside'?'Reference study':'House study';
  connectCamera($('geometry'),'./world/?scene#'+sceneId,sceneId,pose);
  window.updateStudy?.({page:'production',id:sceneId,title:current.label+' · '+year,year,pose,from:'production',active:'render',settings:()=>{toggle(true);$('light').focus()}});
  $('comparisonLink').hidden=!['sophia','homestead','duklianska'].includes(id);
  connectCamera($('comparisonLink'),'validation.html?production&resume=production#'+id,id,pose);
  if(!engine)return;
  if(running)engine.stopTest();
  engine.era(year);walking(false);
  if(kind==='castle')engine.look(0,true);
  else if(kind==='wayside'){
    const [u,v,a]=current.anchor,[x,z]=at(u,v),h=H(x,z)+(current.rise??0),d=current.height*1.65;
    const offset=id==='nepomuk'?-.49:.23;
    const [X,Z]=at(u+d*Math.sin(a+offset),v+d*Math.cos(a+offset));
    engine.direct([X,H(X,Z)+1.7,Z],[x,h+current.height*.45,z],43);
    $('familyLink').href='heritage.html#'+id;
  }
  else if(kind==='regional'){
    const list=estates[year].architecture;
    const requested=new URLSearchParams(location.search).get('building');
    const h=list.find(r=>r.id===requested)??list.find(r=>r.template===(year===1955?'podhradie':'veranda')&&reviewCamera(r,estates[year]))??list.find(r=>reviewCamera(r,estates[year]))??list[0];
    const {eye,target,fov}=reviewCamera(h,estates[year])??h.camera;
    engine.direct(eye,target,fov);
    $('context').textContent=[h.street,h.id,familyById.get(h.template).name,'Inferred · '+year,
      h.origin.tone.startsWith('roof25/')?'Sampled roof colour':'Estimated roof colour'].filter(Boolean).join(' · ');
    $('familyLink').href='houses.html#'+h.template;
  }
  else if(id==='square'){
    const [x,z]=at(current.u,current.v),y=H(x,z);
    engine.direct([x+42,y+37,z+55],[x,y+3,z],48);
  }else engine.village(cameras[current.source??id]);
  distance=20;
  engine.inspectLayer(kind==='demo');
  const setup=id==='duklianska'?startStreet(engine).catch(e=>notice(e.message,true)):null;
  try{$('restore').disabled=!localStorage.getItem(storage())}catch{$('restore').disabled=true}
  return setup;
}
let side=-1,trial=0,testing=false;
function stopStreet(){
  trial++;testing=false;$('measure').textContent='Benchmark walk';
}
async function startStreet(E){
  const views=await getViews();
  if(current.id!=='duklianska')return;
  const params=new URLSearchParams(location.search),options=E.street.options;
  const focus=$('streetView'),step=$('station'),scope=$('scope');
  if(['full','gpu','meshlets','clusters'].includes(params.get('draw')))$('drawing').value=params.get('draw');
  scope.value=params.has('pilot')?'pilot':'street';
  const update=()=>{
    stopStreet();
    for(const k of ['materials','lighting','planting','debug'])options[k]=$(k).checked;
    options.pixels=+$('error').value;
    $('pixels').textContent=options.pixels+' px';
    options.mode=$('drawing').value;
    E.street.error='';
    $('gpuNote').hidden=!['gpu','meshlets'].includes(options.mode);
    press($('after'),options.enabled);press($('before'),!options.enabled);
    $('error').disabled=options.mode==='full';
    E.R.shadowMap.needsUpdate=true;E.request();
  };
  const station=s=>{
    step.value=s;$('metres').textContent=Math.round(step.value)+' m';
  };
  const move=()=>{
    stopStreet();walking(false);station(+step.value);
    aimStreet(E,walkPose(+step.value,side));focus.value='';$('panorama').hidden=true;
  };
  for(const [button,value] of [['left',-1],['right',1]])$(button).onclick=()=>{
    side=value;press($('left'),side<0);press($('right'),side>0);move();
  };
  step.oninput=move;
  $('before').onclick=()=>{options.enabled=false;update()};
  $('after').onclick=()=>{options.enabled=true;update()};
  for(const k of ['materials','lighting','planting','debug','drawing','error'])$(k).oninput=update;
  focus.onchange=()=>{
    if(!focus.value)return move();
    stopStreet();walking(false);
    if(focus.value==='entry'){
      station(231);aimStreet(E,entrancePose());$('panorama').hidden=true;return;
    }
    const v=views.find(v=>v.id===+focus.value);
    station(nearest(v.x,v.z).s);aimStreet(E,panorama(v));
    $('panorama').hidden=false;$('panorama').href=v.url;
  };
  function fill(id){
    options.scope=scope.value;
    [step.min,step.max]=extent[options.scope];
    focus.replaceChildren(new Option('Free walk',''),new Option('No. 28 · Gates and steps','entry'));
    for(const v of views)if(options.scope==='street'||pilot(v.house))
      focus.add(new Option('SV-'+String(v.id).padStart(3,'0')+' · '+(v.house?'Duklianska '+v.house:'Approach'),v.id));
    focus.value=id;if(!focus.value)focus.value='27';
    focus.onchange();update();
  }
  scope.onchange=()=>fill(focus.value);
  $('measure').onclick=async()=>{
    if(testing)return stopStreet();
    if(E.street.gpu?.preparing||E.street.options.mode==='meshlets'&&!E.street.gpu?.info?.clusters){
      notice('Wait for the WebGPU counters before timing the walk.');return;
    }
    const key=++trial;
    const status=t=>$('streetReport').textContent=t;
    testing=true;walking(false);$('measure').textContent='Stop walk';
    const results=await benchmark(E,side,status,()=>key!==trial);
    if(!results)return;
    stopStreet();
    const warm=results.slice(1);
    status('First pass p95 '+results[0].p95.toFixed(1)+' ms · warm '+warm.map(s=>s.p95.toFixed(1)).join(' / ')+' ms · worst '+Math.max(...warm.map(s=>s.max)).toFixed(1)+' ms · '+warm.reduce((n,s)=>s.over50+n,0)+' over 50 ms · '+E.R.domElement.width+' × '+E.R.domElement.height);
    const peak=key=>Math.max(...warm.map(v=>v[key]));
    $('streetReport').textContent+=' · up to '+peak('calls')+' draws · '+peak('triangles').toLocaleString()+' triangles'+
      (peak('peak')?' · '+(peak('peak')/1048576).toFixed(1)+' MiB panels & maps · '+(peak('uploads')/1048576).toFixed(1)+' MiB panel uploads':'');
    $('streetReport').dataset.results=JSON.stringify(results);
  };
  options.enabled=params.get('street')!=='off';
  fill(params.get('view')==='entry'?'entry':+params.get('sv')||27);
}
window.addEventListener('lightframe',()=>{
  if(current?.id!=='duklianska'||!engine?.street)return;
  const {stats:s,options,gpu,error}=engine.street;
  if(error&&testing){stopStreet();$('streetReport').textContent='Benchmark stopped when the renderer changed.'}
  if(error){
    $('drawing').value='clusters';$('gpuNote').hidden=true;
    $('streetStats').textContent=error;return;
  }
  if(gpu){
    const label=options.mode==='meshlets'?'Native · '+gpu.info?.clusters.toLocaleString()+' meshlets · '+gpu.info?.triangles.toLocaleString()+' padded triangles':'Standard · '+gpu.render?.triangles.toLocaleString()+' triangles';
    $('streetStats').textContent=gpu.preparing?'Preparing WebGPU geometry…':label;
    return;
  }
  $('streetStats').textContent=s.active?s.houses+' houses · '+s.triangles.toLocaleString()+' / '+s.total.toLocaleString()+' panel triangles · '+s.trees+' 3D trees · '+s.leaves.toLocaleString()+' leaves · '+s.items+' / '+s.pages+' pages · '+((s.allocated+s.reserved+s.textures)/1048576).toFixed(1)+' MiB panels & maps':'Original village';
});

async function start(){
  route();
  place.onchange=()=>location.hash=place.value;
  window.addEventListener('hashchange',route);
  window.addEventListener('pagehide',()=>{
    if(engine)history.replaceState({lab:{id:current.id,pose:pose()}},'');
  });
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
    try{
      localStorage.setItem(storage(),JSON.stringify(pose()));
      $('restore').disabled=false;notice('Saved for this scene on this device.');
    }catch{notice('Local storage is unavailable.')}
  };
  $('restore').onclick=()=>{
    try{
      restore(JSON.parse(localStorage.getItem(storage())));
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
  await route();
  const saved=history.state?.lab;
  const transfer=saved?.id===current.id?saved.pose:readCamera(location.search,current.id);
  if(transfer)restore(transfer);
  else if(new URLSearchParams(location.search).get('camera')==='review'&&['sophia','homestead','duklianska'].includes(current.id)){
    const id=current.id;
    const {view}=await fetch('validation/'+id+'.json').then(r=>r.json());
    if(id===current.id)aimStreet(E,id==='duklianska'?reviewPose(view):view);
  }
  notice(E.settings.software?'Software GPU · Reduced effects':'');
}
// A locked, same-origin review frame reuses the visitor view and profile.
// It has no navigation surface and never changes the user's free camera.
const fixed=window.parent!==window&&new URLSearchParams(location.search).has('fixed');
async function reference(){
  const id=location.hash.slice(1);
  if(!['sophia','homestead','duklianska'].includes(id))throw Error('Unknown comparison');
  document.body.classList.add('lockedReview');
  const {view}=await fetch('validation/'+id+'.json').then(r=>r.json());
  const E=await init({layer:homestead,aimSpot:$('aimSpot')});
  E.era(2026);E.village(cameras[id]);E.inspectLayer(id==='homestead');
  aimStreet(E,id==='duklianska'?reviewPose(view):view);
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
